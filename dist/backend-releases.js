// LOCAL UNPUBLISHED staging. Destinations require final live acceptance receipts;
// captures require actual clean-source local browser acceptance evidence.
// demo: { url, commit, verifiedAt, evidence }; source: { url, verifiedAt }.
// null is intentional: local browser acceptance is not a live deployment.
const backendReleases = Object.freeze({
  'saas-core': Object.freeze({ demo: null, source: null }),
  'feature-flags': Object.freeze({ demo: null, source: null }),
  'incident-intelligence': Object.freeze({ demo: null, source: null, capture: Object.freeze({
    path: './images/incident-intelligence-local.png',
    commit: '1eb537d7141a6f66d58182aff69af76694a192ea',
    sha256: '1bbd78a51074b21ef057df51756e27efaf4d8472edc466c35bb4c57d3bafe1ad',
    evidence: 'incident-final-1eb537d7141a6f66d58182aff69af76694a192ea/manifest.json',
    sourceClean: true,
    width: 1520,
    height: 1000,
    finalRevisionPending: false,
  }) }),
});

// Representative accepted local media can be staged with finalRevisionPending.
// Final publication requires owner reconciliation with the final demo revision.
// capture: { path: './images/name.png', commit, sha256, evidence, sourceClean: true }.
// No capture is loaded from a remote URL or inferred from a deployment claim.
function acceptedBackendCapture(value) {
  return value && /^\.\/images\/[a-z0-9-]+\.(?:png|webp|jpg)$/.test(value.path ?? '') && /^[a-f0-9]{40}$/.test(value.commit ?? '') && /^[a-f0-9]{64}$/.test(value.sha256 ?? '') && typeof value.evidence === 'string' && value.evidence.trim() && value.sourceClean === true ? value : null;
}

function acceptedBackendDestination(value, source = false) {
  if (!value || typeof value.url !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(value.verifiedAt ?? '') || !Number.isFinite(Date.parse(value.verifiedAt))) return null;
  if (!source && (!/^[a-f0-9]{40}$/.test(value.commit ?? '') || typeof value.evidence !== 'string' || !value.evidence.trim())) return null;
  try {
    const url = new URL(value.url);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash) return null;
    // Public DNS destinations only; never a LAN, local preview or IP literal.
    if (!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(url.hostname) || /(?:^|\.)(?:localhost|local|internal|test|invalid|example|lan|home|ts\.net)$/.test(url.hostname) || /(?:^|\.)example\.(?:com|net|org)$/.test(url.hostname)) return null;
    if (source && (url.hostname !== 'github.com' || !/^\/[\w-]+\/[\w.-]+\/?$/.test(url.pathname))) return null;
    return url.href;
  } catch { return null; }
}
