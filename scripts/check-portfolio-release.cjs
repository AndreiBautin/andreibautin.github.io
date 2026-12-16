const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const scripts = ['dist/index.html', 'dist/script.js', 'dist/hero.js'];
const withdrawnHosts = /(?:saas-core-showcase|feature-flags-showcase|incident-showcase-web)\.onrender\.com/i;
for (const file of scripts) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  assert.doesNotMatch(source, withdrawnHosts, file + ' still links a withdrawn project');
  assert.doesNotMatch(source, /backend-releases\.js|backend-shapes\.js|data-backend-(?:demo|source|preview)/, file + ' still references a withdrawn surface');
}
for (const file of [
  'backend-releases.js', 'backend-shapes.js',
  'images/saas-core-local.png', 'images/feature-flags-local.png', 'images/incident-intelligence-local.png',
]) assert.equal(fs.existsSync(path.join(root, 'dist', file)), false, file);
const nav = html.match(/<nav id="projects"[^>]*>(.+?)<\/nav>/s)?.[1] ?? '';
assert.deepEqual([...nav.matchAll(/data-scene="(\d+)".*?<span>([^<]+)<\/span>/g)].map(m => m.slice(1)), [
  ['1', 'TERRA'], ['2', 'NACRE'], ['3', 'PELAGIC'],
]);
assert.doesNotMatch(html, /project-groups|backend-capture|SaaS Core|Feature Flags|Incident Intelligence/);
console.log('Three original public projects retained; retired cards and destinations absent.');
