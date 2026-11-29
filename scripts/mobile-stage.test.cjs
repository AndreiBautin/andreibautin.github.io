const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname, '../dist/script.js'), 'utf8');

function disclosure() {
  const events = new Map(), classes = new Set(), attributes = new Map([['aria-expanded', 'false']]), frames = [];
  let focused, visible = true, opened = 0, step = 'overview', navigated = 0;
  const makePanel = id => ({ id, scrollTop: 0, querySelector() { return { focus() { focused = id; } }; } });
  const project = { ...makePanel('project-info'), hidden: true }, work = makePanel('work-ui-career'), copy = makePanel('scene-copy');
  const dialog = { open: false, close() { this.open = false; } };
  const button = {
    hidden: true, textContent: 'Details',
    setAttribute(key, value) { attributes.set(key, value); },
    getAttribute(key) { return attributes.get(key); },
    addEventListener(key, fn) { events.set(key, [fn]); },
    focus() { focused = 'button'; },
    getClientRects() { return visible ? [{}] : []; },
  };
  const context = vm.createContext({
    WeakMap, currentProject: 3, workMode: null, fallbackMode: null, projectPanel: project,
    openProjectDetails() { opened++; step = 'overview'; project.hidden = false; },
    closeProjectDetails() { project.hidden = true; focused = 'hidden-desktop-opener'; },
    select() { navigated++; },
    requestAnimationFrame(fn) { frames.push(fn); },
    document: {
      getElementById: id => id === 'about' ? dialog : button,
      querySelector: selector => selector === 'dialog[open]' ? dialog.open && dialog : selector.startsWith('.work-hud>') ? work : copy,
      body: { classList: {
        add: key => classes.add(key),
        toggle(key, enabled) { if (enabled) classes.add(key); else classes.delete(key); },
      } },
    },
    addEventListener(key, fn) { events.set(key, [...(events.get(key) ?? []), fn]); },
  });
  vm.runInContext(source.slice(0, source.indexOf('const projects =')), context);
  const keyboard = source.lastIndexOf("addEventListener('keydown', event => {");
  vm.runInContext(source.slice(keyboard, source.indexOf("document.getElementById('copy-email')", keyboard)), context);
  const send = (type, props = {}) => {
    const event = { defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...props };
    for (const fn of events.get(type) ?? []) fn(event);
    return event;
  };
  return { context, project, work, copy, dialog, button, attributes, classes, send,
    frame() { while (frames.length) frames.shift()(); },
    get focused() { return focused; }, get opened() { return opened; }, get navigated() { return navigated; },
    get step() { return step; }, set step(value) { step = value; }, set visible(value) { visible = value; },
  };
}

test('one Details action opens project reading directly; closing preserves tab, scroll and scene', () => {
  const f = disclosure();
  assert(!f.button.hidden && f.classes.has('mobile-stage'));
  f.send('click'); f.frame();
  assert.equal(f.opened, 1); assert.equal(f.focused, 'project-info');
  assert.equal(f.attributes.get('aria-controls'), 'project-info');
  assert.equal(f.button.textContent, 'Back to model');
  f.step = 'build'; f.project.scrollTop = 145;
  f.send('click');
  assert.equal(f.focused, 'button'); assert(!f.classes.has('mobile-copy-open'));
  assert.equal(f.button.textContent, 'Details'); assert.equal(f.attributes.get('aria-expanded'), 'false');
  f.project.scrollTop = 0;
  f.send('click'); f.frame();
  assert.equal(f.opened, 1, 'reopening does not reset the project tab');
  assert.equal(f.step, 'build'); assert.equal(f.project.scrollTop, 145);
  assert.equal(f.navigated, 0);
});

test('Escape returns to the model once and never falls through to hidden focus or scene navigation', () => {
  const f = disclosure(); f.send('click');
  assert(f.send('keydown', { key: 'Escape' }).defaultPrevented);
  f.frame(); assert.equal(f.focused, 'button', 'a queued opening frame cannot steal closing focus');
  f.send('keydown', { key: 'Escape' });
  assert.equal(f.focused, 'button'); assert.equal(f.project.hidden, false); assert.equal(f.navigated, 0);
  f.visible = false;
  f.send('keydown', { key: 'Escape' });
  assert.equal(f.project.hidden, true, 'desktop retains its project inspector Escape behavior');
});

test('professional reading restores its own scroll and Escape does not navigate away', () => {
  const f = disclosure(); f.context.workMode = 'career';
  f.send('click'); f.frame(); assert.equal(f.focused, 'work-ui-career');
  f.work.scrollTop = 91; f.send('click'); f.work.scrollTop = 0;
  f.send('click'); f.frame(); assert.equal(f.work.scrollTop, 91);
  f.send('keydown', { key: 'Escape' }); f.send('keydown', { key: 'Escape' });
  assert.equal(f.navigated, 0); assert.equal(f.opened, 0);
});

test('dialog Escape, cancelled events, desktop and selection races retain their own focus behavior', () => {
  const f = disclosure(); f.send('click');
  f.send('portfolio:scene'); f.frame(); assert.equal(f.focused, undefined, 'scene selection cancels stale focus');
  f.context.workMode = 'career'; f.send('portfolio:scene'); f.frame();
  assert.equal(f.attributes.get('aria-controls'), 'work-ui-career', 'section changes keep the disclosure linked to the current reading pane');
  f.dialog.open = true;
  f.send('keydown', { key: 'Escape' }); assert(!f.dialog.open);
  assert(f.classes.has('mobile-copy-open'), 'closing a dialog does not collapse its underlying details');
  f.send('keydown', { key: 'Escape', defaultPrevented: true }); assert(f.classes.has('mobile-copy-open'));
  f.visible = false; f.send('click'); assert(f.classes.has('mobile-copy-open'), 'hidden mobile controls do not alter desktop state');
});
