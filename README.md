# Container Image Release Check

[![x402 Doctor trust](https://x402-doctor.fizzl.eu/badge.svg?url=https%3A%2F%2Fcontainer-image-release-check.defcronyke.workers.dev%2Fv1%2Fcompare)](https://x402-doctor.fizzl.eu/trust?url=https%3A%2F%2Fcontainer-image-release-check.defcronyke.workers.dev%2Fv1%2Fcompare)

This Worker compare OCI or Docker image indexes. Its paid endpoint uses x402 V2 at `/v1/compare` or `/v1/reconcile`, priced at 0.04 USDC on Base. `/payments` lists ETH/EVM, Bitcoin, Interac e-Transfer, and PayPal payment arrangements. Manual transfers require an agreed chain, asset, and amount before payment and are not automatically verified or credited to API requests.

Stripe checkout is not configured. Connect the SaladFinder Stripe account and add an appropriate secret before offering Stripe checkout.

## Local development

Run `npm ci`, `npm test`, and `npm run build`. Configure the Worker vars and secrets before deploying with Wrangler. The source was reconstructed from the deployed Worker source map before this maintenance change because no matching local checkout or GitHub repository existed.
