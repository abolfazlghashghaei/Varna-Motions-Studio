const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {launch, prepare} = require('./helpers/panel69.cjs');

const report = {layouts: [], nativeAdobe: false};
const evidence = process.env.VARNA_ARTIFACTS;

async function settle(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function scroll(loc, delta) {
  await loc.hover();
  await loc.page().mouse.wheel(0, delta);
}

async function run() {
  const fixture = await launch();
  const page = await fixture.browser.newPage({viewport: {width: 714, height: 620}});
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await prepare(page, fixture.url);
    await page.evaluate(() => {
      const samples = ['اگر تا حالا برای', 'سفارش خرید قطعات', 'بررسی سفارش · Version 2', 'ویرایش و زمان‌بندی زیرنویس'];
      GHAFState.importManualCaptions(Array.from({length: 71}, (_, i) => ({
        text: samples[i % samples.length] + ' ' + (i + 1),
        start: .1 + i * 3,
        end: 1.33 + i * 3
      })));
      VarnaActions.refresh();
      VarnaUI.open('text');
    });
    const list = page.locator('#captionList');
    const inspector = page.locator('.text-editor80 .text-inspector80');
    await settle(page);
    assert.equal(await list.locator('.caption-row').count(), 71);
    await scroll(list, 670);
    await page.waitForFunction(() => document.getElementById('captionList').scrollTop > 0);
    assert.equal(await inspector.evaluate(node => node.scrollTop), 0);
    const listTop = await list.evaluate(node => node.scrollTop);
    await scroll(inspector, 470);
    await page.waitForFunction(() => document.querySelector('.text-editor80 .text-inspector80').scrollTop > 0);
    assert.equal(await list.evaluate(node => node.scrollTop), listTop);

    await list.focus();
    await page.keyboard.press('End');
    await page.waitForFunction(() => {
      const node = document.getElementById('captionList');
      return node.scrollTop + node.clientHeight >= node.scrollHeight - 3;
    });
    const last = list.locator('.caption-row').last();
    const lastVisible = await last.evaluate(row => row.getBoundingClientRect().bottom <= row.closest('#captionList').getBoundingClientRect().bottom + 1);
    assert(lastVisible);
    await last.click();
    assert.match(await page.locator('#reviewText').inputValue(), /71$/);
    await list.focus();
    await page.keyboard.press('Home');
    await page.waitForFunction(() => document.getElementById('captionList').scrollTop === 0);
    await scroll(list, 430);
    await page.waitForFunction(() => document.getElementById('captionList').scrollTop > 0);
    await scroll(list, -800);
    await page.waitForFunction(() => document.getElementById('captionList').scrollTop === 0);
    report.independentWheelAndKeyboard = true;

    for (const [width, height] of [[300, 500], [540, 590], [714, 620], [860, 680], [1280, 900]]) {
      await page.setViewportSize({width, height});
      for (const [language, theme] of [['fa', 'dark'], ['en', 'light']]) {
        await page.evaluate(({language, theme}) => {
          VarnaI18n52.set(language);
          const input = document.getElementById('uiTheme');
          input.value = theme;
          input.dispatchEvent(new Event('change', {bubbles: true}));
        }, {language, theme});
        await settle(page);
        const metrics = await page.evaluate(() => {
          const list = document.getElementById('captionList');
          const aside = document.querySelector('.text-library80');
          const inspector = document.querySelector('.text-inspector80');
          const frame = node => node.getBoundingClientRect();
          return {
            gap: frame(aside).bottom - frame(list).bottom,
            height: list.clientHeight,
            available: list.scrollHeight,
            mode: document.getElementById('page-text').dataset.textMode80,
            viewport: [innerWidth, innerHeight],
            listScrollbar: getComputedStyle(list, '::-webkit-scrollbar').width,
            inspectorScrollbar: getComputedStyle(inspector, '::-webkit-scrollbar').width,
            footerGap: document.querySelector('.flat-actions69').getBoundingClientRect().top - frame(list).bottom
          };
        });
        assert(metrics.height >= 48, JSON.stringify(metrics));
        assert(metrics.available > metrics.height);
        assert(metrics.gap >= 0 && metrics.gap <= 16, JSON.stringify(metrics));
        assert(metrics.footerGap >= 0);
        assert.equal(metrics.listScrollbar, '6px');
        assert.equal(metrics.inspectorScrollbar, '6px');
        if (width === 714) assert(metrics.height > 200, JSON.stringify(metrics));
        report.layouts.push({language, theme, ...metrics});
      }
    }

    // Recreate a fixed legacy height even if its stylesheet overrides are
    // mixed into a CEP installation. The editing pane owns the list height.
    await page.setViewportSize({width: 714, height: 620});
    await page.addStyleTag({content: 'body.workbench66 .page:not(#page-table) .caption-list { max-height:150px !important; }'});
    await settle(page);
    assert(await list.evaluate(node => node.clientHeight > 200));
    assert.deepEqual(errors, []);
    report.staleHeightRuleRecovered = true;
    console.log(`PASS caption scrolling: 71 captions, ${report.layouts.length} layouts, native 6 px scrollbars, independent wheel and keyboard, legacy cap recovery.`);
  } finally {
    if (evidence) {
      fs.mkdirSync(evidence, {recursive: true});
      fs.writeFileSync(path.join(evidence, 'caption-scroll-' + fixture.profile + '.json'), JSON.stringify(report, null, 2));
    }
    await fixture.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
