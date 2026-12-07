const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {launch, prepare} = require('./helpers/panel69.cjs');

const widths = [240, 300, 359, 360, 420, 560, 616, 699, 700, 752, 1280, 1920];
const evidence = process.env.VARNA_ARTIFACTS;
const report = {layouts: [], interactive: [], nativeAdobe: false};

async function frame(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function open(page, route) {
  await page.evaluate(route => VarnaUI.open(route), route);
  await frame(page);
}

async function dock(page, position) {
  await page.evaluate(() => VarnaFlow77.openCatalog(true));
  await page.locator(`[data-dock-position="${position}"]`).click();
  await page.keyboard.press('Escape');
  await frame(page);
}

async function snapshot(page) {
  return page.evaluate(() => {
    const shell = document.querySelector('.app-shell');
    const get = selector => {
      const element = document.querySelector(selector);
      const rect = element.getBoundingClientRect();
      return {x: rect.x, y: rect.y, width: rect.width, height: rect.height, right: rect.right, bottom: rect.bottom};
    };
    return {
      shell: get('.app-shell'),
      top: get('.topbar'),
      workspace: get('#workspace'),
      action: get('.flat-actions69'),
      groups: get('.vp-workspaces89'),
      nav: get('.flat-nav69'),
      overflow: Math.max(document.documentElement.scrollWidth - innerWidth, workspace.scrollWidth - workspace.clientWidth)
    };
  });
}

async function capture(page, name) {
  if (evidence) {
    fs.mkdirSync(evidence, {recursive: true});
    await page.screenshot({path: path.join(evidence, name + '.png')});
  }
}

async function paneValue(locator) {
  return Number(await locator.getAttribute('aria-valuenow'));
}

async function tableIsAligned(page) {
  await page.waitForFunction(() => {
    const box=document.querySelector('#tablePreview').getBoundingClientRect();
    const anchor=document.querySelector('[data-handle89=anchor]').getBoundingClientRect();
    return box.width>0&&Math.abs(box.x+box.width/2-anchor.x-anchor.width/2)<3&&
      Math.abs(box.y+box.height/2-anchor.y-anchor.height/2)<3;
  });
}

async function run() {
  const fixture = await launch();
  const page = await fixture.browser.newPage({viewport: {width: 616, height: 666}});
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await prepare(page, fixture.url);
    // Reproduce the old fallback template that omitted the workspace group.
    await page.addStyleTag({content: '.app-shell { --panel-areas71:"top" "nav69" "context87" "work" "action69" !important; --panel-columns71:minmax(0,1fr) !important; }'});
    await open(page, 'table');
    const recovered = await snapshot(page);
    assert(recovered.workspace.width >= 615, 'the workspace uses the full width despite a stale legacy template');
    await capture(page, 'table-616-recovered');

    for (const language of ['fa', 'en']) {
      await page.evaluate(language => VarnaI18n52.set(language), language);
      for (const position of ['top', 'bottom']) {
        await page.setViewportSize({width: 752, height: 690});
        await dock(page, position);
        for (const width of widths) for (const height of [260, 410, 690]) {
          await page.setViewportSize({width, height});
          await frame(page);
          const layout = await snapshot(page);
          const message = `${width} × ${height} / ${language} / ${position}`;
          assert(layout.top.width >= layout.shell.width - 1, 'full-width header: ' + message);
          const expected = width >= 700 && height >= 380 ? width - 52 : width;
          assert(Math.abs(layout.workspace.width - expected) <= 1, 'workspace tracks available width: ' + message);
          assert(layout.workspace.height >= 20, 'workspace remains scrollable: ' + message);
          assert(layout.overflow <= 1, 'no outer horizontal scroll: ' + message);
          assert(layout.action.bottom <= layout.shell.bottom + 1, 'footer stays inside host: ' + message);
          const build = page.locator('.flat-actions69 #tableBuild');
          assert(await build.isVisible(), 'build stays available: ' + message);
          report.layouts.push({width, height, language, position, ...layout});
        }
      }
    }

    await page.evaluate(() => VarnaI18n52.set('fa'));
    await page.setViewportSize({width: 1050, height: 760});
    await dock(page, 'top');
    const tableDivider=page.locator('#tableStudio89 > .vp-resizer89');
    const heightDivider=page.locator('#tableViewport89 .vp-height-resizer');
    await tableDivider.press('Home');
    assert.equal(await paneValue(tableDivider), 220);
    await tableDivider.press('End');
    const tableWide = await paneValue(tableDivider);
    assert(tableWide > 240);
    const heightStart=await paneValue(heightDivider);
    await heightDivider.scrollIntoViewIfNeeded();
    const handle=await heightDivider.boundingBox();
    await page.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2);
    await page.mouse.down();
    await page.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2+45,{steps:5});
    await page.mouse.up();
    assert(await paneValue(heightDivider)>heightStart+20);
    const savedHeight=await paneValue(heightDivider);
    await tableIsAligned(page);
    await capture(page, 'table-wide-resized');

    await page.setViewportSize({width: 300, height: 640});
    await frame(page);
    assert(!(await tableDivider.isVisible()));
    assert(!(await page.locator('#tableProperties89').isVisible()));
    await page.locator('.vp-properties-open').click();
    const drawer=page.locator('#tablePropertiesDrawer89');
    assert(await drawer.isVisible());
    assert(await drawer.locator('.vp-number89').first().isVisible());
    await capture(page, 'table-properties-300');
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.activeElement?.matches('.vp-properties-open'));
    await tableIsAligned(page);
    await page.setViewportSize({width: 1050, height: 760});
    await frame(page);
    assert.equal(await paneValue(tableDivider),tableWide);
    assert.equal(await paneValue(heightDivider),savedHeight);
    report.interactive.push('Table width and height splitters, persisted values, aligned surface and handles, narrow inspector and focus.');

    await open(page,'text');
    const captionDivider=page.locator('.caption-divider');
    await captionDivider.press('Home');
    const original=await paneValue(captionDivider);
    await captionDivider.press('ArrowRight');
    const captionWidth=await paneValue(captionDivider);
    assert(captionWidth>original);
    await page.setViewportSize({width: 420,height:690});
    await frame(page);
    assert(!(await captionDivider.isVisible()));
    assert(await page.locator('#reviewText').isVisible());
    await page.setViewportSize({width: 1050,height:760});
    await frame(page);
    assert.equal(await paneValue(captionDivider),captionWidth);
    const afterReload = await page.evaluate(() => ({
      caption: Number(localStorage.getItem('VARNA_PANE_SIZE_caption-list')),
      table: Number(localStorage.getItem('VARNA_PANE_SIZE_table-properties'))
    }));
    assert.deepEqual(afterReload,{caption:captionWidth,table:tableWide});
    report.interactive.push('Caption split stacks and restores with preserved layout sizes.');

    for (const route of ['motion','bg']) {
      await open(page,route);
      if(route==='bg')await page.evaluate(()=>VarnaBackgroundWorkspace81.choose('motion'));
      const columns=page.locator(`#page-${route} .motion-columns`);
      const points=()=>columns.evaluate(section=>Array.from(section.children,e=>[e.offsetLeft,e.offsetTop]));
      await frame(page);
      const wide=await points();
      assert.equal(wide[0][1],wide[1][1],route+' wide columns align');
      await page.setViewportSize({width: 420,height:690});
      await frame(page);
      const narrow=await points();
      assert(narrow[1][1]>narrow[0][1],route+' uses a single column when the card shrinks');
      await page.setViewportSize({width:1050,height:760});
      await frame(page);
    }
    report.interactive.push('Motion and animated background controls reflow within their own cards.');
    assert.deepEqual(errors,[]);
    console.log(`PASS responsive shell: ${report.layouts.length} layouts, narrow inspector, keyboard and drag resizing, saved pane sizes and internal reflow.`);
  } finally {
    if(evidence)fs.writeFileSync(path.join(evidence,'responsive-'+fixture.profile+'.json'),JSON.stringify(report,null,2));
    await fixture.close();
  }
}

run().catch(error=>{console.error(error);process.exitCode=1;});
