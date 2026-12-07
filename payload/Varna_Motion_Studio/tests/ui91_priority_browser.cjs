const assert = require('node:assert/strict');
const {launch, prepare} = require('./helpers/panel69.cjs');

const routes = [
  ['audio', ['timeline-import', 'speech-engine', 'speech-segmentation']],
  ['text', ['sentence-tuning', 'text-spacing', 'text-glow']],
  ['motion', ['motion-precision']],
  ['bg', ['backdrop-placement', 'backdrop-resize']],
  ['table', ['table-transform']],
  ['output', ['output-brand']],
  ['sfx', ['sfx-vision', 'sfx-history']],
  ['music', ['sound-generation']],
  ['ai', ['correction-engine']],
  ['keywords', ['keyword-tuning']],
  ['translate', ['translation-engine']],
  ['easing49', ['shape-repetition']],
  ['brand', ['brand-library']],
  ['templates', ['template-font']],
  ['safe', ['safe-geometry']],
  ['settings', ['theme-custom']]
];
const viewportSizes = [[240, 460], [320, 540], [420, 650], [752, 700], [1280, 900]];

async function open(page, route) {
  await page.evaluate(route => VarnaUI.open(route), route);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function pressAndExpand(page, selector) {
  const panel = page.locator(selector);
  await panel.locator(':scope > summary').focus();
  await page.keyboard.press('Enter');
  assert.equal(await panel.evaluate(panel => panel.open), true, selector);
  return panel;
}

async function run() {
  const fixture = await launch();
  const page = await fixture.browser.newPage({viewport: {width: 752, height: 700}});
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await prepare(page, fixture.url);
    assert.equal(await page.locator('.vp-workspaces89 button').count(), 6);
    assert.equal(await page.locator('.studio-quick-link87:visible').count(), 1);
    assert(await page.locator('.studio-quick87:visible').isVisible());
    assert(await page.locator('.studio-route-select88').isVisible());
    assert(await page.locator('[data-task77="table"]').isVisible());
    assert.equal(await page.locator('.library-home84 [data-collection84]:visible').count(), 7);

    for (const [route, groups] of routes) {
      await open(page, route);
      for (const group of groups) {
        const part = page.locator(`#page-${route} [data-control-group="${group}"]`);
        assert.equal(await part.count(), 1, group);
        assert.equal(await part.evaluate(panel => panel.open), false, group);
      }
    }

    for (const [width, height] of viewportSizes) {
      await page.setViewportSize({width, height});
      for (const language of ['fa', 'en']) {
        await page.evaluate(language => VarnaI18n52.set(language), language);
        await open(page, 'audio');
        assert(await page.locator('#transcriptionSource').isVisible());
        assert(await page.locator('#modelSelect').isVisible());
        assert(!(await page.locator('#whisperPath').isVisible()));
        const paths = await pressAndExpand(page, '[data-control-group="speech-engine"]');
        assert(await page.locator('#whisperPath').isVisible());
        assert(await page.locator('#btnCheckTools').isVisible());
        await paths.locator(':scope > summary').press('Enter');
        const timeline = await pressAndExpand(page, '[data-control-group="timeline-import"]');
        assert(await page.locator('#btnImportTimelineText').isVisible());
        await timeline.locator(':scope > summary').press('Enter');
        const nav = page.locator('[data-more69]');
        await nav.click();
        const dialog = page.locator('.flat-chooser69');
        const header = dialog.locator('.flow-catalog-head77');
        assert(await header.locator('[data-catalog-search77]').evaluate(input => input === document.activeElement));
        await dialog.evaluate(dialog => { dialog.scrollTop = dialog.scrollHeight; });
        const inBounds = await header.locator('[data-catalog-search77]').evaluate(input => {
          const field = input.getBoundingClientRect();
          const dialog = input.closest('dialog').getBoundingClientRect();
          return field.top >= dialog.top && field.bottom <= dialog.bottom;
        });
        assert(inBounds, `sticky catalog search at ${width}px / ${language}`);
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => document.activeElement?.matches('[data-more69]'));
      }
    }

    await page.setViewportSize({width: 752, height: 700});
    await open(page, 'motion');
    assert(await page.locator('#animSpeedPreset').isVisible());
    assert(!(await page.locator('#animIn').isVisible()));
    await pressAndExpand(page, '[data-control-group="motion-precision"]');
    const duration = page.locator('#animIn');
    const range = await duration.evaluate(e => [e.min, e.max, e.step, e.value]);
    await duration.focus();
    await duration.fill('1.25');
    await duration.press('Tab');
    assert.equal(await duration.inputValue(), '1.25');
    assert.deepEqual(await duration.evaluate(e => [e.min, e.max, e.step]), range.slice(0, 3));

    await open(page, 'bg');
    await page.evaluate(() => VarnaBackgroundWorkspace81.choose('look'));
    assert.equal(await page.locator('.bg-category-tabs button').count(), 8);
    assert.equal(await page.locator('#bgModelHead option').count(), 4);
    await page.locator('.bg-category-tabs [data-bg-cat="glass"]').click();
    assert(!(await page.locator('[data-bg-preset="solid-clean"]').isVisible()));
    await page.locator('[data-bg-preset="smoke-glass"]').click();
    assert(await page.locator('[data-bg-preset="smoke-glass"] + label.bg-optics81').isVisible());
    await page.locator('.bg-category-tabs [data-bg-cat="solid"]').click();
    assert(!(await page.locator('#bgAEOptics').isVisible()));
    await page.locator('.bg-category-tabs [data-bg-cat="all"]').click();
    assert.equal(await page.locator('#bgStyleGallery [data-bg-preset]').count(), 35);

    await open(page, 'table');
    const transform = page.locator('#tableStudio89 .vp-inspector89');
    assert.equal(await transform.locator('.vp-fields89 > .vp-field89:visible').count(), 4);
    await pressAndExpand(page, '[data-control-group="table-transform"]');
    assert.equal(await transform.locator('[data-control-group="table-transform"] .vp-number89:visible').count(), 5);
    assert(await page.locator('#tableViewport89').isVisible());

    await open(page, 'output');
    assert(await page.locator('#outputMode').isVisible());
    assert(await page.locator('#outputPerformance41').isVisible());
    assert(await page.locator('#btnExportSrt').isVisible());
    assert(await page.locator('#btnImportSrt').isVisible());
    assert(!(await page.locator('#btnBuildOutput').isVisible()));
    await page.evaluate(() => {
      window.buildInvocations = 0;
      document.querySelector('#btnBuildOutput').addEventListener('click', event => {
        event.stopImmediatePropagation();
        window.buildInvocations++;
      }, true);
    });
    await page.locator('.flat-actions69 [data-target77="btnBuildOutput"]').click();
    assert.equal(await page.evaluate(() => window.buildInvocations), 1);
    assert.deepEqual(errors, []);
    console.log(`PASS UI91 priorities: ${routes.length} workspaces, ${viewportSizes.length * 2} width/language checks, restored navigation, precise values, AE Glass and a single output command.`);
  } finally {
    await fixture.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
