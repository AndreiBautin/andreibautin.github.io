const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../dist/hero.js'), 'utf8');

function checkRanges(shader) {
  let count = 0;
  for (const match of shader.matchAll(/smoothstep\(\s*(-?(?:\d+\.?\d*|\.\d+))\s*,\s*(-?(?:\d+\.?\d*|\.\d+))\s*,/g)) {
    count++;
    assert(Number(match[1]) < Number(match[2]), `undefined smoothstep range ${match[1]}, ${match[2]}`);
  }
  assert(count >= 6, 'shader range check lost its inputs');
}

test('particle shader uses defined ascending constant smoothstep ranges', () => {
  checkRanges(source);
  // The original reverse-edge fade passes JS syntax checks but is undefined GLSL.
  assert.throws(() => checkRanges(source.replace('smoothstep(.82,1.,travel)', 'smoothstep(1.,.82,travel)')), /undefined smoothstep/);
});

function frames() {
  const values = Object.fromEntries(['uTime', 'uArrival', 'uMotion', 'uNameWeight', 'uJelly', 'uFlow', 'uFlowWork', 'uSpin', 'uMorph', 'uForce'].map(key => [key, { value: 0 }]));
  values.uPointer = { value: { lerp() {} } };
  const context = vm.createContext({
    Math, uniforms: values, document: { hidden: false, body: { classList: { contains: () => false } } }, active: 4,
    transitionStart: 0, transitionDuration: 1.45, time: 0, last: 0, frame: 0, lowFrames: 0,
    effectiveCount: 42000, overlay: false,
    motion: { matches: false }, pointer: {}, status: {}, render() {},
    requestAnimationFrame() { return 1; },
  });
  const begin = source.indexOf('  function draw(now) {');
  const end = source.indexOf('  function resume()', begin);
  assert(begin > 0 && end > begin);
  vm.runInContext(source.slice(begin, end), context);
  let now = 0;
  return { context, tick(n) { for (let i = 0; i < n; i++) context.draw(now += 1000 / 60); } };
}

test('experience flow waits for geometry and swaps identity only while faded', () => {
  const run = frames(), state = run.context, u = state.uniforms;
  run.tick(60);
  assert.equal(u.uFlow.value, 0);
  run.tick(130);
  assert.equal(u.uFlowWork.value, 1);
  assert(u.uFlow.value > 0.99);
  state.active = 6;
  state.transitionStart = state.time;
  run.tick(10);
  assert.equal(u.uFlowWork.value, 1, 'live flow identity must not switch immediately');
  assert(u.uFlow.value > 0 && u.uFlow.value < 1);
  run.tick(180);
  assert.equal(u.uFlowWork.value, 3);
  assert(u.uFlow.value > 0.99);
  state.active = 1;
  state.transitionStart = state.time;
  run.tick(200);
  assert.equal(u.uFlowWork.value, 0);
  assert(u.uFlow.value < 0.001);
});

test('hidden frames do not advance flow time or identity', () => {
  const run = frames(), state = run.context;
  state.document.hidden = true;
  run.tick(100);
  assert.equal(state.time, 0);
  assert.equal(state.uniforms.uFlow.value, 0);
  assert.equal(state.uniforms.uFlowWork.value, 0);
});

// The user replaced backend screenshot stages with models (2026-12-11): a
// backend view now draws; only a missing model or a hidden tab pauses.
test('backend scenes draw their own gated flow, and only a missing model or hidden tab pauses', () => {
  for (const index of [9, 10, 11]) {
    const run = frames(), state = run.context; state.active = index;
    state.document.body.classList.contains = name => name === 'backend-view';
    run.tick(200);
    assert(state.time > 3, 'a backend view keeps drawing');
    assert.equal(state.frame, 1, 'the next frame is scheduled');
    assert.equal(state.uniforms.uFlowWork.value, index - 3);
    assert(state.uniforms.uFlow.value > .99);
    const before = state.time; state.document.hidden = true; run.tick(30);
    assert.equal(state.time, before); assert.equal(state.frame, 0);
    state.document.hidden = false; run.tick(2); assert(state.time > before, 'returning to the tab resumes');
    const missing = state.time; state.document.body.classList.contains = name => name === 'model-unavailable';
    run.tick(30); assert.equal(state.time, missing); assert.equal(state.frame, 0);
  }
});

test('switching backend, creative, professional and back morphs through each identity cleanly', () => {
  const run = frames(), state = run.context, u = state.uniforms;
  const visit = (index, expectedFlow) => { state.active = index; state.transitionStart = state.time; run.tick(220); assert.equal(u.uFlowWork.value, expectedFlow, `target ${index}`); };
  visit(9, 6); assert(u.uFlow.value > .99);
  visit(1, 0); assert(u.uFlow.value < .001); assert(u.uSpin.value > 0);
  visit(5, 2); assert(u.uFlow.value > .99);
  visit(11, 8); assert(u.uFlow.value > .99);
  visit(10, 7);
  const begin = source.indexOf('  function change('), end = source.indexOf('  function draw(', begin);
  const attributes = Object.fromEntries(['aFrom', 'aTo', 'aColorFrom', 'aColorTo'].map(key => [key, { array: new Float32Array(4) }]));
  const target = i => ({ positions: new Float32Array(4).fill(i), colors: new Float32Array(4).fill(i / 20) });
  const shapes = Array.from({ length: 12 }, (_, i) => target(i)); delete shapes[10];
  const context = vm.createContext({
    active: 0, transitionStart: null, time: 0, shapes, geometry: { getAttribute: key => attributes[key] },
    interpolateInto(from, to, t) { for (let i = 0; i < from.length; i++) from[i] += (to[i] - from[i]) * t; },
    uniforms: Object.fromEntries(['uMorph', 'uArrival', 'uNameWeight', 'uJelly'].map(key => [key, { value: 1 }])),
    motion: { matches: false }, endDrag() {}, syncFlow() {}, render() {},
  });
  context.uniforms.uInspect = { value: { set() {} } }; context.uniforms.uZoom = { value: 1 };
  vm.runInContext(source.slice(begin, end), context);
  for (const index of [9, 1, 5, 11]) {
    context.change(index);
    assert.equal(context.active, index); assert.equal(attributes.aTo.array[0], index);
    assert.equal(context.uniforms.uMorph.value, 0, 'each change morphs from the current state');
    context.uniforms.uMorph.value = .5;
  }
  assert(attributes.aFrom.array[0] > 0 && attributes.aFrom.array[0] < 11, 'the morph source is the captured interpolated state');
  context.change(10);
  assert.equal(context.active, 11, 'a missing backend target never takes another model');
  assert.equal(attributes.aTo.array[0], 11);
});

test('backend reduced motion settles each model without scheduling animation', () => {
  for (const index of [9, 10, 11]) {
    const state = frames().context; state.active = index; state.motion.matches = true;
    let scheduled = 0; state.cancelAnimationFrame = () => {}; state.requestAnimationFrame = () => { scheduled++; };
    const syncStart = source.indexOf('  function syncFlow()'), syncEnd = source.indexOf('  function resize()', syncStart);
    const resumeStart = source.indexOf('  function resume()'), resumeEnd = source.indexOf('  // A requested identity', resumeStart);
    vm.runInContext(source.slice(syncStart, syncEnd) + source.slice(resumeStart, resumeEnd), state);
    state.resume();
    assert.equal(state.uniforms.uMotion.value, 0); assert.equal(state.uniforms.uFlowWork.value, index - 3);
    assert.equal(state.uniforms.uFlow.value, 1); assert.equal(scheduled, 0);
  }
});

test('the backend shader flow is selected only for identities 6-8 and stays motion-gated', () => {
  assert.match(source, /vec4 flow=uFlowWork>5\.5\?backendFlow\(uFlowWork,p,part,aSeed,jt\):experienceFlow\(uFlowWork,p,part,aSeed,jt\);/);
  assert.match(source, /float alive=uFlow\*uMotion;p\+=flow\.xyz\*alive;/);
  const body = source.slice(source.indexOf('vec4 backendFlow('), source.indexOf('void main(){'));
  assert(!/uMotion|uTime/.test(body), 'idle motion uses the gated flow clock passed in');
});

test('Resume joins the gated flow loop and pauses with hidden frames', () => {
  const run = frames(), state = run.context; state.active = 7;
  run.tick(200);
  assert.equal(state.uniforms.uFlowWork.value, 4);
  assert(state.uniforms.uFlow.value > .99);
  const before = state.time; state.document.hidden = true; run.tick(100);
  assert.equal(state.time, before);
  state.document.hidden = false; state.active = 8; state.transitionStart = state.time;
  run.tick(200); assert.equal(state.uniforms.uFlowWork.value, 5);
  assert(state.uniforms.uFlow.value > .99);
});

test('Resume selection renders immediately, rejects invalid nodes and preserves reduced motion', () => {
  const listeners = new Map();
  let renders = 0;
  const context = vm.createContext({
    Number, uniforms: { uCareerStep: { value: 0 }, uMotion: { value: 0 } },
    addEventListener(type, handler) { listeners.set(type, handler); }, render() { renders++; },
  });
  const begin = source.indexOf("  addEventListener('portfolio:career-step'");
  const end = source.indexOf("  addEventListener('portfolio:theme'", begin);
  vm.runInContext(source.slice(begin, end), context);
  for (const index of [2, 1, 2, 0]) {
    listeners.get('portfolio:career-step')({ detail: { index } });
    assert.equal(context.uniforms.uCareerStep.value, index);
  }
  assert.equal(renders, 4);
  for (const index of [-1, 3, 4, NaN, '2', .5, undefined]) listeners.get('portfolio:career-step')({ detail: { index } });
  assert.equal(renders, 4);
  assert.equal(context.uniforms.uMotion.value, 0);
  const focus = source.slice(source.indexOf('        float career='), source.indexOf('        vec4 flow='));
  assert(focus.includes('aCareerNode-uCareerStep'));
  assert(!focus.includes('uMotion'), 'stable selection must survive reduced motion');
});

test('every professional scene including Contact reaches its own idle flow and leaves it cleanly', () => {
  for (const index of [4, 5, 6, 7, 8]) {
    const run = frames(), state = run.context; state.active = index; run.tick(200);
    assert.equal(state.uniforms.uFlowWork.value, index - 3);
    assert(state.uniforms.uFlow.value > .99);
    const before = state.time; state.document.hidden = true; run.tick(30);
    assert.equal(state.time, before);
    state.document.hidden = false; state.active = 1; state.transitionStart = state.time;
    run.tick(200); assert.equal(state.uniforms.uFlowWork.value, 0); assert(state.uniforms.uFlow.value < .001);
  }
});

test('Contact reduced motion initializes its still target without scheduling animation', () => {
  const state = frames().context; state.active = 8; state.motion.matches = true;
  let scheduled = 0; state.cancelAnimationFrame = () => {}; state.requestAnimationFrame = () => { scheduled++; };
  const syncStart = source.indexOf('  function syncFlow()'), syncEnd = source.indexOf('  function resize()', syncStart);
  const resumeStart = source.indexOf('  function resume()'), resumeEnd = source.indexOf("  addEventListener('portfolio:scene'", resumeStart);
  vm.runInContext(source.slice(syncStart, syncEnd) + source.slice(resumeStart, resumeEnd), state);
  state.resume();
  assert.equal(state.uniforms.uMotion.value, 0); assert.equal(state.uniforms.uFlowWork.value, 5);
  assert.equal(state.uniforms.uMorph.value, 1); assert.equal(scheduled, 0);
});

test('the four original idle scenes retain their distinct renderer motion weights', () => {
  for (const index of [0, 1, 2, 3]) {
    const run = frames(), state = run.context; state.active = index; run.tick(200);
    assert.equal(state.active, index, 'idle movement never navigates');
    if (index === 0) assert(state.uniforms.uNameWeight.value > .99);
    if (index === 1 || index === 2) assert(state.uniforms.uSpin.value > 0);
    if (index === 3) assert(state.uniforms.uJelly.value > .99);
  }
});

test('welcome particles form once and remain on the name through prolonged idle time', () => {
  const run = frames(); run.context.active = 0; run.context.transitionStart = null;
  run.tick(20); assert(run.context.uniforms.uArrival.value > 0 && run.context.uniforms.uArrival.value < 1);
  run.tick(50); assert.equal(run.context.uniforms.uArrival.value, 1);
  run.tick(1200); assert.equal(run.context.active, 0); assert.equal(run.context.uniforms.uArrival.value, 1);
});

test('centered phone and desktop framing keeps bounded Resume geometry inside the view', () => {
  const begin = source.indexOf('  function resize()'), end = source.indexOf('  function change(', begin);
  for (const [width, height, viewportHeight = height] of [[1024, 1366], [900, 1200], [900, 1000], [1000, 900], [1280, 1024], [320, 328, 568], [375, 427, 667], [390, 604, 844], [430, 692, 932], [844, 246, 390], [568, 176, 320], [320, 164, 568], [1920, 1080]]) {
    const camera = { aspect: 1, position: { z: 15, set(_x, _y, z) { this.z = z; } }, updateProjectionMatrix() {} };
    const uniforms = Object.fromEntries(['uRatio', 'uMobile', 'uNameScale', 'uShapeScale', 'uY', 'uPresentation'].map(key => [key, { value: 0 }]));
    const context = vm.createContext({ Math, innerWidth: width, innerHeight: viewportHeight, canvas: { clientWidth: width, clientHeight: height }, camera, uniforms, renderer: { setSize() {}, getPixelRatio() { return 1; } }, render() {} });
    vm.runInContext(source.slice(begin, end), context); context.resize();
    const compact = uniforms.uMobile.value, scale = (compact ? uniforms.uShapeScale.value : 1) * uniforms.uPresentation.value;
    assert(uniforms.uPresentation.value > 1, 'default model framing is slightly enlarged');
    if (width < 600) {
      const worldWidth = 2 * camera.position.z * Math.tan(42 * Math.PI / 360) * camera.aspect;
      const previousShape = Math.min(.65, worldWidth / 11.5);
      const previousName = Math.min(.8, worldWidth / 17);
      assert(uniforms.uShapeScale.value / previousShape > 1.2, 'phone models fill more of their reserved band');
      assert(uniforms.uNameScale.value / previousName > 1.3, 'phone welcome fills substantially more width');
      assert.equal(uniforms.uY.value, 0, 'phone model origin is centered, rather than lifted above the copy');
    }
    // Conservative career extents, including orbital trails, projected through
    // the actual resize-selected camera and stage scale/offset.
    const depth = camera.position.z - 1.8 * scale;
    const halfHeight = depth * Math.tan(42 * Math.PI / 360);
    assert((4 * scale + (compact ? 0 : 1.4)) / (halfHeight * camera.aspect) < 1, `${width}x${height}: clipped horizontally`);
    assert((2.7 * scale + (compact ? uniforms.uY.value : .5)) / halfHeight < 1, `${width}x${height}: clipped vertically`);
  }
});

test('renderer initializes direct work routes and the welcome name without a tour', () => {
  const begin = source.lastIndexOf('  const initialMode =');
  const end = source.indexOf('\n} catch', begin);
  assert(begin > 0 && end > begin);
  for (const [selected, mode, hash, expected] of [[null, 'career', '', 7], [null, null, '#resume', 7], [null, null, '#work-payments', 6], [{ dataset: { rendererScene: '2' } }, null, '#nacre', 2], [{ dataset: { rendererScene: '10' } }, null, '#feature-flags', 10], [null, null, '', 0]]) {
    const calls = [];
    const context = vm.createContext({
      document: {
        querySelector(selector) { return selector === '#work-panel' ? { getAttribute: () => mode } : selected; },
        body: { classList: { add(name) { calls.push(name); } } },
      },
      location: { hash },
      uniforms: { uArrival: { value: 0 } }, motion: { matches: false },
      resize() { calls.push('resize'); },
      markModel(index) { assert.equal(index, expected); },
      change(index, instant) { assert.equal(instant, true); calls.push(index); },
      render() { calls.push('render'); },
      resume() { calls.push('resume'); },
      CustomEvent: class { constructor(type) { this.type = type; } },
      dispatchEvent(event) { calls.push(event.type); },
    });
    vm.runInContext(source.slice(begin, end), context);
    assert.deepEqual(calls, ['resize', expected, 'render', 'field-ready', 'resume', 'portfolio:graphics-ready']);
    assert.equal(context.uniforms.uArrival.value, expected === 0 ? 0 : 1);
  }
});

test('instant startup paints the work target without the name-to-work morph', () => {
  const begin = source.indexOf('  function change('), end = source.indexOf('  function draw(', begin);
  const attributes = Object.fromEntries(['aFrom', 'aTo', 'aColorFrom', 'aColorTo'].map(key => [key, { array: new Float32Array(3) }]));
  const context = vm.createContext({
    active: 0, transitionStart: null, transitionDuration: 1.45, time: 0,
    shapes: Array.from({ length: 9 }, () => ({ positions: new Float32Array([1, 2, 3]), colors: new Float32Array([1, 1, 1]) })),
    geometry: { getAttribute: key => attributes[key] }, interpolateInto() {},
    uniforms: Object.fromEntries(['uMorph', 'uArrival', 'uWork', 'uNameWeight', 'uJelly'].map(key => [key, { value: key === 'uNameWeight' ? 1 : 0 }])),
    motion: { matches: false }, endDrag() {}, syncFlow() {}, render() {},
  });
  context.uniforms.uInspect = { value: { set() {} } };
  context.uniforms.uZoom = { value: 1 };
  vm.runInContext(source.slice(begin, end), context);
  context.change(7, true);
  assert.equal(context.active, 7); assert.equal(context.uniforms.uMorph.value, 1);
  assert.equal(context.uniforms.uNameWeight.value, 0); assert.equal(context.transitionStart, null);
  context.change(4);
  assert.equal(context.uniforms.uMorph.value, 0);
  context.change(4, true);
  assert.equal(context.uniforms.uMorph.value, 1); assert.equal(context.transitionStart, null);
  context.change(0); context.change(0, true);
  assert.equal(context.uniforms.uMorph.value, 1); assert.equal(context.uniforms.uNameWeight.value, 1);
  assert.equal(context.transitionStart, null, 'instant identity must settle the preceding Home selection');
});

function inspection() {
  const listeners = new Map(), captures = new Set(), global = new Map(), documentEvents = new Map();
  const angle = { x: 0, y: 0, set(x, y) { this.x = x; this.y = y; } };
  let waves = 0, renders = 0;
  const context = vm.createContext({
    Math, Map, overlay: false, time: 2,
    uniforms: { uInspect: { value: angle }, uZoom: { value: 1 }, uWave: { value: { set() { waves++; } } } },
    motion: { matches: false }, pointer: { set() {} }, projectPointer() {}, render() { renders++; },
    addEventListener(type, fn) { global.set(type, fn); },
    canvas: { clientHeight: 900, addEventListener(type, fn) { listeners.set(type, fn); }, setPointerCapture(id) { captures.add(id); }, hasPointerCapture(id) { return captures.has(id); }, releasePointerCapture(id) { captures.delete(id); listeners.get('lostpointercapture')?.({ pointerId: id }); } },
    document: { hidden: false, addEventListener(type, fn) { documentEvents.set(type, fn); } },
  });
  const begin = source.indexOf('  const drags = new Map();'), end = source.indexOf('  new ResizeObserver', begin);
  assert(end > begin);
  vm.runInContext(source.slice(begin, end), context);
  const send = (type, extra = {}) => {
    const event = { button: 0, buttons: 1, pointerType: 'mouse', isPrimary: true, pointerId: 1, clientX: 100, clientY: 100, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...extra };
    listeners.get(type)(event); return event;
  };
  const touch = (type, id, x, y = 100) => send(type, { pointerType: 'touch', pointerId: id, isPrimary: id === 1, clientX: x, clientY: y });
  return { context, angle, send, touch, captures, global, documentEvents, get waves() { return waves; }, get renders() { return renders; } };
}

test('normal pointer drag rotates immediately, bounds pitch and separates taps from dragging', () => {
  const f = inspection();
  f.send('pointerdown'); f.send('pointermove', { clientX: 101 });
  assert.equal(f.angle.x, .008, 'the first pixel moves the actual geometry');
  f.send('pointermove', { clientX: 200, clientY: 10000 }); f.send('pointerup');
  assert(f.angle.x > 0); assert.equal(f.angle.y, Math.PI / 3); assert.equal(f.waves, 0); assert.equal(f.captures.size, 0);
  f.send('pointerdown'); f.send('pointerup'); assert.equal(f.waves, 1);
  f.send('pointerdown', { button: 2 }); f.send('pointerup'); assert.equal(f.waves, 1);
  assert.equal(f.send('contextmenu').defaultPrevented, true);
});

test('two touch pointers pinch proportionally, ignore a third and resume rotation without jumping', () => {
  const f = inspection(), scale = f.context.uniforms.uZoom;
  f.touch('pointerdown', 1, 100); f.touch('pointerdown', 2, 200);
  assert.equal(f.captures.size, 2, 'the nonprimary second finger must be accepted');
  f.touch('pointerdown', 3, 300); assert.equal(f.captures.size, 2);
  f.touch('pointermove', 2, 225); assert.equal(scale.value, 1.25); assert.equal(f.angle.x, 0);
  f.touch('pointermove', 2, 500); assert.equal(scale.value, 1.5);
  f.touch('pointermove', 2, 110); assert.equal(scale.value, .65);
  f.touch('pointerup', 2, 110); assert.equal(f.captures.size, 1);
  f.touch('pointermove', 1, 110); assert.equal(f.angle.x, .08);
  f.touch('pointerup', 1, 110); assert.equal(f.waves, 0); assert.equal(f.captures.size, 0);
});

test('cancel, lost capture, blur, hiding and scene cleanup release every pointer', () => {
  for (const cleanup of [f => f.send('pointercancel'), f => f.send('lostpointercapture'), f => f.global.get('blur')(), f => { f.context.document.hidden = true; f.documentEvents.get('visibilitychange')(); }, f => vm.runInContext('endDrag()', f.context)]) {
    const f = inspection(); f.touch('pointerdown', 1, 100); f.touch('pointerdown', 2, 200);
    cleanup(f); assert.equal(f.captures.size, 0);
    f.touch('pointermove', 1, 300); f.touch('pointerup', 1, 300);
    assert.equal(f.angle.x, 0); assert.equal(f.waves, 0);
  }
});

test('stale mouse releases, foreign pointers, invalid input and overlays cannot steer the model', () => {
  const f = inspection();
  f.send('pointerdown'); f.send('pointermove', { pointerId: 2, clientX: 200 });
  f.send('pointermove', { clientX: NaN }); assert.equal(f.angle.x, 0);
  f.send('pointermove', { clientX: 200, buttons: 0 }); assert.equal(f.captures.size, 0); assert.equal(f.angle.x, 0);
  f.context.overlay = true; f.send('pointerdown'); assert.equal(f.captures.size, 0);
  assert.equal(f.send('keydown', { key: 'ArrowRight' }).defaultPrevented, false);
});

test('canvas keyboard inspection renders with reduced motion, resets and leaves other shortcuts alone', () => {
  const f = inspection(); f.context.motion.matches = true;
  assert.equal(f.send('keydown', { key: 'ArrowRight' }).defaultPrevented, true); assert.equal(f.angle.x, .15); assert(f.renders > 0);
  f.send('keydown', { key: 'ArrowUp' }); assert.equal(f.angle.y, -.15);
  f.send('keydown', { key: '+' }); assert(f.context.uniforms.uZoom.value > 1);
  f.send('keydown', { key: 'Home' }); assert.equal(f.angle.x, 0); assert.equal(f.angle.y, 0); assert.equal(f.context.uniforms.uZoom.value, 1);
  for (const props of [{ key: 'Tab' }, { key: 'ArrowRight', altKey: true }, { key: '+', ctrlKey: true }, { key: '-', metaKey: true }]) assert.equal(f.send('keydown', props).defaultPrevented, false);
  f.touch('pointerdown', 1, 100); f.touch('pointermove', 1, 150); f.touch('pointerup', 1, 150);
  assert(f.angle.x > 0); assert.equal(f.waves, 0);
});

test('wheel zoom normalizes units, bounds scale and preserves browser zoom', () => {
  const f = inspection(), scale = f.context.uniforms.uZoom;
  assert.equal(f.send('wheel', { deltaY: -100, deltaMode: 0 }).defaultPrevented, true);
  assert(scale.value > 1); const pixelZoom = scale.value;
  f.send('keydown', { key: 'Home' }); f.send('wheel', { deltaY: -6.25, deltaMode: 1 }); assert.equal(scale.value, pixelZoom);
  for (let i = 0; i < 20; i++) f.send('wheel', { deltaY: -1, deltaMode: 2 });
  assert.equal(scale.value, 1.5);
  for (let i = 0; i < 20; i++) f.send('keydown', { key: '-' });
  assert.equal(scale.value, .65);
  for (const props of [{ ctrlKey: true, deltaY: 100 }, { metaKey: true, deltaY: 100 }, { deltaY: NaN }]) assert.equal(f.send('wheel', props).defaultPrevented, false);
  assert.equal(scale.value, .65);
});
