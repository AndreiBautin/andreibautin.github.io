const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { releaseState, checkRelease } = require('./check-portfolio-release.cjs');
const root = path.resolve(__dirname, '..');

test('retained real-backend captures match their accepted source evidence byte for byte', () => {
  for (const [file, hash] of [
    // Accepted hosted 552c84c preview and 131e7c1 control-plane captures.
    ['feature-flags-local.png', '3329344bdc846a509292ea0015a33c19449f75f8d4ed58d91b9831069caeddfc'],
    ['saas-core-local.png', '158b2f89d39f48d4b3f8c7b18047540c566d8ffcf909929986b8252d3cb974b2'],
    ['incident-intelligence-local.png', '174be35b9eb2f0b635f729cf76027cda41b82e40e8eed2349a8b3e0c188d06fa'],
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

test('Incident capture seam accepts only recorded clean local media', () => {
  const { capture } = releaseState(root);
  const media = { path: './images/incident-test.png', commit: 'a'.repeat(40), sha256: 'b'.repeat(64), evidence: 'synthetic test receipt', sourceClean: true };
  assert.equal(capture(media), media);
  for (const changes of [{ sourceClean: false }, { path: 'https://demo.hosting.dev/image.png' }, { path: './images/../../secret.png' }, { evidence: '' }, { commit: '' }, { sha256: '' }]) assert.equal(capture({ ...media, ...changes }), null);
});

test('publication requires all three receipts, not a single working destination', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-release-'));
  try {
    fs.mkdirSync(path.join(temporary, 'dist'));
    const original = fs.readFileSync(path.join(root, 'dist/backend-releases.js'), 'utf8');
    const demo = { url: 'https://demo.hosting.dev/', verifiedAt: '2026-12-10T16:00:00Z', commit: 'a'.repeat(40), evidence: 'synthetic test fixture, not release proof' };
    const catalog = { 'saas-core': { demo, source: null }, 'feature-flags': { demo: null, source: null }, 'incident-intelligence': { demo: null, source: null, capture: null } };
    const writeCatalog = () => fs.writeFileSync(path.join(temporary, 'dist/backend-releases.js'), original.replace('const backendReleases =', 'const stagedBackendReleases =') + '\nconst backendReleases = ' + JSON.stringify(catalog) + ';\n');
    writeCatalog();
    assert.throws(() => checkRelease(temporary), /feature-flags.*incident-intelligence/);
    catalog['feature-flags'].demo = demo;
    catalog['incident-intelligence'].demo = demo;
    writeCatalog();
    assert.throws(() => checkRelease(temporary), /Incident capture/);
    const bytes = Buffer.from('synthetic capture fixture; not implementation evidence');
    fs.mkdirSync(path.join(temporary, 'dist/images'));
    fs.writeFileSync(path.join(temporary, 'dist/images/incident-test.png'), bytes);
    const media = { path: './images/incident-test.png', commit: 'a'.repeat(40), sha256: crypto.createHash('sha256').update(bytes).digest('hex'), evidence: 'synthetic test receipt', sourceClean: true };
    catalog['incident-intelligence'].capture = media;
    writeCatalog();
    assert.doesNotThrow(() => checkRelease(temporary));
    catalog['incident-intelligence'].capture = { ...media, commit: 'b'.repeat(40) };
    writeCatalog();
    assert.throws(() => checkRelease(temporary), /must match the live demo source commit/);
    catalog['incident-intelligence'].capture = { ...media, finalRevisionPending: true };
    writeCatalog();
    assert.throws(() => checkRelease(temporary), /representative Incident capture requires/);
    catalog['incident-intelligence'].capture = media;
    writeCatalog();
    fs.writeFileSync(path.join(temporary, 'dist/images/incident-test.png'), 'changed bytes');
    assert.throws(() => checkRelease(temporary), /capture bytes differ/);
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});
