const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../dist/hero.js'), 'utf8');

function initialTarget(script, hash, selected) {
  const begin = script.indexOf('  const initialMode =');
  const end = script.indexOf('  uniforms.uArrival', begin);
  assert(begin >= 0 && end > begin);
  const document = { querySelector(selector) {
    if (selector === '#work-panel') return { getAttribute: () => null };
    if (selector.startsWith('[data-renderer-scene]')) return selected <= 3 ? { dataset: { rendererScene: String(selected) } } : null;
    if (selector.startsWith('[data-scene]')) return { dataset: { scene: String(selected) } };
    throw new Error(`Unexpected renderer lookup ${selector}`);
  } };
  return vm.runInNewContext(script.slice(begin, end) + '\ninitialIndex', { document, location: { hash } });
}

test('late renderer startup uses only explicit creative targets and preserves professional routes', () => {
  for (const [hash, selected] of [['#saas-core', 4], ['#feature-flags', 5], ['#incident-intelligence', 6]]) assert.equal(initialTarget(source, hash, selected), 0);
  for (const [hash, index] of [['#terra', 1], ['#nacre', 2], ['#construct', 2], ['#pelagic', 3]]) assert.equal(initialTarget(source, hash, index), index);
  for (const [hash, index] of [['#experience', 4], ['#work-replication', 5], ['#work-payments', 6], ['#resume', 7], ['#contact', 8]]) assert.equal(initialTarget(source, hash, 0), index);
  const collision = source.replaceAll('data-renderer-scene', 'data-scene').replace('dataset.rendererScene', 'dataset.scene');
  assert.equal(initialTarget(collision, '#feature-flags', 5), 5, 'the original coupling really selects an unrelated professional model');
  assert.notEqual(initialTarget(source, '#feature-flags', 5), initialTarget(collision, '#feature-flags', 5));
});

test('only creative project buttons declare renderer identities in the actual markup', () => {
  const html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
  const selectors = [...html.matchAll(/<button data-scene="(\d+)"([^>]*)>/g)];
  assert.equal(selectors.length, 6);
  for (const [, id, attrs] of selectors) {
    if (Number(id) <= 3) assert(attrs.includes(`data-renderer-scene="${id}"`));
    else assert(!attrs.includes('data-renderer-scene'));
  }
});
