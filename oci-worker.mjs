import { createProductWorker } from './product-worker.mjs';
import { compareIndexes, example } from './oci.mjs';
import releaseGate from './oci-release-gate.sh';

const indexSchema = {
  type: 'object', required: ['schemaVersion', 'manifests'],
  properties: {
    schemaVersion: { type: 'integer', const: 2 },
    manifests: { type: 'array', maxItems: 256, items: {
      type: 'object', required: ['digest', 'mediaType'],
      properties: {
        digest: { type: 'string', pattern: '^sha256:[0-9a-f]{64}$' },
        mediaType: { type: 'string' },
        platform: { type: 'object' },
      },
    }},
  },
};

const app = createProductWorker({
  operationId: 'compare_container_indexes',
  name: 'Container Image Release Check',
  path: '/v1/compare',
  description: 'Compare two OCI or Docker image indexes. Find lost platforms, ambiguous descriptors and platform digest changes before promotion.',
  price: '0.04',
  example,
  schema: { type: 'object', required: ['baseline', 'candidate'], properties: {
    baseline: indexSchema, candidate: indexSchema,
    required_platforms: { type: 'array', items: { type: 'string' }, maxItems: 100 },
  }},
  run: compareIndexes,
  guide: [
    { href: '/ci/release-gate.sh', label: 'Download the CI release gate' },
    { href: 'https://github.com/defcron/release-data-qa-mcp/tree/main/actions/container-release-check',
      label: 'Use the release check in GitHub Actions' },
  ],
  review: { href: '/team-review', label: 'Book a C$1,000 release review' },
  verificationReceipt: 'https://lumierepaycheck.org/v1/test-receipts?id=rcpt_f07a6816b0e44ffb8947&url=https%3A%2F%2Fcontainer-image-release-check.defcronyke.workers.dev%2Fv1%2Fcompare',
  privacy: 'Submit raw image indexes from your CI pipeline. The check makes no registry calls and stores no indexes.',
});

app.get('/ci/release-gate.sh', c => c.text(releaseGate, 200, {
  'Content-Disposition': 'attachment; filename="oci-release-gate.sh"',
}));

const reviewSubject = encodeURIComponent('Container release review');
const reviewBrief = encodeURIComponent([
  'Review type (image indexes or ARM64 runtime): ',
  'Release date: ',
  'Public project or release link: ',
  'Required platforms or health check: ',
].join('\r\n'));

app.get('/team-review', c => c.html(`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Container Release Review</title>
<style>body { max-width: 46rem; margin: 3rem auto; padding: 0 1.25rem; font: 1rem/1.55 system-ui; }</style>
<main>
  <h1>Container Release Review</h1>
  <p><strong>C$1,000 fixed fee</strong> for one independent review before you promote a release.</p>
  <h2>Choose a review</h2>
  <ul>
    <li><strong>Image indexes.</strong> Compare a baseline and a candidate against your required platforms. You receive a Markdown report, a promotion recommendation, a CI command for your platform policy, and one recheck on a replacement candidate submitted within five business days.</li>
    <li><strong>ARM64 runtime.</strong> Run one agreed health check for a digest-pinned release in an approved Linux ARM64 test environment. You receive the image digests, commands, and readiness evidence. We confirm that the runtime and image access meet your acceptance criteria before booking.</li>
  </ul>
  <p>In a replay of a Prometheus Operator release incident, the index check flagged four lost architectures and duplicate AMD64 descriptors from the two published image indexes. <a href="https://gist.github.com/defcron/65313f54e55806bc65b6988d998e86c9">See the sample report</a>.</p>
  <h2>Book a review</h2>
  <p>Email Jeremy with your review type, release date, and acceptance criteria. A public release link is enough to start the conversation. We’ll agree on scope, payment, and a channel for any private inputs before you send them.</p>
  <p>Payment is due before work begins. Delivery is within two business days of receiving payment and the agreed files or test access.</p>
  <p><a href="mailto:jeremy@jeremycarter.ca?subject=${reviewSubject}&amp;body=${reviewBrief}">Email Jeremy to book</a> · <a href="/example">See the automated check example</a></p>
  <h2>Order an image-index review with USDC</h2>
  <p>The WURK checkout is 800 USDC including its platform fee. WURK holds the order funds and releases payment after you approve the report. Use email to arrange an ARM64 runtime review and confirm access.</p>
  <p><a href="https://wurk.fun/store/3f7bb1b8-f7d9-4de2-8c2c-653363b2680a">Order the image-index review on WURK</a></p>
</main>
</html>`));

export default app;
