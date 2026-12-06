const IMAGE = new Set([
  'application/vnd.oci.image.manifest.v1+json',
  'application/vnd.docker.distribution.manifest.v2+json',
]);
const NAME = '[a-z0-9][a-z0-9._-]{0,31}';
const NAME_PATTERN = new RegExp(`^${NAME}$`);
const PLATFORM = new RegExp(`^${NAME}/${NAME}(?:/${NAME})?(?:@[0-9.]{1,40})?$`);
const DIGEST = /^sha256:[0-9a-f]{64}$/;

function platformKey(key) {
  return key.replace(/^([^/]+\/arm64)\/v8(?=@|$)/, '$1');
}

function inventory(index, label) {
  if (index?.schemaVersion !== 2 || !Array.isArray(index.manifests) || index.manifests.length > 256) {
    throw new Error(`${label} must be a schemaVersion 2 image index with at most 256 descriptors.`);
  }
  const platforms = new Map();
  let attestations = 0;
  let unresolved = 0;
  for (const descriptor of index.manifests) {
    if (!descriptor || typeof descriptor !== 'object' || !DIGEST.test(descriptor.digest ?? '')) {
      throw new Error(`${label} descriptors must include a valid SHA-256 digest.`);
    }
    if (descriptor.annotations?.['vnd.docker.reference.type'] === 'attestation-manifest') {
      attestations++;
      continue;
    }
    const { os, architecture, variant, 'os.version': version } = descriptor.platform ?? {};
    if (!IMAGE.has(descriptor.mediaType) || !os || !architecture || os === 'unknown' || architecture === 'unknown') {
      unresolved++;
      continue;
    }
    if ([os, architecture, ...(variant === undefined ? [] : [variant])].some(part =>
      typeof part !== 'string' || !NAME_PATTERN.test(part)) ||
      (version !== undefined && (typeof version !== 'string' || !/^[0-9.]{1,40}$/.test(version)))) {
      throw new Error(`${label} has an unsupported platform identifier.`);
    }
    const key = platformKey([os, architecture, variant].filter(Boolean).join('/') + (version ? `@${version}` : ''));
    const digests = platforms.get(key) ?? [];
    digests.push(descriptor.digest);
    platforms.set(key, digests);
  }
  return { platforms, attestations, unresolved };
}

export function compareIndexes({ baseline, candidate, required_platforms = [] } = {}) {
  if (!Array.isArray(required_platforms) || required_platforms.length > 100 ||
      required_platforms.some(key => typeof key !== 'string' || !PLATFORM.test(key))) {
    throw new Error('Provide at most 100 required platforms using os/architecture[/variant][@os.version].');
  }
  const before = inventory(baseline, 'baseline');
  const after = inventory(candidate, 'candidate');
  const added = [], removed = [], digest_changes = [], ambiguous = [];
  for (const key of [...new Set([...before.platforms.keys(), ...after.platforms.keys()])].sort()) {
    const previous = before.platforms.get(key) ?? [];
    const current = after.platforms.get(key) ?? [];
    if (previous.length > 1 || current.length > 1) ambiguous.push(key);
    if (!previous.length) added.push(key);
    else if (!current.length) removed.push(key);
    else if (previous.length === 1 && current.length === 1 && previous[0] !== current[0]) {
      digest_changes.push({ platform: key, before: previous[0], after: current[0] });
    }
  }
  const missing_required = [...new Set(required_platforms.map(platformKey))]
    .filter(key => !after.platforms.has(key)).sort();
  return {
    ready: after.platforms.size > 0 && !removed.length && !missing_required.length &&
      !ambiguous.length && !before.unresolved && !after.unresolved,
    added, removed, missing_required, digest_changes, ambiguous,
    descriptors: {
      baseline: { attestations: before.attestations, unresolved: before.unresolved },
      candidate: { attestations: after.attestations, unresolved: after.unresolved },
    },
  };
}

const image = (architecture, digit) => ({
  mediaType: 'application/vnd.oci.image.manifest.v1+json',
  digest: `sha256:${digit.repeat(64)}`, size: 780, platform: { os: 'linux', architecture },
});
export const example = {
  baseline: { schemaVersion: 2, manifests: [image('amd64', 'a'), image('arm64', 'b')] },
  candidate: { schemaVersion: 2, manifests: [image('amd64', 'c')] },
  required_platforms: ['linux/amd64', 'linux/arm64'],
};
