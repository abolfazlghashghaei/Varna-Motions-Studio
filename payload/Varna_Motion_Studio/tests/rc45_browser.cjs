// Requires installed Chromium. DOM/layout fixtures do not establish Adobe rendering.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
async function verifyWorkspace(page) {
  await page.evaluate(() => {
    VarnaUI.open('kinetic');
    VarnaStudio40.tab('scene');
  });
  const switchFixture = async fixture => {
    await page.evaluate(fixture => {
      const state = GHAFState;
      if (fixture === 'empty') {
        state.deleteGroups(state.groups.map(caption => caption.id));
      } else {
        const sample = 'سلام من آقای ایکس هستم';
        const mixed = 'ویرایش فصل ۱۲ — Aleksandra Wiśniewska-Kowalczyk 👩🏽‍💻';
        const long = mixed + ' https://example.com/workspaces/documentary/projects/episode-12/subtitles/review?source=final-export';
        const count = fixture === 'many' ? 1000 : 1;
        state.importManualCaptions(Array.from({length: count}, (_, i) => ({
          start: i * 4,
          end: (i + 1) * 4,
          text: fixture === 'sample' ? sample : i === 0 ? long : 'کپشن ' + (i + 1)
        })));
      }
      VarnaActions.refresh();
      VarnaStudio40.sync(true);
    }, fixture);
  };

  await switchFixture('empty');
  assert(await page.locator('#sceneEmpty40').isVisible());
  assert.equal(await page.locator('.scene-piece40').count(), 0);
  assert(await page.locator('#scenePlay40').isDisabled());
  assert(await page.locator('#sceneApply40').isDisabled());
  assert(await page.locator('#globalCaptionText').isDisabled());

  await page.evaluate(() => VarnaStudio40.tab('line'));
  await switchFixture('sample');
  await page.evaluate(() => VarnaStudio40.tab('scene'));
  await page.waitForFunction(() => {
    const view=VarnaScene40.view(), stage=document.querySelector('#sceneStage40');
    const size=parseFloat(stage.querySelector('.scene-piece40').style.fontSize);
    const expected=(+view.g.style.size||72)*view.plan.items[0].scale*stage.clientWidth/view.width;
    return stage.clientWidth && Math.abs(size-expected)<.01;
  });
  assert(await page.locator('#sceneEmpty40').isHidden());
  assert(await page.locator('#sceneApply40').isEnabled());
  assert(await page.locator('#prevCaption').isDisabled());
  assert(await page.locator('#nextCaption').isDisabled());
  await page.locator('.scene-piece40').nth(1).press('Enter');
  assert.equal(await page.locator('#scenePieceSelect45').inputValue(), '1');
  assert.equal(await page.locator('.scene-piece40').nth(1).getAttribute('aria-pressed'), 'true');
  await page.locator('.scene-piece40').nth(1).press('ArrowRight');
  assert(await page.evaluate(() => Number.isFinite(VarnaScene40.draft().segments[1].x)));
  await page.locator('.scene-piece40').nth(1).press('Home');
  assert(await page.evaluate(() => VarnaScene40.draft().segments[1].x==null));

  await page.selectOption('#piece45-bgMode', 'solid');
  await page.locator('#piece45-bgOpacity').fill('999');
  await page.locator('#piece45-bgOpacity').press('Tab');
  assert.equal(await page.locator('#piece45-bgOpacity').inputValue(), '100');
  assert.equal(await page.evaluate(() => VarnaScene40.draft().segments[1].background45.opacity), 100);
  const phrase=page.locator('.scene-piece40').nth(1);
  await phrase.scrollIntoViewIfNeeded();
  const box=await phrase.boundingBox();
  await page.mouse.move(box.x+box.width*.3,box.y+box.height/2);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.3+14,box.y+box.height/2,{steps:2});
  assert(await page.evaluate(() => {
    const text=document.querySelectorAll('.scene-piece40')[1];
    const background=document.querySelector('#sceneBg45-1');
    return text.style.left===background.style.left && text.style.top===background.style.top;
  }));
  await page.mouse.up();
  assert(await page.evaluate(() => Number.isFinite(VarnaScene40.draft().segments[1].x)));
  await page.locator('#piece45-bgMode').focus();
  await page.locator('#piece45-bgMode').press('End');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'piece45-bgMode');
  assert(await page.locator('#piece45-bgFill2').isEnabled());

  await page.keyboard.press('Alt+j');
  const dialog = page.getByRole('dialog', {name:'تنظیم سریع متن و بک‌گراند'});
  assert(await dialog.isVisible());
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'applyQuickSelected');
  await page.keyboard.press('Tab');
  assert(await page.evaluate(() => document.activeElement.matches('#quickStyleModal .modal-close')));
  await page.keyboard.press('Delete');
  assert.equal(await page.evaluate(() => GHAFState.groups.length), 1);
  await page.keyboard.press('Escape');
  assert(await dialog.isHidden());
  assert.equal(await page.evaluate(() => document.activeElement.id), 'piece45-bgMode');

  await switchFixture('many');
  const picker = page.locator('#captionPicker40-kinetic');
  assert.equal(await picker.locator('option').count(), 1000);
  await picker.selectOption({index:999});
  assert.equal(await page.locator('#captionCounter').textContent(), '1000 / 1000');
  assert(await page.locator('#nextCaption').isDisabled());
  await picker.selectOption({index:0});
  assert(await page.locator('#prevCaption').isDisabled());
  await page.selectOption('#sceneScope40', 'all');
  const batch=await page.evaluate(() => {
    const state=GHAFState,original=state.exportGroups;
    let exports=0;
    state.exportGroups=(...args)=>{exports++;return original(...args);};
    try {
      return {saved:VarnaScene40.save(),exports,count:state.groups.filter(cue=>state.animFor(cue).kinetic40).length};
    } finally {state.exportGroups=original;}
  });
  assert(batch.saved);
  assert.equal(batch.count,1000);
  assert(batch.exports<20,'applying to all captions should reuse project exports');
  await page.selectOption('#sceneScope40', 'current');
  await switchFixture('long');

  await page.emulateMedia({reducedMotion:'reduce'});
  for (const theme of ['dark','light']) {
    await page.locator('#uiTheme').evaluate((select, theme) => {
      select.value=theme;
      select.dispatchEvent(new Event('change', {bubbles:true}));
    }, theme);
    for (const width of [250,320,640,1440]) {
      await page.setViewportSize({width,height:640});
      assert(await page.locator('#sceneApply40').isVisible());
      assert(await page.evaluate(() => {
        const work=document.querySelector('#workspace');
        return document.documentElement.dir==='rtl' && work.scrollWidth<=work.clientWidth+2;
      }), theme + ' RTL workspace at ' + width + ' CSS pixels');
    }
  }

  // At 200% zoom a 640 CSS pixel panel has 320 CSS pixels available for reflow.
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:450,deviceScaleFactor:2,mobile:false});
  assert(await page.evaluate(() => {
    const work=document.querySelector('#workspace');
    return innerWidth===320 && work.scrollWidth<=work.clientWidth+2;
  }));
  await cdp.send('Emulation.clearDeviceMetricsOverride');
  await cdp.detach();
  console.log('PASS workspace browser: empty to 1,000 captions, mixed-script text, bounded numbers, keyboard editing, modal focus, themes, RTL and zoom reflow');
}
(async()=>{const b=await chromium.launch({executablePath:process.env.VARNA_CHROMIUM,headless:true,args:['--no-sandbox']}),p=await b.newPage({viewport:{width:1000,height:850}}),errors=[];p.on('pageerror',e=>errors.push(e.stack));await p.goto(process.env.VARNA_TEST_URL||require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);await p.waitForFunction(()=>!!window.VarnaWorkspace44&&!!window.VarnaScene40);
await p.evaluate(()=>{GHAFState.settings.caption38.auto=false;VarnaUI.open('text');VarnaUI.tab('text','appearance');VarnaUI.open('templates');});await p.waitForTimeout(100);assert(await p.locator('#templateLibrary38').isVisible(),'old text tabs cannot hide the moved template library');await p.evaluate(()=>{VarnaUI.open('text');VarnaUI.tab('text','appearance');VarnaUI.open('kinetic');VarnaStudio40.tab('line');});await p.waitForTimeout(100);assert(await p.locator('#wordMotion39').isVisible(),'old text tabs cannot hide moved word motion');
assert.equal(await p.locator('.studio31-switcher button').count(),9);let last=0;for(const size of ['tiny','compact','standard','large','xlarge']){await p.evaluate(size=>VarnaWorkspace44.size(size),size);await p.locator('#headerOptions summary').click();const font=await p.locator('#uiSize44').evaluate(el=>parseFloat(getComputedStyle(el).fontSize));assert(font>last);last=font;await p.locator('#headerOptions summary').click();}assert(last<=13,'even the largest size is smaller than RC44');
await p.evaluate(()=>{VarnaWorkspace44.size('compact');VarnaUI.open('kinetic');VarnaStudio40.tab('scene');});await p.click('#sceneSample40');assert.equal(await p.locator('.scene-piece40').count(),4);await p.fill('#sceneGroup40','2');await p.locator('#sceneGroup40').dispatchEvent('change');assert.equal(await p.locator('.scene-piece40').count(),3,'word grouping must actually repartition');assert.equal(await p.inputValue('#sceneLines40'),'سلام من\nآقای ایکس\nهستم');
await p.selectOption('#scenePieceSelect45','1');await p.selectOption('#piece45-bgMode','solid');await p.locator('#piece45-bgFill').evaluate(el=>{el.value='#123456';el.dispatchEvent(new Event('input',{bubbles:true}));});await p.selectOption('#piece45-bgMotion','pop');await p.selectOption('#piece45-entry','drop');await p.selectOption('#piece45-out','fade');await p.fill('#piece45-delay','.2');await p.click('#sceneApply40');let g=await p.evaluate(()=>GHAFState.exportGroups().find(x=>x.id===GHAFState.current().id));assert.equal(g.anim.kinetic40.segments[1].background45.fill,'#123456');assert.equal(g.anim.kinetic40.segments[1].motion45.entry,'drop');assert.equal(g.anim.kinetic40.segments[1].motion45.delay,.2);assert.equal(await p.locator('.scene-bg45').count(),1);
await p.evaluate(()=>{window.previewCalls45=[];const original=GHAFBridge.call;GHAFBridge.call=async(m,payload,o)=>{if(m==='checkOutput')return {comp:true,id:99,compName:'Timeline',width:1080,height:1920};if(m==='updateLivePreview'){previewCalls45.push(payload);return {compId:99,created:1};}if(m==='prepareTemplate38')return {id:payload.id,width:1920,height:1080,name:'Fixture',duration:8,slots:[{path:[1],name:'EDIT TEXT HERE',text:'Original',preferred:100}],controls:[]};return original(m,payload,o);};});await p.click('#sceneAe40');await p.waitForFunction(()=>previewCalls45.length>0);assert.equal(await p.evaluate(()=>VarnaUI.current()),'kinetic');assert(await p.evaluate(()=>previewCalls45.at(-1).groups[0].anim.kinetic40));assert(await p.evaluate(()=>previewCalls45.at(-1).seekPreview45));
await p.evaluate(()=>{VarnaUI.open('text');VarnaUI.tab('text','edit');VarnaUI.open('templates');});await p.click('[data-template38="creative-1"]');await p.waitForFunction(()=>!document.querySelector('#templateInspector38').hidden);await p.click('#templatePreview38');await p.waitForFunction(()=>previewCalls45.some(x=>x.groups[0].anim.template38));assert.equal(await p.evaluate(()=>VarnaUI.current()),'templates');assert(!await p.evaluate(()=>previewCalls45.at(-1).groups[0].anim.kinetic40));
await p.evaluate(()=>{const original=GHAFBridge.call;GHAFBridge.call=async(m,p,o)=>{if(m==='updateLivePreview')throw Error('VISIBLE_PREVIEW_FAILURE45');return original(m,p,o);};});await p.click('#templatePreview38');await p.waitForFunction(()=>document.querySelector('#templateStatus38').textContent.includes('VISIBLE_PREVIEW_FAILURE45'));
for(const width of [250,320,560,900,1480,1920])for(const size of ['auto','tiny','compact','standard','large','xlarge']){await p.setViewportSize({width,height:width<350?450:850});await p.evaluate(size=>VarnaWorkspace44.size(size),size);for(const page of ['home','kinetic','templates','keywords','text']){await p.evaluate(page=>VarnaUI.open(page),page);const d=await p.locator('#workspace').evaluate(el=>({w:el.clientWidth,s:el.scrollWidth}));assert(d.s<=d.w+2,JSON.stringify({width,size,page,d}));}}
await verifyWorkspace(p);assert.equal(errors.length,0,errors.join('\n'));await b.close();console.log('PASS RC45 browser: stable moved-card navigation, 5 smaller manual sizes, actual repartition, independent phrase styling/background/motion serialization, direct selected-scene/template preview without page change, visible preview errors and 180 page/viewport/size combinations');})().catch(e=>{console.error(e);process.exit(1);});
