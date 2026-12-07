const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const reports=[];
const widths=[240,250,280,320,400,560,768,1024,1440,1920];
const sizes=['auto','tiny','compact','standard','large','xlarge'];
const sections=['bg','table','motion','output','kinetic','text'];
const themes=['dark','light'];

async function useProject(page){
 await page.evaluate(()=>{
  const state=GHAFState;
  state.importManualCaptions([
   {start:.16,end:1.75,text:'سلام، این نمونهٔ حرکت قاب است.'},
   {start:1.94,end:3.48,text:'Varna Motion Studio — کپشن ۱۲'},
   {start:3.56,end:5.25,text:'رشد قاب همراه با تایپ فارسی'},
   {start:5.45,end:7.6,text:'آزمون متن دوزبانه · English 2026 👩🏽‍💻'}
  ]);
  state.source={comp:'Varna stress sample',compWidth:1080,compHeight:1920,fps:30,duration:8};
  state.settings.caption38.auto=false;
  document.querySelector('#bgScope').value='selected';
  document.querySelector('#animScope').value='selected';
  state.settings.livePreview=false;
  state.setMotionBundle('selected',{...state.animFor(state.current()),preset:'pop',inDur:.42,outPreset:'fade',outDur:.22,typeSound:false},
   {...state.bgFor(state.current()),enabled:true,style:'solid',engine:'native',hex:'#23376c',opacity:90,motion:'pop',independentMotion:false,followTyping:true,gradientEnabled:false,rimGradient:false});
  VarnaActions.refresh();
  VarnaStudio40.sync(true);
 });
}

async function verifyEditing(page){
 const state=await page.evaluate(()=>{
  VarnaUI.open('bg');
  const scope=document.querySelector('#bgScope');
  scope.value='selected';scope.dispatchEvent(new Event('change',{bubbles:true}));
  const box=document.querySelector('#page-bg');
  if(box.dataset.workflowTab!=='box')throw Error('Background editing did not open on its primary tab');
  const real=GHAFState.setBg;
  let commits=0;
  GHAFState.setBg=(...args)=>{commits++;return real(...args);};
  try{
   const angle=document.querySelector('#bgGradientAngle');
   for(let i=0;i<60;i++){angle.value=i;angle.dispatchEvent(new Event('input',{bubbles:true}));}
   const during=commits;
   angle.dispatchEvent(new Event('change',{bubbles:true}));
   return {during,commits};
  }finally{GHAFState.setBg=real;}
 });
 assert.deepEqual(state,{during:0,commits:1});
 await page.evaluate(async()=>{
  VarnaUI.open('motion');VarnaUI.tab('motion','typing');
  const set=(id,value)=>{document.querySelector('#'+id).value=value;};
  set('animScope','selected');set('typingDuration','.92');set('typingSound','off');
  document.querySelector('#typingEnabled').checked=true;
  document.querySelector('#typingGlassBox').checked=true;
  return VarnaWorkflow.applyTyping(false);
 });
 const motion=await page.evaluate(()=>({anim:GHAFState.animFor(GHAFState.current()),bg:GHAFState.bgFor(GHAFState.current())}));
 assert.equal(motion.anim.preset,'pop');
 assert.equal(motion.anim.inDur,.42);
 assert.equal(motion.anim.typingDuration,.92);
 assert.equal(motion.bg.followTyping,true);
 assert.equal(motion.bg.independentMotion,false);
 assert.equal(motion.bg.motion,'pop');

 await page.evaluate(()=>{
  const typing=document.querySelector('#typingEnabled');
  typing.checked=false;
  return VarnaWorkflow.applyTyping(false);
 });
 assert(await page.evaluate(()=>GHAFState.animFor(GHAFState.current()).preset==='pop'&&GHAFState.animFor(GHAFState.current()).typingEnabled===false));
 await page.evaluate(()=>{
  document.querySelector('#typingEnabled').checked=true;
  return VarnaWorkflow.applyTyping(false);
 });
}

async function verifyBackgroundAppearance(page){
 const result=await page.evaluate(()=>{
  const S=GHAFState, [first,second,third]=S.groups;
  const scope=document.querySelector('#bgScope');
  scope.value='all';scope.dispatchEvent(new Event('change'));
  S.settings.bg={...S.settings.bg,enabled:false,hex:'#111111'};
  first.bgOverride={...S.settings.bg,enabled:true,hex:'#52d6a8',opacity:29,engine:'native',independentMotion:false};
  second.bgOverride={...S.settings.bg,enabled:true,hex:'#bf86ff',opacity:0,engine:'native',followTyping:false};
  third.bgOverride={...S.settings.bg,enabled:false,hex:'#ff893a'};
  VarnaUI.open('bg');VarnaBackgroundWorkspace81.choose('motion');
  VarnaActions.refresh();
  const before=JSON.stringify(S.exportGroups().map(({bg,anim})=>({enabled:bg.enabled,hex:bg.hex,opacity:bg.opacity,engine:bg.engine,followTyping:bg.followTyping,independentMotion:bg.independentMotion,anim})));
  document.querySelector('.bg-phase84 button').click();
  document.querySelector('[data-bg-preset81="expand-x:soft"]').click();
  const mode=document.querySelector('[aria-label="Background motion mode"]');
  mode.value='continuous';mode.dispatchEvent(new Event('change'));
  const groups=S.exportGroups();
  const after=JSON.stringify(groups.map(({bg,anim})=>({enabled:bg.enabled,hex:bg.hex,opacity:bg.opacity,engine:bg.engine,followTyping:bg.followTyping,independentMotion:bg.independentMotion,anim})));
  const noDuplicate=document.querySelectorAll('#bgMotionIndependent').length===1;
  return {before,after,noDuplicate,groups};
 });
 assert.equal(result.before,result.after,'preset and continuous resize preserve separate looks and text motion');
 assert(result.noDuplicate);
 assert(result.groups.every(g=>g.bg.motion81.preset==='expand-x:soft'&&g.bg.reflow67.enabled));
 assert.equal(result.groups.filter(g=>g.bg.enabled).length,2);
}

async function verifyOutputOptions(page){
 await page.evaluate(()=>{
  const bridge=GHAFBridge,original=bridge.call;
  const calls=[];
  window.varnaStressOutput={calls,restore:()=>{bridge.call=original;delete window.varnaStressOutput;}};
  bridge.call=async(method,payload)=>{
   calls.push({method,payload});
   if(method==='checkOutput')return {comp:true,id:99,compName:'Sample',width:1080,height:1920,duration:8,markerBatches:true};
   if(method==='beginOutputSession')return {token:'browser-output-options'};
   if(method==='buildOutput')return {created:1,processed:payload.groups.length,errors:[]};
   return {};
  };
  VarnaUI.open('output');
  document.querySelector('#outputMode').value='marker';
  document.querySelector('#outputPerformance41').value='steady';
  document.querySelector('#btnBuildOutput').click();
 });
 try{
  await page.waitForFunction(()=>document.querySelector('#output35Status').textContent.includes('برای خروجی با موشن پس‌زمینه'));
  assert(await page.evaluate(()=>!window.varnaStressOutput.calls.some(call=>call.method==='buildOutput')));
  await page.evaluate(()=>{
   document.querySelector('#outputPerformance41').value='light';
   document.querySelector('#clearOld').checked=true;
   document.querySelector('#jsonComment').checked=true;
   document.querySelector('#btnBuildOutput').click();
  });
  await page.waitForFunction(()=>document.querySelector('#output35Status').textContent.includes('کامل ساخته شد'));
  const calls=await page.evaluate(()=>window.varnaStressOutput.calls);
  const begin=calls.find(call=>call.method==='beginOutputSession');
  const batch=calls.find(call=>call.method==='buildOutput');
  assert.equal(begin.payload.clearOld,true);
  assert.equal(batch.payload.jsonComment,true);
  assert(batch.payload.groups.every(g=>g.anim.preset==='none'&&g.bg.enabled===false));
  assert.equal(batch.payload.groups.length,4);
 }finally{await page.evaluate(()=>window.varnaStressOutput.restore());}
}

async function verifyLayout(page,width,size,theme,section){
 const started=performance.now();
 const faults=await page.evaluate(async({size,section})=>{
  VarnaWorkspace44.size(size);
  if(VarnaUI.current()!==section){
   VarnaUI.open(section);
   if(section==='bg'){VarnaUI.tab('bg','box');document.querySelector('#background-tab-motion').click();}
   if(section==='motion')VarnaUI.tab('motion','typing');
   if(section==='kinetic')VarnaStudio40.tab('scene');
   if(section==='text')VarnaUI.tab('text','edit');
  }
  await new Promise(requestAnimationFrame);
  const root=document.querySelector('#page-'+section);
  const workspace=document.querySelector('#workspace');
  const problems=[];
  if(!root.classList.contains('active'))problems.push('inactive section');
  if(workspace.scrollWidth>workspace.clientWidth+2)problems.push('workspace overflows horizontally');
  const visible=element=>element.getClientRects().length&&getComputedStyle(element).visibility==='visible';
  const controls=[...root.querySelectorAll('input,button,select,textarea,summary')].filter(e=>visible(e)&&getComputedStyle(e).position!=='absolute');
  if(!controls.length)problems.push('no visible controls');
  for(const grid of root.querySelectorAll('.form-grid,.bg-animation-switches91,.bg-motion-grid81')){
   if(!visible(grid))continue;
   const box=grid.getBoundingClientRect();
   const cells=[...grid.children].filter(e=>visible(e)&&getComputedStyle(e).position!=='absolute');
   for(let i=0;i<cells.length;i++){
    const a=cells[i].getBoundingClientRect();
    const id=cells[i].querySelector('input,select,textarea,button')?.id||cells[i].className;
    if(a.width>1&&(a.left<box.left-2||a.right>box.right+2))problems.push('field leaves grid: '+id);
    for(let j=0;j<i;j++){
     const b=cells[j].getBoundingClientRect();
     const overlapX=Math.min(a.right,b.right)-Math.max(a.left,b.left);
     const overlapY=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
     if(overlapX>2&&overlapY>2)problems.push('fields overlap: '+id);
    }
   }
  }
  if(section==='bg'){
   if(!visible(document.querySelector('#bgFollowTyping').closest('label')))problems.push('background growth control is inaccessible');
   const control=document.querySelector('#bgMotionIndependent'),shell=control.closest('.select-shell69');
   if(shell?.hasAttribute('data-wrapped69')&&getComputedStyle(control).webkitTextFillColor!=='rgba(0, 0, 0, 0)')problems.push('native and mirrored values both paint');
   const tiles=[...root.querySelectorAll('.bg-thumb84')].filter(visible);
   if(tiles.length!==12||tiles.some(t=>t.width!==240||t.height!==112))problems.push('unexpected motion sample layout');
  }
  if(section==='table'){
   const align=root.querySelector('#tableAlignment48'),inspector=root.querySelector('.vp-inspector89');
   if(align.scrollWidth>align.clientWidth+1||inspector.scrollWidth>inspector.clientWidth+1)problems.push('table inspector overflows');
   for(const svg of align.querySelectorAll('button svg')){
    if(!visible(svg))continue;
    const r=svg.getBoundingClientRect(),button=svg.closest('button');
    if(r.width!==16||r.height!==16||button.offsetWidth<32||button.offsetHeight<32)problems.push('nonstandard alignment button');
   }
  }
  if(section==='motion'&&!visible(document.querySelector('#typingApply')))problems.push('typing apply control is inaccessible');
  if(section==='output'&&!visible(document.querySelector('#btnBuildOutput'))&&
     !visible(document.querySelector('.flat-actions69 [data-target77="btnBuildOutput"]'))){
   problems.push('build action is inaccessible');
  }
  return problems;
 },{size,section});
 reports.push({suite:'chromium',id:reports.length+1,width,size,theme,section,result:faults.length?'fail':'pass',ms:Math.round(performance.now()-started),faults});
}

async function main(){
 const browser=await chromium.launch({executablePath:process.env.VARNA_CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:820}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(process.env.VARNA_TEST_URL||'http://127.0.0.1:8767/index.html');
  await page.waitForFunction(()=>window.VarnaScene40&&window.VarnaOutput35);
  await page.locator('#startupNewBrand49').click();
  await useProject(page);
  await verifyEditing(page);
  await verifyBackgroundAppearance(page);
  await verifyOutputOptions(page);
  if(process.env.VARNA_ARTIFACTS){
   const dest=process.env.VARNA_ARTIFACTS;
   const input=await page.evaluate(()=>{
    const state=GHAFState;
    const project={version:2,source:state.source,words:state.words,groups:state.groups,nextGroup:state.nextGroup,selectedId:state.selectedId,
     baselineWords:state.baselineWords,baselineGroups:state.baselineGroups,settings:state.settings};
    return {project,groups:state.exportGroups()};
   });
   fs.writeFileSync(path.join(dest,'sample-project.json'),JSON.stringify(input,null,2)+'\n');
  }
  for(const theme of themes){
   await page.locator('#uiTheme').evaluate((select,theme)=>{select.value=theme;select.dispatchEvent(new Event('change',{bubbles:true}));},theme);
   for(const width of widths){
    await page.setViewportSize({width,height:width<360?620:850});
    for(const section of sections)for(const size of sizes)await verifyLayout(page,width,size,theme,section);
   }
  }
  if(process.env.VARNA_ARTIFACTS){
   const dest=process.env.VARNA_ARTIFACTS;
   for(const [width,section] of [[320,'bg'],[800,'table'],[1440,'motion'],[1024,'output']]){
    await page.setViewportSize({width,height:850});
    await page.evaluate(section=>{
     VarnaWorkspace44.size('auto');
     VarnaUI.open(section);
     if(section==='bg'){
      VarnaUI.tab('bg','box');
      document.querySelector('#background-tab-motion').click();
      document.querySelector('.bg-animation-switches91').scrollIntoView({block:'center'});
     }
     if(section==='motion')VarnaUI.tab('motion','typing');
    },section);
    await page.screenshot({path:path.join(dest,section+'-'+width+'.png')});
   }
   fs.writeFileSync(path.join(dest,'chromium.json'),JSON.stringify(reports,null,2)+'\n');
  }
  assert.equal(reports.length,720);
  assert.deepEqual(errors,[]);
  const failed=reports.filter(c=>c.result==='fail');
  assert.equal(failed.length,0,JSON.stringify(failed.slice(0,8)));
  console.log('PASS 720 Chromium layout cases, plus background edit/typing interactions.');
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
