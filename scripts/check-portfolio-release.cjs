// This is a publication gate, separate from verify: an unpublished draft must
// remain testable while deployment is held for actual live acceptance.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
function releaseState(root) {
  return vm.runInNewContext(fs.readFileSync(path.join(root, 'dist/backend-releases.js'), 'utf8') + '\n({ releases: backendReleases, destination: acceptedBackendDestination, capture: acceptedBackendCapture })', { URL });
}
function checkRelease(root) {
  const { releases, destination, capture } = releaseState(root);
  const pending = ['saas-core', 'feature-flags', 'incident-intelligence'].filter(key => !destination(releases[key]?.demo));
  if (pending.length) throw new Error(`Publication held: actual live acceptance data missing for ${pending.join(', ')}`);
  const incidentCapture = capture(releases['incident-intelligence']?.capture);
  if (!incidentCapture || incidentCapture.commit !== releases['incident-intelligence'].demo.commit) throw new Error('Publication held: accepted clean-head Incident capture must match the live demo source commit');
  if (incidentCapture.finalRevisionPending) throw new Error('Publication held: representative Incident capture requires final revision reconciliation');
  const image = fs.readFileSync(path.join(root, 'dist', incidentCapture.path));
  if (crypto.createHash('sha256').update(image).digest('hex') !== incidentCapture.sha256) throw new Error('Publication held: Incident capture bytes differ from acceptance evidence');
  for (const [key, value] of Object.entries(releases)) {
    if (value.source && !destination(value.source, true)) throw new Error(`${key}: source visibility must be verified public or left unavailable`);
  }
}
module.exports = { releaseState, checkRelease };
if (require.main === module) {
  try { checkRelease(path.resolve(__dirname, '..')); console.log('Backend live acceptance data complete; run live URL acceptance before release.'); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
