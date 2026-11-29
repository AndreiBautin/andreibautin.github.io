const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname, '../dist/script.js'), 'utf8');

test('phone details disclosure exposes state and consumes Escape before scene navigation', () => {
  const events = new Map(), classes = new Set(), attributes = new Map([['aria-expanded', 'false']]);
  let focused = false, visible = true;
  const button = {
    hidden: true, textContent: 'Details',
    setAttribute(key, value) { attributes.set(key, value); },
    getAttribute(key) { return attributes.get(key); },
    addEventListener(key, fn) { events.set(key, fn); },
    focus() { focused = true; },
    getClientRects() { return visible ? [{}] : []; },
  };
  const context = vm.createContext({
    document: { getElementById: () => button, body: { classList: {
      add: key => classes.add(key),
      toggle(key, enabled) { if (enabled) classes.add(key); else classes.delete(key); },
    } } },
    addEventListener(key, fn) { events.set(key, fn); },
  });
  vm.runInContext(source.slice(0, source.indexOf('const projects =')), context);
  assert(!button.hidden); assert(classes.has('mobile-stage'));
  assert(!classes.has('mobile-copy-open'));
  events.get('click')();
  assert(classes.has('mobile-copy-open')); assert.equal(attributes.get('aria-expanded'), 'true');
  assert.equal(button.textContent, 'Close details');
  let prevented = false;
  events.get('keydown')({ key: 'Escape', preventDefault() { prevented = true; } });
  assert(prevented && focused); assert(!classes.has('mobile-copy-open'));
  assert.equal(attributes.get('aria-expanded'), 'false'); assert.equal(button.textContent, 'Details');
  prevented = false;
  events.get('keydown')({ key: 'Escape', preventDefault() { prevented = true; } });
  assert(!prevented, 'closed disclosure leaves Escape available to normal navigation');
  events.get('click')(); visible = false;
  events.get('keydown')({ key: 'Escape', preventDefault() { prevented = true; } });
  assert(!prevented, 'desktop does not consume Escape for a hidden phone control');
});
