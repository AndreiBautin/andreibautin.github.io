const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../dist/hero.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
// Semantic project button -> explicit renderer identity, read from the actual markup.
const rendererFor = new Map([...html.matchAll(/<button data-scene="(\d+)"([^>]*)>/g)].map(([, id, attrs]) => [Number(id), Number(attrs.match(/data-renderer-scene="(\d+)"/)?.[1] ?? NaN)]));

function initialTarget(script, hash, selected) {
  const begin = script.indexOf('  const initialMode =');
  const end = script.indexOf('  uniforms.uArrival', begin);
  assert(begin >= 0 && end > begin);
  const document = { querySelector(selector) {
    if (selector === '#work-panel') return { getAttribute: () => null };
    if (selector.startsWith('[data-renderer-scene]')) return rendererFor.has(selected) ? { dataset: { rendererScene: String(rendererFor.get(selected)) } } : null;
    if (selector.startsWith('[data-scene]')) return { dataset: { scene: String(selected) } };
    throw new Error(`Unexpected renderer lookup ${selector}`);
  } };
  return vm.runInNewContext(script.slice(begin, end) + '\ninitialIndex', { document, location: { hash } });
}

test('late renderer startup picks explicit backend, creative and professional identities', () => {
  for (const [hash, selected, index] of [['#saas-core', 4, 9], ['#feature-flags', 5, 10], ['#incident-intelligence', 6, 11]]) assert.equal(initialTarget(source, hash, selected), index);
  for (const [hash, index] of [['#terra', 1], ['#nacre', 2], ['#construct', 2], ['#pelagic', 3]]) assert.equal(initialTarget(source, hash, index), index);
  for (const [hash, index] of [['#experience', 4], ['#work-replication', 5], ['#work-payments', 6], ['#resume', 7], ['#contact', 8]]) assert.equal(initialTarget(source, hash, 0), index);
  // The selection pressed while graphics loaded wins over the stale hash.
  assert.equal(initialTarget(source, '#saas-core', 6), 11);
  const collision = source.replaceAll('data-renderer-scene', 'data-scene').replace('dataset.rendererScene', 'dataset.scene');
  assert.equal(initialTarget(collision, '#feature-flags', 5), 5, 'the semantic button id really selects an unrelated professional model');
  assert.notEqual(initialTarget(source, '#feature-flags', 5), initialTarget(collision, '#feature-flags', 5));
});

test('project buttons declare the same renderer identity script.js dispatches, never a professional one', () => {
  assert.deepEqual([...rendererFor], [[1, 1], [2, 2], [3, 3], [4, 9], [5, 10], [6, 11]]);
  const script = fs.readFileSync(path.join(__dirname, '../dist/script.js'), 'utf8');
  const table = script.slice(script.indexOf('const projectPresentation = ['), script.indexOf('];', script.indexOf('const projectPresentation = [')));
  const scenes = [...table.matchAll(/scene: (\d+)/g)].map(match => Number(match[1]));
  assert.deepEqual(scenes, [0, 1, 2, 3, 9, 10, 11]);
  for (const [button, renderer] of rendererFor) assert.equal(scenes[button], renderer);
});

// Executes the actual optional-module registry with controlled module results.
async function registry(work, backend, script = source) {
  const begin = script.indexOf('  const place ='), end = script.indexOf('  const renderer =', begin);
  assert(begin > 0 && end > begin);
  const count = 4, shape = tag => ({ tag, positions: new Float32Array(count * 4), colors: new Float32Array(count * 3) });
  const shapes = [0, 1, 2, 3].map(shape);
  const modules = { './work-shapes.js': work, './backend-shapes.js': backend };
  const context = vm.createContext({ Promise, Array, count, shapes, load: specifier => {
    const result = modules[specifier.replace(/\?.*$/, '')];
    return result instanceof Error ? Promise.reject(result) : Promise.resolve(result);
  } });
  await vm.runInContext(`(async () => {${script.slice(begin, end).replaceAll('import(', 'load(')}})()`, context);
  return { shapes, shape };
}

test('optional module failures never renumber or substitute renderer identities', async () => {
  const workList = n => ({ createWorkShapes: () => Array.from({ length: n }, (_, i) => ({ tag: `work${i}`, positions: new Float32Array(16), colors: new Float32Array(12) })) });
  const backendList = n => ({ createBackendShapes: () => Array.from({ length: n }, (_, i) => ({ tag: `backend${i}`, positions: new Float32Array(16), colors: new Float32Array(12) })) });
  const tags = shapes => Array.from({ length: 12 }, (_, i) => shapes[i]?.tag ?? null);
  const all = await registry(workList(5), backendList(3));
  assert.deepEqual(tags(all.shapes), [0, 1, 2, 3, 'work0', 'work1', 'work2', 'work3', 'work4', 'backend0', 'backend1', 'backend2']);
  for (const work of [new Error('offline'), workList(4), { createWorkShapes() { throw new Error('bad'); } }]) {
    const { shapes } = await registry(work, backendList(3));
    assert.deepEqual(tags(shapes), [0, 1, 2, 3, null, null, null, null, null, 'backend0', 'backend1', 'backend2']);
  }
  for (const backend of [new Error('offline'), backendList(2), { createBackendShapes: () => [{ positions: new Float32Array(8), colors: new Float32Array(12) }, {}, {}] }]) {
    const { shapes } = await registry(workList(5), backend);
    assert.deepEqual(tags(shapes).slice(9), [null, null, null], 'a missing backend module leaves its own slots empty');
    assert.equal(shapes[4].tag, 'work0');
  }
  // The append this replaced would put a backend model in a professional slot.
  const appended = source.replace('place(9, backend.value.createBackendShapes(count), 3)', 'shapes.push(...backend.value.createBackendShapes(count))');
  assert.notEqual(appended, source);
  const { shapes } = await registry(new Error('offline'), backendList(3), appended);
  assert.equal(shapes[4].tag, 'backend0', 'the mutation really collides');
});

test('a requested identity without a target marks the honest fallback instead of keeping a model', () => {
  const begin = source.indexOf('  function markModel('), end = source.indexOf("  addEventListener('portfolio:scene'", begin);
  const classes = new Set(), status = { textContent: '' };
  const context = vm.createContext({ Number, status, shapes: [{}, {}, {}, {}, , , , , , {}, , {}], document: { body: { classList: { toggle(name, on) { if (on) classes.add(name); else classes.delete(name); }, contains: name => classes.has(name) } } } });
  vm.runInContext(source.slice(begin, end), context);
  context.markModel(10); assert(classes.has('model-unavailable')); assert.match(status.textContent, /Model unavailable.*links remain/);
  context.markModel(9); assert(!classes.has('model-unavailable')); assert.equal(status.textContent, '');
  context.markModel(5); assert(classes.has('model-unavailable'), 'a missing professional target is not covered by another model');
  classes.add('field-unavailable'); status.textContent = 'Graphics paused. Project links remain available.';
  context.markModel(1); assert.equal(status.textContent, 'Graphics paused. Project links remain available.', 'a context-loss message is preserved');
});
