// LOCAL UNPUBLISHED staging. Fill only from final live acceptance receipts.
// demo: { url, commit, verifiedAt, evidence }; source: { url, verifiedAt }.
// null is intentional: local browser acceptance is not a live deployment.
const backendReleases = Object.freeze({
  'saas-core': Object.freeze({ demo: null, source: null }),
  'feature-flags': Object.freeze({ demo: null, source: null }),
  'incident-intelligence': Object.freeze({ demo: null, source: null }),
});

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
