const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { releaseState } = require('./check-portfolio-release.cjs');

// Executes the shipped classic UI script, including its actual event wiring.
function fixture(hash = '', phone = false, catalog = true) {
  class Target {
    constructor() { this.handlers = new Map(); }
    addEventListener(type, fn) { const list = this.handlers.get(type) ?? []; list.push(fn); this.handlers.set(type, list); }
    dispatchEvent(event) { event.target ??= this; for (const fn of this.handlers.get(event.type) ?? []) fn(event); return !event.defaultPrevented; }
    emit(type, detail) { return this.dispatchEvent({ type, ...detail, preventDefault() { this.defaultPrevented = true; } }); }
  }
  class Element extends Target {
    constructor(dataset = {}) {
      super(); this.dataset = dataset; this.attributes = new Map(); this.classes = new Set();
      this.classList = { add: (...names) => names.forEach(n => this.classes.add(n)), remove: (...names) => names.forEach(n => this.classes.delete(n)), contains: name => this.classes.has(name), toggle: (name, force) => { const on = force ?? !this.classes.has(name); if (on) this.classes.add(name); else this.classes.delete(name); return on; } };
    }
    setAttribute(key, value) { this.attributes.set(key, String(value)); }
    getAttribute(key) { return this.attributes.get(key); }
    hasAttribute(key) { return this.attributes.has(key); }
    removeAttribute(key) { this.attributes.delete(key); if (key === 'href') delete this.href; }
    focus() { document.activeElement = this; }
    scrollIntoView() {}
    prepend(child) { if (child.parentElement) child.parentElement.children = child.parentElement.children.filter(node => node !== child); this.children ??= []; this.children.unshift(child); child.parentElement = this; }
    get nextSibling() { return this.parentElement?.children[this.parentElement.children.indexOf(this) + 1] ?? null; }
    insertBefore(child, anchor) { if (child.parentElement) child.parentElement.children = child.parentElement.children.filter(node => node !== child); this.children ??= []; const at = this.children.indexOf(anchor); this.children.splice(at < 0 ? this.children.length : at, 0, child); child.parentElement = this; }
    click() { this.emit('click'); }
  }
  class Dialog extends Element {
    constructor() { super(); this.closeButton = new Element(); }
    show() { this.open = true; }
    showModal() { throw new Error('Portfolio panels must not trap the scene in a modal'); }
    close() { this.open = false; this.emit('close'); }
    querySelector() { return this.closeButton; }
  }
  class CustomEvent { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } }
  const win = new Target(), body = new Element(), icon = new Element(), theme = new Element(), home = new Element(), resume = new Element(), projectsLink = new Element();
  const buttons = Array.from({ length: 7 }, (_, scene) => new Element({ scene: String(scene) }));
  const groupButtons = ['backend', 'interactive'].map(projectGroup => new Element({ projectGroup }));
  const experience = new Element({ open: 'about' }), contact = new Element({ open: 'about' }); contact.setAttribute('data-contact', '');
  const sectionLinks = [resume, experience, projectsLink, contact];
  sectionLinks.forEach((link, i) => { link.dataset.sectionLink = ['resume', 'experience', 'projects', 'contact'][i]; });
  const details = new Element({ open: 'about' });
  const welcomeExperience = new Element({ open: 'about' });
  const welcomeContact = new Element({ open: 'about' }); welcomeContact.setAttribute('data-contact', '');
  const detailSteps = ['overview', 'build', 'preview'].map(detailStep => new Element({ detailStep }));
  const detailContents = ['overview', 'build', 'preview'].map(detailContent => new Element({ detailContent }));
  const about = new Dialog(), projectInfo = new Dialog();
  const detailChoices = new Element(), projectNotes = new Element();
  projectInfo.prepend(projectNotes); projectInfo.prepend(detailChoices);
  const ids = new Map([['about', about], ['project-info', projectInfo], ['scene-details', details], ['welcome-experience', welcomeExperience], ['welcome-contact', welcomeContact]]);
  const notes = [1, 2, 3, 4, 5, 6].map(n => new Element({ projectNote: String(n) }));
  const backendPreviews = [new Element({ backendPreview: 'incident-intelligence' })];
  const sceneCopy = new Element(), stage = new Element();
  const phoneViewport = new Target(); phoneViewport.matches = phone;
  const document = {
    body, activeElement: body,
    getElementById(id) { if (!ids.has(id)) ids.set(id, new Element()); return ids.get(id); },
    querySelector(selector) {
      return selector === '.detail-steps' ? detailChoices : selector === '.particle-stage' ? stage : selector === '.scene-copy' ? sceneCopy : selector === '.theme-toggle' ? theme : selector === 'link[rel="icon"]' ? icon : selector === '[data-home]' ? home : selector === '[data-resume]' ? resume : selector === '[data-projects]' ? projectsLink : selector === 'dialog[open]' ? [about, projectInfo].find(d => d.open) : null;
    },
    querySelectorAll(selector) { return selector === '[data-backend-preview]' ? backendPreviews : selector === '[data-project-group]' ? groupButtons : selector === '[data-detail-step]' ? detailSteps : selector === '[data-detail-content]' ? detailContents : selector === '[data-section-link]' ? sectionLinks : selector === '[data-scene]' ? buttons : selector === '[data-project-note]' ? notes : selector === '[data-open]' ? [experience, contact, details, welcomeExperience, welcomeContact] : selector === 'dialog' ? [about] : []; },
  };
  const location = { pathname: '/', hash };
  const scenes = [];
  win.addEventListener('portfolio:scene', event => scenes.push(event.detail.index));
  const history = { replaceState(_state, _title, value) { location.hash = value.startsWith('#') ? value : ''; } };
  const timers = [];
  vm.runInNewContext((catalog ? fs.readFileSync(path.join(__dirname, '../dist/backend-releases.js'), 'utf8') : '') + '\n' + fs.readFileSync(path.join(__dirname, '../dist/script.js'), 'utf8'), {
    URL,
    document, location, history, HTMLDialogElement: Dialog, CustomEvent, matchMedia: () => phoneViewport,
    addEventListener: win.addEventListener.bind(win), dispatchEvent: win.dispatchEvent.bind(win),
    localStorage: { getItem() { return null; }, setItem() {} }, navigator: {}, setTimeout(fn) { timers.push(fn); },
  });
  const mode = key => win.dispatchEvent(new CustomEvent('portfolio:mode', { detail: { mode: key } }));
  const ready = () => { body.classList.add('work-ui-ready'); win.dispatchEvent(new CustomEvent('portfolio:work-ready')); };
  return { groupButtons, notes, detailChoices, projectNotes, detailSteps, detailContents, document, win, body, buttons, experience, contact, resume, about, location, scenes, mode, ready, projectsLink, sectionLinks, home, ids, timers, stage, phoneViewport };
}

test('backend semantic routes select only explicit backend models, even after late module readiness', () => {
  for (const [key, index] of [['saas-core', 4], ['feature-flags', 5], ['incident-intelligence', 6]]) {
    const f = fixture(`#${key}`, true);
    const { releases, destination } = releaseState(path.resolve(__dirname, '..'));
    const demo = destination(releases[key]?.demo);
    assert.equal(f.body.classList.contains('backend-view'), true);
    assert.equal(f.scenes.at(-1), index + 5, 'backend presentation dispatches its explicit backend model');
    assert.equal(f.ids.get('scene-launch').hidden, !demo, 'only an accepted live destination can launch');
    assert.equal(f.ids.get('scene-launch').href, demo ?? undefined);
    assert.equal(f.ids.get('backend-availability').hidden, !!demo);
    assert.equal(f.buttons[index].getAttribute('aria-pressed'), 'true');
    assert.deepEqual(f.buttons.slice(1).map(b => b.hidden), [true, true, true, false, false, false]);
    f.ready(); f.win.emit('portfolio:graphics-ready');
    assert.equal(f.location.hash, `#${key}`);
    assert.equal(f.scenes.at(-1), index + 5);
    assert(f.scenes.every(scene => scene < 4 || scene > 8), 'never a professional model');
    f.ids.get('scene-details').emit('click');
    assert.equal(f.notes[index - 1].hidden, false);
    const before = f.scenes.length;
    f.ids.get('scene-home').emit('click');
    assert.equal(f.location.hash, `#${key}`);
    assert.equal(f.scenes.length, before, 'reading return never resets the renderer');
    f.ids.get('scene-home').emit('click');
    assert.equal(f.location.hash, '#projects');
    assert.equal(f.ids.get('project-groups').hidden, false);
    f.ids.get('scene-home').emit('click'); assert.equal(f.location.hash, '');
  }
});

test('groups, project choices and notes replace each other rather than stacking rows', () => {
  const f = fixture('#projects', true);
  assert.equal(f.ids.get('projects').hidden, true);
  assert.equal(f.ids.get('welcome-sections').hidden, true);
  f.groupButtons[0].emit('click');
  assert.equal(f.location.hash, '#saas-core');
  assert.equal(f.ids.get('project-groups').hidden, true);
  assert.equal(f.ids.get('projects').hidden, false);
  f.buttons[5].emit('click');
  assert.equal(f.location.hash, '#feature-flags');
  f.win.emit('keydown', { key: 'Escape' });
  assert.equal(f.location.hash, '#projects', 'siblings do not become Back history');
  f.groupButtons[1].emit('click');
  assert.equal(f.location.hash, '#terra'); assert.equal(f.scenes.at(-1), 1);
  assert.equal(f.ids.get('backend-capture').hidden, true);
  assert.deepEqual(f.buttons.slice(1).map(b => b.hidden), [false, false, false, true, true, true]);
  f.buttons[3].emit('click'); assert.equal(f.scenes.at(-1), 3);
  f.location.hash = '#construct'; f.win.emit('hashchange');
  assert.equal(f.scenes.at(-1), 2);
});

test('backend HTML stays useful without the renderer and keeps real captures as the honest fallback', () => {
  const f = fixture('#incident-intelligence');
  assert.equal(f.ids.get('backend-capture-image').hidden, false);
  assert.match(f.ids.get('backend-capture-image').src, /incident-intelligence-local\.png$/);
  assert.match(f.ids.get('backend-capture-caption').textContent, /^Model unavailable\. Live demo capture/);
  assert.doesNotMatch(f.ids.get('backend-capture-caption').textContent, /Final revision pending|Representative/);
  assert.match(f.ids.get('backend-capture-caption').textContent, /Read-only synthetic stream/);
  assert.doesNotMatch(f.ids.get('backend-capture-caption').textContent, /1eb537d|[a-f0-9]{40}/);
  const preview = f.document.querySelectorAll('[data-backend-preview]')[0];
  assert.equal(preview.width, 1520); assert.equal(preview.height, 1000);
  assert.match(preview.src, /incident-intelligence-local\.png$/);
  f.location.hash = '#saas-core'; f.win.emit('hashchange');
  assert.match(f.ids.get('backend-capture-image').src, /saas-core-local\.png$/);
  f.location.hash = '#contact'; f.win.emit('hashchange');
  assert.equal(f.ids.get('backend-capture').hidden, true);
  assert.equal(f.body.classList.contains('backend-view'), false);
});

test('accepted hosted Feature Flags keeps a real link and plain operational copy without a renderer', () => {
  const f = fixture('#feature-flags', true);
  assert.equal(f.ids.get('scene-launch').hidden, false);
  assert.equal(f.ids.get('scene-launch').href, 'https://feature-flags-showcase.onrender.com/');
  assert.match(f.ids.get('backend-capture-caption').textContent, /Live demo capture/);
  assert.match(f.ids.get('backend-capture-caption').textContent, /Private, temporary sandbox/);
  assert.match(f.ids.get('backend-capture-caption').textContent, /about a minute/);
  assert.doesNotMatch(f.ids.get('backend-capture-caption').textContent, /311cadc|ad1376b|[a-f0-9]{40}/);
  assert.match(f.ids.get('backend-capture-image').alt, /verified live HTTPS demo/);
  assert.equal(f.scenes.at(-1), 10);
});

test('backend, creative, professional and backend selections each dispatch their own renderer identity', () => {
  const f = fixture('#saas-core', true); f.ready();
  assert.equal(f.scenes.at(-1), 9);
  f.ids.get('scene-details').emit('click'); f.detailSteps[2].emit('click');
  f.win.emit('portfolio:graphics-ready');
  assert.equal(f.scenes.at(-1), 9, 'late graphics readiness keeps the backend selection');
  assert.equal(f.ids.get('project-info').hidden, false, 'notes stay open across renderer readiness');
  f.buttons[6].emit('click');
  assert.equal(f.scenes.at(-1), 11); assert.equal(f.ids.get('project-info').hidden, false, 'notes stay open across project changes');
  f.location.hash = '#nacre'; f.win.emit('hashchange'); assert.equal(f.scenes.at(-1), 2);
  f.mode('replication'); assert.equal(f.scenes.at(-1), 5);
  f.location.hash = '#feature-flags'; f.win.emit('hashchange'); assert.equal(f.scenes.at(-1), 10);
  assert.equal(f.body.classList.contains('backend-view'), true);
  assert.equal(f.body.classList.contains('work-view'), false);
});

test('a missing release catalog hides links while direct navigation still works', () => {
  const f = fixture('#feature-flags', true, false);
  assert.equal(f.ids.get('scene-launch').hidden, true);
  assert.equal(f.location.hash, '#feature-flags');
  f.ids.get('scene-home').emit('click');
  assert.equal(f.location.hash, '#projects');
  f.groupButtons[1].emit('click');
  assert.equal(f.location.hash, '#terra'); assert.equal(f.scenes.at(-1), 1);
});

test('phone navigation stays outside reading panels across routes and returns to desktop composition on resize', () => {
  const f = fixture('', true); f.ready();
  const navigation = f.ids.get('section-navigation');
  assert.equal(navigation.parentElement, f.stage);
  f.buttons[3].emit('click'); f.ids.get('scene-details').emit('click');
  assert.equal(navigation.parentElement, f.stage, 'project notes cannot clip or reposition phone navigation');
  f.resume.emit('click'); assert.equal(navigation.parentElement, f.stage);
  f.contact.emit('click'); assert.equal(navigation.parentElement, f.stage);
  f.experience.emit('click'); assert.equal(navigation.parentElement, f.stage);
  f.phoneViewport.matches = false; f.phoneViewport.emit('change');
  assert.equal(navigation.parentElement, f.ids.get('work-navigation'));
  f.phoneViewport.matches = true; f.phoneViewport.emit('change');
  assert.equal(navigation.parentElement, f.stage);
  f.home.emit('click');
  assert.equal(f.document.activeElement, f.ids.get('welcome-resume'));
  assert.equal(f.ids.get('welcome-sections').hidden, false);
});

test('phone Back pops project notes before leaving the selected project, while section siblings return Home', () => {
  const f = fixture('#pelagic', true); f.ready();
  const panel = f.ids.get('project-info'), opener = f.ids.get('scene-details'), back = f.ids.get('scene-home');
  opener.emit('click'); f.detailSteps[1].emit('click'); panel.scrollTop = 91;
  const sceneCount = f.scenes.length;
  assert.equal(back.getAttribute('aria-label'), 'Back to project');
  assert.equal(f.detailChoices.parentElement, f.stage);
  back.emit('click');
  assert.equal(panel.hidden, true);
  assert.equal(f.detailChoices.parentElement, panel);
  assert.equal(f.detailChoices.nextSibling, f.projectNotes);
  assert.equal(f.location.hash, '#pelagic');
  assert.equal(f.document.activeElement, opener);
  assert.equal(f.scenes.length, sceneCount, 'Back from reading must not reset or morph the model');
  assert.equal(back.getAttribute('aria-label'), 'Back to project groups');
  opener.emit('click');
  assert.equal(panel.scrollTop, 91);
  assert.deepEqual(f.detailContents.map(node => node.hidden), [true, false, true]);
  back.emit('click'); back.emit('click');
  assert.equal(f.location.hash, '#projects');
  back.emit('click');
  assert.equal(f.location.hash, '');
  assert.equal(f.ids.get('welcome-sections').hidden, false);
  f.experience.emit('click'); f.mode('replication'); f.mode('payments');
  back.emit('click');
  assert.equal(f.location.hash, '', 'Back goes to the parent, not previously visited sibling tabs');
  f.resume.emit('click'); f.win.emit('keydown', { key: 'Escape' });
  assert.equal(f.location.hash, '');
});

test('Home offers Experience directly, retaining its native fallback', () => {
  const f = fixture();
  f.ids.get('welcome-experience').emit('click'); assert.equal(f.about.open, true);
  f.about.close(); f.ready(); f.ids.get('welcome-experience').emit('click');
  assert.equal(f.scenes.at(-1), 4); assert.equal(f.about.open, false);
  f.home.emit('click'); assert.equal(f.ids.get('welcome-experience').hidden, false);
  f.buttons[1].emit('click'); assert.equal(f.ids.get('welcome-experience').hidden, true);
});

test('one content navigation follows details and every professional section, with Contact reachable from Home', () => {
  const f = fixture(); f.ready();
  const navigation = f.ids.get('section-navigation'), copy = f.document.querySelector('.scene-copy');
  assert.equal(navigation.parentElement, copy);
  f.buttons[2].emit('click'); f.ids.get('scene-details').emit('click');
  assert.equal(navigation.parentElement, f.ids.get('project-info'));
  f.contact.emit('click');
  assert.equal(navigation.parentElement, f.ids.get('work-navigation'));
  assert.equal(f.ids.get('project-info').hidden, true);
  f.resume.emit('click'); assert.equal(f.location.hash, '#work-career');
  f.experience.emit('click'); assert.equal(f.location.hash, '#work-knowledge');
  f.projectsLink.emit('click'); assert.equal(f.location.hash, '#projects');
  assert.equal(navigation.parentElement, copy);
  assert.equal(f.document.activeElement, f.ids.get('project-groups'));
  f.home.emit('click'); assert.equal(f.document.activeElement, f.ids.get('welcome-resume'));
  f.ids.get('welcome-contact').emit('click');
  assert.equal(f.scenes.at(-1), 8);
  assert.equal(f.contact.getAttribute('aria-current'), 'location');
});

test('phone section rail switches parents from every interior without a Home detour', () => {
  const f = fixture('#feature-flags', true); f.ready();
  const navigation = f.ids.get('section-navigation'), row = f.ids.get('welcome-sections');
  f.ids.get('scene-details').emit('click');
  const visit = (link, section) => {
    link.emit('click');
    assert.equal(f.document.body.getAttribute('data-section'), section);
    assert.equal(link.getAttribute('aria-current'), 'location');
    assert.equal(row.hidden, true, `${section} must not pass through Home`);
    assert.equal(navigation.parentElement, f.stage, 'one shared rail node stays outside scrolling panels');
  };
  visit(f.experience, 'experience');
  assert.equal(f.ids.get('project-info').hidden, true, 'notes close when another section opens');
  visit(f.resume, 'resume'); visit(f.contact, 'contact'); visit(f.projectsLink, 'projects');
  assert.equal(f.location.hash, '#projects');
  f.home.emit('click');
  assert.equal(f.location.hash, '', 'Back from the project groups is still Home, not rail history');
});

test('the Home selector row routes Resume and never remains behind another section', () => {
  const f = fixture(); const row = f.ids.get('welcome-sections');
  assert.equal(row.hidden, false);
  let prevented = false;
  f.ids.get('welcome-resume').emit('click', { preventDefault() { prevented = true; } });
  assert.equal(prevented, false, 'PDF fallback before professional enhancement');
  f.ready(); f.ids.get('welcome-resume').emit('click');
  assert.equal(f.scenes.at(-1), 7); assert.equal(row.hidden, true);
  f.home.emit('click'); assert.equal(row.hidden, false);
  const before = f.scenes.length;
  f.ids.get('welcome-resume').emit('click', { ctrlKey: true, preventDefault() { throw new Error('modified PDF link intercepted'); } });
  assert.equal(f.scenes.length, before);
  f.ids.get('welcome-projects').emit('click'); assert.equal(row.hidden, true);
  f.home.emit('click'); f.ids.get('welcome-experience').emit('click'); assert.equal(row.hidden, true);
  assert.equal(fixture('#resume').ids.get('welcome-sections').hidden, true, 'early fallback route hides Home choices');
});

test('welcome context responds to focused choices without navigating or starting a tour', () => {
  const f = fixture(); f.ready(); const before = f.scenes.length;
  f.ids.get('welcome-experience').emit('focus');
  assert.equal(f.ids.get('scene-title').textContent, 'Engineering in practice');
  assert.equal(f.scenes.length, before); assert.equal(f.location.hash, '');
  f.ids.get('welcome-experience').emit('blur');
  assert.equal(f.ids.get('scene-title').textContent, 'Software Engineer');
  f.ids.get('welcome-projects').emit('pointerenter');
  assert.equal(f.ids.get('scene-title').textContent, 'Systems & experiences');
  f.buttons[2].emit('click'); f.ids.get('welcome-projects').emit('pointerleave');
  assert.equal(f.ids.get('scene-title').textContent, 'NACRE', 'stale hover cannot overwrite a selected scene');
  assert.equal(f.timers.length, 0);
});

test('project field notes are nonmodal, explorable and close on navigation or Escape', () => {
  const f = fixture(); f.buttons[2].emit('click');
  const details = f.ids.get('scene-details'), panel = f.ids.get('project-info');
  details.emit('click');
  assert.equal(panel.hidden, false); assert.equal(panel.open, undefined, 'must not showModal');
  assert.equal(f.document.activeElement, f.ids.get('project-info-title'));
  assert.deepEqual(f.detailContents.map(content => content.hidden), [false, true, true]);
  f.detailSteps[1].emit('click');
  assert.deepEqual(f.detailContents.map(content => content.hidden), [true, false, true]);
  f.detailSteps[2].emit('click');
  assert.deepEqual(f.detailContents.map(content => content.hidden), [true, true, false]);
  f.win.emit('keydown', { key: 'Escape' });
  assert.equal(panel.hidden, true); assert.equal(f.document.activeElement, details);
  assert.equal(f.location.hash, '#nacre');
  details.emit('click'); f.buttons[3].emit('click'); assert.equal(panel.hidden, false);
  assert.deepEqual(f.detailContents.map(content => content.hidden), [false, true, true]);
  details.emit('click'); f.ready(); f.experience.emit('click'); assert.equal(panel.hidden, true);
});

test('contextual notes retain reading step and scroll when returning, without another scene event', () => {
  const f = fixture('#pelagic'), panel = f.ids.get('project-info'), opener = f.ids.get('scene-details');
  opener.emit('click');
  f.detailSteps[1].emit('click'); panel.scrollTop = 128;
  const sceneCount = f.scenes.length;
  f.ids.get('close-project-details').emit('click');
  assert.equal(panel.hidden, true); assert.equal(f.document.activeElement, opener);
  assert.equal(opener.getAttribute('aria-expanded'), 'false');
  panel.scrollTop = 0; // display:none may clamp a browser's scroll offset.
  opener.emit('click');
  assert.equal(panel.hidden, false); assert.equal(panel.scrollTop, 128);
  assert.equal(opener.getAttribute('aria-expanded'), 'true');
  assert.equal(f.document.activeElement, f.ids.get('project-info-title'));
  assert.deepEqual(f.detailContents.map(content => content.hidden), [true, false, true]);
  assert.equal(f.scenes.length, sceneCount, 'reading leaves model orientation and scene alone');
  assert.equal(f.location.hash, '#pelagic');
  f.win.emit('keydown', { key: 'Escape' });
  f.win.emit('keydown', { key: 'Escape' });
  assert.equal(f.document.activeElement, opener); assert.equal(f.location.hash, '#pelagic');
  f.buttons[1].emit('click'); opener.emit('click');
  assert.deepEqual(f.detailContents.map(content => content.hidden), [false, true, true]);
  assert.equal(panel.scrollTop, 0, 'a different project starts its own overview');
});

test('cancelled or modified Escape does not close contextual notes', () => {
  for (const flags of [{ defaultPrevented: true }, { ctrlKey: true }, { metaKey: true }, { altKey: true }]) {
    const f = fixture('#nacre'); f.ids.get('scene-details').emit('click');
    f.win.emit('keydown', { key: 'Escape', ...flags });
    assert.equal(f.ids.get('project-info').hidden, false);
  }
});

test('fallback experience stays nonmodal when enhancement is unavailable', () => {
  const f = fixture(); f.experience.emit('click'); assert.equal(f.about.open, true);
  f.win.emit('keydown', { key: 'Escape' }); assert.equal(f.about.open, false);
  let prevented = false; f.resume.dispatchEvent({ type: 'click', preventDefault() { prevented = true; } });
  assert.equal(prevented, false, 'approved PDF must remain a direct fallback');
});

test('a fallback panel cannot remain over a later project or professional selection', () => {
  const f = fixture(); f.experience.emit('click');
  f.win.emit('keydown', { key: '3' });
  assert.equal(f.about.open, false); assert.equal(f.scenes.at(-1), 0);
  assert.equal(f.ids.get('project-groups').hidden, false);
  f.home.emit('click'); f.experience.emit('click'); f.ready(); f.resume.emit('click');
  assert.equal(f.about.open, false); assert.equal(f.scenes.at(-1), 7);
});

test('welcome stays on the name after enhancement, graphics readiness and idle time', () => {
  const f = fixture(); f.ready();
  assert.equal(f.scenes.at(-1), 0);
  assert.equal(f.location.hash, '', 'automatic default keeps the clean home URL');
  assert.equal(f.sectionLinks.some(link => link.getAttribute('aria-current') === 'location'), false);
  f.win.emit('portfolio:graphics-ready');
  assert.equal(f.scenes.length, 1);
  assert.equal(f.timers.length, 0, 'welcome must not schedule a slide or delayed route');
  f.buttons[2].emit('click'); const afterSelection = f.scenes.length; f.ready();
  assert.equal(f.scenes.length, afterSelection);
  assert.equal(f.location.hash, '#nacre');
});

test('professional scenes and Escape preserve the selected project', () => {
  const f = fixture(); f.buttons[1].emit('click'); f.ready(); f.experience.emit('click');
  assert.equal(f.about.open, undefined);
  assert.equal(f.scenes.at(-1), 4); assert.equal(f.location.hash, '#work-knowledge');
  f.mode('replication'); assert.equal(f.scenes.at(-1), 5);
  f.mode('payments'); assert.equal(f.scenes.at(-1), 6);
  f.win.emit('keydown', { key: 'Escape' });
  assert.equal(f.scenes.at(-1), 1); assert.equal(f.location.hash, '#terra');
  assert.equal(f.body.classList.contains('work-view'), false);
  assert.equal(f.buttons[1].getAttribute('aria-pressed'), 'true');
});

test('professional Home intent and project Home action restore the welcome and its focus', () => {
  const f = fixture(); f.ready(); f.resume.emit('click');
  f.win.dispatchEvent({ type: 'portfolio:mode', detail: { mode: null, destination: 'home' } });
  assert.equal(f.scenes.at(-1), 0); assert.equal(f.location.hash, '');
  assert.equal(f.ids.get('welcome-sections').hidden, false);
  assert.equal(f.document.activeElement, f.ids.get('welcome-resume'));
  f.buttons[2].emit('click'); f.ids.get('scene-home').emit('click');
  assert.equal(f.scenes.at(-1), 0);
  assert.equal(f.document.activeElement, f.ids.get('project-groups'));
  f.ids.get('scene-home').emit('click');
  assert.equal(f.document.activeElement, f.ids.get('welcome-resume'));
});

test('career/contact routes use their distinct scenes and reject malformed mode requests', () => {
  const f = fixture(); f.ready(); let prevented = false;
  f.resume.dispatchEvent({ type: 'click', preventDefault() { prevented = true; } });
  assert.equal(prevented, true); assert.equal(f.scenes.at(-1), 7);
  f.contact.emit('click'); assert.equal(f.scenes.at(-1), 8);
  const before = f.scenes.length;
  for (const value of [undefined, {}, 'toString', 5]) f.mode(value);
  assert.equal(f.scenes.length, before);
  f.mode(null); assert.equal(f.scenes.at(-1), 1);
});
test('modified resume clicks keep the native PDF destination without changing the active scene', () => {
  for (const flags of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { defaultPrevented: true }]) {
    const f = fixture(); f.ready(); f.buttons[2].emit('click');
    const before = f.scenes.length;
    let prevented = false;
    f.resume.dispatchEvent({ type: 'click', ...flags, preventDefault() { prevented = true; } });
    assert.equal(prevented, false);
    assert.equal(f.scenes.length, before);
    assert.equal(f.location.hash, '#nacre');
  }
});

test('explicit professional destinations survive delayed mounting without URL changes', () => {
  for (const [hash, index] of [['#work-payments', 6], ['#experience', 4], ['#career', 7], ['#contact', 8]]) {
    const f = fixture(hash); f.ready();
    assert.equal(f.scenes.at(-1), index); assert.equal(f.location.hash, hash);
  }
});

test('four ordered sections keep their own active state and remember the selected personal project', () => {
  const html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
  assert.deepEqual([...html.matchAll(/data-section-link="([^"]+)"/g)].map(m => m[1]), ['resume', 'experience', 'projects', 'contact']);
  assert.deepEqual([...html.matchAll(/data-scene="(\d)"/g)].map(m => Number(m[1])), [1, 2, 3, 4, 5, 6]);
  const f = fixture(); f.ready();
  f.resume.emit('click'); assert.equal(f.resume.getAttribute('aria-current'), 'location');
  f.projectsLink.emit('click'); assert.equal(f.scenes.at(-1), 0);
  assert.equal(f.projectsLink.getAttribute('aria-current'), 'location');
  f.buttons[3].emit('click'); f.contact.emit('click');
  assert.equal(f.contact.getAttribute('aria-current'), 'location');
  f.projectsLink.emit('click'); assert.equal(f.scenes.at(-1), 0);
  assert.equal(f.location.hash, '#projects');
  f.groupButtons[1].emit('click'); assert.equal(f.location.hash, '#terra');
  assert.equal(f.sectionLinks.filter(link => link.getAttribute('aria-current') === 'location').length, 1);
});

test('welcome background choice opens Resume and project choice opens the demos', () => {
  const f = fixture(); f.ready();
  assert.equal(f.ids.get('projects').hidden, true);
  const background = f.ids.get('scene-launch');
  assert.equal(background.textContent, 'Explore my background');
  assert.equal(background.href, './Andrei_Bautin_Resume.pdf');
  assert.equal(f.ids.get('scene-details').hidden, true);
  background.emit('click'); assert.equal(f.scenes.at(-1), 7);
  f.home.emit('click'); assert.equal(f.scenes.at(-1), 0);
  assert.equal(f.ids.get('welcome-projects').hidden, false);
  f.ids.get('welcome-projects').emit('click'); assert.equal(f.scenes.at(-1), 0);
  assert.equal(f.ids.get('project-groups').hidden, false);
  f.groupButtons[1].emit('click');
  assert.equal(f.ids.get('projects').hidden, false);
  assert.equal(f.ids.get('welcome-projects').hidden, true);
  assert.equal(f.ids.get('scene-details').hidden, false);
  f.home.emit('click');
  assert.equal(f.ids.get('projects').hidden, true);
  assert.equal(f.ids.get('project-groups').hidden, false);
});

test('skip navigation exposes and focuses the picker; panel return opens a visible first demo', () => {
  const f = fixture(); f.ready();
  f.location.hash = '#projects'; f.win.emit('hashchange');
  assert.equal(f.ids.get('project-groups').hidden, false);
  assert.equal(f.document.activeElement, f.ids.get('project-groups'));
  assert.equal(f.scenes.at(-1), 0);
  f.home.emit('click'); f.resume.emit('click'); f.mode(null);
  assert.equal(f.scenes.at(-1), 1);
  assert.equal(f.ids.get('projects').hidden, false);
  f.home.emit('click'); f.resume.emit('click'); f.win.emit('keydown', { key: 'Escape' });
  assert.equal(f.ids.get('projects').hidden, false);
  assert.equal(f.scenes.at(-1), 1);
});

test('explicit Projects deep link and early Home choice survive delayed enhancement', () => {
  const projects = fixture('#projects'); projects.ready();
  assert.equal(projects.scenes.at(-1), 0); assert.equal(projects.location.hash, '#projects');
  const home = fixture(); home.home.emit('click'); const before = home.scenes.length; home.ready();
  assert.equal(home.scenes.length, before); assert.equal(home.scenes.at(-1), 0);
});

test('graphics readiness restores only the visitor-selected professional target', () => {
  const f = fixture(); f.ready(); f.resume.emit('click');
  f.win.emit('portfolio:graphics-ready');
  assert.equal(f.scenes.at(-1), 7);
});

test('background choice retains PDF fallback and modified native clicks', () => {
  const fallback = fixture(); let prevented = false;
  fallback.ids.get('scene-launch').emit('click', { preventDefault() { prevented = true; } });
  assert.equal(prevented, false);
  for (const flags of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { defaultPrevented: true }]) {
    const f = fixture(); f.ready(); const count = f.scenes.length; prevented = false;
    f.ids.get('scene-launch').emit('click', { ...flags, preventDefault() { prevented = true; } });
    assert.equal(prevented, false); assert.equal(f.scenes.length, count);
  }
});

test('professional destinations show a matching summary before optional UI is ready or if it never loads', () => {
  for (const [hash, target, title] of [['#resume', 7, 'Career & credentials'], ['#experience', 4, 'Engineering knowledge assistant'], ['#work-replication', 5, 'Asynchronous data replication'], ['#work-payments', 6, 'Payment automation'], ['#contact', 8, 'Get in touch']]) {
    const f = fixture(hash);
    assert.equal(f.scenes.at(-1), target); assert.equal(f.ids.get('scene-title').textContent, title);
    assert.equal(f.body.classList.contains('work-fallback'), true);
    assert.equal(f.ids.get('scene-launch').href, target === 8 ? 'mailto:andreibautin94@gmail.com' : './Andrei_Bautin_Resume.pdf');
    f.win.emit('portfolio:graphics-ready'); assert.equal(f.scenes.at(-1), target);
    assert.equal(f.ids.get('scene-title').textContent, title); assert.equal(f.location.hash, hash);
    f.ready(); assert.equal(f.scenes.at(-1), target); assert.equal(f.body.classList.contains('work-fallback'), false);
    f.home.emit('click'); assert.equal(f.scenes.at(-1), 0);
  }
});

test('modified Home clicks preserve native anchor behavior and the selected scene', () => {
  for (const flags of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { defaultPrevented: true }]) {
    const f = fixture('#nacre'); let prevented = false; const before = f.scenes.length;
    f.home.emit('click', { ...flags, preventDefault() { prevented = true; } });
    assert.equal(prevented, false); assert.equal(f.scenes.length, before); assert.equal(f.location.hash, '#nacre');
  }
});

test('number shortcuts follow section order and a consumed Escape cannot leave the view again', () => {
  const f = fixture(); f.ready();
  for (const [key, scene] of [['2', 4], ['3', 0], ['4', 8], ['1', 7]]) {
    f.win.emit('keydown', { key }); assert.equal(f.scenes.at(-1), scene);
  }
  const before = f.scenes.length;
  f.win.emit('keydown', { key: 'Escape', defaultPrevented: true });
  assert.equal(f.scenes.length, before);
});
