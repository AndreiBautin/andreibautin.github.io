// The three backend presentation models: bounded, deterministic, distinct, and
// actually shaped like their approved concepts rather than any point cloud.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '../dist', file), 'utf8');
const load = async file => {
  const module = new vm.SourceTextModule(read(file));
  await module.link(() => { throw new Error('Geometry cannot import runtime modules'); });
  await module.evaluate();
  return module.namespace;
};
let backend, work, creative;
test.before(async () => { [backend, work, creative] = await Promise.all(['backend-shapes.js', 'work-shapes.js', 'particle-shapes.js'].map(load)); });

// The inverse of the factory pose, so each assertion reads the authored layout.
function local(scene, shape, i) {
  const [yaw, pitch] = backend.BACKEND_POSES[scene], cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const [x, y, z] = shape.positions.subarray(i * 4, i * 4 + 3), ly = y * cp + z * sp, rz = -y * sp + z * cp;
  return [x * cy - rz * sy, ly, x * sy + rz * cy];
}

test('three backend scenes stay finite, tagged and inside the stage at phone, desktop and maximum counts', () => {
  for (const count of [18000, 42000, 60000]) {
    const scenes = backend.createBackendShapes(count);
    assert.equal(scenes.length, 3);
    for (const shape of scenes) {
      assert(shape.positions instanceof Float32Array && shape.colors instanceof Float32Array);
      assert.equal(shape.positions.length, count * 4); assert.equal(shape.colors.length, count * 3);
      const tags = new Set();
      for (let i = 0; i < count; i++) {
        for (let k = 0; k < 3; k++) assert(Number.isFinite(shape.positions[i * 4 + k]) && Math.abs(shape.positions[i * 4 + k]) <= backend.BACKEND_LIMITS[k]);
        tags.add(shape.positions[i * 4 + 3]);
        for (let k = 0; k < 3; k++) assert(shape.colors[i * 3 + k] >= 0 && shape.colors[i * 3 + k] <= 1);
      }
      assert.deepEqual([...tags].sort(), [0, 1, 2], 'structure, moving packets and fine connections all present');
    }
  }
});

test('backend scenes are deterministic, seed-sensitive, and distinct from every other model', () => {
  const first = backend.createBackendShapes(600);
  assert.deepEqual(first, backend.createBackendShapes(600, 97));
  assert.notDeepEqual(first, backend.createBackendShapes(600, 98));
  const others = [...creative.createShapes(600), ...work.createWorkShapes(600)];
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) assert.notDeepEqual(first[i].positions, first[j].positions);
    for (const other of others) assert.notDeepEqual(first[i].positions, other.positions);
  }
  for (const count of [0, -1, 60001, NaN, Infinity, 1.5]) assert.throws(() => backend.createBackendShapes(count), RangeError);
  for (const seed of [null, '97', 97.5, NaN]) assert.throws(() => backend.createBackendShapes(100, seed), TypeError);
});

test('adaptive draw-range prefixes keep every backend motif in proportion', () => {
  for (const shape of backend.createBackendShapes(42000)) {
    const share = n => { const tally = [0, 0, 0]; for (let i = 0; i < n; i++) tally[shape.positions[i * 4 + 3]]++; return tally.map(v => v / n); };
    const whole = share(42000), prefix = share(18000);
    whole.forEach((value, tag) => assert(Math.abs(value - prefix[tag]) < .02, `tag ${tag} prefix share drifted`));
  }
});

test('SaaS Core separates two tenant islands with a boundary only the permission gate pierces', () => {
  const count = 24000, shape = backend.createBackendShapes(count)[0];
  let left = 0, right = 0, gap = 0, gate = 0, boundaryInHole = 0, ledger = 0;
  for (let i = 0; i < count; i++) {
    const [x, y, z] = local(0, shape, i), tag = shape.positions[i * 4 + 3];
    if (tag === 0 && x < -1.55) left++;
    if (tag === 0 && x > 1.55) right++;
    if (tag === 0 && Math.abs(x) > 1.12 && Math.abs(x) < 1.55) gap++;
    if (tag === 0 && Math.abs(x) < .2 && Math.hypot(y - .3, z) > .4 && Math.hypot(y - .3, z) < 1.12) gate++;
    if (tag === 2 && Math.hypot(y - .3, z) < 1.1) boundaryInHole++;
    if (tag === 0 && y < -1.75) ledger++;
  }
  assert(left > count * .15 && right > count * .15 && Math.abs(left - right) < count * .03, 'two comparable tenant islands');
  assert.equal(gap, 0, 'clear negative space separates each island from the gate');
  assert(gate > count * .08, 'a distinct permission gate sits in the boundary');
  assert.equal(boundaryInHole, 0, 'the policy boundary is open only at the gate');
  assert(ledger > count * .05, 'a receipt ledger terminates the path');
});

test('Feature Flags forms 48 beacons with tall and flat pillars, two layers and a release gate', () => {
  const count = 42000, shape = backend.createBackendShapes(count)[1], tops = new Map(), layers = { ground: 0, draft: 0 };
  let gate = 0;
  for (let i = 0; i < count; i++) {
    const [x, y, z] = local(1, shape, i), tag = shape.positions[i * 4 + 3];
    if (tag === 2) { if (Math.abs(y + 1.3) < .05) layers.ground++; if (Math.abs(y - 1.2) < .05) layers.draft++; }
    if (tag === 0 && x < -3) gate++;
    // Amber draft markers and their drop lines are not pillars.
    if (tag !== 0 || y > .9 || x < -2.9 || shape.colors[i * 3] > shape.colors[i * 3 + 1]) continue;
    const column = Math.round(x / .7 + 3.5), row = Math.round(z / .62 + 2.5);
    if (Math.abs((column - 3.5) * .7 - x) > .2 || Math.abs((row - 2.5) * .62 - z) > .2) continue;
    const key = row * 8 + column; tops.set(key, Math.max(tops.get(key) ?? -9, y));
  }
  assert.equal(tops.size, 48, 'every beacon in the 8 x 6 field is present');
  const tall = [...tops.values()].filter(top => top > -.6).length;
  assert(tall >= 18 && tall <= 38, `${tall} tall pillars: both enabled and flat users must read`);
  assert(layers.ground > count * .08 && layers.draft > count * .06, 'published and draft layers are both drawn');
  assert(gate > count * .06, 'a release gate stands at the field edge');
});

test('Incident Intelligence converges layered trails into an elongated crystal that branches to evidence', () => {
  const count = 42000, shape = backend.createBackendShapes(count)[2], depths = new Set(), cards = new Set();
  const centers = [2.05, 1.25, .42, -.42, -1.25, -2.05];
  let apex = 0, equator = 0, between = 0;
  for (let i = 0; i < count; i++) {
    const [x, y, z] = local(2, shape, i), tag = shape.positions[i * 4 + 3];
    if (tag === 2 && x < -3.55) depths.add(Math.round(z * 4));
    if (tag === 0 && Math.abs(x) < 1 && Math.abs(z) < 1 && Math.abs(y) < 1.4) { apex = Math.max(apex, Math.abs(y)); equator = Math.max(equator, Math.hypot(x, z)); }
    if (tag === 0 && x > 2.4) {
      const nearest = centers.reduce((best, center, j) => Math.abs(y - center) < Math.abs(y - centers[best]) ? j : best, 0);
      if (Math.abs(y - centers[nearest]) < .3) cards.add(nearest); else between++;
    }
  }
  assert(depths.size >= 5, 'timeline trails start on separate depth layers');
  assert(apex / equator > 1.35, 'the core is a faceted bipyramid, not another sphere');
  assert.equal(cards.size, 6, 'six evidence records fan out from the core');
  assert.equal(between, 0, 'evidence records stay separate');
});

test('actual backend extents, plus idle sway, stay inside the real resize framing on phones and desktops', () => {
  const hero = read('hero.js'), begin = hero.indexOf('  function resize()'), end = hero.indexOf('  function change(', begin);
  // Every actual point, each grown by .25 toward the viewer and outward for flow.
  const points = backend.createBackendShapes(6000).flatMap(shape => Array.from({ length: 6000 }, (_, i) => [0, 1, 2].map(k => k < 2 ? Math.abs(shape.positions[i * 4 + k]) + .25 : shape.positions[i * 4 + k] + .25)));
  for (const [width, height, viewportHeight = height] of [[320, 328, 568], [375, 427, 667], [390, 604, 844], [430, 692, 932], [844, 246, 390], [568, 176, 320], [1024, 1366], [1280, 800], [1920, 1080]]) {
    const camera = { aspect: 1, position: { z: 15, set(_x, _y, z) { this.z = z; } }, updateProjectionMatrix() {} };
    const uniforms = Object.fromEntries(['uRatio', 'uMobile', 'uNameScale', 'uShapeScale', 'uY', 'uPresentation'].map(key => [key, { value: 0 }]));
    const context = vm.createContext({ Math, innerWidth: width, innerHeight: viewportHeight, canvas: { clientWidth: width, clientHeight: height }, camera, uniforms, renderer: { setSize() {}, getPixelRatio() { return 1; } }, render() {} });
    vm.runInContext(hero.slice(begin, end), context); context.resize();
    const compact = uniforms.uMobile.value, scale = (compact ? uniforms.uShapeScale.value : 1) * uniforms.uPresentation.value;
    for (const [x, y, z] of points) {
      const halfHeight = (camera.position.z - z * scale) * Math.tan(42 * Math.PI / 360);
      assert((x * scale + (compact ? 0 : 1.4)) / (halfHeight * camera.aspect) < 1, `${width}x${height}: clipped horizontally`);
      assert((y * scale + (compact ? uniforms.uY.value : .5)) / halfHeight < 1, `${width}x${height}: clipped vertically`);
    }
  }
});

test('the shader inverts each factory pose exactly before moving parts along local paths', () => {
  const hero = read('hero.js');
  const body = hero.match(/mat3 pose\(float yaw,float pitch\)\{([^}]*)\}/)[1];
  const columns = (yaw, pitch) => {
    const values = body.match(/return mat3\(([^)]*)\)/)[1].split(',');
    const scope = { cy: Math.cos(yaw), sy: Math.sin(yaw), cp: Math.cos(pitch), sp: Math.sin(pitch) };
    return values.map(text => Function(...Object.keys(scope), `return ${text.replace(/(\d)\.(?!\d)/g, '$1')};`)(...Object.values(scope)));
  };
  const calls = [...hero.matchAll(/pose\((-?\.\d+),(-?\.\d+)\)/g)].map(match => [Number(match[1]), Number(match[2])]);
  assert.deepEqual(calls, backend.BACKEND_POSES.map(pose => [...pose]), 'shader poses follow scene order');
  const shapes = backend.createBackendShapes(64);
  backend.BACKEND_POSES.forEach(([yaw, pitch], scene) => {
    const m = columns(yaw, pitch);
    for (let i = 0; i < 64; i++) {
      const p = shapes[scene].positions.subarray(i * 4, i * 4 + 3), want = local(scene, shapes[scene], i);
      // GLSL p*m is a row vector times a column-major matrix: one dot per column.
      for (let k = 0; k < 3; k++) assert(Math.abs(p[0] * m[k * 3] + p[1] * m[k * 3 + 1] + p[2] * m[k * 3 + 2] - want[k]) < 1e-5);
    }
  });
});
