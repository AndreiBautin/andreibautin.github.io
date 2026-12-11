// Phone layout geometry from the shipped styles.css custom properties.
// Evaluates the enhanced phone variables at real phone viewports, so the
// section row, scene row, reading area and model stage are checked as numbers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '../dist/styles.css'), 'utf8');
const MOBILE = '@media(max-width:600px),(max-width:1000px) and (max-height:500px){';
const LANDSCAPE = '@media(max-width:1000px) and (max-height:500px){';

function block(source, header) {
  const start = source.indexOf(header);
  assert(start >= 0, `missing ${header}`);
  let depth = 0;
  for (let i = start + header.length - 1; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}' && --depth === 0) return source.slice(start + header.length, i);
  }
  throw new Error(`unclosed ${header}`);
}
const mobile = block(css, MOBILE);
const landscape = block(css, LANDSCAPE);

function rule(source, selector) {
  const at = source.indexOf(`${selector}{`);
  assert(at >= 0, `missing rule ${selector}`);
  const open = at + selector.length;
  return source.slice(open + 1, source.indexOf('}', open));
}
function properties(body) {
  const out = {};
  let depth = 0, start = 0;
  for (let i = 0; i <= body.length; i++) {
    const c = body[i];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if ((c === ';' || i === body.length) && depth === 0) {
      const part = body.slice(start, i).trim();
      start = i + 1;
      const colon = part.indexOf(':');
      if (colon > 0) out[part.slice(0, colon).trim()] = part.slice(colon + 1).trim();
    }
  }
  return out;
}

const base = properties(rule(mobile, 'body.mobile-stage'));
const interior = properties(rule(mobile, 'body.mobile-stage:not([data-section="home"])'));
const resume = properties(rule(mobile, 'body.mobile-stage[data-section="resume"]'));
const experience = properties(rule(mobile, 'body.mobile-stage[data-section="experience"]'));

function variables(section) {
  return { ...base, ...(section === 'home' ? {} : interior), ...(section === 'resume' ? resume : {}), ...(section === 'experience' ? experience : {}) };
}

// A small evaluator for the min/max/calc/var/env/px/svh expressions used here.
function evaluate(text, scope, view) {
  let at = 0;
  const space = () => { while (text[at] === ' ') at++; };
  const word = () => { const m = /^[a-z-]+/i.exec(text.slice(at)); at += m ? m[0].length : 0; return m ? m[0] : ''; };
  function factor() {
    space();
    if (text[at] === '(') { at++; const v = sum(); space(); at++; return v; }
    const number = /^-?\d*\.?\d+(px|svh|dvh)?/.exec(text.slice(at));
    if (number) { at += number[0].length; const n = parseFloat(number[0]); return ['svh', 'dvh'].includes(number[1]) ? n * view.height / 100 : n; }
    const name = word();
    assert.equal(text[at], '(', `unexpected token in ${text}`);
    at++;
    if (name === 'var' || name === 'env') {
      const close = text.indexOf(')', at);
      const key = text.slice(at, close).trim();
      at = close + 1;
      if (name === 'env') return view.insets[key] ?? 0;
      assert(key in scope, `undefined ${key}`);
      return evaluate(scope[key], scope, view);
    }
    const args = [sum()];
    space();
    while (text[at] === ',') { at++; args.push(sum()); space(); }
    at++;
    if (name === 'min') return Math.min(...args);
    if (name === 'max') return Math.max(...args);
    if (name === 'calc') return args[0];
    throw new Error(`unsupported function ${name}`);
  }
  function product() {
    let v = factor();
    for (;;) { space(); const op = text[at]; if (op !== '*' && op !== '/') return v; at++; const r = factor(); v = op === '*' ? v * r : v / r; }
  }
  function sum() {
    let v = product();
    for (;;) { space(); const op = text[at]; if (op !== '+' && op !== '-') return v; at++; const r = product(); v = op === '+' ? v + r : v - r; }
  }
  return sum();
}
const value = (name, section, view) => evaluate(`var(${name})`, variables(section), view);

const PHONES = [[320, 568], [375, 667], [360, 800], [390, 844], [430, 932]];
const INSETS = [{}, { 'safe-area-inset-top': 47, 'safe-area-inset-bottom': 34 }];
// Notch and home-indicator insets belong to the taller phones; 568-667px phones have none.
const views = PHONES.flatMap(([width, height]) => INSETS.filter(insets => height >= 800 || !insets['safe-area-inset-top']).map(insets => ({ width, height, insets })));
const SECTIONS = ['home', 'resume', 'experience', 'projects', 'contact'];

function geometry(section, view) {
  const bottom = value('--phone-bottom', section, view);
  const stageTop = value('--stage-top', section, view);
  const copyTop = value('--copy-top', section, view);
  const copyBottom = value('--copy-bottom', section, view);
  const row = value('--section-row', section, view);
  const sceneRowBottom = value('--scene-row-bottom', section, view);
  return {
    bottom, row, sceneRowBottom,
    model: copyTop - 16 - stageTop,
    reading: view.height - copyTop - copyBottom,
    copyBottom,
    sceneRowTop: sceneRowBottom + 48,
  };
}

test('global section rail sits at the top beside Back while one contextual row owns the bottom', () => {
  const nav = rule(mobile, '.mobile-stage .nav-shell');
  assert.match(nav, /position:fixed/);
  assert.match(nav, /top:var\(--phone-top\)/, 'the section rail shares the Back arrow row');
  assert.match(nav, /bottom:auto/, 'the rail never takes the bottom row');
  assert.match(nav, /padding:0 0 0 44px/, 'the rail starts after the 44px Back target');
  assert.match(nav, /height:var\(--rail-row\)/);
  assert.match(nav, /pointer-events:none/, 'the rail box never blocks the model or copy');
  assert.equal(value('--rail-row', 'projects', views[0]), 44);
  assert.match(rule(mobile, '.mobile-stage #welcome-sections'), /bottom:var\(--phone-bottom\)/);
  assert.match(rule(mobile, '.mobile-stage .scene-picker'), /bottom:var\(--scene-row-bottom\)/);
  const rail = rule(mobile, '.mobile-stage .nav-shell nav');
  assert.match(rail, /display:grid/, 'all four sections stay reachable from every interior');
  assert.doesNotMatch(rail, /display:none/);
  assert.match(rail, /pointer-events:none/);
  assert.match(rule(mobile, '.mobile-stage.project-details-view #projects'), /display:none/, 'project choices give the row to the note steps');
  assert.match(rule(mobile, '.mobile-stage .detail-steps'), /bottom:var\(--phone-bottom\)/);
  assert.match(rule(mobile, '.mobile-stage .phone-contact-options'), /bottom:var\(--phone-bottom\)/);
  // One shared look: the same mono uppercase thin-rule items, with the current section marked.
  const item = rule(mobile, '.mobile-stage .nav-shell nav>a,.mobile-stage .nav-shell nav>button');
  assert.match(item, /text-transform:uppercase/);
  assert.match(item, /border-bottom:1px solid var\(--line\)/);
  assert.match(item, /min-height:var\(--rail-row\)/, 'touch targets are at least 44px');
  assert.match(item, /pointer-events:auto/);
  assert.match(item, /color:var\(--muted\)/, 'siblings are subdued');
  assert.match(rule(mobile, '.mobile-stage .nav-shell nav>[aria-current="location"]'), /color:var\(--accent\);border-bottom-color:var\(--accent\)/);
  assert.match(css, /@media\(max-width:359px\),\(max-width:640px\) and \(max-height:500px\)\{[^}]*\}[^}]*font-size:9px/, 'EXPERIENCE fits a quarter rail at 320px');
  for (const view of views) {
    const home = geometry('home', view);
    for (const section of SECTIONS.slice(1)) {
      const inside = geometry(section, view);
      assert.equal(inside.bottom, home.bottom, `${section} section row moved at ${view.width}x${view.height}`);
      assert.equal(inside.row, 48);
      assert.equal(inside.sceneRowBottom, inside.bottom, 'child choices replace the same bottom row');
      assert(inside.copyBottom >= inside.sceneRowTop + 8, `${section} reading overlaps its scene choices`);
    }
  }
});

test('phone back arrow stays at the top safe area without consuming a bottom tab column', () => {
  const back = rule(mobile, 'body.mobile-stage #scene-home');
  assert.match(back, /position:fixed/);
  assert.match(back, /top:var\(--phone-top\)/);
  assert.match(back, /left:var\(--phone-left\)/);
  assert.match(rule(mobile, '.mobile-stage .particle-stage'), /height:100dvh/);
  assert.match(rule(mobile, '.mobile-stage .nav-shell nav'), /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  for (const view of views) {
    const inset = value('--phone-top', 'projects', view);
    assert(inset >= (view.insets['safe-area-inset-top'] ?? 0));
    assert(inset + 44 < view.height - geometry('projects', view).sceneRowTop, 'back control stays clear of both bottom rows');
  }
});

test('Experience gives its case study room to read without shrinking text', () => {
  for (const view of views) {
    const old = view.height - Math.min(0.68 * view.height, view.height - 224) - (Math.max(16, view.insets['safe-area-inset-bottom'] ?? 0) + 64);
    const { reading, model } = geometry('experience', view);
    // The smallest phone keeps a 36svh model floor and scrolls one outer region.
    // Taller phones stop at the 400px budget and give the rest to the model.
    const growth = view.height >= 667 ? 2 : 1.5;
    assert(reading >= Math.min(400, growth * old) - 1, `Experience reading area barely grew at ${view.width}x${view.height}: ${reading} vs ${old}`);
    assert(model >= 0.29 * view.height, `Experience model collapsed at ${view.width}x${view.height}: ${model}`);
    if (view.height >= 844 && !view.insets['safe-area-inset-top']) assert(reading >= 400 - 0.5, `typical phone reading budget ${reading}`);
  }
  const compact = mobile.match(/\.mobile-stage\[data-section="experience"\][^{]*\{[^}]*\}/g);
  assert(compact && compact.length >= 4, 'experience spacing rules are present');
  for (const declaration of compact) {
    assert.doesNotMatch(declaration, /font-size|overflow:(hidden|clip)|scrollbar-width:none|display:none/, 'text must not be shrunk, clipped or hidden');
  }
});

test('other sections keep their reading space and the model keeps the freed top row', () => {
  for (const view of views) {
    const bottom = Math.max(16, view.insets['safe-area-inset-bottom'] ?? 0);
    const top = Math.max(16, view.insets['safe-area-inset-top'] ?? 0);
    const before = {
      home: [view.height - Math.min(0.68 * view.height, view.height - 224) - (bottom + 64), Math.min(0.68 * view.height, view.height - 224) - 16 - top],
      projects: [view.height - Math.min(0.68 * view.height, view.height - 224) - (bottom + 64), Math.min(0.68 * view.height, view.height - 224) - 16 - (top + 56)],
      resume: [view.height - Math.min(0.6 * view.height, view.height - 264) - (bottom + 64), Math.min(0.6 * view.height, view.height - 264) - 16 - (top + 56)],
    };
    for (const [section, [reading, model]] of Object.entries(before)) {
      const now = geometry(section, view);
      assert(now.reading >= reading - 0.5, `${section} lost reading space at ${view.width}x${view.height}`);
      assert(now.model >= model - 0.5, `${section} model shrank at ${view.width}x${view.height}`);
    }
  }
});

test('landscape rail stays above the model column and clear of the reading column', () => {
  assert.match(rule(landscape, '.mobile-stage .nav-shell'), /right:calc\(46% \+ 8px\)/, 'rail ends before copy at 54%');
  assert.match(rule(landscape, '.mobile-stage .scene-copy,.mobile-stage .project-inspector,.mobile-stage[data-section="home"] .scene-copy'), /top:var\(--phone-top\)/, 'reading column keeps phone-top');
});

test('landscape phones keep the section row at the bottom beside the model', () => {
  assert.match(rule(landscape, '.mobile-stage .hero-tech'), /inset:var\(--phone-top\) auto var\(--copy-bottom\) 0/);
  assert.match(rule(landscape, '.mobile-stage .work-hud'), /top:var\(--phone-top\);bottom:var\(--copy-bottom\)/);
  assert.doesNotMatch(landscape, /72px/, 'no space is reserved for a top navigation row');
});

test('phone navigation changes stay out of desktop rules', () => {
  let outside = css;
  // More than one bounded phone block may extend the stage. Strip every such
  // block, preserving the assertion that phone variables never escape them.
  for (const header of [MOBILE, LANDSCAPE]) while (outside.includes(header)) outside = outside.replace(header + block(outside, header) + '}', '');
  assert.doesNotMatch(outside, /--section-row|--scene-row-bottom|--copy-bottom/);
});
