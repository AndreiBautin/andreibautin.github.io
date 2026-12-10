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

async function main() {
  const sdk = process.argv[2], output = process.argv[3];
  if (!sdk || !path.isAbsolute(sdk) || !output || !path.isAbsolute(output)) throw new Error('Supply absolute installed Playwright SDK and external evidence directory paths.');
  const { chromium } = require(sdk);
  fs.mkdirSync(output, { recursive: true });
  const root = path.resolve(__dirname, '..');
  const { releases, destination } = releaseState(root);
  const expectedDemo = key => destination(releases[key]?.demo);
  const sourceHash = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'dist/script.js'))).digest('hex');
  const report = { kind: 'local-headless-Chrome-acceptance', liveAcceptance: false, sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(), sourceDirty: !!execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim(), scriptSha256: sourceHash, captures: [], results: [] };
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
      await page.goto('http://127.0.0.1:4357/#projects');
      await page.locator('#project-groups').waitFor({ state: 'visible' });
      const groupRows = await page.locator('.scene-picker:visible').count();
      assert.equal(groupRows, 1);
      const groupCapture = `${viewport.width}x${viewport.height}-groups.png`;
      await page.mouse.move(0, 0);
      await page.screenshot({ path: path.join(output, groupCapture) });
      report.captures.push({ file: groupCapture, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(output, groupCapture))).digest('hex') });
      await page.locator('[data-project-group="backend"]').click();
      assert.equal(new URL(page.url()).hash, '#saas-core');
      assert.equal(await page.locator('#scene-launch').isVisible(), !!expectedDemo('saas-core'));
      await page.waitForFunction(() => document.getElementById('backend-capture-image').naturalWidth > 0);
      for (const key of ['saas-core', 'feature-flags', 'incident-intelligence']) {
        await page.goto(`http://127.0.0.1:4357/#${key}`);
        await page.waitForFunction(() => document.body.classList.contains('backend-view'));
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
        if (viewport.width <= 600 || viewport.width <= 1000 && viewport.height <= 500) {
          const clearance = await page.evaluate(() => ({ captureTop: document.getElementById('backend-capture').getBoundingClientRect().top, backBottom: document.getElementById('scene-home').getBoundingClientRect().bottom }));
          assert(clearance.captureTop >= clearance.backBottom + 3, 'the Back hit area must not overlay the real backend capture');
        }
        await page.locator('#scene-details').click();
        await page.locator('[data-detail-step="build"]').click();
        assert.equal(await page.locator('#project-info').isVisible(), true);
        const phone = viewport.width <= 600 || viewport.width <= 1000 && viewport.height <= 500;
        if (phone) {
          assert.equal(await page.locator('.scene-picker:visible').count(), 0, 'notes replace the picker row');
          assert.equal(await page.locator('.detail-steps:visible').count(), 1);
          await page.locator('#scene-home').click();
        } else await page.locator('#close-project-details').click();
        assert.equal(new URL(page.url()).hash, `#${key}`);
        await page.locator('#scene-details').click();
        assert.equal(await page.locator('[data-detail-step="build"]').getAttribute('aria-pressed'), 'true');
        if (key === 'feature-flags') {
          const notesCapture = `${viewport.width}x${viewport.height}-notes.png`;
          await page.mouse.move(0, 0);
          await page.screenshot({ path: path.join(output, notesCapture) });
          report.captures.push({ file: notesCapture, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(output, notesCapture))).digest('hex') });
        }
        await page.locator('#close-project-details').click();
        const capture = `${viewport.width}x${viewport.height}-${key}.png`;
        await page.mouse.move(0, 0);
        await page.screenshot({ path: path.join(output, capture) });
        report.captures.push({ file: capture, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(output, capture))).digest('hex') });
        await page.locator('#scene-home').click();
        assert.equal(new URL(page.url()).hash, '#projects');
        await page.locator('#scene-home').click();
        assert.equal(new URL(page.url()).hash, '');
      }
      await page.goto('http://127.0.0.1:4357/#feature-flags');
      await page.locator('#scene-home').click();
      await page.locator('[data-project-group="interactive"]').click();
      assert.equal(new URL(page.url()).hash, '#terra');
      assert.equal(await page.locator('#backend-capture').isVisible(), false);
      assert.equal(await page.locator('#scene-launch').isVisible(), true);
      const creativeCapture = `${viewport.width}x${viewport.height}-creative.png`;
      await page.mouse.move(0, 0);
      await page.screenshot({ path: path.join(output, creativeCapture) });
      report.captures.push({ file: creativeCapture, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(output, creativeCapture))).digest('hex') });
      await page.goto('http://127.0.0.1:4357/#construct');
      await page.waitForFunction(() => document.getElementById('scene-title').textContent === 'NACRE');
      assert.equal(await page.locator('[data-scene="2"]').getAttribute('aria-pressed'), 'true');
      assert.deepEqual(errors, [], 'no uncaught runtime errors');
      report.results.push({ viewport, groupHierarchy: true, backendDirectRoutes: true, notesRestore: true, noPageOverflow: true, creativeReturn: true, runtimeErrors: errors });
      await context.close();
    }
    // Real browser touch emulation, separate from viewport-only mouse checks.
    // This verifies tap routing, not a physical phone or native Safari gestures.
    const touchContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const touchPage = await touchContext.newPage();
    await touchPage.goto('http://127.0.0.1:4357/#projects');
    assert(await touchPage.evaluate(() => navigator.maxTouchPoints > 0 && matchMedia('(pointer:coarse)').matches));
    await touchPage.locator('[data-project-group="backend"]').tap();
    assert.equal(new URL(touchPage.url()).hash, '#saas-core');
    await touchPage.locator('[data-scene="5"]').tap();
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
    const touchCapture = '390x844-touch-creative.png';
    await touchPage.screenshot({ path: path.join(output, touchCapture) });
    report.captures.push({ file: touchCapture, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(output, touchCapture))).digest('hex') });
    report.results.push({ touchEmulation: true, isMobile: true, hasTouch: true, backendNotesBackAndCreativeTaps: true, physicalDevice: false });
    await touchContext.close();

    // Count actual GPU draw calls to establish pause/resume, rather than treating
    // a visible canvas or HTTP 200 as proof that the restored renderer runs.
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
    await motionPage.goto('http://127.0.0.1:4357/#feature-flags');
    await motionPage.waitForFunction(() => document.body.classList.contains('field-ready'));
    await motionPage.waitForTimeout(150);
    const paused = await motionPage.evaluate(() => window.portfolioDrawCalls);
    await motionPage.waitForTimeout(200);
    assert.equal(await motionPage.evaluate(() => window.portfolioDrawCalls), paused, 'backend capture pauses real WebGL drawing');
    await motionPage.locator('#scene-home').click();
    await motionPage.locator('[data-project-group="interactive"]').click();
    const resumed = await motionPage.evaluate(() => window.portfolioDrawCalls);
    await motionPage.waitForFunction(before => window.portfolioDrawCalls > before + 2, resumed);
    assert.equal(new URL(motionPage.url()).hash, '#terra');
    report.results.push({ actualWebGLPauseAndCreativeResume: true, pausedDrawCalls: paused });
    await motionContext.close();

    // Actual network failure for both optional graphics modules and the release
    // catalog. The classic HTML navigation must still work with no fake links.
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.route(/\/(?:hero|story|backend-releases)\.js/, route => route.abort());
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4357/#feature-flags');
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
