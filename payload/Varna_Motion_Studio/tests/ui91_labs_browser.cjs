const assert = require('node:assert/strict');
const {launch, prepare} = require('./helpers/panel69.cjs');

async function run() {
  const panel = await launch({showScrollbars:true});
  const page = await panel.browser.newPage({viewport:{width:740, height:735}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const settle = () => page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const focused = selector => page.evaluate(s => document.activeElement.matches(s), selector);
  const dock = name => '.flat-nav69 [data-page69="'+name+'"]';
  const open = async name => {
    await page.evaluate(n => VarnaUI.open(n), name);
    await settle();
  };
  try {
    await prepare(page,panel.url);
    const original = await page.evaluate(() => JSON.stringify(GHAFState.exportGroups()));
    const widths = [240,300,320,380,480,580,620,639,640,700,740,860,861,1000,1440];
    for (const language of ['fa','en']) {
      await page.evaluate(lang => {
        VarnaI18n52.set(lang);
        const theme = document.querySelector('#uiTheme');
        theme.value=lang==='fa'?'dark':'light';
        theme.dispatchEvent(new Event('change',{bubbles:true}));
      },language);
      await open('home');
      for (const width of widths) {
        await page.setViewportSize({width,height:735});
        await settle();
        const problems = await page.evaluate(() => {
          const rect = n => n.getBoundingClientRect();
          const title = document.querySelector('.studio-launch-copy87 h2');
          const art = rect(document.querySelector('.studio-brand-art87'));
          const card = rect(document.querySelector('.studio-launch87'));
          const checks = [];
          for (const node of [...title.querySelectorAll('span'), ...document.querySelectorAll('.studio-route-actions88 :is(button,select)')]) {
            const box = rect(node);
            if (box.left<card.left-1 || box.right>card.right+1 || !box.width)
              checks.push('outside: '+node.className);
            if (Math.min(box.right,art.right)-Math.max(box.left,art.left)>1 &&
                Math.min(box.bottom,art.bottom)-Math.max(box.top,art.top)>1)
              checks.push('overlap: '+node.className);
          }
          return checks;
        });
        assert.deepEqual(problems,[],language+' '+width+' '+problems.join(', '));
      }
      await page.setViewportSize({width:740,height:735});
      await settle();
      const forward = language==='fa'?'ArrowLeft':'ArrowRight';
      await page.locator(dock('home')).press(forward);
      assert(await focused(dock('audio')));
      assert.equal(await page.evaluate(()=>VarnaUI.current()),'home');
      await page.keyboard.press('Enter');
      await page.waitForSelector('#page-audio.active');
      await settle();
      const links=page.locator('.studio-sections87 button:visible');
      await links.first().press(forward);
      assert(await links.nth(1).evaluate(n => n===document.activeElement));
      await page.keyboard.press('End');
      assert(await links.last().evaluate(n => n===document.activeElement));
      await page.keyboard.press('Home');
      await page.keyboard.press('Enter');
      assert.equal(await links.first().getAttribute('aria-pressed'),'true');
      await open('text');
      const play=page.locator('.caption-play').first();
      assert.equal(await play.getAttribute('aria-label'),language==='fa'?'پخش کپشن 1':'Play caption 1');
      await page.evaluate(()=>{
        window.testPlayback=[];
        const call=window.originalPlaybackCall ||= GHAFBridge.call;
        GHAFBridge.call=(method,args)=>{if(method==='previewCaption')testPlayback.push(args);return call(method,args);};
      });
      await play.locator('svg').click();
      assert.equal(await page.evaluate(()=>testPlayback.length),1);
      await open('motion');
      const primary=page.locator('.flat-actions69 [data-proxy77]');
      assert.equal(await primary.getAttribute('data-target77'),'motionApply');
      await page.evaluate(()=>document.querySelector('#motionApply').setAttribute('aria-busy','true'));
      assert(await primary.isDisabled());
      assert.equal(await primary.getAttribute('aria-busy'),'true');
      await page.evaluate(()=>document.querySelector('#motionApply').removeAttribute('aria-busy'));
      assert(await primary.isEnabled());
      await page.locator('#headerOptions>summary').click();
      await page.locator('[data-palette77=mint]').click();
      assert.equal(await primary.evaluate(n=>getComputedStyle(n).backgroundImage),'none');
      await page.locator('[data-palette77=original]').click();
      assert.match(await primary.evaluate(n=>getComputedStyle(n).backgroundImage),/linear-gradient/);
      await page.keyboard.press('Escape');
      assert(await focused('#headerOptions>summary'));
      await page.locator('[data-more69]').click();
      await page.waitForSelector('.flat-chooser69[open]');
      await page.keyboard.press('Escape');
      await settle();
      assert(await focused('[data-more69]'));
      await open('tools');
      await primary.click();
      const search='.library-destinations84 .feature-search83';
      assert(await focused(search));
      await page.fill(search,language==='fa'?'گرادیان':'gradients');
      assert.equal(await page.locator('.library-destinations84 [data-collection84]:visible').count(),1);
      await page.keyboard.press('Enter');
      await page.waitForFunction(()=>document.body.dataset.destination84==='backgrounds');
      await primary.click();
      assert(await focused(search));
    }
    assert.equal(await page.evaluate(()=>JSON.stringify(GHAFState.exportGroups())), original);
    await open('motion');
    await page.locator('button[data-preset=rise]:visible').press('Enter');
    assert.equal(await page.locator('button[data-preset=rise]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('.preset[aria-pressed=true]').count(),1);
    assert.deepEqual(errors,[]);
    console.log('PASS '+panel.profile+' — 30 responsive home layouts, bilingual keyboard navigation, playback, busy action, menus, theme reset and motion selection.');
  } finally { await panel.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
