import express from "express";
import { paymentMiddlewareFromConfig } from "@x402/express";
import { ExactStellarScheme } from "@x402/stellar/exact/server";

export const PRICE = "$0.01"; // keep it low: on mainnet the run pays it with your own funds
export const LIFETIME_SECONDS = 60; // how long a signed payment stays valid (maxTimeoutSeconds); X402-11 needs 30 to 300
export const ROUTE = "/paid";

export function createRoutes({ facilitatorClient, network, payTo }) {
  const router = express.Router();

  // Free: Wasit waits for this address before a run (service.ready in wasit.config.json).
  router.get("/health", (_req, res) => res.json({ ok: true, network }));

  router.use(
    paymentMiddlewareFromConfig(
      {
        [`POST ${ROUTE}`]: {
          accepts: { scheme: "exact", price: PRICE, network, payTo, maxTimeoutSeconds: LIFETIME_SECONDS },
        },
      },
      facilitatorClient,
      [{ network, server: new ExactStellarScheme() }],
    ),
  );

  // Paid: Molarity Calculator (M = n / V); returns 400 for invalid input so refused requests are not charged.
  router.post(ROUTE, express.json({ limit: "16kb" }), (req, res) => {
    const { moles, volumeLiters } = req.body ?? {};
    if (!Number.isFinite(moles) || !Number.isFinite(volumeLiters) || moles <= 0 || volumeLiters <= 0) {
      return res.status(400).json({ error: "moles and volumeLiters are required positive numbers" });
    }
    const molarity = Number((moles / volumeLiters).toFixed(6));
    return res.json({ moles, volumeLiters, molarity, unit: "mol/L", formula: "M = n / V", network });
  });

  // A body that is not JSON, or too large, gets a short JSON error (no stack trace). An error answer is never settled.
  router.use((error, _req, res, _next) => {
    const status = Number.isInteger(error?.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
    res.status(status).json({ error: status === 500 ? "internal error" : "bad request" });
  });

  return router;
}