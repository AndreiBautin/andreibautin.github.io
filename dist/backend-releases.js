// LOCAL UNPUBLISHED staging. Destinations require final live acceptance receipts;
// captures require actual clean-source real-backend browser acceptance evidence.
// demo: { url, commit, verifiedAt, evidence }; source: { url, verifiedAt }.
// null is intentional: local browser acceptance is not a live deployment.
const backendReleases = Object.freeze({
  'saas-core': Object.freeze({ demo: Object.freeze({
    url: 'https://saas-core-showcase.onrender.com/',
    commit: 'dc4475a22792776aa344d7c37233f1d1740c826d',
    verifiedAt: '2026-12-11T00:26:54.301Z',
    evidence: 'saas-control-plane-release/acceptance-receipt.json',
    notice: 'Private, temporary sandbox. A sleeping demo may take about a minute to start.',
  }), source: null, capture: Object.freeze({
    path: './images/saas-core-local.png',
    kind: 'hosted-https',
    commit: 'dc4475a22792776aa344d7c37233f1d1740c826d',
    sha256: '4d73ad7fb200745e224c9adfde0db64c15fc7b7866fb01e938c97b912de2abd1',
    evidence: 'saas-control-plane-release/evidence/saas-hosted-1796948707008/manifest.json',
    sourceClean: true,
    width: 1280,
    height: 800,
    finalRevisionPending: false,
  }) }),
  'feature-flags': Object.freeze({ demo: Object.freeze({
    url: 'https://feature-flags-showcase.onrender.com/',
    commit: 'ad1376bf2ef0ad37ae4a07bd8dd6366c5adb592f',
    verifiedAt: '2026-12-10T19:34:49.021Z',
    evidence: 'feature-flags-hosted-acceptance-receipt.json',
    notice: 'Private, temporary sandbox. A sleeping demo may take about a minute to start.',
  }), source: null, capture: Object.freeze({
    path: './images/feature-flags-local.png',
    kind: 'hosted-https',
    commit: 'ad1376bf2ef0ad37ae4a07bd8dd6366c5adb592f',
    sha256: '44406c51bf7bcfa2e681732fac2a0f651d276954c7688d484076825940503b5b',
    evidence: 'feature-flags-hosted-ad1376b/manifest.json',
    sourceClean: true,
    width: 1280,
    height: 800,
    finalRevisionPending: false,
  }) }),
  'incident-intelligence': Object.freeze({ demo: Object.freeze({
    url: 'https://incident-showcase-web.onrender.com/dashboard',
    commit: '1eb537d7141a6f66d58182aff69af76694a192ea',
    verifiedAt: '2026-12-10T20:06:47.732Z',
    evidence: 'incident-hosted-ready-media-1796933204159/manifest.json',
    notice: 'Read-only synthetic stream. A sleeping demo may take about a minute to start.',
  }), source: null, capture: Object.freeze({
    path: './images/incident-intelligence-local.png',
    kind: 'hosted-https',
    commit: '1eb537d7141a6f66d58182aff69af76694a192ea',
    sha256: '174be35b9eb2f0b635f729cf76027cda41b82e40e8eed2349a8b3e0c188d06fa',
    evidence: 'incident-hosted-ready-media-1796933204159/manifest.json',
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
