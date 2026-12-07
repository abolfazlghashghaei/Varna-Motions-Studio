/* Capture the actual local panel scene preview, then encode it with FFmpeg. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright');

const dest=__dirname;
const root=process.cwd();
const fixture=JSON.parse(fs.readFileSync(path.join(dest,'sample-project.json'),'utf8'));
const location={href:require('node:url').pathToFileURL(path.join(root,'index.html')).href};
const context={window:{require,location},require,Buffer,process,setTimeout,clearTimeout,console};
vm.runInNewContext(fs.readFileSync(path.join(root,'js/node-engine.js'),'utf8'),context);
const engine=context.window.GHAFNode;
const srt=engine.exportSrtFile(dest,fixture.groups,'varna-sample');
engine.exportSubtitleBundle(srt,fixture.project);
assert.equal(engine.parseSrtFile(srt).length,fixture.groups.length);
assert.equal(engine.importSubtitleBundle(srt).groups.length,fixture.project.groups.length);

(async()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'varna-reference-'));
 const browser=await chromium.launch({executablePath:process.env.VARNA_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:950},deviceScaleFactor:2});
  await page.goto(process.env.VARNA_TEST_URL||'http://127.0.0.1:8765/index.html');
  await page.waitForFunction(()=>window.VarnaScene40);
  await page.locator('#startupNewBrand49').click();
  await page.evaluate(project=>{
   const state=GHAFState;
   state.groups=project.groups;state.words=project.words;state.source=project.source;
   state.selectedId=project.selectedId;state.nextGroup=project.nextGroup;
   state.settings=project.settings;
   state.settings.caption38.auto=false;
   state.settings.livePreview=false;
   VarnaActions.refresh();
   VarnaUI.open('kinetic');VarnaStudio40.tab('scene');VarnaStudio40.sync(true);
   const set=(id,value,type='change')=>{
    const field=document.querySelector('#'+id);field.value=value;field.dispatchEvent(new Event(type,{bubbles:true}));
   };
   set('scenePattern40','center');set('sceneGroup40','8');
   set('piece45-bgMode','solid');set('piece45-bgMotion','pop');set('piece45-bgOut','fade');
   set('piece45-entry','type');set('piece45-duration','.55','input');
   set('piece45-out','fade');
  },fixture.project);
  const stage=page.locator('#sceneStage40');
  assert(await stage.locator('.scene-piece40').count());
  await stage.scrollIntoViewIfNeeded();
  for(let n=0;n<48;n++){
   await page.locator('#sceneScrub40').evaluate((slider,value)=>{
    slider.value=value;slider.dispatchEvent(new Event('input',{bubbles:true}));
   },String(Math.round(n/47*1000)));
   await stage.screenshot({path:path.join(temp,String(n).padStart(3,'0')+'.png'),animations:'disabled'});
  }
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','12','-i',path.join(temp,'%03d.png'),
   '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',
   path.join(dest,'browser-motion-reference.mp4')],{stdio:'inherit'});
 }finally{
  await browser.close();
  fs.rmSync(temp,{recursive:true,force:true});
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
