// Verified destinations retain their actual live acceptance receipts;
// captures require actual clean-source real-backend browser acceptance evidence.
// demo: { url, commit, verifiedAt, evidence }; source: { url, verifiedAt }.
// null is intentional: local browser acceptance is not a live deployment.
const backendReleases = Object.freeze({
  'saas-core': Object.freeze({ demo: Object.freeze({
    url: 'https://saas-core-showcase.onrender.com/',
    commit: '131e7c1fd372ba7a40d87d6f4a61e66422e938bd',
    verifiedAt: '2026-12-11T15:22:27.551Z',
    evidence: 'saas-ui-polish-release/completion.json',
    notice: 'Private, temporary sandbox. A sleeping demo may take about a minute to start.',
  }), source: null, capture: Object.freeze({
    path: './images/saas-core-local.png',
    kind: 'hosted-https',
    commit: '131e7c1fd372ba7a40d87d6f4a61e66422e938bd',
    sha256: '158b2f89d39f48d4b3f8c7b18047540c566d8ffcf909929986b8252d3cb974b2',
    evidence: 'saas-ui-polish-release/evidence/saas-hosted-1797002463242/manifest.json',
    sourceClean: true,
    width: 1280,
    height: 800,
    finalRevisionPending: false,
  }) }),
  'feature-flags': Object.freeze({ demo: Object.freeze({
    url: 'https://feature-flags-showcase.onrender.com/',
    commit: '552c84c4a37e4b0119bfde53b357f2bd0f34da41',
    verifiedAt: '2026-12-11T16:43:41.865Z',
    evidence: 'feature-flags-rollout-field-release/completion.json',
    notice: 'Private, temporary sandbox. A sleeping demo may take about a minute to start.',
  }), source: null, capture: Object.freeze({
    path: './images/feature-flags-local.png',
    kind: 'hosted-https',
    commit: '552c84c4a37e4b0119bfde53b357f2bd0f34da41',
    sha256: '3329344bdc846a509292ea0015a33c19449f75f8d4ed58d91b9831069caeddfc',
    evidence: 'feature-flags-rollout-field-release/evidence/hosted-1797007368188/manifest.json',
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
