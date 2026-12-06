# Container Image Release Check

[![x402 Doctor trust](https://x402-doctor.fizzl.eu/badge.svg?url=https%3A%2F%2Fcontainer-image-release-check.defcronyke.workers.dev%2Fv1%2Fcompare)](https://x402-doctor.fizzl.eu/trust?url=https%3A%2F%2Fcontainer-image-release-check.defcronyke.workers.dev%2Fv1%2Fcompare)

This Worker compare OCI or Docker image indexes. Its paid endpoint uses x402 V2 at `/v1/compare` or `/v1/reconcile`, priced at 0.04 USDC on Base. `/payments` lists ETH/EVM, Bitcoin, Interac e-Transfer, and PayPal payment arrangements. Manual transfers require an agreed chain, asset, and amount before payment and are not automatically verified or credited to API requests.

A Stripe Checkout API integration is available at `POST /v1/stripe-checkout` for CAD $0.50 and `POST /v1/stripe-result` for paid report retrieval. Results are released only after Stripe confirms the completed payment and the same input hash. Configure the SaladFinder account as the `STRIPE_SECRET_KEY` Worker secret before activating checkout: `npx wrangler secret put STRIPE_SECRET_KEY`. Stripe remains inactive until that key is configured.

## Stripe checkout API

`POST /v1/stripe-checkout` accepts the same JSON input as the paid x402 endpoint and creates a CAD $0.50 Stripe Checkout Session. After Checkout, submit the exact same input and the returned session ID to `POST /v1/stripe-result`. The report is returned only after Stripe confirms the session is paid, complete, CAD $0.50, and bound to the same input hash. Inputs are not stored.

Set the SaladFinder `STRIPE_SECRET_KEY` Worker secret with `npx wrangler secret put STRIPE_SECRET_KEY` before enabling Checkout. This Stripe connection still requires reauthentication; without the secret, Checkout returns HTTP 503.

## Local development

Run `npm ci`, `npm test`, and `npm run build`. Configure the Worker vars and secrets before deploying with Wrangler. The source was reconstructed from the deployed Worker source map before this maintenance change because no matching local checkout or GitHub repository existed.
