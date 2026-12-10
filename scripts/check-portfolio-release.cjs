// This is a publication gate, separate from verify: an unpublished draft must
// remain testable while deployment is held for actual live acceptance.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
function releaseState(root) {
  return vm.runInNewContext(fs.readFileSync(path.join(root, 'dist/backend-releases.js'), 'utf8') + '\n({ releases: backendReleases, destination: acceptedBackendDestination })', { URL });
}
function checkRelease(root) {
  const { releases, destination } = releaseState(root);
  const pending = ['saas-core', 'feature-flags', 'incident-intelligence'].filter(key => !destination(releases[key]?.demo));
  if (pending.length) throw new Error(`Publication held: actual live acceptance data missing for ${pending.join(', ')}`);
  for (const [key, value] of Object.entries(releases)) {
    if (value.source && !destination(value.source, true)) throw new Error(`${key}: source visibility must be verified public or left unavailable`);
  }
}
module.exports = { releaseState, checkRelease };
if (require.main === module) {
  try { checkRelease(path.resolve(__dirname, '..')); console.log('Backend live acceptance data complete; run live URL acceptance before release.'); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
