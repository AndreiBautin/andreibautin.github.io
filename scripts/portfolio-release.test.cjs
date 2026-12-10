const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { releaseState, checkRelease } = require('./check-portfolio-release.cjs');
const root = path.resolve(__dirname, '..');

test('retained local captures match their accepted source evidence byte for byte', () => {
  for (const [file, hash] of [
    ['feature-flags-local.png', '44406c51bf7bcfa2e681732fac2a0f651d276954c7688d484076825940503b5b'],
    ['saas-core-local.png', '313f3108fa1827975fd538c989ebe865f458b2077546b3253d2ec4e7d8897043'],
  ]) {
    const bytes = fs.readFileSync(path.join(root, 'dist/images', file));
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), hash, 'reconcile new captures with actual acceptance provenance');
  }
});

test('publication refuses an incomplete catalog and CI gates the artifact before upload', () => {
  const { releases, destination } = releaseState(root);
  if (Object.values(releases).some(value => !destination(value.demo))) assert.throws(() => checkRelease(root), /Publication held/);
  else assert.doesNotThrow(() => checkRelease(root));
  const workflow = fs.readFileSync(path.join(root, '.github/workflows/pages.yml'), 'utf8');
  assert(workflow.indexOf('node scripts/check-portfolio-release.cjs') < workflow.indexOf('actions/upload-pages-artifact@'));
});

test('destination seam rejects previews, unverified links, credentials and private source claims', () => {
  const { destination } = releaseState(root);
  const accepted = { url: 'https://demo.hosting.dev/', verifiedAt: '2026-12-10T16:00:00Z', commit: 'a'.repeat(40), evidence: 'final live receipt' };
  assert.equal(destination(accepted), accepted.url);
  for (const url of ['http://demo.hosting.dev/', 'https://127.0.0.1/', 'https://localhost/', 'https://demo.local/', 'https://demo.test/', 'https://demo.ts.net/', 'https://example.com/', 'https://user:secret@demo.hosting.dev/', 'https://demo.hosting.dev:4357/']) assert.equal(destination({ ...accepted, url }), null, url);
  for (const field of ['verifiedAt', 'commit', 'evidence']) assert.equal(destination({ ...accepted, [field]: '' }), null, field);
  assert.equal(destination({ url: 'https://github.com/Owner/Project', verifiedAt: accepted.verifiedAt }, true), 'https://github.com/Owner/Project');
  assert.equal(destination({ url: 'https://github.com/Owner/Project' }, true), null);
});

test('publication requires all three receipts, not a single working destination', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-release-'));
  try {
    fs.mkdirSync(path.join(temporary, 'dist'));
    const original = fs.readFileSync(path.join(root, 'dist/backend-releases.js'), 'utf8');
    const demo = JSON.stringify({ url: 'https://demo.hosting.dev/', verifiedAt: '2026-12-10T16:00:00Z', commit: 'a'.repeat(40), evidence: 'synthetic test fixture, not release proof' });
    fs.writeFileSync(path.join(temporary, 'dist/backend-releases.js'), original.replace('demo: null', `demo: ${demo}`));
    assert.throws(() => checkRelease(temporary), /feature-flags.*incident-intelligence/);
    fs.writeFileSync(path.join(temporary, 'dist/backend-releases.js'), original.replaceAll('demo: null', `demo: ${demo}`));
    assert.doesNotThrow(() => checkRelease(temporary));
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});
