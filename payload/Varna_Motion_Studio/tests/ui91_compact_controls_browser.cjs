const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {launch, prepare} = require('./helpers/panel69.cjs');

const routes = ['home', 'audio', 'text', 'motion', 'bg', 'table', 'output', 'templates', 'sfx',
  'music', 'keywords', 'ai', 'translate', 'easing49', 'safe', 'brand', 'resources', 'tools', 'settings'];
const sizes = [[240, 460], [320, 540], [420, 650], [620, 680], [778, 722], [1280, 900]];
const evidence = process.env.VARNA_ARTIFACTS;

async function settle(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

function measure() {
  const active = document.querySelector('.page.active');
  const scrollers = new Set([document.documentElement, document.getElementById('workspace')]);
  for (const selector of ['.flat-nav69', '.nav-rail', '#captionList', '.text-inspector80',
    '.text-inspector-dialog80', '#tableProperties89', '.table-editor-wrap', '.bg-motion-grid81']) {
    document.querySelectorAll(selector).forEach(node => scrollers.add(node));
  }
  for (const el of active.querySelectorAll('*')) {
    if (!el.clientWidth || !el.clientHeight) continue;
    const css = getComputedStyle(el);
    if ((el.scrollHeight > el.clientHeight && /^(auto|scroll)$/.test(css.overflowY)) ||
        (el.scrollWidth > el.clientWidth && /^(auto|scroll)$/.test(css.overflowX))) scrollers.add(el);
  }
  const scrollbars = [...scrollers].map(el => {
    const bar = getComputedStyle(el, '::-webkit-scrollbar');
    const css = getComputedStyle(el);
    return {name: el.id || el.className || el.tagName, width: bar.width, height: bar.height,
      nativeWidth: css.scrollbarWidth, nativeColor: css.scrollbarColor};
  });
  const overflowingFields = [];
  let fields = 0;
  for (const group of active.querySelectorAll('.numeric37:not([data-numeric-expanded91])')) {
    if (!group.offsetWidth || !group.offsetHeight || group.closest('details:not([open])')) continue;
    const value = group.querySelector('.numeric37-value');
    const hidden = [...group.querySelectorAll('.numeric37-handle,.numeric37-slider')].every(node => getComputedStyle(node).display === 'none');
    fields++;
    if (!hidden || Math.abs(value.offsetWidth - group.clientWidth) > 1 || value.offsetHeight < 32) {
      overflowingFields.push({name: value.id || value.getAttribute('aria-label'), hidden,
        field: group.clientWidth, value: value.offsetWidth, height: value.offsetHeight});
    }
  }
  return {scrollbars, overflowingFields, fields};
}

async function run() {
  const fixture = await launch();
  const report = {profile: fixture.profile, layouts: [], nativeAdobe: false};
  const page = await fixture.browser.newPage({viewport: {width: 778, height: 722}});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await prepare(page, fixture.url);
    for (const [width, height] of sizes) {
      await page.setViewportSize({width, height});
      for (const [language, theme] of [['fa', 'dark'], ['en', 'light']]) {
        await page.evaluate(({language, theme}) => {
          VarnaI18n52.set(language);
          const input = document.getElementById('uiTheme');
          input.value = theme;
          input.dispatchEvent(new Event('change', {bubbles: true}));
        }, {language, theme});
        for (const route of routes) {
          await page.evaluate(route => {
            VarnaUI.open(route);
            if (route === 'bg') VarnaBackgroundWorkspace81.choose('motion');
          }, route);
          await settle(page);
          assert.equal(await page.evaluate(() => VarnaUI.current()), route);
          const {scrollbars, overflowingFields, fields} = await page.evaluate(measure);
          const context = [width, language, route].join(' / ');
          assert.deepEqual(overflowingFields, [], context);
          for (const bar of scrollbars) {
            assert.deepEqual([bar.width, bar.height, bar.nativeWidth, bar.nativeColor],
              ['6px', '6px', 'auto', 'auto'], context + ' / ' + bar.name);
          }
          report.layouts.push({width, height, language, theme, route, fields, scrollRegions: scrollbars.length});
        }
      }
    }

    await page.setViewportSize({width: 778, height: 722});
    await page.evaluate(() => {
      VarnaI18n52.set('fa');
      const theme = document.getElementById('uiTheme');
      theme.value = 'dark';
      theme.dispatchEvent(new Event('change', {bubbles: true}));
      VarnaUI.open('bg');
    });
    await page.locator('#background-tab-motion').click();
    const timing = page.locator('#bgMotionDur');
    const timingValue = await timing.inputValue();
    const box = await timing.evaluate(input => {
      input.scrollIntoView({block: 'center'});
      const rect = input.getBoundingClientRect();
      return {x: rect.x + rect.width * .7, y: rect.y + rect.height / 2};
    });
    // The part previously occupied by the auxiliary slider can edit the number.
    await page.mouse.click(box.x, box.y);
    assert(await timing.evaluate(input => document.activeElement === input));
    await timing.fill('0.45');
    await timing.press('Tab');
    assert.equal(await timing.inputValue(), '0.45');
    await timing.focus();
    await timing.press('ArrowUp');
    assert.equal(await timing.inputValue(), '0.5');
    await timing.press('Tab');
    await page.mouse.move(box.x, box.y);
    await page.mouse.down();
    await page.mouse.move(box.x + 18, box.y, {steps: 3});
    await page.mouse.up();
    assert(Number(await timing.inputValue()) > 0.5);
    const changed = await timing.inputValue();
    await page.mouse.move(box.x, box.y);
    await page.mouse.down();
    await page.mouse.move(box.x - 18, box.y, {steps: 3});
    assert.notEqual(await timing.inputValue(), changed);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    assert.equal(await timing.inputValue(), changed);
    await timing.fill(timingValue);
    await timing.press('Tab');
    const strength = page.locator('#background-panel-motion input.numeric37-value[aria-label="Motion strength"]');
    assert(await strength.isVisible());
    report.numericOperations = ['click across full width', 'type', 'arrow step', 'scrub', 'cancel scrub'];
    if (evidence) {
      await page.evaluate(() => { document.getElementById('workspace').scrollTop = 118; });
      await page.screenshot({path: path.join(evidence, 'after-background-' + fixture.profile + '.png')});
    }

    await page.evaluate(() => VarnaUI.open('table'));
    const inspector = page.locator('#tableProperties89');
    await inspector.hover();
    await page.mouse.wheel(0, 140);
    await page.waitForFunction(() => document.getElementById('tableProperties89').scrollTop > 0);
    assert(await page.locator('#tableViewport89 [data-handle89=corner]').first().isVisible());
    const marginSlider = inspector.locator('.context-margin90 .numeric37-slider');
    assert(!(await marginSlider.isVisible()));
    await marginSlider.evaluate(slider => VarnaUI.reveal(slider));
    assert(await marginSlider.isVisible());
    await marginSlider.focus();
    await marginSlider.press('ArrowRight');
    assert.equal(await page.locator('#tableAlignMargin48').inputValue(), '1');
    await page.evaluate(() => VarnaUI.open('bg'));
    await page.evaluate(() => VarnaUI.open('table'));
    assert(!(await marginSlider.isVisible()));
    if (evidence) await page.screenshot({path: path.join(evidence, 'after-table-' + fixture.profile + '.png')});
    await page.setViewportSize({width: 240, height: 460});
    await settle(page);
    const tableTabs = page.locator('.context-groups90');
    assert(await tableTabs.evaluate(node => node.scrollWidth > node.clientWidth));
    const direction = await tableTabs.evaluate(node => getComputedStyle(node).direction);
    await tableTabs.hover();
    await page.mouse.wheel(direction === 'rtl' ? -140 : 140, 0);
    await page.waitForFunction(() => Math.abs(document.querySelector('.context-groups90').scrollLeft) > 0);
    report.tableOperations = ['vertical inspector wheel', 'explicit slider focus and step', 'compact on return', 'horizontal tab wheel'];
    assert.deepEqual(errors, []);
    console.log(`PASS compact controls: ${report.layouts.length} layouts, global 6 px scrollbars, numeric editing and independent table scrolling.`);
  } finally {
    if (evidence) fs.writeFileSync(path.join(evidence, 'compact-controls-' + fixture.profile + '.json'), JSON.stringify(report, null, 2));
    await fixture.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
