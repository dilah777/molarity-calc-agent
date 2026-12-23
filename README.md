# Molarity Calculator Agent (`molarity-calc-agent`)

An x402 v2 paid API service built on Stellar using the Wasit framework. This agent calculates the molarity ($M = \frac{n}{V}$) of a chemical solution per request, settling micropayments in USDC via the OpenZeppelin x402 facilitator.

## Features

- **Paid Endpoint (`POST /paid`)**: Calculates molarity (`molarityM`) from `moles` and `volumeLiters` for **$0.01 USDC** per valid request.
- **Strict Input Validation**: Rejects invalid or non-positive inputs with **HTTP 400** *before* payment settlement, ensuring callers are never charged for malformed requests.
- **Health Check (`GET /health`)**: Free endpoint to verify service availability.
- **Dual-Network Support**: Configured and verified for both `stellar:testnet` and `stellar:pubnet` (mainnet).

## API Usage

### `POST /paid`

**Valid Request Body:**
```json
{
  "moles": 0.5,
  "volumeLiters": 0.25
}
```

**Success Response (`200 OK` after x402 payment):**
Returns the calculated molarity in mol/L (`2` M for the example above).

**Invalid Request Body (Refused with `400 Bad Request`, payment not settled):**
```json
{
  "note": "no moles or volume here"
}
```

## Verification & Conformance

This service has been verified locally and via GitHub Actions CI ([Actions Run #1](https://github.com/dilah777/molarity-calc-agent/actions/runs/51440711082)):

- **Stellar Testnet (`stellar:testnet`) — Payment Tier**: All 11 checks (**X402-01 through X402-11**) passed, including on-chain settlement, invalid signature rejection, replay protection, underpayment rejection, expired authorization rejection, and non-settlement on HTTP 400.
- **Stellar Mainnet (`stellar:pubnet`) — Read-Only Tier**: All 5 read-only checks (**X402-01 through X402-05**) passed.

### Configured `payTo` Addresses
- **Testnet**: `GCGSX7UZ4XRAE65O33LHJZTBYE7TW234KVPWKN2TFNMH2H4RF3YBNHEQ`
- **Mainnet**: `GB2ZUEKH7DVQI6NR7F7RNX7UEMYITLKTDV7SGZARPYI2E5FDFHCQYWCJ`

## Running Locally

```bash
# Install dependencies
npm install

Verified with Wasit v0.8.0.

# Run unit & safety tests
npm test

# Start the server (defaults to stellar:testnet on port 4413)
npm start
```
