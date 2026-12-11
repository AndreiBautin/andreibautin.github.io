// Optional real-browser acceptance, outside verify. Reuses an explicitly supplied
// installed Playwright SDK; it never installs dependencies or launches a visible
// window. Run only after acquiring the shared heavy grant.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { createServer } = require('../serve.cjs');
const { releaseState } = require('./check-portfolio-release.cjs');

const ORIGIN = 'http://127.0.0.1:4357';
const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const isPhone = ({ width, height }) => width <= 600 || width <= 1000 && height <= 500;
const bodyHas = (page, name) => page.evaluate(className => document.body.classList.contains(className), name);

const SECTIONS = ['resume', 'experience', 'projects', 'contact'];
const overlaps = (a, b) => a.x < b.x + b.width - .5 && b.x < a.x + a.width - .5 && a.y < b.y + b.height - .5 && b.y < a.y + a.height - .5;
// Global section switching: exactly one #section-navigation, four visible
// links, 44px targets, no overlap with Back/copy/bottom rows, and every link
// wins its own hit test. Returns the link rectangles for the caller.
async function assertRail(page, phone, label) {
  const state = await page.evaluate(() => {
    const box = element => { const r = element.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
    const visible = element => { const r = element.getBoundingClientRect(), style = getComputedStyle(element); return r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none'; };
    const links = [...document.querySelectorAll('#section-navigation [data-section-link]')];
    const others = [...document.querySelectorAll('.scene-copy,.project-inspector,.work-hud,.scene-picker,.detail-steps,.phone-contact-options,#welcome-sections')].filter(visible).map(element => ({ name: element.id || element.className, ...box(element) }));
    const back = document.getElementById('scene-home');
    return {
      navCount: document.querySelectorAll('#section-navigation').length,
      linkCount: document.querySelectorAll('[data-section-link]').length,
      links: links.map(link => ({ section: link.dataset.sectionLink, visible: visible(link), current: link.getAttribute('aria-current'), clipped: link.scrollWidth > link.clientWidth + 1, hit: (() => { const r = link.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('[data-section-link]') === link; })(), ...box(link) })),
      back: { visible: visible(back), ...box(back) },
      others, width: innerWidth, height: innerHeight, section: document.body.dataset.section,
    };
  });
  assert.equal(state.navCount, 1, `${label}: one navigation node`);
  assert.equal(state.linkCount, 4, `${label}: no duplicated section links`);
  assert.deepEqual(state.links.map(link => link.section), SECTIONS);
  for (const link of state.links) {
    assert(link.visible, `${label}: ${link.section} visible`);
    assert(link.height >= 43.5 && (!phone || link.width >= 43.5), `${label}: ${link.section} target ${link.width}x${link.height}`);
    assert(link.x >= 0 && link.x + link.width <= state.width + .5 && link.y >= 0 && link.y + link.height <= state.height + .5, `${label}: ${link.section} inside viewport`);
    assert(!link.clipped, `${label}: ${link.section} label fits`);
    assert(link.hit, `${label}: ${link.section} receives its own pointer`);
    assert(!overlaps(link, state.back), `${label}: ${link.section} clear of Back`);
    if (phone) for (const other of state.others) assert(!overlaps(link, other), `${label}: ${link.section} overlaps ${other.name}`);
  }
  state.links.forEach((link, i) => state.links.slice(i + 1).forEach(next => assert(!overlaps(link, next), `${label}: links overlap`)));
  assert.equal(state.links.filter(link => link.current === 'location').length, 1, `${label}: one active parent`);
  return state;
}
const activeParent = page => page.evaluate(() => document.querySelector('[data-section-link][aria-current="location"]')?.dataset.sectionLink);
const ready = page => page.waitForFunction(() => document.body.classList.contains('field-ready'));
// Switch parents directly. activate(page, name) performs the real click or tap.
async function switchSections(page, phone, size, activate) {
  await page.waitForFunction(() => document.body.classList.contains('field-ready'));
  for (const [name, hash] of [['experience', '#work-knowledge'], ['resume', '#work-career'], ['contact', null], ['projects', '#projects']]) {
    await activate(page.locator(`#section-navigation [data-section-link="${name}"]`));
    await page.waitForFunction(section => document.body.dataset.section === section, name);
    if (hash) assert.equal(new URL(page.url()).hash, hash, `${size}: ${name} route`);
    assert.equal(await page.locator('#welcome-sections').isVisible(), false, `${size}: ${name} reached without a Home detour`);
    assert.equal(await activeParent(page), name, `${size}: ${name} is marked active`);
    await assertRail(page, phone, `${size} ${name}`);
  }
}

async function main() {
  const sdk = process.argv[2], output = process.argv[3];
  if (!sdk || !path.isAbsolute(sdk) || !output || !path.isAbsolute(output)) throw new Error('Supply absolute installed Playwright SDK and external evidence directory paths.');
  const { chromium } = require(sdk);
  fs.mkdirSync(output, { recursive: true });
  const root = path.resolve(__dirname, '..');
  const { releases, destination } = releaseState(root);
  const expectedDemo = key => destination(releases[key]?.demo);
  const sources = Object.fromEntries(['script.js', 'hero.js', 'backend-shapes.js', 'styles.css'].map(file => [file, sha256(fs.readFileSync(path.join(root, 'dist', file)))]));
  const report = { kind: 'local-headless-Chrome-acceptance', liveAcceptance: false, sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(), sourceDirty: !!execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim(), scriptSha256: sources['script.js'], sourceSha256: sources, captures: [], results: [] };
  const capture = async (page, file) => {
    await page.screenshot({ path: path.join(output, file) });
    report.captures.push({ file, sha256: sha256(fs.readFileSync(path.join(output, file))) });
  };
  const server = createServer();
  let browser;
  try {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(4357, '127.0.0.1', resolve); });
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce', timezoneId: 'America/Denver' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const phone = isPhone(viewport), size = `${viewport.width}x${viewport.height}`;
      await page.goto(`${ORIGIN}/#projects`);
      await page.locator('#project-groups').waitFor({ state: 'visible' });
      assert.equal(await page.locator('.scene-picker:visible').count(), 1);
      await page.mouse.move(0, 0);
      await capture(page, `${size}-groups.png`);
      await page.locator('[data-project-group="backend"]').click();
      assert.equal(new URL(page.url()).hash, '#saas-core');
      assert.equal(await page.locator('#scene-launch').isVisible(), !!expectedDemo('saas-core'));
      const models = {};
      for (const key of ['saas-core', 'feature-flags', 'incident-intelligence']) {
        await page.goto(`${ORIGIN}/#${key}`);
        await page.waitForFunction(() => document.body.classList.contains('backend-view') && document.body.classList.contains('field-ready'));
        // The user's 2026-12-11 change: a particle model, not a screenshot, is the main stage.
        assert.equal(await bodyHas(page, 'model-unavailable'), false, `${key} has its own backend model`);
        assert.equal(await page.locator('#backend-capture').isVisible(), false, 'the screenshot left the main stage');
        assert.equal(await page.locator('.hero-tech').isVisible(), true);
        assert.equal(await page.locator('#scene-launch').isVisible(), !!expectedDemo(key));
        if (expectedDemo(key)) assert.equal(await page.locator('#scene-launch').getAttribute('href'), expectedDemo(key));
        assert.equal(await page.locator('[data-backend-demo]:visible').count(), 0);
        assert.equal(await page.locator('.scene-picker:visible').count(), 1);
        const geometry = await page.locator('#projects').evaluate(nav => {
          const bounds = nav.getBoundingClientRect();
          return { x: bounds.x, right: bounds.right, bottom: bounds.bottom, width: innerWidth, height: innerHeight, pageWidth: document.documentElement.scrollWidth, pageHeight: document.documentElement.scrollHeight };
        });
        assert(geometry.x >= 0 && geometry.right <= geometry.width + 1 && geometry.bottom <= geometry.height + 1, JSON.stringify(geometry));
        assert(geometry.pageWidth <= geometry.width + 1 && geometry.pageHeight <= geometry.height + 1, 'single stage must not overflow the page');
        // Hit testing, not box arithmetic: Back must win its own point, and the
        // model's center must reach the canvas rather than the copy or Back.
        // Phones center the model in the canvas; desktop draws it right of center.
        const canvas = page.locator('.hero-tech'), box = await canvas.boundingBox();
        const cx = box.x + box.width * (phone ? .5 : .62), cy = box.y + box.height / 2;
        const hits = await page.evaluate(([x, y]) => {
          const back = document.getElementById('scene-home').getBoundingClientRect();
          return { back: !!document.elementFromPoint(back.x + back.width / 2, back.y + back.height / 2)?.closest('#scene-home'), model: document.elementFromPoint(x, y) === document.querySelector('.hero-tech') };
        }, [cx, cy]);
        assert(hits.back, 'Back stays outside the model and copy hit regions');
        assert(hits.model, 'the model stays directly draggable above or beside the copy');
        // Natural inspection changes the actual drawn model without navigating.
        await page.mouse.move(0, 0);
        const still = await canvas.screenshot();
        await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 90, cy + 24, { steps: 8 }); await page.mouse.up();
        await page.mouse.move(0, 0);
        const turned = await canvas.screenshot();
        assert(!still.equals(turned), `dragging turns the actual ${key} model`);
        await page.mouse.move(cx, cy); await page.mouse.wheel(0, -240); await page.mouse.move(0, 0);
        const zoomed = await canvas.screenshot();
        assert(!turned.equals(zoomed), `wheel zoom scales the actual ${key} model`);
        assert.equal(new URL(page.url()).hash, `#${key}`, 'inspection never navigates');
        models[key] = sha256(zoomed);
        await page.locator('#scene-details').click();
        await page.locator('[data-detail-step="build"]').click();
        assert.equal(await page.locator('#project-info').isVisible(), true);
        if (phone) {
          assert.equal(await page.locator('.scene-picker:visible').count(), 0, 'notes replace the picker row');
          assert.equal(await page.locator('.detail-steps:visible').count(), 1);
          await page.locator('#scene-home').click();
        } else await page.locator('#close-project-details').click();
        assert.equal(new URL(page.url()).hash, `#${key}`);
        await page.locator('#scene-details').click();
        assert.equal(await page.locator('[data-detail-step="build"]').getAttribute('aria-pressed'), 'true');
        if (key === 'feature-flags') { await page.mouse.move(0, 0); await capture(page, `${size}-notes.png`); }
        await page.locator('#close-project-details').click();
        await page.mouse.move(0, 0);
        await page.waitForTimeout(400); // the phone stage's inset transition
        assert(zoomed.equals(await canvas.screenshot()), 'a notes round trip keeps the inspected model orientation');
        await capture(page, `${size}-${key}.png`);
        await page.locator('#scene-home').click();
        assert.equal(new URL(page.url()).hash, '#projects');
        await page.locator('#scene-home').click();
        assert.equal(new URL(page.url()).hash, '');
      }
      assert.equal(new Set(Object.values(models)).size, 3, 'three distinct backend models were drawn');
      await page.goto(`${ORIGIN}/#feature-flags`);
      await page.locator('#scene-home').click();
      await page.locator('[data-project-group="interactive"]').click();
      assert.equal(new URL(page.url()).hash, '#terra');
      assert.equal(await page.locator('#backend-capture').isVisible(), false);
      assert.equal(await page.locator('#scene-launch').isVisible(), true);
      await page.mouse.move(0, 0);
      await capture(page, `${size}-creative.png`);
      await page.goto(`${ORIGIN}/#construct`);
      await page.waitForFunction(() => document.getElementById('scene-title').textContent === 'NACRE');
      assert.equal(await page.locator('[data-scene="2"]').getAttribute('aria-pressed'), 'true');
      // Parent navigation from every interior level, without a Home detour.
      await page.goto(`${ORIGIN}/#projects`);
      await ready(page);
      await page.mouse.move(0, 0);
      assert.equal(await activeParent(page), 'projects');
      await assertRail(page, phone, `${size} groups`);
      await capture(page, `${size}-parent-rail.png`);
      await switchSections(page, phone, size, link => link.click());
      for (const hash of ['#terra', '#saas-core']) {
        await page.goto(`${ORIGIN}/${hash}`); await ready(page);
        assert.equal(await activeParent(page), 'projects');
        await assertRail(page, phone, `${size} ${hash}`);
        await page.locator('#scene-details').click();
        assert.equal(await page.locator('#project-info').isVisible(), true);
        await assertRail(page, phone, `${size} ${hash} notes`);
        await page.locator('#section-navigation [data-section-link="experience"]').click();
        await page.waitForFunction(() => document.body.dataset.section === 'experience');
        assert.equal(await page.locator('#project-info').isVisible(), false, 'notes close when another section opens');
        assert.equal(await activeParent(page), 'experience');
        assert.equal(await page.locator('#welcome-sections').isVisible(), false, 'notes -> Experience skips Home');
      }
      // Back stays hierarchical after rail switching: Projects is a parent, so Back goes Home.
      await page.locator('#section-navigation [data-section-link="projects"]').click();
      assert.equal(new URL(page.url()).hash, '#projects');
      await page.locator('#scene-home').click();
      assert.equal(await page.locator('#welcome-sections').isVisible(), true, 'Back from Projects groups returns Home');
      for (const hash of ['#work-career', '#work-knowledge']) {
        await page.goto(`${ORIGIN}/${hash}`); await ready(page);
        await assertRail(page, phone, `${size} ${hash}`);
      }
      // Home keeps its four calm tiles and no header rail.
      await page.goto(`${ORIGIN}/`); await ready(page);
      assert.equal(await page.locator('#welcome-sections').isVisible(), true);
      assert.equal(await page.locator('#section-navigation').isVisible(), false, 'Home has no extra header');
      assert.deepEqual(errors, [], 'no uncaught runtime errors');
      report.results.push({ parentRail: true, viewport, groupHierarchy: true, backendDirectRoutes: true, backendModelStage: true, dragAndWheelChangeModel: true, notesRestoreWithOrientation: true, backHitClear: true, noPageOverflow: true, creativeReturn: true, runtimeErrors: errors });
      await context.close();
    }
    // Real browser touch emulation, separate from viewport-only mouse checks.
    // This verifies tap routing and CDP touch gestures, not a physical phone or native Safari.
    const touchContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const touchPage = await touchContext.newPage();
    await touchPage.goto(`${ORIGIN}/#projects`);
    assert(await touchPage.evaluate(() => navigator.maxTouchPoints > 0 && matchMedia('(pointer:coarse)').matches));
    await touchPage.locator('[data-project-group="backend"]').tap();
    assert.equal(new URL(touchPage.url()).hash, '#saas-core');
    await touchPage.locator('[data-scene="5"]').tap();
    await touchPage.waitForFunction(() => document.body.classList.contains('field-ready'));
    const touchCanvas = touchPage.locator('.hero-tech'), touchBox = await touchCanvas.boundingBox();
    const tx = touchBox.x + touchBox.width / 2, ty = touchBox.y + touchBox.height / 2, cdp = await touchContext.newCDPSession(touchPage);
    const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
    const touchStill = await touchCanvas.screenshot();
    await touch('touchStart', [[tx, ty]]);
    for (let step = 1; step <= 8; step++) await touch('touchMove', [[tx + step * 10, ty + step * 3]]);
    await touch('touchEnd', []);
    const touchTurned = await touchCanvas.screenshot();
    assert(!touchStill.equals(touchTurned), 'one-finger drag turns the Feature Flags model');
    await touch('touchStart', [[tx - 30, ty], [tx + 30, ty]]);
    for (let step = 1; step <= 8; step++) await touch('touchMove', [[tx - 30 - step * 8, ty], [tx + 30 + step * 8, ty]]);
    await touch('touchEnd', []);
    assert(!touchTurned.equals(await touchCanvas.screenshot()), 'two-finger pinch zooms the Feature Flags model');
    assert.equal(new URL(touchPage.url()).hash, '#feature-flags', 'touch inspection never navigates');
    await touchPage.locator('#scene-details').tap();
    await touchPage.locator('[data-detail-step="build"]').tap();
    await touchPage.locator('#scene-home').tap();
    assert.equal(new URL(touchPage.url()).hash, '#feature-flags');
    await touchPage.locator('#scene-details').tap();
    assert.equal(await touchPage.locator('[data-detail-step="build"]').getAttribute('aria-pressed'), 'true');
    await touchPage.locator('#scene-home').tap();
    await touchPage.locator('#scene-home').tap();
    assert.equal(new URL(touchPage.url()).hash, '#projects');
    await touchPage.locator('[data-project-group="interactive"]').tap();
    await touchPage.locator('[data-scene="1"]').tap();
    assert.equal(new URL(touchPage.url()).hash, '#terra');
    assert.equal(await touchPage.locator('#backend-capture').isVisible(), false);
    await capture(touchPage, '390x844-touch-creative.png');
    report.results.push({ touchEmulation: true, isMobile: true, hasTouch: true, backendTouchDragAndPinch: true, backendNotesBackAndCreativeTaps: true, physicalDevice: false });
    // Parent rail by real touch: direct section taps, no Home detour.
    await touchPage.goto(`${ORIGIN}/#projects`);
    await switchSections(touchPage, true, '390x844-touch', link => link.tap());
    await touchPage.mouse.move(0, 0);
    await capture(touchPage, '390x844-touch-parent-rail.png');
    report.results.push({ touchParentRail: true });
    await touchContext.close();

    // Count actual GPU draw calls: backend scenes now animate (user change,
    // 2026-12-11), a hidden document stops drawing, and returning resumes it.
    const motionContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' });
    await motionContext.addInitScript(() => {
      window.portfolioDrawCalls = 0;
      for (const Context of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
        if (!Context) continue;
        for (const name of ['drawArrays', 'drawElements']) {
          const draw = Context.prototype[name];
          Context.prototype[name] = function (...args) { window.portfolioDrawCalls++; return draw.apply(this, args); };
        }
      }
    });
    const motionPage = await motionContext.newPage();
    const draws = () => motionPage.evaluate(() => window.portfolioDrawCalls);
    const keepsDrawing = async () => motionPage.waitForFunction(before => window.portfolioDrawCalls > before + 5, await draws());
    await motionPage.goto(`${ORIGIN}/#feature-flags`);
    await motionPage.waitForFunction(() => document.body.classList.contains('field-ready'));
    await keepsDrawing();
    await motionPage.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    await motionPage.waitForTimeout(100);
    const hiddenAt = await draws();
    await motionPage.waitForTimeout(300);
    assert.equal(await draws(), hiddenAt, 'a hidden document stops real WebGL drawing');
    await motionPage.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
    await keepsDrawing();
    // backend -> creative -> professional -> backend, each a drawn model.
    const route = [['#terra', 'terra'], ['#work-replication', 'replication'], ['#incident-intelligence', 'incident']];
    for (const [hash] of route) {
      await motionPage.evaluate(value => { location.hash = value; }, hash);
      await motionPage.waitForTimeout(1700);
      assert.equal(await bodyHas(motionPage, 'model-unavailable'), false, `${hash} drew its own model`);
      await keepsDrawing();
    }
    assert.equal(await bodyHas(motionPage, 'backend-view'), true);
    report.results.push({ actualWebGLBackendDrawing: true, hiddenDocumentPause: true, resume: true, backendCreativeProfessionalBackend: true, pausedDrawCalls: hiddenAt });
    await motionContext.close();

    // Optional module and graphics failures: a missing backend module or no
    // graphics shows the honest capture fallback; a missing professional module
    // must not shift backend identities; links and notes stay usable throughout.
    for (const [blocked, key, fallback, flag] of [['backend-shapes.js', 'saas-core', true, 'model-unavailable'], ['work-shapes.js', 'incident-intelligence', false, 'model-unavailable'], ['vendor/three.hero.min.js', 'feature-flags', true, 'field-unavailable']]) {
      const failing = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      await failing.route(`**/${blocked}*`, request => request.abort());
      const page = await failing.newPage();
      await page.goto(`${ORIGIN}/#${key}`);
      await page.waitForFunction(() => document.body.classList.contains('field-ready') || document.body.classList.contains('field-unavailable'));
      await page.waitForTimeout(150);
      assert.equal(await bodyHas(page, flag), fallback, `${blocked}: ${flag}`);
      assert.equal(await page.locator('#backend-capture').isVisible(), fallback, `${blocked}: capture fallback only when the model cannot draw`);
      if (fallback) {
        assert.equal(await page.locator('.hero-tech').isVisible(), false);
        assert.equal(await page.locator('#field-status').isVisible(), true);
        assert.match(await page.locator('#backend-capture-caption').textContent(), /^Model unavailable\./);
        await page.waitForFunction(() => document.getElementById('backend-capture-image').naturalWidth > 0);
      }
      assert.equal(await page.locator('#scene-launch').isVisible(), !!expectedDemo(key));
      await page.locator('#scene-details').click();
      assert.equal(await page.locator('#project-info').isVisible(), true);
      await page.locator('#scene-home').click();
      await page.locator('#scene-home').click();
      await page.locator('[data-project-group="interactive"]').click();
      assert.equal(new URL(page.url()).hash, '#terra');
      assert.equal(await page.locator('#scene-launch').isVisible(), true);
      if (flag === 'model-unavailable') assert.equal(await bodyHas(page, 'model-unavailable'), false, `${blocked}: creative models still draw`);
      report.results.push({ blocked, key, honestFallback: fallback, identityPreserved: true, linksAndNotes: true });
      await failing.close();
    }

    // Actual network failure for both optional graphics modules and the release
    // catalog. The classic HTML navigation must still work with no fake links.
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.route(/\/(?:hero|story|backend-releases)\.js/, request => request.abort());
    const page = await context.newPage();
    await page.goto(`${ORIGIN}/#feature-flags`);
    await page.locator('#scene-details').click();
    assert.equal(await page.locator('#project-info').isVisible(), true);
    assert.equal(await page.locator('#scene-launch').isVisible(), false);
    await page.locator('#close-project-details').click();
    await page.locator('#scene-home').click();
    await page.locator('[data-project-group="interactive"]').click();
    assert.equal(await page.locator('#scene-launch').isVisible(), true);
    report.results.push({ rendererAndCatalogNetworkFailure: true, classicNavigation: true });
    await context.close();
    report.passed = true;
  } catch (error) { report.passed = false; report.error = error.stack; throw error; }
  finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
    report.finishedAtUtc = new Date().toISOString();
    fs.writeFileSync(path.join(output, 'manifest.json'), JSON.stringify(report, null, 2) + '\n');
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
