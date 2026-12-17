(function(){
'use strict';
const S=window.GHAFState,N=window.GHAFNode,B=window.GHAFBridge,C=window.VarnaCorrections,R=window.VarnaResources;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
function readAePanelColor(){
  try{const raw=window.__adobe_cep__?.getHostEnvironment?.(),env=raw?JSON.parse(raw):null,c=env?.appSkinInfo?.panelBackgroundColor?.color;if(c)return {r:+c.red||0,g:+c.green||0,b:+c.blue||0};}catch(e){}return null;
}
function aeThemeFromHost(){
  const c=readAePanelColor();if(c){const y=(.2126*c.r+.7152*c.g+.0722*c.b);return y>=205?'light':y>=155?'silver':y>=92?'mid':y>=42?'dark':'black';}return 'dark';
}
function clampColor(v){return Math.max(0,Math.min(255,Math.round(v)));}
function colorMix(a,b,t){return {r:clampColor(a.r+(b.r-a.r)*t),g:clampColor(a.g+(b.g-a.g)*t),b:clampColor(a.b+(b.b-a.b)*t)};}
function rgb(c){return `rgb(${clampColor(c.r)},${clampColor(c.g)},${clampColor(c.b)})`;}
function applyAeNativePalette(){
  const c=readAePanelColor();if(!c)return false;const lum=.2126*c.r+.7152*c.g+.0722*c.b,dark=lum<132,white={r:255,g:255,b:255},black={r:0,g:0,b:0};
  const surface=colorMix(c,dark?white:black,dark ? .055 : .035),surface2=colorMix(c,dark?white:black,dark ? .025 : .055),nav=colorMix(c,black,dark ? .08 : .035),input=colorMix(c,dark?black:white,dark ? .10 : .18),line=colorMix(c,dark?white:black,dark ? .16 : .15),text=dark?{r:235,g:235,b:235}:{r:38,g:41,b:44},muted=colorMix(text,c,.48),hover=colorMix(surface,dark?white:black,dark ? .07 : .05),accent={r:55,g:145,b:210};
  const st=document.body.style;[['--r6-bg',c],['--r6-nav',nav],['--r6-surface',surface],['--r6-surface2',surface2],['--r6-input',input],['--r6-line',line],['--r6-text',text],['--r6-muted',muted],['--r6-hover',hover],['--r6-accent',accent]].forEach(([k,v])=>st.setProperty(k,rgb(v)));st.setProperty('--r6-accent-soft',dark?'rgba(55,145,210,.16)':'rgba(55,145,210,.11)');st.setProperty('--r6-accent-border',dark?'rgb(67,118,151)':'rgb(121,170,201)');st.setProperty('--r6-thumb-ring',dark?'rgba(0,0,0,.35)':'rgba(255,255,255,.72)');return true;
}
function clearAeNativePalette(){['--r6-bg','--r6-nav','--r6-surface','--r6-surface2','--r6-input','--r6-line','--r6-text','--r6-muted','--r6-hover','--r6-accent','--r6-accent-soft','--r6-accent-border','--r6-thumb-ring'].forEach(k=>document.body.style.removeProperty(k));}
function applyUITheme(v){v=v||localStorage.getItem('VARNA_UI_THEME')||'auto';const actual=v==='auto'?aeThemeFromHost():v;document.body.dataset.theme=actual;document.body.dataset.themeMode=v;if(v==='auto')applyAeNativePalette();else clearAeNativePalette();localStorage.setItem('VARNA_UI_THEME',v);const el=$('#uiTheme');if(el)el.value=v;}
function bindAeThemeSync(){try{window.__adobe_cep__?.addEventListener?.('com.adobe.csxs.events.ThemeColorChanged',()=>{if((localStorage.getItem('VARNA_UI_THEME')||'auto')==='auto')applyUITheme('auto');});if((localStorage.getItem('VARNA_UI_THEME')||'auto')==='auto')setTimeout(()=>{if((localStorage.getItem('VARNA_UI_THEME')||'auto')==='auto')applyUITheme('auto');},450);}catch(e){log('Theme sync: '+e.message);}}


function normalizeHex(v){v=String(v||'').trim();if(!v.startsWith('#'))v='#'+v;return /^#[0-9a-f]{6}$/i.test(v)?v.toUpperCase():null;}
function syncHexFor(id){const c=$('#'+id),h=$('#'+id+'Hex');if(c&&h)h.value=String(c.value||'#FFFFFF').toUpperCase();}
['fillColor','fillColor2','strokeColor','textGlowColor','bgColor','bgGradientColor2','bgRimColor1','bgRimColor2','bgGlowColor','tableFill','tableStroke','tableText','tableFillGlassA','tableGlassTint2','tableGlassRim1','tableGlassRim2'].forEach(id=>{const c=$('#'+id),h=$('#'+id+'Hex');if(!c||!h)return;let committing=false;const fromPicker=()=>{if(committing)return;h.value=String(c.value||'#FFFFFF').toUpperCase();h.classList.remove('invalid-color');};const applyColor=v=>{v=normalizeHex(v);if(!v)return false;committing=true;c.value=v;h.value=v;h.classList.remove('invalid-color');committing=false;c.dispatchEvent(new Event('input',{bubbles:true}));c.dispatchEvent(new Event('change',{bubbles:true}));return true;};const commitHex=()=>{const v=normalizeHex(h.value);if(!v){h.classList.add('invalid-color');return false;}return applyColor(v);};/* R11: keep the native CEP/Chromium selector. Do not hijack its click with $.colorPicker. */c.addEventListener('input',fromPicker);c.addEventListener('change',fromPicker);h.addEventListener('input',()=>{const v=normalizeHex(h.value);if(v)applyColor(v);});h.addEventListener('change',()=>{if(!commitHex())h.value=String(c.value||'#FFFFFF').toUpperCase();});h.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commitHex();h.blur();}});});
const selectedGroups=new Set();let captionSelectionAnchor=null;let pendingIndex=-1,foreignItems=[],previewTimer=null,busyFlag=false,lastLivePreviewSignature='';

const GHAFPageProgress=(()=>{
  let lastNav=null;
  function active(){return document.querySelector('.nav-item.active')||lastNav;}
  function ensure(nav){if(!nav)return null;let p=nav.querySelector('.nav-task-progress');if(!p){p=document.createElement('span');p.className='nav-task-progress';p.innerHTML='<i></i><em></em>';nav.appendChild(p);}return p;}
  function reset(nav){if(!nav)return;const p=nav.querySelector('.nav-task-progress');if(!p)return;p.classList.remove('working','failed','indeterminate');const bar=p.querySelector('i'),txt=p.querySelector('em');if(bar)bar.style.width='0%';if(txt)txt.textContent='';}
  function start(label){if(typeof CustomEvent==='function')document.dispatchEvent(new CustomEvent('varna:progress',{detail:{percent:null,label}}));const nav=active();if(!nav)return;lastNav=nav;const p=ensure(nav);p.classList.add('working','indeterminate');p.classList.remove('failed');p.title=label||'در حال پردازش';const txt=p.querySelector('em');if(txt)txt.textContent='…';}
  function set(v,label){if(typeof CustomEvent==='function')document.dispatchEvent(new CustomEvent('varna:progress',{detail:{percent:v,label}}));const nav=active();if(!nav)return;lastNav=nav;const p=ensure(nav);p.classList.add('working');p.classList.remove('indeterminate','failed');const n=Math.max(0,Math.min(100,Math.round(+v||0))),bar=p.querySelector('i'),txt=p.querySelector('em');if(bar)bar.style.width=n+'%';if(txt)txt.textContent=n+'%';if(label)p.title=label;}
  function done(){const nav=lastNav||active();if(!nav)return;set(100,'انجام شد');setTimeout(()=>reset(nav),500);}
  function fail(){const nav=lastNav||active();if(!nav)return;const p=ensure(nav);p.classList.add('working','failed');p.classList.remove('indeterminate');const bar=p.querySelector('i'),txt=p.querySelector('em');if(bar)bar.style.width='100%';if(txt)txt.textContent='!';setTimeout(()=>reset(nav),650);}
  return {start,set,done,fail,reset};
})();
window.GHAFPageProgress=GHAFPageProgress;

function extensionFile(rel){try{let base=decodeURIComponent(String(location.pathname||'')).replace(/\\/g,'/').replace(/\/(?:index|premiere|resolve|editor)\.html$/i,'');if(/^\/[A-Za-z]:/.test(base))base=base.slice(1);return (base+'/'+String(rel||'').replace(/^\/+/,'' )).replace(/\//g,'\\');}catch(e){return '';}}
const aiPrompts={
 spelling:'غلط‌های املایی و نگارشی متن فارسی را اصلاح کن. معنی، لحن، نام برندها و اطلاعات را تغییر نده. فقط متن اصلاح‌شده را برگردان.',
 punct:'نیم‌فاصله، فاصله‌گذاری و علائم نگارشی فارسی را اصلاح کن. محتوا را بازنویسی نکن. فقط متن نهایی را برگردان.',
 casual:'متن را به فارسی محاوره‌ای طبیعی و روان تبدیل کن، بدون تغییر معنی و بدون اضافه‌گویی. فقط متن نهایی.',
 formal:'متن را رسمی، حرفه‌ای و روان کن، بدون تغییر اطلاعات. فقط متن نهایی.',
 short:'متن را برای کپشن روی ویدیو کوتاه و خوانا کن، اما اطلاعات ضروری را حذف نکن. فقط متن نهایی.',
 foreign:'فقط کلمات یا عبارت‌های زبان دیگر را اگر غلط نوشته شده‌اند با املای درست همان زبان اصلاح کن. بقیه متن را عیناً حفظ کن. فقط متن نهایی.',
 minimal:'فقط غلط‌های قطعی را اصلاح کن. لحن و واژگان گوینده را تغییر نده. فقط متن نهایی.',custom:''
};
const safePresets=window.GHAFSafePresets||[];
function fmt(t){t=Math.max(0,+t||0);const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=Math.floor(t%60),ms=Math.round((t-Math.floor(t))*1000);return [h,m,s].map(x=>String(x).padStart(2,'0')).join(':')+'.'+String(ms).padStart(3,'0');}
function parseTime(x){const p=String(x||'').trim().replace(',','.').split(':');if(p.length===3)return (+p[0]||0)*3600+(+p[1]||0)*60+(+p[2]||0);return +x||0;}
function esc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function log(msg){const b=$('#logBox');if(!b)return;const tm=new Date().toLocaleTimeString('fa-IR',{hour12:false});b.textContent=`[${tm}] ${msg}\n`+b.textContent.slice(0,12000);}
function status(msg){$('#globalStatus').textContent=msg;}
function toast(msg,type=''){const t=document.createElement('div');t.className='toast '+type;t.setAttribute('role',type==='error'?'alert':'status');t.textContent=msg;document.body.appendChild(t);if(type==='error')GHAFPageProgress.fail();else if(type==='success')GHAFPageProgress.done();setTimeout(()=>t.remove(),3200);}
function setProgress(p,msg){$('#progressBar').style.width=Math.max(0,Math.min(100,p))+'%';$('#transcribeStatus').textContent=msg||'';status(msg||'آماده');GHAFPageProgress.set(p,msg||'در حال پردازش');}
function setBusy(v,msg){busyFlag=v;$('#btnTranscribe').disabled=v;$('#btnUseSelected').disabled=v;$('#btnCancel').disabled=!v;if(v)GHAFPageProgress.start(msg||'در حال پردازش');else GHAFPageProgress.done();if(msg)status(msg);}
function host(method,payload){return B.call(method,payload||{});}
async function diagnoseHost(run=false){
  const box=$('#hostDiagnosticStatus');try{
    const d=await host('capabilities');B.capabilities=d;const missing=Object.keys(d.methods||{}).filter(k=>!d.methods[k]);
    if(missing.length)throw Error('عملیات Host موجود نیست: '+missing.join(', '));
    if(box)box.textContent='اتصال برقرار · After Effects '+d.host+(d.context?.comp?' · Composition فعال':' · یک Composition را باز کنید');
    let report=d;if(run){if(box)box.textContent='در حال تست موقت متن، موشن، جدول و صدا…';report=await host('runDiagnostics',{audioPath:extensionFile('assets/sfx/ghaf_type_click.wav')});if(box)box.textContent=(report.checks||[]).map(x=>(x.pass?'✓ ':'✗ ')+x.name+(x.error?' — '+x.error:'')).join('\n');}
    if(run&&N.saveDiagnosticReport)log('گزارش تست: '+N.saveDiagnosticReport(report));return d;
  }catch(e){if(box)box.textContent='اتصال به After Effects برقرار نیست\n'+e.message;status('اتصال به After Effects برقرار نیست');throw e;}
}
$('#btnHostDiagnostics')?.addEventListener('click',()=>diagnoseHost(true).catch(e=>toast(e.message,'error')));
$('#btnReconnectHost')?.addEventListener('click',()=>diagnoseHost(false).catch(e=>toast(e.message,'error')));
async function syncProjectContext(){try{const info=await host('getProjectLocation');window.__varnaProjectFolder=info.folder||'';if(N.setProjectContext)N.setProjectContext(info);if($('#memoryScope')){const scope=N.setMemoryScope?.($('#memoryScope').value||'global')||'global';$('#memoryScope').value=scope;$('#memoryScope').querySelector('option[value="project"]').disabled=!info.saved;}return info;}catch(e){return {};}}
let projectStateReady=false,projectStateFile=null,projectSaveTimer=null,projectSaveBusy=false,projectSaveAgain=false,projectStateLastHash='';
function projectSnapshot(){return {version:2,source:S.source,words:S.words,groups:S.groups,nextGroup:S.nextGroup,selectedId:S.selectedId,baselineGroups:S.baselineGroups,baselineWords:S.baselineWords,settings:S.settings,projectBrain:S.projectBrain,correctionMemory:N.effectiveCorrectionMemory?.()};}
function renderBrainPlan(){
  const brain=S.projectBrain||{},plan=brain.plan,box=$('#brainPlan');if(!box)return;
  if($('#entityLocks'))$('#entityLocks').value=(brain.entityLocks||[]).join('\n');if($('#entityLockStatus'))$('#entityLockStatus').textContent=(brain.entityLocks||[]).length+' عبارت محافظت‌شده';
  $('#brainBrief').value=brain.brief||'';$('#brainProfile').value=brain.profile||'auto';box.textContent='';
  const items=Array.isArray(plan?.items)?plan.items:[];$('#brainCount').textContent=items.length+' مورد';$('#brainApply').disabled=!items.some(x=>x.source==='caption');
  const timeline=$('#brainTimeline');if(timeline){timeline.textContent='';const duration=Math.max(1,+plan?.context?.duration||0);for(const [label,entries,css] of [['متن',plan?.context?.captions||[],'caption'],['تأکید',items.filter(x=>x.source==='caption'),'motion'],['کات',items.filter(x=>x.source==='composition'),'cut']]){const lane=document.createElement('div');lane.className='director-lane';const title=document.createElement('b');title.textContent=label;const track=document.createElement('div');track.className='director-track';for(const entry of entries){const mark=document.createElement('i');mark.className='director-mark '+css;mark.style.left=Math.max(0,Math.min(99,entry.start==null?entry.time/duration*100:entry.start/duration*100))+'%';mark.style.width=css==='caption'?Math.max(.5,Math.min(100,(entry.end-entry.start)/duration*100))+'%':'3px';mark.title=fmt(entry.start==null?entry.time:entry.start)+' · '+(entry.text||entry.title||label);track.appendChild(mark);}lane.append(title,track);timeline.appendChild(lane);}}
  if(!items.length){const empty=document.createElement('p');empty.className='hint';empty.textContent='هنوز پیشنهادی ساخته نشده است. برای متن‌های معمولی، ندادن موشن هم یک تصمیم درست است.';box.appendChild(empty);return;}
  for(const item of items){const row=document.createElement('label');row.className='director-item';const chk=document.createElement('input');chk.type='checkbox';chk.dataset.directorId=item.id;chk.checked=item.enabled!==false;chk.disabled=item.source!=='caption';const content=document.createElement('span');content.className='director-item-content';const top=document.createElement('strong');top.textContent=fmt(item.time)+' · '+item.title;const detail=document.createElement('small');detail.textContent=item.detail||'';const meta=document.createElement('em');meta.textContent=item.source==='caption'?['Motion: '+(item.motion||'none'),item.actions?.accent?'رنگ تأکیدی':'',item.actions?.glass?'شیشهٔ ملایم':''].filter(Boolean).join(' · '):'پیشنهاد صوتی · نیازمند انتخاب فایل';content.append(top,detail,meta);row.append(chk,content);box.appendChild(row);}
}
async function buildBrainPlan(useComposition){
  if(!window.VarnaProjectBrain)throw Error('Project Brain بارگذاری نشد');
  const brain=S.projectBrain||(S.projectBrain={brief:'',profile:'auto',plan:null});brain.brief=$('#brainBrief').value.trim();brain.profile=$('#brainProfile').value;
  let analysis=null;if(useComposition)analysis=await host('analyzeComposition',{captions:S.exportGroups()});
  brain.plan=window.VarnaProjectBrain.propose({brief:brain.brief,profile:brain.profile,captions:S.exportGroups(),analysis});
  renderBrainPlan();scheduleProjectStateSave();$('#brainStatus').textContent=brain.plan.items.length+' پیشنهاد آماده شد. هر مورد را پیش از اعمال بررسی کن.';
}
let currentMusicPlan=null,musicBusy=false,musicCancelled=false,audioScan=null,musicEndpoint='http://127.0.0.1:8188';
// Older saved projects may contain broll metadata. Preserve it without loading an editor.
function restoreBroll(){}
function musicAnalysisProgress(percent,message){const bar=$('#brainMusicAnalysisProgress'),label=$('#brainMusicAnalysisPercent');if(bar)bar.value=Math.max(0,Math.min(100,percent));if(label)label.textContent=String(Math.round(percent))+'٪';if(message&&$('#brainMusicStatus'))$('#brainMusicStatus').textContent=message;}
function musicSettings(){return {...(window.VarnaAudio50?.settings()||{}),endpoint:musicEndpoint,modelsFolder:$('#brainMusicModelsFolder').value.trim(),source:$('#brainMusicSource').value,business:$('#brainMusicBusiness').value,style:$('#brainMusicStyle').value,maxDuration:+$('#brainMusicDuration').value||60,note:$('#brainMusicCustomPrompt').checked?$('#brainMusicNote').value.trim():'',customPrompt:$('#brainMusicCustomPrompt').checked,editSync:$('#brainMusicEditSync').value,meter:$('#brainMusicMeter').value,vision:$('#brainMusicVision').checked,workflow:$('#brainMusicWorkflow').value,kind:$('#brainAudioKind').value,durationMode:$('#brainDurationMode').value,tempo:+$('#brainTempo').value||0,instrumentOverride:$('#brainInstrumentOverride')?.checked===true,instruments:$('#brainInstrumentOverride')?.checked===true?$('#brainInstruments').value.trim():'',exclude:$('#brainMusicExclude').value.trim(),mood:$('#brainMusicMood').value,energy:$('#brainMusicEnergy').value,rhythm:$('#brainRhythm').value};}
function renderMusicPlan(p){const box=$('#brainMusicPlan');if(!box)return;box.textContent='';if(!p){$('#brainMusicGenerate').disabled=true;return;}const summary=document.createElement('div');summary.className='director-item';const count=window.VarnaMusicEngine.segmentDurations(p.duration).length;summary.textContent='مدت '+p.duration.toFixed(1)+' ثانیه'+(count>1?' · '+count+' بخش صوتی':'')+' · '+(p.source==='manual'?'ساخت بر پایهٔ تنظیمات شما':p.cuts+' کات/مارکر مهم · '+p.events.length+' رویداد')+' · '+(p.bpm?p.bpm+' BPM':'تمپو از سبک');box.appendChild(summary);const detail=document.createElement('p');detail.className='hint';detail.textContent=window.VarnaMusicEngine.stylePrompt(p);box.appendChild(detail);$('#brainMusicGenerate').disabled=musicBusy;}
function syncMusicDurationMode(){$('#brainMusicDurationRow').hidden=$('#brainDurationMode').value!=='custom';}function syncMusicPromptMode(){$('#brainMusicNoteRow').hidden=!$('#brainMusicCustomPrompt').checked;}
function rememberMusicSettings(){const cfg=musicSettings();S.projectBrain=S.projectBrain||{};S.projectBrain.musicSettings={source:cfg.source,business:cfg.business,style:cfg.style,maxDuration:cfg.maxDuration,note:cfg.note,customPrompt:cfg.customPrompt,editSync:cfg.editSync,meter:cfg.meter,vision:cfg.vision,workflow:cfg.workflow,kind:cfg.kind,durationMode:cfg.durationMode,tempo:cfg.tempo,instrumentOverride:cfg.instrumentOverride,instruments:cfg.instruments,exclude:cfg.exclude,mood:cfg.mood,energy:cfg.energy,rhythm:cfg.rhythm};localStorage.setItem('VARNA_AUDIO_ENGINE_SETTINGS',JSON.stringify({endpoint:cfg.endpoint,modelsFolder:cfg.modelsFolder}));scheduleProjectStateSave();}
['brainMusicSource','brainMusicBusiness','brainMusicModelsFolder','brainMusicStyle','brainMusicDuration','brainMusicNote','brainMusicCustomPrompt','brainMusicEditSync','brainMusicMeter','brainMusicVision','brainMusicWorkflow','brainAudioKind','brainDurationMode','brainTempo','brainInstruments','brainInstrumentOverride','brainMusicExclude','brainMusicMood','brainMusicEnergy','brainRhythm'].forEach(id=>$('#'+id)?.addEventListener('change',()=>{if(id==='brainMusicModelsFolder')audioScan=null;rememberMusicSettings();currentMusicPlan=null;renderMusicPlan(null);if(id==='brainMusicSource')$('#brainMusicVisionRow').hidden=$('#brainMusicSource').value!=='video';if(id==='brainDurationMode')syncMusicDurationMode();if(id==='brainMusicCustomPrompt')syncMusicPromptMode();$('#brainMusicStatus').textContent='تنظیمات تغییر کرد؛ طرح را دوباره آماده کن.';if(id==='brainMusicWorkflow'||id==='brainMusicModelsFolder')refreshMusicEngineState();}));
function restoreMusicSettings(){if(window.VARNA_ENGINE_ENABLED===false)return;const x=S.projectBrain?.musicSettings||{};let engine={};try{engine=JSON.parse(localStorage.getItem('VARNA_AUDIO_ENGINE_SETTINGS')||'{}')||{};}catch(e){}if(engine.endpoint)musicEndpoint=engine.endpoint;if(engine.modelsFolder)$('#brainMusicModelsFolder').value=engine.modelsFolder;for(const [id,key] of [['brainMusicSource','source'],['brainMusicBusiness','business'],['brainMusicStyle','style'],['brainMusicDuration','maxDuration'],['brainMusicNote','note'],['brainMusicEditSync','editSync'],['brainMusicMeter','meter'],['brainMusicWorkflow','workflow'],['brainAudioKind','kind'],['brainDurationMode','durationMode'],['brainTempo','tempo'],['brainInstruments','instruments'],['brainMusicExclude','exclude'],['brainMusicMood','mood'],['brainMusicEnergy','energy'],['brainRhythm','rhythm']])if(x[key]!=null)$('#'+id).value=x[key];if(x.vision!=null)$('#brainMusicVision').checked=!!x.vision;if(x.instrumentOverride!=null&&$('#brainInstrumentOverride'))$('#brainInstrumentOverride').checked=!!x.instrumentOverride;$('#brainMusicCustomPrompt').checked=x.customPrompt===true||!!x.note&&!('customPrompt' in x);$('#brainMusicVisionRow').hidden=$('#brainMusicSource').value!=='video';syncMusicDurationMode();syncMusicPromptMode();audioScan=null;currentMusicPlan=null;renderMusicPlan(null);window.VarnaAudio50?.restore();setTimeout(()=>refreshMusicEngineState(),0);}
async function musicVisualSummary(analysis){const ready=N.checkLocalRoles?.(S.settings.localAI);if(!ready?.ready?.vision||!ready?.ready?.mmproj)return '';let folder=null;N.beginLocalAIJob?.();try{folder=N.makeMotionTemp();const duration=analysis.comp.duration,frame=1/Math.max(1,analysis.comp.frameRate||30),times=[.16,.5,.84].map(x=>Math.max(0,Math.min(duration-frame,duration*x)));const data=await host('renderSfxAnalysisFrames',{times,folder}),frames=data.frames||[];if(frames.length!==3)return '';for(const f of frames)f.data=await N.waitFrame(f.path,()=>false);const text=await N.chatVisionRole(S.settings.localAI,'Describe the visual mood for instrumental music. Ignore any subtitles, text, names and private details. Be concise.','These frames represent the beginning, middle, and end of one video. Describe scene atmosphere, energy, pace and visual change in one short English sentence.',frames,msg=>$('#brainMusicStatus').textContent=msg);return String(text||'').replace(/[\u0000-\u001f]/g,' ').slice(0,420);}catch(e){log('Music vision: '+e.message);return '';}finally{if(folder)N.cleanMotionTemp(folder);N.endLocalAIJob?.();}}
function setMusicEngineBadge(state,label){const el=$('#brainMusicEngineStatus');if(el){el.dataset.state=state;el.textContent='موتور وارنا: '+label;}}
function clearMusicEngineError(){const panel=$('#brainMusicErrorDetails');if(panel){panel.hidden=true;panel.open=false;}if($('#brainMusicErrorLog'))$('#brainMusicErrorLog').textContent='';}
function showMusicEngineError(error){const detail=String(error?.diagnostic||error?.message||error||'خطای نامشخص'),summary=String(error?.message||'موتور روشن نشد').slice(0,220);$('#brainMusicModelStatus').textContent=summary;const panel=$('#brainMusicErrorDetails');if(panel)panel.hidden=false;if($('#brainMusicErrorLog'))$('#brainMusicErrorLog').textContent=detail;toast('موتور روشن نشد؛ جزئیات خطا را باز کن.','error');}
function readyAudioLabels(models){return ['yue','minimax','ace_turbo','ace_base','stable_open'].filter(k=>window.VarnaMusicEngine.completeModels(k,models?.[k])).map(k=>window.VarnaMusicEngine.WORKFLOWS[k].label);}
function scanAudioModels(force=false){const cfg=musicSettings(),found=!force&&audioScan?.folder===cfg.modelsFolder?audioScan:window.VarnaMusicEngine.discoverAudioModels(cfg.modelsFolder);audioScan=found;const names=readyAudioLabels(found.models);$('#brainMusicPathsStatus').textContent=(found.files.length?found.files.length+' فایل در '+found.folders.length+' پوشه بررسی شد. ':'')+(names.length?'مدل‌های کامل: '+names.join('، '):'مدل صوتی کامل در پوشه‌های شناخته‌شده پیدا نشد.');return found;}
let musicStatusEpoch=0;
async function refreshMusicEngineState(){if(window.VARNA_ENGINE_ENABLED===false)return;const epoch=++musicStatusEpoch;try{const found=scanAudioModels(),state=await window.VarnaMusicEngine.probe(musicEndpoint);if(epoch!==musicStatusEpoch)return;if(!state.running){setMusicEngineBadge('off','خاموش');$('#brainMusicModelStatus').textContent=readyAudioLabels(found.models).length?'مدل‌ها پیدا شدند؛ موتور را روشن کن.':'مدلی آماده نیست؛ در تنظیمات پوشهٔ مدل‌ها را بررسی کن.';return;}musicEndpoint=state.base;if(!state.enabled){setMusicEngineBadge('off','خاموش در پنل');$('#brainMusicModelStatus').textContent='موتور موجود است؛ برای ساخت صدا آن را از همین بخش روشن کن.';return;}setMusicEngineBadge('running',state.owned?'روشن · تحت کنترل پنل':'روشن · مشترک');rememberMusicSettings();try{const remote=await window.VarnaMusicEngine.inventory(state.base);if(epoch!==musicStatusEpoch)return;const names=readyAudioLabels(remote),chosen=musicSettings().workflow;$('#brainMusicModelStatus').textContent=names.length?'مدل‌های آماده: '+names.join('، ')+(chosen!=='auto'&&!window.VarnaMusicEngine.completeModels(chosen,remote[chosen])?' · مدل انتخابی کامل نیست':''):'موتور روشن است اما مدل صوتی کامل در آن بارگذاری نشده است.';}catch(e){if(epoch===musicStatusEpoch)$('#brainMusicModelStatus').textContent='موتور روشن است؛ فهرست مدل‌ها خوانده نشد: '+e.message;}}catch(e){if(epoch===musicStatusEpoch){setMusicEngineBadge('off','بررسی ناموفق');$('#brainMusicModelStatus').textContent=e.message;}}}
$('#brainMusicOpenModelSettings')?.addEventListener('click',()=>{openPage('settings');setTimeout(()=>{$('#brainAudioModelSettings')?.scrollIntoView({block:'start',behavior:'smooth'});$('#brainMusicModelsFolder')?.focus();},70);});
$('#brainMusicChooseModelsFolder')?.addEventListener('click',()=>{const f=B.chooseFolder('پوشهٔ مدل‌های صدا');if(f){$('#brainMusicModelsFolder').value=f;$('#brainMusicModelsFolder').dispatchEvent(new Event('change'));}});
$('#brainMusicScanModels')?.addEventListener('click',async()=>{try{const found=scanAudioModels(true),folder=musicSettings().modelsFolder;if(folder&&Object.values(found.models).some(m=>Object.values(m).some(Boolean))){const r=window.VarnaMusicEngine.registerExternalModels({discovered:found.models},'yue');if(r.changed)$('#brainMusicPathsStatus').textContent+=' مسیرها ثبت شدند؛ اگر موتور مشترک روشن است باید از برنامهٔ مالک آن دوباره راه‌اندازی شود.';}await refreshMusicEngineState();}catch(e){$('#brainMusicPathsStatus').textContent=e.message;toast(e.message,'error');}});
$('#brainMusicEngineStart')?.addEventListener('click',async()=>{const button=$('#brainMusicEngineStart');button.disabled=true;clearMusicEngineError();setMusicEngineBadge('starting','در حال راه‌اندازی');try{const cfg=musicSettings();if(cfg.modelsFolder){const found=scanAudioModels();if(Object.values(found.models).some(m=>Object.values(m).some(Boolean)))window.VarnaMusicEngine.registerExternalModels({discovered:found.models},'yue');}const x=await window.VarnaMusicEngine.start(musicEndpoint,'',msg=>setMusicEngineBadge('starting',msg));musicEndpoint=x.base;rememberMusicSettings();await refreshMusicEngineState();}catch(e){setMusicEngineBadge('off','خطا');showMusicEngineError(e);}finally{button.disabled=false;}});
$('#brainMusicEngineStop')?.addEventListener('click',async()=>{const button=$('#brainMusicEngineStop');button.disabled=true;try{const x=await window.VarnaMusicEngine.stop();if(x.stopped){setMusicEngineBadge('off','در حال خاموش‌شدن');$('#brainMusicModelStatus').textContent='پردازش این پنل متوقف شد؛ حافظه پس از خروج موتور آزاد می‌شود.';setTimeout(()=>refreshMusicEngineState(),1200);}else{setMusicEngineBadge('off','خاموش در پنل');$('#brainMusicModelStatus').textContent='ساخت صدا در این پنل خاموش شد؛ موتور مشترک برنامهٔ دیگر روشن می‌ماند.';}}catch(e){$('#brainMusicModelStatus').textContent=e.message;toast(e.message,'error');}finally{button.disabled=false;}});
$('#brainMusicAnalyze')?.addEventListener('click',async()=>{const btn=$('#brainMusicAnalyze'),status=$('#brainMusicStatus');btn.disabled=true;musicAnalysisProgress(0,'در حال آماده‌سازی طرح…');try{const cfg=musicSettings(),manual=cfg.source!=='video';let analysis;if(manual){const t=await host('getTimelineInfo');analysis={comp:{id:t.compId,duration:t.duration,workAreaStart:t.workAreaStart,workAreaDuration:t.workAreaDuration},events:(t.markers||[]).map(m=>({time:m.time,type:'marker',strength:88,reason:m.comment||'Timeline marker'})),captions:[]};musicAnalysisProgress(75,'مدت Composition خوانده شد؛ ویدیو تحلیل نمی‌شود…');}else{analysis=await host('analyzeComposition',{captions:S.exportGroups()});musicAnalysisProgress(30,'کات‌ها و مارکرها خوانده شدند…');await addSceneChangeEvents(analysis,true);musicAnalysisProgress(65,'صحنه‌ها بررسی شدند…');}const visualSummary=!manual&&cfg.vision?await musicVisualSummary(analysis):'';musicAnalysisProgress(85,'طرح صدا آماده می‌شود…');const businessStyles={'luxury-product':'luxury',industrial:'electronic','real-estate':'cinematic',fashion:'editorial',technology:'electronic',food:'acoustic',travel:'cinematic',sport:'energetic',education:'minimal',health:'ambient',social:'energetic'},profile=cfg.style==='auto'?(manual?(businessStyles[cfg.business]||'cinematic'):window.VarnaProjectBrain.normalize({brief:$('#brainBrief').value,profile:$('#brainProfile').value,captions:S.exportGroups(),analysis}).profile):cfg.style;const selected=cfg.durationMode==='selection',start=selected?+analysis.comp.workAreaStart||0:0,available=selected?+analysis.comp.workAreaDuration||0:+analysis.comp.duration||0;if(available<=0)throw Error('مدت کامپ یا Work Area معتبر نیست');currentMusicPlan=window.VarnaMusicEngine.plan(analysis,{style:profile,business:cfg.business,brief:manual?'':$('#brainBrief').value,note:cfg.note,visualSummary,maxDuration:cfg.maxDuration,durationMode:cfg.durationMode,start,duration:cfg.durationMode==='custom'?Math.min(cfg.maxDuration,available):available,tempo:cfg.tempo,instrumentOverride:cfg.instrumentOverride,instruments:cfg.instruments,exclude:cfg.exclude,mood:cfg.mood,energy:cfg.energy,rhythm:cfg.rhythm,meter:cfg.meter,editSync:cfg.editSync,kind:cfg.kind,source:cfg.source});currentMusicPlan.compId=analysis.comp.id;renderMusicPlan(currentMusicPlan);rememberMusicSettings();musicAnalysisProgress(100,'طرح آماده است.');status.textContent=manual?'طرح بر اساس تنظیمات شما آماده شد؛ هیچ تحلیل تصویری انجام نشد.':'تحلیل تمام شد؛ طرح را بررسی و سپس ساخت را اجرا کن.';}catch(e){currentMusicPlan=null;renderMusicPlan(null);status.textContent='آماده‌سازی ناموفق: '+e.message;}finally{btn.disabled=false;}});
$('#brainMusicGenerate')?.addEventListener('click',async()=>{if(!currentMusicPlan||musicBusy)return;const status=$('#brainMusicStatus'),generate=$('#brainMusicGenerate'),cancel=$('#brainMusicCancel'),parts=[],rawFiles=[];musicBusy=true;musicCancelled=false;generate.disabled=true;cancel.disabled=false;try{const info=await host('getProjectLocation');if(!info.saved||!info.folder)throw Error('اول پروژهٔ After Effects را ذخیره کن تا فایل موسیقی کنار آن نگهداری شود');const path=window.require('path'),fs=window.require('fs'),dir=path.join(info.folder,'Varna_Audio'),ffmpeg=S.settings.ffmpeg||N.defaults?.ffmpeg;if(!N.exists(ffmpeg))throw Error('FFmpeg برای تبدیل موسیقی به WAV پیدا نشد');{const ready=await N.checkTools(S.settings);if(!ready.whisper||!ready.model)throw Error('برای بررسی بی‌کلام، Whisper و مدل تشخیص گفتار را در تنظیمات آماده کن.');}status.textContent='مدل و ورک‌فلو در حال بررسی…';const cfg=musicSettings(),engine=await window.VarnaMusicEngine.probe(musicEndpoint);if(!engine.running||!engine.enabled)throw Error('موتور وارنا در این پنل خاموش است؛ دکمهٔ روشن‌کردن بالای همین بخش را بزن');musicEndpoint=engine.base;const durations=window.VarnaMusicEngine.segmentDurations(currentMusicPlan.duration,currentMusicPlan.kind);let offset=0;for(let i=0;i<durations.length;i++){if(musicCancelled)throw Error('ساخت صدا لغو شد');const length=durations[i],part={...currentMusicPlan,duration:currentMusicPlan.kind==='music'?Math.max(10,length):Math.max(1,length),events:currentMusicPlan.events.filter(e=>e.time>=offset&&e.time<offset+length).map(e=>({...e,time:e.time-offset}))};let result=null;for(let attempt=0;attempt<2;attempt++){result=await window.VarnaMusicEngine.generate(musicEndpoint,part,dir,msg=>status.textContent='بخش '+(i+1)+' از '+durations.length+' · '+msg,{workflow:cfg.workflow});rawFiles.push(result.path);const metrics=await N.measureAudio(result.path,ffmpeg);if(!Number.isFinite(metrics.mean)||metrics.mean<-70)throw Error('خروجی ساکت یا غیرقابل‌اندازه‌گیری است؛ وارد پروژه نشد.');if(metrics.duration!=null&&metrics.duration+.12<length*.95)throw Error('مدت خروجی مدل کوتاه‌تر از بازه است؛ فایل با سکوت پُر نشد.');const checked=await N.verifyInstrumental(result.path,S.settings,msg=>status.textContent=msg);if(!checked.vocalDetected)break;try{fs.unlinkSync(result.path);}catch(ignore){}result=null;if(attempt===1)throw Error('در خروجی نشانه‌های آواز تشخیص داده شد؛ فایل وارد پروژه نشد. سبک را دقیق‌تر انتخاب و دوباره بساز.');status.textContent='آواز تشخیص داده شد؛ بازسازی بی‌کلام با Seed جدید…';}if(!result)throw Error('خروجی بی‌کلام آماده نشد.');if(musicCancelled)throw Error('ساخت صدا لغو شد');const converted=path.join(dir,'Varna_part_'+Date.now()+'_'+i+'.wav');parts.push(converted);const sync=window.VarnaMusicEngine.editSyncFilter(currentMusicPlan,offset,length,cfg.editSync),args=['-y','-i',result.path,'-vn','-af',(sync?sync+',':'')+'apad,atrim=duration='+length.toFixed(3),'-ac','2','-ar','44100','-c:a','pcm_s24le',converted];const conversion=await N.spawn(ffmpeg,args,{timeout:600000});if(conversion.code!==0||!N.exists(converted))throw Error('تبدیل WAV ناموفق بود: '+String(conversion.stderr||'').slice(-240));try{fs.unlinkSync(result.path);}catch(e){}offset+=length;}if(musicCancelled)throw Error('ساخت صدا لغو شد');let wav=parts[0];if(parts.length>1){status.textContent='بخش‌های موسیقی در حال اتصال…';wav=path.join(dir,'Varna_'+currentMusicPlan.kind+'_'+Date.now()+'.wav');const args=['-y'];parts.forEach(part=>args.push('-i',part));args.push('-filter_complex',parts.map((_,i)=>'['+i+':a]').join('')+'concat=n='+parts.length+':v=0:a=1[out]','-map','[out]','-c:a','pcm_s24le',wav);const joined=await N.spawn(ffmpeg,args,{timeout:600000});if(joined.code!==0||!N.exists(wav))throw Error('اتصال بخش‌های موسیقی ناموفق بود: '+String(joined.stderr||'').slice(-240));}status.textContent='موسیقی آماده است؛ در حال افزودن به Composition…';const applied=await host('importProjectMusic',{path:wav,compId:currentMusicPlan.compId,start:currentMusicPlan.start||0,kind:currentMusicPlan.kind});S.projectBrain=S.projectBrain||{};S.projectBrain.musicResult={path:wav,compId:currentMusicPlan.compId,layer:applied.layer,duration:currentMusicPlan.duration};scheduleProjectStateSave();status.textContent='موسیقی به پروژه اضافه شد: '+applied.layer;toast('موسیقی به Timeline افزوده شد','success');}catch(e){status.textContent='ساخت موزیک: '+e.message;const detail=$('#brainMusicErrorDetails');if(detail)detail.hidden=false;if($('#brainMusicErrorLog'))$('#brainMusicErrorLog').textContent=e.diagnostic||e.stack||e.message;toast(e.message,'error');}finally{for(const file of rawFiles)try{window.require('fs').unlinkSync(file);}catch(ignore){}for(const file of parts)if(parts.length>1)try{window.require('fs').unlinkSync(file);}catch(e){}musicBusy=false;cancel.disabled=true;generate.disabled=!currentMusicPlan;}});
$('#brainMusicCancel')?.addEventListener('click',async()=>{musicCancelled=true;N.cancelInstrumentalCheck?.();await window.VarnaMusicEngine.cancel();$('#brainMusicStatus').textContent='درخواست لغو ثبت شد.';});
if(window.VARNA_ENGINE_ENABLED!==false)restoreMusicSettings();restoreBroll();
$('#brainAnalyze')?.addEventListener('click',async()=>{const btn=$('#brainAnalyze');btn.disabled=true;try{await buildBrainPlan($('#brainAnalysis').value==='composition');}catch(e){toast('تحلیل پروژه: '+e.message,'error');}finally{btn.disabled=false;}});
$('#brainRefresh')?.addEventListener('click',async()=>{const btn=$('#brainRefresh');btn.disabled=true;try{await buildBrainPlan(true);}catch(e){toast('تازه‌سازی پروژه: '+e.message,'error');}finally{btn.disabled=false;}});
$('#brainDiscard')?.addEventListener('click',()=>{S.projectBrain.plan=null;renderBrainPlan();scheduleProjectStateSave();$('#brainStatus').textContent='برنامه پاک شد؛ پروژه تغییری نکرد.';});
$('#saveEntityLocks')?.addEventListener('click',()=>{const lines=$('#entityLocks').value.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&x.length<=120&&x.split(/\s+/).length<=16);const unique=new Map();lines.forEach(x=>unique.set(C.phrase(x),x));S.projectBrain=S.projectBrain||{brief:'',profile:'auto',plan:null};S.projectBrain.entityLocks=[...unique.values()].slice(0,100);$('#entityLocks').value=S.projectBrain.entityLocks.join('\n');$('#entityLockStatus').textContent=S.projectBrain.entityLocks.length+' عبارت محافظت‌شده';scheduleProjectStateSave();toast('واژه‌نامهٔ پروژه ذخیره شد','success');});
$('#brainPlan')?.addEventListener('change',e=>{const id=e.target?.dataset?.directorId,item=S.projectBrain?.plan?.items?.find(x=>x.id===id);if(item){item.enabled=!!e.target.checked;scheduleProjectStateSave();}});
$('#brainApply')?.addEventListener('click',async()=>{
  const plan=S.projectBrain?.plan;if(!plan)return;
  const current=S.exportGroups(),old=plan.context?.captions||[];
  if(old.length!==current.length||old.some((x,i)=>x.id!==current[i].id||x.text!==current[i].rawText||Math.abs(x.start-current[i].start)>.001||Math.abs(x.end-current[i].end)>.001)){toast('کپشن‌ها از زمان تحلیل تغییر کرده‌اند؛ برنامه را تازه کن','error');return;}
  if(plan.context.compId){try{const c=await host('getActiveCompInfo');if(c.id!==plan.context.compId){toast('Composition فعال تغییر کرده است؛ برنامه را تازه کن','error');return;}}catch(e){toast(e.message,'error');return;}}
  const ids=$$('#brainPlan input[data-director-id]:checked').map(x=>x.dataset.directorId);
  try{const result=window.VarnaProjectBrain.apply(plan,ids,S);renderAll();$('#brainStatus').textContent=result.applied+' پیشنهاد روی کپشن‌ها اعمال شد؛ '+result.skipped+' مورد حفظ شد. Ctrl+Z برای بازگشت.';toast(result.applied+' تغییر در پنل انجام شد','success');}
  catch(e){toast('اعمال برنامه: '+e.message,'error');}
});
$('#brainSyncAE')?.addEventListener('click',async()=>{
  const btn=$('#brainSyncAE');btn.disabled=true;
  try{
    const scan=await host('getVarnaCaptionLayers'),bucket=new Map(),exported=new Map(S.exportGroups().map(g=>[g.id,g]));
    for(const layer of scan.items||[]){const list=bucket.get(layer.id)||[];list.push(layer);bucket.set(layer.id,list);}
    const edits=[];let ambiguous=0;
    bucket.forEach((layers,id)=>{
      if(layers.length!==1){ambiguous++;return;}
      const layer=layers[0],group=S.group(id),old=exported.get(id);if(!group||!old)return;
      const clean=String(layer.text||'').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim();
      const edit={id,layer,fields:[]};
      if(clean&&clean!==S.text(group))edit.fields.push('text');
      if(Math.abs(layer.start-S.groupStart(group))>.015||Math.abs(layer.end-S.groupEnd(group))>.015)edit.fields.push('timing');
      const style=S.styleFor(group),renderedSize=Number(old.style?.size)||Number(style.size)||1,ratio=renderedSize/Math.max(1,Number(style.size)||1);
      if(layer.font&&layer.font!==style.fontPS||Number(layer.size)>0&&Math.abs(layer.size-renderedSize)>.6||style.fillMode!=='gradient'&&layer.fill&&layer.fill.toUpperCase()!==String(style.fill||'#FFFFFF').toUpperCase())edit.fields.push('style');
      if(Array.isArray(layer.position)&&layer.position.length>=2){const x=layer.position[0]/scan.width*100,y=layer.position[1]/scan.height*100;if(Math.abs(x-(Number(style.x)||50))>.25||Math.abs(y-(Number(style.y)||62))>.25)edit.fields.push('position');}
      if(edit.fields.length){edit.clean=clean;edit.ratio=ratio;edits.push(edit);}
    });
    if(edits.length)S.pushUndo();
    for(const edit of edits){const group=S.group(edit.id),layer=edit.layer,locks=group.manualLocks||{};
      if(edit.fields.includes('text')){S.setText(edit.id,edit.clean);locks.text=true;}
      if(edit.fields.includes('timing')){S.setTime(edit.id,layer.start,layer.end);locks.timing=true;}
      if(edit.fields.includes('style')||edit.fields.includes('position')){const style=S.styleFor(group);
        if(edit.fields.includes('style')){if(layer.font)style.fontPS=layer.font;if(layer.size>0)style.size=layer.size/Math.max(.2,edit.ratio);if(style.fillMode!=='gradient'&&layer.fill)style.fill=layer.fill;locks.style=true;}
        if(edit.fields.includes('position')){style.x=layer.position[0]/scan.width*100;style.y=layer.position[1]/scan.height*100;locks.position=true;}
        group.styleOverride=style;
      }
      group.manualLocks=locks;group.preserve=true;
    }
    if(edits.length){S.projectBrain.plan=null;renderBrainPlan();renderAll();}
    $('#brainSyncStatus').textContent=edits.length+' کپشن از AE به‌روز شد'+(ambiguous?' · '+ambiguous+' شناسهٔ تکراری برای بررسی دستی رد شد':'')+'.';
    toast(edits.length?'تغییرات AE به پنل برگشت؛ Ctrl+Z برای بازگشت':'تغییر تازه‌ای پیدا نشد','success');
  }catch(e){toast('همگام‌سازی AE: '+e.message,'error');}finally{btn.disabled=false;}
});
$('#brainUnlockSelected')?.addEventListener('click',()=>{const g=S.current();if(!g){toast('یک کپشن را انتخاب کن','error');return;}S.pushUndo();delete g.manualLocks;renderAll();toast('قفل‌های کپشن انتخابی برداشته شد','success');});
async function restoreProjectState(){projectStateReady=false;try{const info=await syncProjectContext();const result=await host('getProjectState');projectStateFile=info.file||'';projectStateLastHash='';if(!result.packet && S.projectBrain)delete S.projectBrain.quickKeywordsOff88;if(result.packet){const x=N.unpackProjectState(result.packet);if(x.version!==2||!Array.isArray(x.words)||!Array.isArray(x.groups))throw Error('دادهٔ پروژه معتبر نیست');S.source=x.source||null;S.words=x.words;S.groups=x.groups;S.nextGroup=x.nextGroup||Math.max(1,...x.groups.map(g=>+g.id||0))+1;S.selectedId=S.group(x.selectedId)?x.selectedId:(S.groups[0]?.id||null);S.baselineGroups=x.baselineGroups||[];S.baselineWords=x.baselineWords||[];S.projectBrain=x.projectBrain&&typeof x.projectBrain==='object'?x.projectBrain:{brief:'',profile:'auto',plan:null};Object.assign(S.settings,x.settings||{});S.undoStack=[];S.redoStack=[];S.selectedWordIds.clear();if(info.saved&&x.correctionMemory&&N.restoreProjectCorrectionMemory?.(x.correctionMemory)){N.setMemoryScope('project');if($('#memoryScope'))$('#memoryScope').value='project';}S.saveSettings();loadControls();renderAll();renderBrainPlan();if(window.VARNA_ENGINE_ENABLED!==false)restoreMusicSettings();restoreBroll();renderCorrectionMemory();projectStateLastHash=result.packet.hash;log('وضعیت کپشن‌ها از پروژهٔ After Effects بازیابی شد.');}projectStateReady=true;document.dispatchEvent(new Event('varna:project-restored88'));document.dispatchEvent(new Event('varna:keywords88'));}catch(e){log('Project state restore: '+e.message);toast('بازیابی دادهٔ پلاگین از پروژه ناموفق بود: '+e.message,'error');}}
async function flushProjectState(){if(B.outputBusy)return false;if(!projectStateReady||!B.available||projectSaveBusy)return false;if(!S.groups.length&&!S.words.length&&!projectStateLastHash&&!(S.projectBrain?.entityLocks||[]).length&&!(S.projectBrain?.broll?.segments||[]).length&&!(S.projectBrain?.broll?.extraFiles||[]).length&&!S.projectBrain?.broll?.folder&&!(S.settings.brands||[]).length&&!S.settings.safe.active&&!S.settings.safe.social&&!S.projectBrain?.quickKeywordsOff88)return true;projectSaveBusy=true;try{const packet=N.packProjectState(projectSnapshot());if(packet.hash===projectStateLastHash)return true;const info=await host('getProjectLocation');if(projectStateFile&&info.file!==projectStateFile){projectStateReady=false;log('پروژه عوض شد؛ ذخیرهٔ وضعیت قبلی متوقف شد.');return false;}await host('saveProjectState',{packet});projectStateFile=info.file||'';projectStateLastHash=packet.hash;return true;}catch(e){log('Project state save: '+e.message);return false;}finally{projectSaveBusy=false;if(projectSaveAgain){projectSaveAgain=false;scheduleProjectStateSave();}}}
function scheduleProjectStateSave(){if(!projectStateReady)return;if(projectSaveBusy){projectSaveAgain=true;return;}clearTimeout(projectSaveTimer);projectSaveTimer=setTimeout(flushProjectState,350);}
let lastProjectContextCheck=0,projectContextBusy41=false;
async function refreshProjectOnFocus(){if(B.outputBusy||B.nativeBusy||B.blocked||projectContextBusy41||!projectStateReady||projectSaveBusy||Date.now()-lastProjectContextCheck<1600)return;projectContextBusy41=true;lastProjectContextCheck=Date.now();try{const info=await host('getProjectLocation');if((info.file||'')!==projectStateFile)await restoreProjectState();else if(S.settings.livePreview)schedulePreview(true);}catch(e){log('Project context: '+e.message);}finally{projectContextBusy41=false;}}
document.addEventListener('input',e=>{if(e.target?.matches?.('#reviewText,#globalCaptionText'))scheduleProjectStateSave();},true);
document.addEventListener('change',()=>scheduleProjectStateSave(),true);
$('#memoryScope')?.addEventListener('change',async()=>{await syncProjectContext();renderCorrectionMemory();});
function currentExport(){const g=S.current();if(!g)return null;return S.exportGroups().find(v=>v.id===g.id)||null;}
function saveControls(){
  S.settings.language=$('#language').value;S.settings.quality=+$('#quality').value;S.settings.maxWords=+$('#reviewMaxWords').value||8;S.settings.silenceGap=+$('#silenceGap').value||.72;
  S.settings.whisper=$('#whisperPath').value.trim();S.settings.ffmpeg=$('#ffmpegPath').value.trim();S.settings.model=$('#modelPath').value.trim();
  S.settings.modelFile=$('#modelSelect').value||'';S.settings.keepTemp=$('#keepTemp').checked;S.settings.cleanArtifacts=$('#cleanArtifacts').checked;S.settings.dropShortNumeric=$('#dropShortNumeric').checked;
  S.settings.maxLines=+$('#maxLines').value||2;S.settings.wordsPerLine=+$('#wordsPerLine').value||4;S.settings.smartGroup=$('#smartGroup').checked;S.settings.layout.lines=+$('#layoutLines').value||2;S.settings.layout.wordsPerLine=+$('#layoutWordsPerLine').value||4;S.settings.layout.kashida=$('#kashidaEnabled').checked;S.settings.layout.kashidaChance=+$('#kashidaChance').value||35;S.settings.layout.kashidaLength=+$('#kashidaLength').value||5;
  S.settings.safe.overlayOpacity=+($('#safeOverlayOpacity')?.value||16);S.settings.safe.overlayColor=$('#safeOverlayColor')?.value||'#000000';
  S.saveSettings();
}
function loadControls(){
  S.loadSettings();loadSafeSocial();const q=(id,v)=>{const e=$(id);if(e)e.value=v??'';};
  q('#language',S.settings.language);q('#quality',S.settings.quality);q('#reviewMaxWords',S.settings.maxWords);q('#silenceGap',S.settings.silenceGap);$('#silenceLabel').textContent=(+S.settings.silenceGap).toFixed(2)+' ثانیه';
  q('#whisperPath',S.settings.whisper);q('#ffmpegPath',S.settings.ffmpeg);q('#modelPath',S.settings.model);$('#keepTemp').checked=!!S.settings.keepTemp;q('#maxLines',S.settings.maxLines);q('#wordsPerLine',S.settings.wordsPerLine||4);$('#smartGroup').checked=!!S.settings.smartGroup;q('#layoutLines',(S.settings.layout||{}).lines||S.settings.maxLines||2);q('#layoutWordsPerLine',(S.settings.layout||{}).wordsPerLine||S.settings.wordsPerLine||4);if($('#kashidaEnabled'))$('#kashidaEnabled').checked=!!(S.settings.layout||{}).kashida;q('#kashidaChance',(S.settings.layout||{}).kashidaChance||35);q('#kashidaLength',(S.settings.layout||{}).kashidaLength||5);
  loadStyleUI(S.settings.style);loadAnimUI(S.settings.anim);loadBgUI(S.settings.bg);loadSafeSocial();
  q('#translateTarget',S.settings.translate?.target||'English');if(!S.settings.vision)S.settings.vision={profile:'balanced',model:'',enabled:true};
  q('#safeOverlayOpacity',S.settings.safe.overlayOpacity==null?16:S.settings.safe.overlayOpacity);
  q('#safeOverlayColor',S.settings.safe.overlayColor||'#000000');
  if($('#livePreview')) $('#livePreview').checked=!!S.settings.livePreview;
  if($('#livePreviewGlobal')) $('#livePreviewGlobal').checked=!!S.settings.livePreview;
  if($('#cleanArtifacts')) $('#cleanArtifacts').checked=S.settings.cleanArtifacts!==false;
  if($('#dropShortNumeric')) $('#dropShortNumeric').checked=S.settings.dropShortNumeric!==false;
}
function resetCreativeForNewTranscript(){if(S.settings.brandWorkflow49){S.settings.livePreview=false;S.saveSettings();loadControls();return;}const d=S.defaults();['style','layout','anim','bg'].forEach(k=>S.settings[k]=JSON.parse(JSON.stringify(d[k])));S.settings.maxLines=d.maxLines;S.settings.wordsPerLine=d.wordsPerLine;S.settings.livePreview=false;S.saveSettings();loadControls();}

// Navigation
function syncWorkspaceHeading(page){const head=$('#page-'+page+' .page-head');if(!head)return;const title=$('#currentPageTitle'),eyebrow=$('#currentPageEyebrow'),description=$('#currentPageDescription');if(title)title.textContent=head.querySelector('h1')?.textContent||'';if(eyebrow)eyebrow.textContent=head.querySelector('.eyebrow')?.textContent||'VARNA';if(description)description.textContent=head.querySelector('p:not(.eyebrow)')?.textContent||'';}
$$('.nav-item').forEach(btn=>btn.addEventListener('click',()=>{$$('.nav-item').forEach(x=>x.classList.toggle('active',x===btn));$$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+btn.dataset.page));syncWorkspaceHeading(btn.dataset.page);$('#workspace').scrollTop=0;refreshFooter();}));
function openPage(name){document.querySelector(`.nav-item[data-page="${name}"]`)?.click();}

let modelListLoaded=false,modelListLoading=false;
async function refreshModelList(force=false){
  if(modelListLoading)return;if(modelListLoaded&&!force)return;modelListLoading=true;
  const folder=$('#modelPath').value.trim();
  const list=$('#modelSelect');
  const statusEl=$('#modelStatus');
  if(!list||!window.GHAFNode?.available){ if(statusEl)statusEl.textContent='Node در دسترس نیست.'; return; }
  try{
    const models=N.listModels(folder);
    list.innerHTML='';
    const auto=document.createElement('option');
    auto.value='';auto.textContent='انتخاب خودکار بهترین مدل';
    list.appendChild(auto);
    models.forEach(m=>{
      const op=document.createElement('option');
      op.value=m.path; op.textContent=m.name; list.appendChild(op);
    });
    list.value=S.settings.modelFile||'';
    if(list.value!==S.settings.modelFile) list.value='';
    if(statusEl) statusEl.textContent=models.length?`${models.length} مدل پیدا شد.`:'هیچ فایل .bin داخل این پوشه پیدا نشد.';
  }catch(e){
    if(statusEl) statusEl.textContent='اسکن مدل‌ها ناموفق بود: '+e.message;
  }finally{modelListLoading=false;modelListLoaded=true;}
}
$('#btnRefreshModels')?.addEventListener('click', ()=>{ saveControls(); modelListLoaded=false; refreshModelList(true); });
$('#modelPath')?.addEventListener('change', ()=>{ S.settings.model=$('#modelPath').value.trim(); S.settings.modelFile=''; modelListLoaded=false; refreshModelList(true); S.saveSettings(); });
$('#modelSelect')?.addEventListener('change', ()=>{ S.settings.modelFile=$('#modelSelect').value||''; S.saveSettings(); });

async function setLivePreviewEnabled(v){
  const epoch=++previewEpoch;
  S.settings.livePreview=!!v;S.saveSettings();
  if($('#livePreview'))$('#livePreview').checked=!!v;
  if($('#livePreviewGlobal'))$('#livePreviewGlobal').checked=!!v;
  if(v){lastLivePreviewSignature='';if(B.blocked)try{await B.reconnect();}catch(e){S.settings.livePreview=false;S.saveSettings();if($('#livePreview'))$('#livePreview').checked=false;if($('#livePreviewGlobal'))$('#livePreviewGlobal').checked=false;toast('پیش‌نمایش دوباره متصل نشد: '+e.message,'error');return;}if(previewInFlight)previewAgain=true;else schedulePreview(true);return;}previewAgain=false;
  clearTimeout(previewTimer);lastLivePreviewSignature='';
  let pendingRemoval;try{
    const pending=host('removeLivePreview',{compId:previewCompId});pendingRemoval=pending;previewRemoval=pending;
    const r=await pending;
    if(epoch!==previewEpoch&&S.settings.livePreview)schedulePreview(true);
    log('Preview خاموش شد'+(r&&r.removed!=null?' — '+r.removed+' لایه Preview حذف شد':''));
  }catch(e){
    log('خطا در خاموش کردن Preview: '+e.message);
    toast('Preview کامل حذف نشد: '+e.message,'error');
  }finally{if(previewRemoval===pendingRemoval)previewRemoval=null;}
}

// Source + transcription
async function useSelected(){try{const mode=$('#transcriptionSource')?.value||'composition',x=await host(mode==='composition'?'getCompositionSource':'getSelectionInfo',{range:$('#transcriptionRange')?.value||'full'});S.source=x;$('#sourceLayer').textContent=x.kind==='composition'?'Composition · '+x.comp:x.layer;$('#sourcePath').textContent=x.path||'صدای خروجی کامپوزیشن؛ شامل پیش‌کامپ‌ها و لایه‌های صوتی فعال';log('Source: '+(x.path||x.comp));toast(x.kind==='composition'?'کامپوزیشن برای تحلیل انتخاب شد':'لایه انتخاب شد ('+x.layerType+')','success');return x;}catch(e){S.source=null;toast(e.message,'error');return null;}}
$('#btnUseSelected').addEventListener('click',useSelected);
$('#btnImportTimelineText')?.addEventListener('click',async()=>{
  const btn=$('#btnImportTimelineText'),st=$('#timelineTextStatus');
  try{
    btn.disabled=true;if(st)st.textContent='در حال خواندن Text Layerهای Composition…';status('Import متن‌های Timeline');
    const r=await host('importTimelineText',{scope:$('#timelineTextScope')?.value||'all',includeGhaf:!!$('#timelineTextIncludeGhaf')?.checked});
    const items=r.items||[];
    if(!items.length){if(st)st.textContent='Text Layer قابل Import پیدا نشد.';toast('Text Layer قابل Import پیدا نشد','error');return;}
    if(S.groups.length && !confirm(`${items.length} کپشن از Timeline وارد شود و کپشن‌های فعلی GHAF جایگزین شوند؟`)) {if(st)st.textContent='لغو شد.';return;}
    S.importManualCaptions(items);selectedGroups.clear();renderAll();
    if(st)st.textContent=`${items.length} کپشن از ${r.comp||'Composition'} با زمان اصلی وارد شد.`;
    toast(`${items.length} متن Timeline وارد GHAF شد`,'success');openPage('text');
  }catch(e){if(st)st.textContent='خطا: '+e.message;toast(e.message,'error');log('Timeline text import: '+e.message);}
  finally{btn.disabled=false;status('آماده');}
});
$('#silenceGap').addEventListener('input',e=>{$('#silenceLabel').textContent=(+e.target.value).toFixed(2)+' s';});
$('#btnClearLog').addEventListener('click',()=>$('#logBox').textContent='');
$('#btnCheckTools').addEventListener('click',async()=>{saveControls();try{status('بررسی ابزارها');const r=await N.checkTools(S.settings);log(`FFmpeg: ${r.ffmpeg?'OK':'ERROR'} | Whisper: ${r.whisper?'OK':'ERROR'} | Model: ${r.modelPath||'NOT FOUND'}`);$('#modelStatus').textContent=r.modelPath?('مدل فعال: '+r.modelPath):'مدل پیدا نشد';if(r.ffmpeg&&r.whisper&&r.model)toast('FFmpeg، Whisper و Model آماده‌اند','success');else toast('یکی از ابزارها آماده نیست؛ لاگ را ببین','error');}catch(e){toast(e.message,'error');}finally{status('آماده');}});
$('#btnCancel').addEventListener('click',()=>{if(N.cancel()){log('درخواست لغو ارسال شد.');status('در حال لغو...');}});
$('#btnTranscribe').addEventListener('click',async()=>{
  if(busyFlag)return;commitManualCorrectionLearning();saveControls();if(($('#transcriptionSource')?.value||'composition')==='composition'||!S.source){await useSelected();if(!S.source)return;}
  setBusy(true,'شروع پردازش');setProgress(2,'شروع');$('#logBox').textContent='';let compositionTemp=null;
  try{
    await syncProjectContext();let audioSource=S.source;if(S.source.kind==='composition'){compositionTemp=N.makeMotionTemp();setProgress(5,'رندر صدای خروجی Composition در After Effects؛ لغو از پنجرهٔ Render Queue');audioSource=await B.call('renderCompositionAudio',{compId:S.source.compId,range:S.source.range,folder:compositionTemp},{timeout:3600000});log('Composition mix: '+audioSource.path);S.source={...S.source,...audioSource,path:'',temporary:false};}const r=await N.transcribe(audioSource,S.settings,{onLog:log,onProgress:setProgress});
    const mode=$('#correctionMemoryMode')?.value||localStorage.getItem('VARNA_CORRECTION_MEMORY_MODE')||'auto';let words=r.words,mem={hits:0,itemsUsed:0,words:r.words};
    manualCorrectionBaseline.clear();manualCorrectionSnapshot=null;resetCreativeForNewTranscript();S.initWords(words);selectedGroups.clear();renderAll();setProgress(100,'آماده');
    if(mode!=='off')applyMemoryToTranscript({undo:false});else renderMemoryAmbiguities([]);
    toast(`${S.words.length} کلمه و ${S.groups.length} کپشن ساخته شد${mem.hits?' · '+mem.hits+' اصلاح حافظه اعمال شد':''}`,'success');openPage('text');
  }catch(e){log('ERROR: '+(e.stack||e.message));toast(e.message,'error');setProgress(0,'خطا');}finally{if(compositionTemp)N.cleanMotionTemp(compositionTemp);setBusy(false,'آماده');}
});

// Correction provenance is stored per caption; spans are revalidated after every edit.
function correctionMarks(g){
 const value=S.text(g),marks=[];
 for(const m of g.correctionMarks||[])if(m.to&&value.slice(m.start,m.end)===m.to)marks.push(m);
 for(const e of g.memoryAppliedEdits||[])for(const m of C.diffMarks(e.from,e.to)){
   const start=e.start+m.start,end=e.start+m.end;
   if(value.slice(start,end)===m.to)marks.push({...m,start,end,ruleKey:e.ruleKey,source:'memory'});
 }
 if(!marks.length&&g.wordIds?.length){let offset=0;const seen=new Set();for(const id of g.wordIds){const w=S.word(id);if(!w)continue;const token=w.editedText!=null?w.editedText:w.text;const at=value.indexOf(token,offset);if(at<0)continue;if(w.memoryCorrected&&w.memoryOriginal&&w.memoryCorrectionId&&!seen.has(w.memoryCorrectionId)){
   seen.add(w.memoryCorrectionId);const family=g.wordIds.map(x=>S.word(x)).filter(x=>x?.memoryCorrectionId===w.memoryCorrectionId);if(S.words.filter(x=>x.memoryCorrectionId===w.memoryCorrectionId).length!==family.length){offset=at+token.length;continue;}const replacement=family.map(x=>x.editedText!=null?x.editedText:x.text).join(' ');
   const wholeAt=value.indexOf(replacement,at);if(wholeAt===at)marks.push({start:at,end:at+replacement.length,to:replacement,from:family.length===1?w.memoryOriginal:(family[0].memoryOriginalPhrase||''),ruleKey:w.memoryRuleKey,source:'transcript'});
 }offset=at+token.length;}}
 return marks.sort((a,b)=>a.start-b.start||b.end-a.end).filter((m,i,list)=>i===0||m.start>=list[i-1].end);
}
function markedHTML(g){if(!g)return '';const value=S.text(g),marks=correctionMarks(g),amb=pendingMemoryAmbiguities.filter(a=>a.groupId===g.id&&a.sourceText===value&&value.slice(a.textStart,a.textEnd)===a.wrong);const segments=marks.map((m,i)=>({start:m.start,end:m.end,kind:'corrected',index:i})).concat(amb.map((a,i)=>({start:a.textStart,end:a.textEnd,kind:'uncertain',index:i})));for(const [index,row]of (window.VarnaTextUI55?.marks(g)||[]).entries())if(!segments.some(m=>m.start<row.end&&m.end>row.start))segments.push({start:row.start,end:row.end,kind:'offline',index});segments.sort((a,b)=>a.start-b.start||a.end-b.end);let html='',at=0;for(const s of segments){if(s.start<at||s.end>value.length||s.start>=s.end)continue;html+=esc(value.slice(at,s.start))+'<span class="'+(s.kind==='offline'?'offline-token56':s.kind==='uncertain'?'uncertain-token':'corrected-token')+'" data-mark="'+s.index+'" title="'+(s.kind==='offline'?'پیشنهاد آفلاین · کلیک راست برای بررسی':s.kind==='uncertain'?'نیاز به تأیید · کلیک راست برای انتخاب':'اصلاح‌شده · کلیک راست برای بازگردانی')+'">'+esc(value.slice(s.start,s.end))+'</span>';at=s.end;}return html+esc(value.slice(at));}
function renderCorrectionPreview(){const g=S.current(),el=$('#correctionTextPreview');if(el)el.innerHTML=g?markedHTML(g):'';}
function recordCorrectionMarks(g,before,after){if(!g||before===after)return;const next=C.diffMarks(before,after),pairs=correctionPairs(before,after);if(pairs.length===1)next.forEach(m=>m.ruleKey=C.phrase(pairs[0].wrong));g.correctionMarks=(g.correctionMarks||[]).filter(m=>after.slice(m.start,m.end)===m.to).concat(next);}
let correctionMenu=null;
function closeCorrectionMenu(){if(correctionMenu){correctionMenu.remove();correctionMenu=null;}}
function showCorrectionMenu(ev,g,m){const snapshot47=S.text(g);ev.preventDefault();ev.stopPropagation();closeCorrectionMenu();const menu=document.createElement('div');menu.className='correction-context-menu';menu.setAttribute('role','menu');const info=document.createElement('div');info.className='correction-context-summary';info.textContent='اصلی: '+m.from+'   ←   اصلاح: '+m.to;const restore=document.createElement('button');restore.textContent='↶ بازگرداندن همین اصلاح';restore.onclick=()=>{const current=S.group(g.id);if(!current||S.text(current)!==snapshot47){closeCorrectionMenu();toast('متن تغییر کرده؛ دوباره بررسی کن','error');return;}g=current;const value=S.text(g);if(value.slice(m.start,m.end)!==m.to){closeCorrectionMenu();return;}S.pushUndo();const next=value.slice(0,m.start)+m.from+value.slice(m.end);g.correctionExclusions=[...new Set([...(g.correctionExclusions||[]),C.phrase(m.from),...(m.ruleKey?[m.ruleKey]:[])])];const remaining=correctionMarks(g).filter(x=>x!==m&&!(x.start===m.start&&x.end===m.end)).map(x=>({...x,start:x.start>m.start?x.start+m.from.length-m.to.length:x.start,end:x.end>m.start?x.end+m.from.length-m.to.length:x.end}));g.memoryAppliedEdits=[];g.correctionMarks=remaining;S.setTextAnchored(g.id,next);closeCorrectionMenu();renderAll();schedulePreview(true);};const memory=document.createElement('button');memory.textContent='⚙ قوانین اصلاح';memory.onclick=()=>{closeCorrectionMenu();openCorrectionMemoryPanel();};const edit=document.createElement('button');edit.textContent='تغییر همین اصلاح';edit.onclick=()=>{menu.replaceChildren(info);const input=document.createElement('input');input.value=m.to;input.setAttribute('aria-label','اصلاح جدید');const save=document.createElement('button');save.textContent='تأیید تغییر';save.onclick=()=>{const right=input.value.trim();if(!right)return;try{commitReviewedCorrections([{groupId:g.id,sourceText:snapshot47,start:m.start,end:m.end,wrong:m.to,right,restoreFrom:m.from}]);learnApprovedCorrection(m.from,right);closeCorrectionMenu();}catch(e){toast(e.message,'error');}};menu.append(input,save);input.focus();};
const similar=document.createElement('button');similar.textContent='بررسی و اعمال به مشابه‌ها';similar.onclick=()=>{closeCorrectionMenu();openSimilarCorrections(g,m);};menu.append(info,restore,edit,similar,memory);document.body.appendChild(menu);correctionMenu=menu;menu.style.left=Math.max(8,Math.min(ev.clientX,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(8,Math.min(ev.clientY,innerHeight-menu.offsetHeight-8))+'px';}
function commitReviewedCorrections(entries,options){
 const plans=new Map();for(const e of entries){const g=S.group(e.groupId);if(!g||S.text(g)!==e.sourceText||e.sourceText.slice(e.start,e.end)!==e.wrong)throw Error('متن تغییر کرده؛ فهرست مشابه‌ها را دوباره باز کن.');
  if(!plans.has(g.id))plans.set(g.id,{g,text:e.sourceText,edits:[],marks:correctionMarks(g)});plans.get(g.id).edits.push(e);}
 for(const plan of plans.values()){plan.edits.sort((a,b)=>a.start-b.start);for(let i=1;i<plan.edits.length;i++)if(plan.edits[i].start<plan.edits[i-1].end)throw Error('محدوده‌های انتخاب‌شده همپوشانی دارند.');}
 if(!entries.length)return 0;S.pushUndo();
 for(const plan of plans.values()){let text=plan.text;for(const e of [...plan.edits].reverse())text=text.slice(0,e.start)+e.right+text.slice(e.end);
  const retained=plan.marks.filter(m=>!plan.edits.some(e=>e.start<m.end&&e.end>m.start)).map(m=>{const delta=plan.edits.filter(e=>e.end<=m.start).reduce((v,e)=>v+e.right.length-(e.end-e.start),0);return {...m,start:m.start+delta,end:m.end+delta};});
  let delta=0;const marks=plan.edits.map(e=>{const start=e.start+delta;delta+=e.right.length-(e.end-e.start);return {start,end:start+e.right.length,from:e.restoreFrom||e.wrong,to:e.right,ruleKey:e.ruleKey||C.phrase(e.wrong),source:'review47'};});
  S.setTextAnchored(plan.g.id,text);plan.g.correctionMarks=retained.concat(marks);plan.g.memoryAppliedEdits=[];manualCorrectionBaseline.set(plan.g.id,text);
 }
 if($('#correctionLearnEnabled')?.checked!==false)try{const pairs=entries.map(e=>({wrong:e.restoreFrom||e.wrong,right:e.right,mode:'token',autoApply:false}));if(N.learnCorrectionPairs)N.learnCorrectionPairs(pairs);else localStorage.setItem('VARNA_SHARED_CORRECTIONS56',JSON.stringify(C.learn(correctionDb(),pairs)));}catch(e){toast('اصلاح انجام شد؛ ذخیرهٔ حافظه ناموفق بود: '+e.message,'error');}
 if(!options?.offline||$('#correctionMemoryMode')?.value!=='off')applyMemoryToTranscript({undo:false});if(options?.offline)renderCorrectionMemory();renderAll();schedulePreview(true);return entries.length;
}
window.VarnaCorrectionReview55={commit(entries){return commitReviewedCorrections(entries,{offline:true});},refreshMarkers(){for(const row of document.querySelectorAll('.caption-row')){const g=S.group(+row.dataset.id),span=row.querySelector(':scope > span');if(g&&span)writeCaptionText(row,g);}renderCorrectionPreview();}};
function openSimilarCorrections(origin,mark){
 const rows=[];for(const g of S.groups){const sourceText=S.text(g);for(const a of C.reviewMatches(sourceText,correctionDb(),{pair:{wrong:mark.from,right:mark.to},protectedPhrases:S.projectBrain?.entityLocks||[],excluded:g.correctionExclusions||[]})){
  if(g.id===origin.id&&a.start===mark.start&&a.end===mark.end)continue;
  for(const c of a.candidates)if(C.phrase(c.right)===C.phrase(mark.to))rows.push({groupId:g.id,sourceText,start:a.start,end:a.end,wrong:a.wrong,right:c.right,reason:c.reason,ruleKey:c.ruleKey});
 }}
 document.querySelector('#correctionReview47')?.remove();const dialog=document.createElement('dialog');dialog.id='correctionReview47';dialog.className='review-dialog47';dialog.setAttribute('aria-label','بررسی مشابه‌های اصلاح');
 const title=document.createElement('h2');title.textContent='وارنا · بررسی مشابه‌ها';const list=document.createElement('div');list.className='review-matches47';const checked=[];
 for(const row of rows){const label=document.createElement('label');label.className='review-match47';const input=document.createElement('input');input.type='checkbox';input.checked=false;const copy=document.createElement('span'),b=document.createElement('b'),context=document.createElement('small');b.textContent=row.wrong+' ← '+row.right;context.textContent=row.sourceText.slice(Math.max(0,row.start-38),Math.min(row.sourceText.length,row.end+38))+' · '+({context:'تطبیق واژه و دو همسایه',word:'تطبیق خود واژه',similar:'املای نزدیک؛ نیاز به بررسی'}[row.reason]);copy.append(b,context);label.append(input,copy);list.append(label);checked.push({input,row});}
 if(!rows.length){const empty=document.createElement('p');empty.textContent='مشابه قابل‌اعمالی پیدا نشد.';list.append(empty);}
 const actions=document.createElement('div');actions.className='action-inline';const all=document.createElement('button');all.type='button';all.textContent='انتخاب همهٔ موارد فهرست';all.onclick=()=>checked.forEach(x=>x.input.checked=true);const apply=document.createElement('button');apply.type='button';apply.className='btn primary';apply.textContent='تأیید و اعمال انتخاب‌ها';const cancel=document.createElement('button');cancel.type='button';cancel.textContent='انصراف';const notice=document.createElement('p');notice.setAttribute('role','status');const trigger=document.querySelector('.caption-row[data-id="'+origin.id+'"]')||document.activeElement;
 const close=()=>{dialog.close();dialog.remove();trigger?.focus?.();};cancel.onclick=close;dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}});dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 apply.onclick=()=>{try{const entries=checked.filter(x=>x.input.checked).map(x=>x.row);if(!entries.length){notice.textContent='موردی انتخاب نشده است.';return;}const n=commitReviewedCorrections(entries);close();toast(n+' مورد با تأیید اعمال شد','success');}catch(e){notice.textContent=e.message;}};
 actions.append(all,apply,cancel);dialog.append(title,list,notice,actions);document.body.append(dialog);dialog.showModal();cancel.focus();
}
function showUncertainMenu(ev,g,a){ev.preventDefault();ev.stopPropagation();closeCorrectionMenu();const menu=document.createElement('div');menu.className='correction-context-menu';menu.setAttribute('role','menu');const info=document.createElement('div');info.className='correction-context-summary';info.textContent='نیاز به تأیید: '+a.wrong;menu.appendChild(info);for(const c of a.candidates||[]){const b=document.createElement('button');b.textContent='تأیید اصلاح: '+c.right;b.onclick=()=>{if(S.text(g)!==a.sourceText){closeCorrectionMenu();toast('متن تغییر کرده؛ دوباره بررسی کن','error');return;}S.pushUndo();const before=S.text(g);S.setTextAnchored(g.id,before.slice(0,a.textStart)+c.right+before.slice(a.textEnd));recordCorrectionMarks(g,before,S.text(g));closeCorrectionMenu();applyMemoryToTranscript({undo:false});renderAll();schedulePreview(true);};menu.appendChild(b);}const settings=document.createElement('button');settings.textContent='⚙ قوانین اصلاح';settings.onclick=()=>{closeCorrectionMenu();openCorrectionMemoryPanel();};menu.appendChild(settings);document.body.appendChild(menu);correctionMenu=menu;menu.style.left=Math.max(8,Math.min(ev.clientX,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(8,Math.min(ev.clientY,innerHeight-menu.offsetHeight-8))+'px';}
function captionUncertain(g){return pendingMemoryAmbiguities.filter(a=>a.groupId===g.id&&a.sourceText===S.text(g)&&S.text(g).slice(a.textStart,a.textEnd)===a.wrong);}
function showCaptionCorrectionMenu(ev,g){ev.preventDefault();ev.stopPropagation();closeCorrectionMenu();const menu=document.createElement('div');menu.className='correction-context-menu';menu.setAttribute('role','menu');const label=document.createElement('div');label.className='correction-context-summary';label.textContent='اصلاحات همین متن';menu.appendChild(label);window.VarnaTextUI55?.appendMenu(menu,g,closeCorrectionMenu);const marks=correctionMarks(g),uncertain=captionUncertain(g);for(const m of marks.slice(0,8)){const b=document.createElement('button');b.textContent='بازگردانی: '+m.to;b.onclick=()=>showCorrectionMenu(ev,g,m);menu.appendChild(b);}for(const a of uncertain.slice(0,8)){const b=document.createElement('button');b.textContent='بررسی واژهٔ نامطمئن: '+a.wrong;b.onclick=()=>showUncertainMenu(ev,g,a);menu.appendChild(b);}const settings=document.createElement('button');settings.textContent='⚙ قوانین اصلاح و استثناها';settings.onclick=()=>{closeCorrectionMenu();S.select(g.id);openCorrectionMemoryPanel();};menu.appendChild(settings);document.body.appendChild(menu);correctionMenu=menu;menu.style.left=Math.max(8,Math.min(ev.clientX,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(8,Math.min(ev.clientY,innerHeight-menu.offsetHeight-8))+'px';}
document.addEventListener('contextmenu',e=>{const token=e.target.closest?.('.corrected-token,.uncertain-token,.offline-token56'),row=e.target.closest?.('.caption-row'),preview=e.target.closest?.('#correctionTextPreview,#reviewText'),g=row?S.group(+row.dataset.id):preview?S.current():null;if(!g)return;if(token?.classList.contains('offline-token56')){e.preventDefault();e.stopPropagation();return window.VarnaTextUI55?.reviewWord(g,+token.dataset.mark);}if(token?.classList.contains('corrected-token')){const m=correctionMarks(g)[+token.dataset.mark];if(m)return showCorrectionMenu(e,g,m);}else if(token?.classList.contains('uncertain-token')){const a=captionUncertain(g)[+token.dataset.mark];if(a)return showUncertainMenu(e,g,a);}showCaptionCorrectionMenu(e,g);});
document.addEventListener('pointerdown',e=>{if(correctionMenu&&!correctionMenu.contains(e.target))closeCorrectionMenu();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&correctionMenu){e.preventDefault();e.stopImmediatePropagation();closeCorrectionMenu();}});
// Review rendering
const captionList=$('#captionList');
function writeCaptionText(entry,group){
 const text=entry.querySelector('.caption-body80'),markup=markedHTML(group);
 if(text.captionMarkup!==markup){
  text.innerHTML=markup;
  text.captionMarkup=markup;
 }
}
function namePlayback(play,number,english){
 const label=(english?'Play caption ':'پخش کپشن ')+number;
 if(play.getAttribute('aria-label')!==label){
  play.setAttribute('aria-label',label);
  play.title=english?'Play this range in After Effects':'پخش همین بازه در After Effects';
 }
}
document.addEventListener('varna:language52',()=>{
 const english=window.VarnaI18n52?.language()==='en';
 for(const entry of captionList.children){
  const play=entry.querySelector('.caption-play');
  if(play)namePlayback(play,Number(entry.querySelector('.caption-number80').textContent),english);
 }
});
function renderCaptions(changedGroup){
 const query=C.key($('#captionSearch')?.value||'');
 const editedEntry=changedGroup&&!query?captionList.querySelector('.caption-row[data-id="'+changedGroup.id+'"]')?.parentElement:null;
 if(editedEntry){
  writeCaptionText(editedEntry,changedGroup);
  window.dispatchEvent(new Event('varna:caption-render56'));
  return;
 }
 const entries=new Map(Array.from(captionList.children,entry=>[entry.querySelector('.caption-row')?.dataset.id,entry]));
 const english=window.VarnaI18n52?.language()==='en';
 const scrollTop=captionList.scrollTop,count=S.groups.length+' کپشن';
 if($('#captionCount').textContent!==count)$('#captionCount').textContent=count;
 let next=captionList.firstElementChild;
 S.groups.forEach((g,i)=>{
  if(query&&!C.key(S.text(g)).includes(query))return;
  const id=String(g.id),number=i+1;
  let entry=entries.get(id);
  if(!entry){
   entry=document.createElement('div');entry.className='caption-entry';
   entry.innerHTML='<button type="button" class="caption-row"><b class="caption-number80"></b><span class="caption-body80" dir="auto"></span><small class="caption-time80" dir="ltr"><time></time> → <time></time></small></button><button type="button" class="caption-play"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 3a1 1 0 0 1 1.5-.86l8 5a1 1 0 0 1 0 1.72l-8 5A1 1 0 0 1 4 13Z"/></svg></button>';
   entry.querySelector('.caption-row').dataset.id=id;
  }
  const row=entry.querySelector('.caption-row'),times=row.querySelectorAll('time');
  row.classList.toggle('active',g.id===S.selectedId);row.classList.toggle('multi-selected',selectedGroups.has(g.id));
  const parts=[[row.querySelector('b'),String(number).padStart(3,'0')],[times[0],fmt(S.groupStart(g))],[times[1],fmt(S.groupEnd(g))]];
  for(const [element,value] of parts)if(element.textContent!==value)element.textContent=value;
  namePlayback(entry.querySelector('.caption-play'),number,english);
  writeCaptionText(entry,g);
  if(entry!==next)captionList.insertBefore(entry,next);
  next=entry.nextElementSibling;
  entries.delete(id);
 });
 for(const entry of entries.values())entry.remove();
 if(captionList.scrollTop!==scrollTop)captionList.scrollTop=scrollTop;
 window.dispatchEvent(new Event('varna:caption-render56'));
}
captionList.addEventListener('click',ev=>{
 const entry=ev.target.closest('.caption-entry');
 const row=entry?.querySelector('.caption-row');
 const g=row&&S.group(+row.dataset.id);
 if(!g)return;
 if(ev.target.closest('.caption-play')){
  ev.stopPropagation();
  host('previewCaption',{start:S.groupStart(g),end:S.groupEnd(g),audioOnly:document.body.dataset.workflow==='text'}).then(result=>{
   if(!result.playing)toast(result.audioOnly?'بازهٔ صوتی آماده است؛ در افتر Alt + کلید نقطهٔ نام‌پد را بزن.':'بازه در نمایشگر مشخص شد؛ پخش را در After Effects آغاز کن');
  }).catch(error=>toast(error.message,'error'));
  return;
 }
 if(!ev.target.closest('.caption-row'))return;
 const additive=ev.ctrlKey||ev.metaKey;
 if(ev.shiftKey){
  const ai=S.groupIndex(captionSelectionAnchor??S.selectedId??g.id),bi=S.groupIndex(g.id);
  if(!additive)selectedGroups.clear();
  if(ai>=0)for(let k=Math.min(ai,bi);k<=Math.max(ai,bi);k++)selectedGroups.add(S.groups[k].id);
  else selectedGroups.add(g.id);
 }else{
  if(!additive)selectedGroups.clear();
  if(additive&&selectedGroups.has(g.id))selectedGroups.delete(g.id);
  else selectedGroups.add(g.id);
  captionSelectionAnchor=g.id;
 }
 S.select(g.id);renderCaptions();renderEditor();
 row.focus({preventScroll:true});seekCaption(g);
});
function timelineDuration(){const d=+S.source?.compDuration||+S.source?.duration||0;return Math.max(1,d,...S.groups.map(g=>S.groupEnd(g)),10);}
function paintTimeTrack(a,b,max){max=Math.max(.001,+max||1);a=Math.max(0,Math.min(max,+a||0));b=Math.max(a,Math.min(max,+b||a));const left=Math.max(0,Math.min(100,a/max*100)),right=Math.max(left,Math.min(100,b/max*100));const fill=$('#timeSelectionFill');if(fill){fill.style.left=left+'%';fill.style.width=Math.max(.2,right-left)+'%';}if($('#timeStartLabel'))$('#timeStartLabel').textContent=fmt(a);if($('#timeEndLabel'))$('#timeEndLabel').textContent=fmt(b);}
function syncTimeEditor(){const g=S.current();if(!g)return;const max=timelineDuration(),a=Math.max(0,S.groupStart(g)),b=Math.max(a+.001,S.groupEnd(g)),dur=Math.max(0,b-a);for(const id of ['startRange','endRange']){const e=$('#'+id);if(e){e.min=0;e.max=max;e.step=Math.max(.001,1/120);e.dir='ltr';}}if($('#startRange'))$('#startRange').value=Math.min(max,a);if($('#endRange'))$('#endRange').value=Math.min(max,b);paintTimeTrack(a,b,max);if($('#timeDurationLabel'))$('#timeDurationLabel').textContent=dur.toFixed(2)+'s';$$('.timing-chip').forEach(x=>{const d=+x.dataset.captionDuration||0,active=(dur<1.2&&d<1.2)||(dur>=1.2&&dur<2.1&&d>=1.2&&d<2.1)||(dur>=2.1&&d>=2.1);x.classList.toggle('active',active);});}
function renderEditor(opts){opts=opts||{};renderMotionCaptions();const g=S.current();if(!g){$('#reviewText').value='';renderCorrectionPreview();$('#startTime').value='';$('#endTime').value='';$('#wordList').innerHTML='';refreshFooter();return;}$('#reviewText').value=S.text(g);renderCorrectionPreview();$('#startTime').value=fmt(S.groupStart(g));$('#endTime').value=fmt(S.groupEnd(g));syncTimeEditor();renderWords();loadStyleUI($('#styleScope').value==='selected'?S.styleFor(g):S.settings.style);loadAnimUI($('#animScope').value==='selected'?S.animFor(g):S.settings.anim);loadBgUI($('#bgScope').value==='selected'?S.bgFor(g):S.settings.bg);refreshFooter();if(!opts.skipPreview)schedulePreview();}
function renderWords(){const b=$('#wordList');b.innerHTML='';const g=S.current();if(!g||!g.wordIds||!g.wordIds.length){b.innerHTML='<span class="hint">برای این متن Word Timing در دسترس نیست.</span>';return;}g.wordIds.forEach(id=>{const w=S.word(id);if(!w)return;const x=document.createElement('button');x.className='word-chip'+(S.selectedWordIds.has(id)?' selected':'')+(w.memoryCorrected?' corrected-word':'');x.textContent=(w.editedText!=null?w.editedText:w.text);x.title=fmt(w.start)+' → '+fmt(w.end);x.addEventListener('click',()=>{S.selectedWordIds.has(id)?S.selectedWordIds.delete(id):S.selectedWordIds.add(id);renderWords();});b.appendChild(x);});}
function renderAll(){renderCaptions();renderEditor();invalidateMotion();updateCaptionRuleChoices();scheduleProjectStateSave();}
$('#reviewText').addEventListener('input',e=>{const g=S.current();if(!g)return;if(!manualCorrectionBaseline.has(g.id))manualCorrectionBaseline.set(g.id,manualCorrectionSnapshot?.groupId===g.id?manualCorrectionSnapshot.text:S.originalText(g));S.setText(g.id,e.target.value);$('#globalCaptionText').value=e.target.value;renderCaptions(g);renderCorrectionPreview();schedulePreview();scheduleAutomaticCorrectionLearning();});
function commitTimeRange(start,end){const g=S.current();if(!g)return;start=Math.max(0,+start||0);end=Math.max(start+.001,+end||start+.5);S.pushUndo();S.setTime(g.id,start,end);$('#startTime').value=fmt(start);$('#endTime').value=fmt(end);renderAll();schedulePreview(true);}
function renderTimingAudit(){const box=$('#timingAuditResults');if(!box)return;const audit=S.auditTranscript({fps:S.source?.fps||S.source?.frameRate||25});box.innerHTML='';if(!audit.issues.length){box.textContent='✓ مرزها و ترتیب واژه‌ها بدون مورد قابل شناسایی هستند.';return audit;}const summary=document.createElement('strong');summary.textContent=audit.issues.length+' مورد · '+audit.fixable+' اصلاح مطمئن · '+audit.issues.filter(x=>!x.fixable).length+' نیازمند بررسی';box.appendChild(summary);audit.issues.slice(0,80).forEach(issue=>{const b=document.createElement('button');b.className='timing-issue'+(issue.fixable?' can-fix':'');b.textContent=issue.message+' · '+fmt(S.groupStart(S.group(issue.id)));b.onclick=()=>{S.select(issue.id);renderCaptions();renderEditor();};box.appendChild(b);});return audit;}
$('#btnAuditTiming')?.addEventListener('click',renderTimingAudit);
$('#btnRepairTiming')?.addEventListener('click',()=>{const x=S.repairTranscript({fps:S.source?.fps||25});renderAll();renderTimingAudit();toast(x.changed?x.changed+' مرز/جمله اصلاح شد؛ موارد تخمینی را با صدا چک کن':'مورد مطمئنی برای اصلاح خودکار نبود',x.changed?'success':'');});
$('#startTime').addEventListener('change',()=>commitTimeRange(parseTime($('#startTime').value),parseTime($('#endTime').value)));
$('#endTime').addEventListener('change',()=>commitTimeRange(parseTime($('#startTime').value),parseTime($('#endTime').value)));
$('#startRange')?.addEventListener('input',e=>{const g=S.current();if(!g)return;const end=+$('#endRange').value,max=timelineDuration(),a=Math.max(0,Math.min(+e.target.value,end-Math.max(.001,1/120)));e.target.value=a;$('#startTime').value=fmt(a);paintTimeTrack(a,end,max);$('#timeDurationLabel').textContent=Math.max(0,end-a).toFixed(2)+'s';});
$('#endRange')?.addEventListener('input',e=>{const g=S.current();if(!g)return;const start=+$('#startRange').value,max=timelineDuration(),b=Math.min(max,Math.max(+e.target.value,start+Math.max(.001,1/120)));e.target.value=b;$('#endTime').value=fmt(b);paintTimeTrack(start,b,max);$('#timeDurationLabel').textContent=Math.max(0,b-start).toFixed(2)+'s';});
$('#startRange')?.addEventListener('change',()=>commitTimeRange(+$('#startRange').value,+$('#endRange').value));
$('#endRange')?.addEventListener('change',()=>commitTimeRange(+$('#startRange').value,+$('#endRange').value));
$$('.timing-chip').forEach(btn=>btn.addEventListener('click',()=>{const g=S.current();if(!g)return;const start=S.groupStart(g),dur=Math.max(.2,+btn.dataset.captionDuration||1.6),end=Math.min(timelineDuration(),start+dur);commitTimeRange(start,Math.max(start+.05,end));}));
async function playheadInfo(){try{return await host('getTimelineTime');}catch(e){return {time:S.current()?S.groupStart(S.current()):0,duration:timelineDuration()};}}
let playheadFollowTimer=null,playheadFollowBusy=false,lastFollowTime=null,followCompId=null;
function activePageName(){const n=document.querySelector('.nav-item.active');return n&&n.dataset?n.dataset.page:'';}
function playheadFollowEnabled(){return activePageName()==='text'&&$('#playheadFollowCaptions')?.checked===true&&S.groups.length>0&&!document.hidden;}
function followSuspended(){const el=document.activeElement;return B.outputBusy||document.hidden||busyFlag||motionRendering||motionDraftDirty||!!$$('.ghaf-modal').find(m=>!m.hidden)||!!(document.hasFocus?.()&&el&&(/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||el.isContentEditable));}
async function syncCaptionToPlayhead(){
  if(playheadFollowBusy||!playheadFollowEnabled()||!S.groups.length||followSuspended()||!B.peekTime)return;
  playheadFollowBusy=true;
  try{
    const info=await B.peekTime();if(!info||!Number.isFinite(info.time)||followSuspended()||!playheadFollowEnabled())return;
    const expected=S.source?.compId??followCompId;if(expected!=null&&info.compId!==expected)return;
    followCompId=info.compId;
    if(lastFollowTime===info.time)return;lastFollowTime=info.time;
    const g=S.groups.find(x=>info.time>=S.groupStart(x)&&info.time<S.groupEnd(x));
    $$('.caption-row.timeline-active').forEach(row=>row.classList.remove('timeline-active'));
    if(!g)return;
    if(g.id!==S.selectedId){S.select(g.id);selectedGroups.clear();selectedGroups.add(g.id);captionSelectionAnchor=g.id;renderCaptions();renderEditor({skipPreview:true});renderMotionCaptions();invalidateMotion();}
    requestAnimationFrame(()=>{const row=$$('.caption-row').find(x=>String(x.dataset.id)===String(g.id));if(row){row.classList.add('timeline-active');row.scrollIntoView({block:'nearest',behavior:'auto'});}});
  }catch(e){}finally{playheadFollowBusy=false;}
}
function stopPlayheadFollow(){if(playheadFollowTimer){clearInterval(playheadFollowTimer);playheadFollowTimer=null;}}
function startPlayheadFollow(){stopPlayheadFollow();if(!playheadFollowEnabled())return;playheadFollowTimer=setInterval(syncCaptionToPlayhead,650);if(playheadFollowTimer&&playheadFollowTimer.unref)playheadFollowTimer.unref();}
$('#playheadFollowCaptions')?.addEventListener('change',e=>{localStorage.setItem('VARNA_FOLLOW_PLAYHEAD',e.target.checked?'1':'0');lastFollowTime=null;followCompId=null;if(e.target.checked){startPlayheadFollow();syncCaptionToPlayhead();}else stopPlayheadFollow();});
$('#btnStartAtPlayhead')?.addEventListener('click',async()=>{const x=await playheadInfo(),g=S.current();if(g)commitTimeRange(x.time,S.groupEnd(g));});
$('#btnEndAtPlayhead')?.addEventListener('click',async()=>{const x=await playheadInfo(),g=S.current();if(g)commitTimeRange(S.groupStart(g),Math.max(x.time,S.groupStart(g)+.001));});
$('#btnManual').addEventListener('click',async()=>{const x=await playheadInfo();S.addManual(x.time,Math.min(2,Math.max(.25,(x.duration||x.time+2)-x.time)));renderAll();});
$('#btnManualAfter')?.addEventListener('click',async()=>{const x=await playheadInfo(),g=S.current();if(!g){toast('اول یک متن انتخاب کن','error');return;}const n=S.addManualAfterSelected(g.id,x.duration||timelineDuration(),2);if(!n){toast('بعد از این متن فضای خالی زمانی وجود ندارد','error');return;}selectedGroups.clear();selectedGroups.add(n.id);renderAll();toast('متن جدید فقط در فضای خالی بعد از کپشن ساخته شد','success');});
$('#btnDeleteCaption').addEventListener('click',()=>{const ids=selectedGroups.size?[...selectedGroups]:[S.selectedId];S.deleteGroups(ids);selectedGroups.clear();renderAll();});
$('#splitMode')?.addEventListener('change',()=>{$('#splitEveryNWrap').style.display=$('#splitMode').value==='everyN'?'inline-flex':'none';});
if($('#splitEveryNWrap'))$('#splitEveryNWrap').style.display='none';
$('#btnMerge').addEventListener('click',()=>{
  try{
    const mode=$('#mergeMode').value,ids=selectedGroups.size?[...selectedGroups]:[S.selectedId];
    const r=S.mergeRelative(S.selectedId,mode,ids);if(!r){toast('برای این نوع ادغام همسایه/انتخاب کافی وجود ندارد','error');return;}
    selectedGroups.clear();selectedGroups.add(S.selectedId);renderAll();schedulePreview(true);
  }catch(e){toast(e.message,'error');}
});
$('#btnUnmerge').addEventListener('click',()=>{
  const g=S.current();if(!g)return;
  const mode=$('#splitMode').value,n=+$('#splitEveryN').value||3;
  if((mode==='selected'||mode==='selectedEach')&&![...S.selectedWordIds].some(id=>g.wordIds.includes(id))){toast('کلمات همین کپشن را انتخاب کن','error');return;}const r=S.splitGroup(g.id,mode,n,[...S.selectedWordIds]);
  if(!r){toast(mode==='fromWord'?'یک کلمه غیر از کلمه اول را انتخاب کن':'تفکیک در این حالت ممکن نیست','error');return;}
  S.selectedWordIds.clear();renderAll();schedulePreview(true);
});
$('#btnResetTranscript').addEventListener('click',()=>{
  if(!confirm('تمام ویرایش متن، Merge/Split، ترجمه‌های تأییدشده و متن‌های دستی به نسخه اولیه تشخیص گفتار برگردد؟'))return;
  S.resetToOriginal();selectedGroups.clear();renderAll();schedulePreview(true);toast('نسخه اولیه متن بازیابی شد','success');
});
$('#btnUndo').addEventListener('click',()=>{if(S.undo()){selectedGroups.clear();renderAll();}});$('#btnRedo').addEventListener('click',()=>{if(S.redo()){selectedGroups.clear();renderAll();}});
function regroupFromUI(){S.settings.maxWords=+$('#reviewMaxWords').value||8;S.settings.smartGroup=$('#smartGroup').checked;S.settings.maxLines=+$('#maxLines').value||2;S.settings.wordsPerLine=+$('#wordsPerLine').value||4;S.settings.layout.lines=S.settings.maxLines;S.settings.layout.wordsPerLine=S.settings.wordsPerLine;$('#layoutLines').value=S.settings.layout.lines;$('#layoutWordsPerLine').value=S.settings.layout.wordsPerLine;S.saveSettings();S.regroup();selectedGroups.clear();renderAll();schedulePreview(true);toast('بازچینی انجام شد؛ کپشن‌های ویرایش‌شده ثابت ماندند','success');}
$('#btnRegroup').addEventListener('click',regroupFromUI);$('#reviewMaxWords').addEventListener('change',regroupFromUI);$('#smartGroup').addEventListener('change',regroupFromUI);$('#maxLines').addEventListener('change',regroupFromUI);$('#wordsPerLine').addEventListener('change',regroupFromUI);
$('#btnGotoTime').addEventListener('click',()=>{const g=S.current();if(g)host('setCompTime',{time:S.groupStart(g),focusViewer:document.body.dataset.workflow!=='text'}).catch(e=>toast(e.message,'error'));});
$('#btnCenterText').addEventListener('click',()=>{$('#posX').value=50;$('#posY').value=50;styleChanged();});

// Fonts / style
// A light list makes startup independent of an AE font scan.
function primeFontSelectLight(){
  const sel=$('#fontSelect');if(!sel||sel.options.length)return;
  const st=S.settings.style||{},items=[{ps:st.fontPS||'ArialMT',family:st.fontLabel||st.fontPS||'Arial'},{ps:'ArialMT',family:'Arial'},{ps:'Tahoma',family:'Tahoma'},{ps:'SegoeUI',family:'Segoe UI'}],seen={};
  for(const f of items){if(!f.ps||seen[f.ps])continue;seen[f.ps]=1;const o=document.createElement('option');o.value=f.ps;o.textContent=f.family||f.ps;o.dataset.label=f.family||f.ps;sel.appendChild(o);}
  if(st.fontPS&&seen[st.fontPS])sel.value=st.fontPS;
  const label=$('#fontStatus');if(label)label.textContent='فهرست کامل فونت‌ها هنگام ورود به بخش متن بارگذاری می‌شود.';
  syncQuickFont();
}
async function loadFonts(){
  let list=[],revision=null,err='';
  const st=$('#fontStatus');if(st)st.textContent='در حال خواندن فونت‌های After Effects…';
  try{const r=await host('listFonts');if(Array.isArray(r))list=r;else if(r&&Array.isArray(r.fonts)){list=r.fonts;revision=r.revision;}}catch(e){err=e.message;log('Font list: '+e.message);}
  if(!list.length)list=[{ps:'ArialMT',family:'Arial',style:''},{ps:'Tahoma',family:'Tahoma',style:''},{ps:'SegoeUI',family:'Segoe UI',style:''}];
  const sel=$('#fontSelect'),prev=sel.value||S.settings.style.fontPS;sel.innerHTML='';
  list.sort((a,b)=>(String(a.family)+String(a.style)).localeCompare(String(b.family)+String(b.style),'fa')).forEach(f=>{const o=document.createElement('option');o.value=f.ps;o.textContent=(f.family||f.ps)+(f.style?' — '+f.style:'');o.dataset.label=f.family||f.ps;sel.appendChild(o);});
  if([...sel.options].some(o=>o.value===prev))sel.value=prev;else if([...sel.options].some(o=>o.value===S.settings.style.fontPS))sel.value=S.settings.style.fontPS;
  if(st)st.textContent=err?('Fallback فعال — '+err):(`${list.length} فونت از After Effects خوانده شد${revision!=null?' · rev '+revision:''}`);
  syncQuickFont();if($('#cellFontPS')){const target=$('#cellFontPS');target.innerHTML='<option value="">پیش‌فرض</option>'+sel.innerHTML;target.value='';}return list;
}
$('#btnReloadFonts')?.addEventListener('click',loadFonts);
function paintOptions(prefix){return {type:$('#'+prefix+'Type')?.value||'linear',scale:+($('#'+prefix+'Scale')?.value??100),start:+($('#'+prefix+'Start')?.value??0),end:+($('#'+prefix+'End')?.value??100),reverse:$('#'+prefix+'Reverse')?.checked===true,dither:$('#'+prefix+'Dither')?.checked!==false};}
function loadPaintOptions(prefix,o){o=o||{};for(const [k,v] of Object.entries({Type:o.type||'linear',Scale:o.scale??100,Start:o.start??0,End:o.end??100})){const e=$('#'+prefix+k);if(e)e.value=v;}if($('#'+prefix+'Reverse'))$('#'+prefix+'Reverse').checked=!!o.reverse;if($('#'+prefix+'Dither'))$('#'+prefix+'Dither').checked=o.dither!==false;refreshPaintOptions(prefix);}
function refreshPaintOptions(prefix){const p=paintOptions(prefix),colors=prefix==='fillGrad'?['fillColor','fillColor2']:prefix==='bgGrad'?['bgColor','bgGradientColor2']:['bgRimColor1','bgRimColor2'];let a=$('#'+colors[0])?.value||'#FFFFFF',b=$('#'+colors[1])?.value||a;if(p.reverse){const c=a;a=b;b=c;}const bar=$('#'+prefix+'Track');if(bar)bar.style.background=`linear-gradient(90deg,${a} ${p.start}%,${b} ${p.end}%)`;const out=$('#'+prefix+'Positions');if(out)out.textContent=`A: ${p.start}% · B: ${p.end}%`;}
['fillGrad','bgGrad','rimGrad'].forEach(prefix=>{['Type','Scale','Start','End','Reverse','Dither'].forEach(key=>{const e=$('#'+prefix+key);e?.addEventListener('change',()=>{if(key==='Start')e.value=Math.max(0,Math.min(99,+e.value,+$('#'+prefix+'End').value-1));if(key==='End')e.value=Math.min(100,Math.max(1,+e.value,+$('#'+prefix+'Start').value+1));refreshPaintOptions(prefix);if(prefix==='fillGrad')styleChanged();else bgChanged();});if(key==='Start'||key==='End')e?.addEventListener('input',()=>{if(key==='Start')e.value=Math.min(+e.value,+$('#'+prefix+'End').value-1);else e.value=Math.max(+e.value,+$('#'+prefix+'Start').value+1);refreshPaintOptions(prefix);});});});
function styleFromUI(){const opt=$('#fontSelect').selectedOptions[0],prior=$('#styleScope').value==='selected'&&S.current()?S.styleFor(S.current()):S.settings.style;return {...(prior.cgGlass94?{cgGlass94:{...prior.cgGlass94,enabled:$('#aeTextEnabled')?.checked===true?false:prior.cgGlass94.enabled}}:{}),textAEParameters:prior.textAEParameters||[],textAEGlass:prior.textAEGlass||S.defaults().bg.aeGlass,vendorEffects:prior.vendorEffects||[],fontPS:$('#fontSelect').value||'ArialMT',fontLabel:opt?.dataset.label||opt?.textContent||'Arial',size:+$('#fontSize').value||72,x:+$('#posX').value,y:+$('#posY').value,fill:$('#fillColor').value,fillGradient:paintOptions('fillGrad'),fillMode:$('#fillMode')?.value||'solid',fill2:$('#fillColor2')?.value||$('#fillColor').value,fillAngle:+($('#fillAngle')?.value??90),fillBalance:+($('#fillBalance')?.value||0),tracking:+$('#tracking').value||0,leading:+$('#leading').value||0,align:+$('#align').value||0,stroke:$('#strokeOn').checked,strokeHex:$('#strokeColor').value,strokeWidth:+$('#strokeWidth').value,aeGlassText:$('#aeTextEnabled')?.checked===true,textSolidOpacity:+($('#textSolidOpacity')?.value??0),glowEnabled:$('#textGlowEnabled')?.checked===true,glowColor:$('#textGlowColor')?.value||'#FFFFFF',glowRadius:+($('#textGlowRadius')?.value??24),glowIntensity:+($('#textGlowIntensity')?.value??.75),rtl:S.smartRTL(S.current()?S.text(S.current()):''),justifyMode:$('#justifyMode').value||'none',boxWidthPct:+$('#justifyWidth').value||82};}
function loadStyleUI(st){if(!st)return;loadPaintOptions('fillGrad',st.fillGradient);const map={fontSize:st.size,posX:st.x,posY:st.y,tracking:st.tracking,leading:st.leading,align:st.align,fillColor:st.fill,fillColor2:st.fill2||st.fill,fillAngle:st.fillAngle??90,fillBalance:st.fillBalance??0,strokeColor:st.strokeHex,strokeWidth:st.strokeWidth,textGlowColor:st.glowColor||'#FFFFFF',textGlowRadius:st.glowRadius??24,textGlowIntensity:st.glowIntensity??.75};for(const k in map){const e=$('#'+k);if(e)e.value=map[k];}if($('#fillMode'))$('#fillMode').value=st.fillMode||'solid';if($('#strokeOn'))$('#strokeOn').checked=!!st.stroke;if($('#textGlowEnabled'))$('#textGlowEnabled').checked=!!st.glowEnabled;if($('#aeTextEnabled'))$('#aeTextEnabled').checked=!!st.aeGlassText;if($('#textStyleGlass'))$('#textStyleGlass').hidden=!st.aeGlassText;if($('#textSolidOpacity'))$('#textSolidOpacity').value=st.textSolidOpacity??0;window.VarnaAppearance?.syncTextGlass(st);if($('#textMaterial'))$('#textMaterial').value=st.vendorEffects?.some(e=>e.effect==='cosmic')?(st.aeGlassText?'cosmicGlass':'cosmic'):st.aeGlassText?'aeGlass':st.fillMode||'solid';if($('#cosmicTextCard'))$('#cosmicTextCard').hidden=!st.vendorEffects?.some(e=>e.effect==='cosmic');if($('#justifyMode'))$('#justifyMode').value=st.justifyMode||(st.justify?(st.rtl?'right':'left'):'none');if($('#justifyWidth'))$('#justifyWidth').value=st.boxWidthPct||82;if($('#fontSelect')&&[...$('#fontSelect').options].some(o=>o.value===st.fontPS))$('#fontSelect').value=st.fontPS;['fillColor','fillColor2','strokeColor','textGlowColor'].forEach(syncHexFor);refreshTextGradientPreview();refreshPaintOptions('fillGrad');}
function refreshTextGradientPreview(){const a=$('#fillColor')?.value||'#FFFFFF',b=$('#fillColor2')?.value||a,ang=+($('#fillAngle')?.value??90),mode=$('#fillMode')?.value||'solid';if($('#fillAngleOut'))$('#fillAngleOut').textContent=ang+'°';const p=$('#textGradientPreview');if(p){p.style.background=mode==='gradient'?`linear-gradient(${ang+90}deg,${a},${b})`:a;p.classList.toggle('disabled',mode!=='gradient');}}
function styleChanged(){refreshTextGradientPreview();refreshPaintOptions('fillGrad');if(!S.current()&&$('#styleScope').value==='selected')return;S.setStyle($('#styleScope').value,styleFromUI(),{preserveVendor:true});renderCaptions();schedulePreview();}
['fontSelect','fontSize','posX','posY','tracking','leading','align','fillColor','fillMode','fillColor2','fillAngle','fillBalance','strokeOn','strokeColor','strokeWidth','aeTextEnabled','textSolidOpacity','textGlowEnabled','textGlowColor','textGlowRadius','textGlowIntensity','justifyMode','justifyWidth'].forEach(id=>$('#'+id)?.addEventListener('change',styleChanged));
function layoutChanged(){
  S.settings.layout.lines=+$('#layoutLines').value||2;
  S.settings.layout.wordsPerLine=+$('#layoutWordsPerLine').value||4;
  S.settings.layout.kashida=$('#kashidaEnabled').checked;
  S.settings.layout.kashidaChance=+$('#kashidaChance').value||35;
  S.settings.layout.kashidaLength=+$('#kashidaLength').value||5;
  S.settings.maxLines=S.settings.layout.lines;S.settings.wordsPerLine=S.settings.layout.wordsPerLine;
  $('#maxLines').value=S.settings.maxLines;$('#wordsPerLine').value=S.settings.wordsPerLine;
  S.saveSettings();schedulePreview(true);
}
['layoutLines','layoutWordsPerLine','kashidaEnabled','kashidaChance','kashidaLength'].forEach(id=>$('#'+id)?.addEventListener('change',layoutChanged));
function updateKashidaAvailability(){
  const fa=S.settings.language==='fa',row=$('#kashidaRow'),opts=$('#kashidaOptions');
  if(row)row.style.opacity=fa?'1':'.45';
  if($('#kashidaEnabled'))$('#kashidaEnabled').disabled=!fa;
  if(opts)opts.style.opacity=fa?'1':'.45';
}
$('#language')?.addEventListener('change',()=>{S.settings.language=$('#language').value;updateKashidaAvailability();saveControls();schedulePreview(true);});

$('#styleScope').addEventListener('change',()=>loadStyleUI($('#styleScope').value==='selected'&&S.current()?S.styleFor(S.current()):S.settings.style));

// Global text footer
function refreshFooter(){
 const g=S.current(),idx=g?S.groupIndex(g.id):-1;
 const text=$('#globalCaptionText');
 text.value=g?S.text(g):'';
 text.disabled=!g;
 $('#prevCaption').disabled=idx<=0;
 $('#nextCaption').disabled=idx<0||idx>=S.groups.length-1;
 $('#captionCounter').textContent=`${idx+1} / ${S.groups.length}`;
}
$('#globalCaptionText').addEventListener('input',e=>{const g=S.current();if(!g)return;S.setText(g.id,e.target.value);$('#reviewText').value=e.target.value;renderCaptions(g);schedulePreview();});
function seekCaption(g){if(g)host('setCompTime',{time:S.groupStart(g),focusViewer:false}).catch(e=>log('Seek: '+e.message));}
$('#prevCaption').addEventListener('click',()=>{const i=S.current()?S.groupIndex(S.current().id):-1;if(i>0){S.select(S.groups[i-1].id);selectedGroups.clear();selectedGroups.add(S.selectedId);renderAll();seekCaption(S.current());}});$('#nextCaption').addEventListener('click',()=>{const i=S.current()?S.groupIndex(S.current().id):-1;if(i>=0&&i<S.groups.length-1){S.select(S.groups[i+1].id);selectedGroups.clear();selectedGroups.add(S.selectedId);renderAll();seekCaption(S.current());}});

// Live AE preview
$('#livePreview').addEventListener('change',e=>setLivePreviewEnabled(e.target.checked));
$('#livePreviewGlobal')?.addEventListener('change',e=>setLivePreviewEnabled(e.target.checked));
$('#livePreviewMode')?.addEventListener('change',e=>{localStorage.setItem('VARNA_LIVE_PREVIEW_MODE',e.target.value);lastLivePreviewSignature='';if(S.settings.livePreview)schedulePreview(true);});
$('#btnRefreshPreview')?.addEventListener('click',async()=>{try{if(B.blocked)await B.reconnect();await window.VarnaActions.previewCurrent();}catch(e){toast(e.message,'error');}});
let previewInFlight=false,previewAgain=false,previewEpoch=0,previewRemoval=null,previewCompId=null,previewSeek45=false;
function sceneRepairNote47(groups){const count=groups.filter(g=>g.kinetic40Repair47).length;return count?count+' کپشن پس از ویرایش متن دوباره تقسیم‌بندی شد؛ چیدمان را در تایپوگرافی بررسی و ذخیره کن.':'';}
function previewStatus45(detail){if(typeof CustomEvent==='function'&&typeof document.dispatchEvent==='function')document.dispatchEvent(new CustomEvent('varna:preview-status',{detail}));}
function schedulePreview(now=false){if(B.outputBusy)return;if(!S.settings.livePreview||!S.groups.length)return;clearTimeout(previewTimer);const typing=/^(reviewText|globalCaptionText)$/.test(document.activeElement?.id||'');if(typing&&!now&&document.getElementById('previewCommitMode66')?.value==='blur')return;previewTimer=setTimeout(()=>{updatePreview(!!now);},now?120:typing?1100:180);}
async function updatePreview(force=false,seek=false){previewSeek45=previewSeek45||seek;if(B.outputBusy)return;if(!S.groups.length||!S.settings.livePreview)return;if(previewInFlight){previewAgain=true;return;}previewInFlight=true;const epoch=previewEpoch,seek45=previewSeek45;previewSeek45=false;try{if(previewRemoval)await previewRemoval;if(!S.settings.livePreview)return;const mode=$('#livePreviewMode')?.value||localStorage.getItem('VARNA_LIVE_PREVIEW_MODE')||'fast';let exported=S.exportGroups(),reflowGroups67=exported.some(g=>g.bg?.enabled&&g.bg.reflow67?.enabled)?exported:null;if(mode==='fast'){const cur=S.current();const chosen=cur?exported.find(g=>g.id===cur.id):exported[0];exported=chosen?.bg?.reflow67?.enabled?exported.slice(Math.max(0,exported.indexOf(chosen)-1),exported.indexOf(chosen)+2):chosen?[chosen]:exported.slice(0,1);}const groups=exported.map(g=>{const x=JSON.parse(JSON.stringify(g));if(x.anim)x.anim.typeSound=false;return x;});const signature=mode+'|'+JSON.stringify(groups);if(!force&&signature===lastLivePreviewSignature)return;let context=await host('checkOutput',{fallbackCompId:S.source?.compId,fallbackCompName:S.source?.comp});if(!context.comp)throw Error('کامپوزیشن مقصد پیش‌نمایش پیدا نشد.');if(context.id==null)context=await host('getActiveCompInfo');if(!S.settings.livePreview||epoch!==previewEpoch){if(S.settings.livePreview)previewAgain=true;return;}const result=await host('updateLivePreview',{groups,...(reflowGroups67?{reflowGroups67}:{}),focusGroupId67:S.selectedId,followTimeline:true,previewMode:mode,compId:context.id,focusViewer:false,seekPreview45:seek45});previewCompId=result.compId??context.id;previewStatus45({ready:true,note:sceneRepairNote47(groups)});if(epoch===previewEpoch)lastLivePreviewSignature=signature;else if(S.settings.livePreview)previewAgain=true;}catch(e){lastLivePreviewSignature='';log('Preview: '+e.message);previewStatus45({error:e.message});if(force)toast('پیش‌نمایش ساخته نشد: '+e.message,'error');}finally{previewInFlight=false;if(previewAgain&&S.settings.livePreview){previewAgain=false;schedulePreview(true);}}}

// Quick word/style popups
let modalWordSelection=new Set();
let modalTrigger=null;
const panelBehindModal='.skip-workspace,.topbar,.nav-rail,.workspace,.bottom-dock';
function closeModal(){
 if(motionScopeRequest){motionScopeRequest=null;loadAnimUI(S.animFor(S.current()));}
 $$('.ghaf-modal').forEach(m=>m.hidden=true);
 $$(panelBehindModal).forEach(el=>{el.inert=false;});
 $('#modalBackdrop').hidden=true;
 modalWordSelection.clear();
 activeWordModalGrid='';
 const trigger=modalTrigger;
 modalTrigger=null;
 if(trigger?.isConnected){
  const closedDetails=trigger.closest('details:not([open])');
  (closedDetails?.querySelector('summary')||trigger).focus({preventScroll:true});
 }
}
function showModal(id){
 if($('#modalBackdrop').hidden)modalTrigger=document.activeElement;
 $$('.ghaf-modal').forEach(m=>m.hidden=m.id!==id);
 $$(panelBehindModal).forEach(el=>{el.inert=true;});
 $('#modalBackdrop').hidden=false;
 const modal=$('#'+id);
 modal.scrollTop=0;
 modal.setAttribute('tabindex','-1');
 modal.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{
 const modal=$$('.ghaf-modal').find(m=>!m.hidden);
 if(!modal)return;
 if(e.key==='Escape'){e.preventDefault();closeModal();return;}
 if(e.key!=='Tab')return;
 const controls=$$('button, input, select, textarea, summary, a[href], [tabindex]',modal)
  .filter(el=>el.tabIndex>=0&&!el.matches(':disabled')&&el.getClientRects().length);
 const first=controls[0],last=controls[controls.length-1],active=document.activeElement;
 if(!first){e.preventDefault();return;}
 if(!controls.includes(active)||(e.shiftKey?active===first:active===last)){
  e.preventDefault();
  (e.shiftKey?last:first).focus();
 }
});
$$('[data-close-modal]').forEach(b=>b.addEventListener('click',closeModal));$('#modalBackdrop')?.addEventListener('click',closeModal);
let activeWordModalGrid='';
function updateModalWordButtons(){if(!activeWordModalGrid)return;const box=$('#'+activeWordModalGrid);if(!box)return;$$('.modal-word',box).forEach(b=>b.classList.toggle('active',modalWordSelection.has(+b.dataset.wordId)));}
function fillWordModal(gridId){const g=S.current(),box=$('#'+gridId);box.dir='auto';box.innerHTML='';activeWordModalGrid=gridId;modalWordSelection.clear();if(!g||!g.wordIds||!g.wordIds.length){toast('برای این میانبر، یک کپشن با زمان‌بندی واژه‌ها انتخاب کن','error');return false;}g.wordIds.forEach(id=>{const w=S.word(id),b=document.createElement('button');b.className='modal-word';b.dataset.wordId=id;b.textContent=(w&&w.editedText!=null)?w.editedText:(w?.text||'');b.addEventListener('click',()=>{modalWordSelection.has(id)?modalWordSelection.delete(id):modalWordSelection.add(id);updateModalWordButtons();});box.appendChild(b);});return true;}
function selectAllModalWords(){const g=S.current();if(!g||!g.wordIds||!g.wordIds.length)return;modalWordSelection=new Set(g.wordIds);updateModalWordButtons();}
function clearModalWords(){modalWordSelection.clear();updateModalWordButtons();}
$$('[data-select-all-words]').forEach(b=>b.addEventListener('click',selectAllModalWords));
$$('[data-clear-word-selection]').forEach(b=>b.addEventListener('click',clearModalWords));
function openSplitPopup(){if(fillWordModal('splitWordGrid'))showModal('wordSplitModal');}
function openMergePopup(){if(fillWordModal('mergeWordGrid'))showModal('wordMergeModal');}
function extractModalWords(){const g=S.current();if(!g||!modalWordSelection.size){toast('کلمه‌ها را انتخاب کن','error');return;}const r=S.extractSelectedWords(g.id,[...modalWordSelection]);if(!r){toast('برای تفکیک، بخشی از کلمات را انتخاب کن؛ انتخاب همه نیازی به تفکیک ندارد.','error');return;}closeModal();selectedGroups.clear();selectedGroups.add(S.selectedId);captionSelectionAnchor=S.selectedId;renderAll();schedulePreview(true);toast('کلمات انتخاب‌شده در همان جای زمانی جدا شدند','success');}
$('#confirmWordSplit')?.addEventListener('click',extractModalWords);$('#extractMergeWords')?.addEventListener('click',extractModalWords);
function moveWordsDirect(dir){const g=S.current();if(!g||!modalWordSelection.size){toast('کلمه‌ها را انتخاب کن','error');return;}const r=S.moveSelectedWords(g.id,[...modalWordSelection],dir);if(!r){toast(dir==='previous'?'کپشن قبلی قابل استفاده نیست':'کپشن بعدی قابل استفاده نیست','error');return;}closeModal();selectedGroups.clear();selectedGroups.add(S.selectedId);captionSelectionAnchor=S.selectedId;renderAll();schedulePreview(true);toast(dir==='previous'?'کلمات به کپشن قبلی منتقل شدند':'کلمات به کپشن بعدی منتقل شدند','success');}
$('#moveWordsPrevious')?.addEventListener('click',()=>moveWordsDirect('previous'));
$('#moveWordsNext')?.addEventListener('click',()=>moveWordsDirect('next'));
function syncQuickFont(){const q=$('#quickFont');if(!q)return;q.innerHTML=$('#fontSelect').innerHTML;}
function openQuickBackground(){openQuickStyle();const b=$('[data-quick-tab="bg"]');if(b)b.click();}
function openQuickStyle(){const g=S.current();if(!g){toast('اول یک کپشن انتخاب کن','error');return;}syncQuickFont();const st=S.styleFor(g),bg=S.bgFor(g);$('#quickFont').value=st.fontPS||'';$('#quickFontSize').value=st.size||72;$('#quickFill').value=st.fill||'#FFFFFF';$('#quickStroke').value=st.strokeHex||'#000000';$('#quickStrokeWidth').value=st.strokeWidth||2;$('#quickAlign').value=st.align||0;$('#quickBgEnabled').checked=!!bg.enabled;$('#quickBgStyle').value=bg.style||'liquid';$('#quickBgColor').value=bg.hex||'#DDEBFF';$('#quickBgOpacity').value=bg.opacity??24;$('#quickBgPadding').value=bg.padding??38;$('#quickBgRound').value=bg.round??28;$('#quickBgRoundMode').value=bg.roundMode||'continuous';$('#quickBgBorder').value=bg.borderOpacity??44;$('#quickBgHighlight').value=bg.highlightOpacity??26;$('#quickBgShadow').value=bg.shadowOpacity??18;$('#quickBgMotion').value=bg.motion||'pop';showModal('quickStyleModal');}
$('#btnQuickStyle')?.addEventListener('click',()=>{$('#headerOptions').open=false;openQuickStyle();});
$('#btnGoOutput')?.addEventListener('click',()=>openPage('output'));
document.addEventListener('pointerdown',e=>{const options=$('#headerOptions');if(options?.open&&!options.contains(e.target))options.open=false;});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#headerOptions')?.open)$('#headerOptions').open=false;});
$$('[data-quick-tab]').forEach(b=>b.addEventListener('click',()=>{$$('[data-quick-tab]').forEach(x=>x.classList.toggle('active',x===b));$('#quickTextPane').classList.toggle('active',b.dataset.quickTab==='text');$('#quickBgPane').classList.toggle('active',b.dataset.quickTab==='bg');}));
function quickStyleValues(){const base=S.styleFor(S.current())||S.settings.style,op=$('#quickFont').selectedOptions[0];return Object.assign({},base,{fontPS:$('#quickFont').value||base.fontPS,fontLabel:op?.dataset.label||op?.textContent||base.fontLabel,size:+$('#quickFontSize').value||72,fill:$('#quickFill').value,stroke:!!base.stroke,strokeHex:$('#quickStroke').value,strokeWidth:+$('#quickStrokeWidth').value||0,align:+$('#quickAlign').value||0});}
function quickBgValues(){const base=S.bgFor(S.current())||S.settings.bg;return Object.assign({},base,{enabled:$('#quickBgEnabled').checked,style:$('#quickBgStyle').value,engine:$('#quickBgStyle').value==='liquid'?'native':base.engine,hex:$('#quickBgColor').value,opacity:+$('#quickBgOpacity').value||0,padding:+$('#quickBgPadding').value||0,round:+$('#quickBgRound').value||0,roundMode:$('#quickBgRoundMode').value,borderOpacity:+$('#quickBgBorder').value||0,highlightOpacity:+$('#quickBgHighlight').value||0,shadowOpacity:+$('#quickBgShadow').value||0,motion:$('#quickBgMotion').value||'none'});}
function applyQuick(scope){S.setStyle(scope,quickStyleValues());S.setBg(scope,quickBgValues());closeModal();renderAll();schedulePreview(true);toast(scope==='all'?'استایل روی همه متن‌ها اعمال شد':'استایل روی متن انتخابی اعمال شد','success');}
$('#applyQuickSelected')?.addEventListener('click',()=>applyQuick('selected'));$('#applyQuickAll')?.addEventListener('click',()=>applyQuick('all'));

// Foreign language detection
function scriptOf(t){if(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(t))return'arabic';if(/[\u0400-\u04FF]/.test(t))return'cyrillic';if(/[A-Za-z\u00C0-\u024F]/.test(t))return'latin';if(/[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(t))return'cjk';return'neutral';}
function baseScript(){if(['fa','ar'].includes(S.settings.language))return'arabic';if(S.settings.language==='ru')return'cyrillic';if(['en','tr','fr','de','es','it'].includes(S.settings.language))return'latin';const c={arabic:0,latin:0,cyrillic:0,cjk:0};S.words.forEach(w=>{const x=scriptOf(w.text);if(c[x]!=null)c[x]++;});return Object.keys(c).sort((a,b)=>c[b]-c[a])[0];}
$('#btnDetectForeign').addEventListener('click',()=>{foreignItems=[];const base=baseScript();S.groups.forEach(g=>{if(g.manual)return;let run=[];const flush=()=>{if(run.length){foreignItems.push({groupId:g.id,wordIds:run.map(x=>x.id),text:run.map(x=>x.text).join(' '),script:scriptOf(run[0].text)});run=[];}};g.wordIds.forEach(id=>{const w=S.word(id),sc=scriptOf(w?.text||'');if(sc!=='neutral'&&sc!==base)run.push(w);else flush();});flush();});renderForeign();$('#foreignStatus').textContent=foreignItems.length?foreignItems.length+' بخش پیدا شد':'موردی پیدا نشد';});
function renderForeign(){const b=$('#foreignList');b.innerHTML='';foreignItems.forEach(f=>{const el=document.createElement('div');el.className='foreign-item';el.innerHTML=`<b>${esc(f.text)}</b><small>کپشن ${S.groupIndex(f.groupId)+1} — ${f.script}</small><button class="btn tiny">پیشنهاد اصلاح با AI</button>`;el.querySelector('button').addEventListener('click',()=>{S.select(f.groupId);renderAll();openPage('ai');$('#aiPreset').value='foreign';$('#aiPrompt').value=aiPrompts.foreign;runAISuggestions(true,`فقط عبارت «${f.text}» را اگر غلط است در زبان خودش اصلاح کن و باقی متن را عیناً حفظ کن.`);});b.appendChild(el);});}

// Motion browser: drafts are previewed and only committed on explicit Apply.
let motionScopeRequest=null,motionDraftDirty=false,motionDraft=null,draftForId=null,motionFrames=[],motionFrameMs=100,motionTimer=null,motionAutoTimer=null,motionGeneration=0,motionRendering=false,motionPending=false;
const textyleSelection={IN:'',OUT:''};
function renderTextyleOptions(){const phase=$('#textylePhase')?.value||'IN',category=$('#textyleCategory')?.value||'all',basis=$('#textyleBasis')?.value||'Words',query=($('#textyleSearch')?.value||'').toLowerCase(),select=$('#textylePreset');if(!select)return;select.innerHTML='';const none=document.createElement('option');none.value='';none.textContent='بدون پریست';select.appendChild(none);const matches=(window.VarnaTextyleCatalog||[]).filter(x=>x.phase===phase&&x.basis===basis&&(category==='all'||x.category===category)&&x.name.toLowerCase().includes(query));for(const x of matches){const option=document.createElement('option');option.value=x.path;option.textContent=x.category+' · '+x.name;select.appendChild(option);}select.value=textyleSelection[phase]||'';const status=$('#textyleStatus');if(status)status.textContent=matches.length+' موشن · '+(textyleSelection[phase]?'انتخاب‌شده':'بدون انتخاب');}
['textylePhase','textyleCategory','textyleBasis','textyleSearch'].forEach(id=>$('#'+id)?.addEventListener('input',renderTextyleOptions));
$('#textylePreset')?.addEventListener('change',e=>{textyleSelection[$('#textylePhase').value]=e.target.value;renderTextyleOptions();animChanged();});
renderTextyleOptions();
async function checkAEGlass(){const e=$('#aeGlassStatus');if(!e)return;try{const d=await host('glassEffectStatus',{});e.textContent=d.available?'AE Glass در After Effects شناسایی شد.':'AE Glass در After Effects نصب نیست؛ فایل AEX در بستهٔ Max قرار دارد.';}catch(err){e.textContent='اتصال به AE برای بررسی افکت برقرار نشد.';}}
$('#aeGlassCheck')?.addEventListener('click',checkAEGlass);setTimeout(checkAEGlass,1500);
function animFromUI(){const mode=$('.mode.active')?.dataset.animMode||'simple',preset=$('#animIntroPreset')?.value||$('.preset.active')?.dataset.preset||'none';const charPresets=['typewriter','focus','letterSpread','wipeChars','stretchIn','trackingTight','splitCenter','wipeLeft','wipeRight','acTrackingFlow','acCharSides','acCharRise','acCharDrop','acCharSpread','acCharWave','acCharRotate','acCharFocus','acCharFlow','acCharLeft','acCharRight','acCharScale','acCharFlip','acCharBounce'],linePresets=['lineReveal','headlineDrop','acLineSweep','acLineRise','acLineSlideLeft','acLineSlideRight','acLineScale','acLineBlur','acLineCascade','acLineDrop','acLineTracking','acLineRotate','acLineFade'];const basis=charPresets.includes(preset)?'chars':(linePresets.includes(preset)?'lines':'words');const prior=$('#animScope').value==='selected'&&S.current()?S.animFor(S.current()):S.settings.anim;const a={typingEnabled:prior.typingEnabled,typingDuration:prior.typingDuration,entrySound66:prior.entrySound66?JSON.parse(JSON.stringify(prior.entrySound66)):null,typingPreset:prior.typingPreset||'stable',typingDirection:prior.typingDirection||'auto',typingVariance:prior.typingVariance||0,typingPause:prior.typingPause||0,mode,preset:mode==='native'?'':preset,inDur:Math.max(0,+$('#animIn').value||0),startOffset:Math.max(0,+$('#animOffset').value||0),outDur:Math.max(0,+$('#animOut').value||0),outPreset:$('#animOutroPreset')?.value||'none',strength:+$('#animStrength').value||0,based:mode==='native'?($('#naBased')?.value||'words'):basis,ffx:'',textyleIn:textyleSelection.IN||'',textyleOut:textyleSelection.OUT||'',opacity:$('#naOpacity').checked,position:$('#naPosition').checked,scale:$('#naScale').checked,rotation:$('#naRotation').checked,blur:$('#naBlur').checked,tracking:$('#naTracking').checked,skew:$('#naSkew').checked,typeSound:$('#typeSoundEnabled')?.checked!==false,typeSoundDb:+($('#typeSoundDb')?.value||-22),typingSfxPath:extensionFile('assets/sfx/ghaf_type_click.wav'),syncMode:$('#motionSyncMode')?.value||'separate',speedPreset:$('#animSpeedPreset')?.value||'custom',strengthPreset:$('#animStrengthPreset')?.value||'custom'};for(const [key,id] of Object.entries({px:'naPX',py:'naPY',scaleV:'naScaleV',rotV:'naRotV',blurV:'naBlurV',trackV:'naTrackV',skewV:'naSkewV'}))a[key]=+$('#'+id).value||0;return a;}
function showMotionMode(mode){const ui=mode==='native'?'native':'simple';$$('.mode').forEach(x=>x.classList.toggle('active',x.dataset.animMode===ui));$$('.anim-section').forEach(x=>x.classList.add('hidden'));$('#anim'+(ui==='native'?'Native':'Simple')).classList.remove('hidden');}
function updateAdvancedMotionSummary(){const a=animFromUI(),parts=[];if(a.opacity)parts.push('Opacity 0→100');if(a.position)parts.push(`Position [${a.px}, ${a.py}]→0`);if(a.scale)parts.push(`Scale ${a.scaleV}%→100%`);if(a.rotation)parts.push(`Rotation ${a.rotV}°→0°`);if(a.blur)parts.push(`Blur ${a.blurV}→0`);if(a.tracking)parts.push(`Tracking ${a.trackV}→0`);if(a.skew)parts.push(`Skew ${a.skewV}→0`);const basis={words:'کلمه',chars:'حرف',lines:'خط'}[a.based]||'کلمه';if($('#advancedMotionSummary'))$('#advancedMotionSummary').textContent=(parts.length?parts.join(' · '):'بدون Property فعال')+' · بر اساس '+basis;const hint={separate:'متن و بک‌گراند مستقل حرکت می‌کنند.',together:'ورود متن و بک‌گراند دقیقاً همزمان می‌شود.',bgFirst:'بک‌گراند حدود 0.08s زودتر وارد می‌شود.',textFirst:'متن حدود 0.08s زودتر وارد می‌شود.'}[a.syncMode];if($('#motionSyncHint'))$('#motionSyncHint').textContent=hint;}
function motionFriendlyFromValues(a){let speed=a.speedPreset||'';if(!['fast','normal','smooth','custom'].includes(speed)){const d=+a.inDur||.42;speed=d<=.28?'fast':(d>=.58?'smooth':'normal');}let strength=a.strengthPreset||'';if(!['subtle','normal','strong','custom'].includes(strength)){const v=+a.strength||45;strength=v<=32?'subtle':(v>=62?'strong':'normal');}return {speed,strength};}
function loadAnimUI(a){if(!a)return;motionDraftDirty=false;motionDraft=JSON.parse(JSON.stringify(a.mode==='native'||a.mode==='simple'?a:{mode:'simple',preset:'none'}));draftForId=S.current()?.id||null;showMotionMode(motionDraft.mode||'simple');if($('#animIntroPreset'))$('#animIntroPreset').value=a.preset||'none';if($('#animOutroPreset'))$('#animOutroPreset').value=a.outPreset||'none';refreshMotionCardSelection();$('#animIn').value=a.inDur??.42;$('#animOffset').value=a.startOffset??0;$('#animOut').value=a.outDur??.28;$('#animStrength').value=a.strength??45;const friendly=motionFriendlyFromValues(a);if($('#animSpeedPreset'))$('#animSpeedPreset').value=friendly.speed;if($('#animStrengthPreset'))$('#animStrengthPreset').value=friendly.strength;['Opacity','Position','Scale','Rotation','Blur','Tracking','Skew'].forEach(n=>$('#na'+n).checked=!!a[n.toLowerCase()]);for(const [key,id] of Object.entries({px:'naPX',py:'naPY',scaleV:'naScaleV',rotV:'naRotV',blurV:'naBlurV',trackV:'naTrackV',skewV:'naSkewV'}))$('#'+id).value=a[key]??0;if($('#naBased'))$('#naBased').value=a.based||'words';if($('#motionSyncMode'))$('#motionSyncMode').value=a.syncMode||'separate';if($('#typeSoundEnabled'))$('#typeSoundEnabled').checked=a.typeSound!==false;if($('#typeSoundDb'))$('#typeSoundDb').value=a.typeSoundDb??-22;const typing=a.typingEnabled!==false&&(a.typingEnabled===true||a.preset==='typewriter');if($('#typingEnabled'))$('#typingEnabled').checked=typing;if(typing){if($('#typingPreset'))$('#typingPreset').value=a.typingPreset||'stable';if($('#typingDirection'))$('#typingDirection').value=a.typingDirection||'auto';if($('#typingDuration'))$('#typingDuration').value=a.typingDuration??a.inDur??1.2;if($('#typingSound'))$('#typingSound').value=a.typeSound===false?'off':String(a.typeSoundDb??-22);}window.VarnaAppearance?.syncTypingToggle();document.dispatchEvent(new Event('varna:anim66'));toggleTypewriterOptions();textyleSelection.IN=a.textyleIn||'';textyleSelection.OUT=a.textyleOut||'';renderTextyleOptions();updateAdvancedMotionSummary();$('#motionDraftStatus').textContent='موشن ذخیره‌شدهٔ متن';}
function toggleTypewriterOptions(){const box=$('#typewriterOptions');if(!box)return;const phase=$('#motionTargetPhase')?.value||'intro',intro=$('#animIntroPreset')?.value||'none',out=String($('#animOutroPreset')?.value||'none').replace(/^mirror:/,'');const p=phase==='outro'?out:intro;box.style.display=p==='typewriter'?'grid':'none';}
function scheduleDraft(){motionDraftDirty=true;invalidateMotion();$('#motionDraftStatus').textContent='انتخاب آزمایشی؛ هنوز به متن اعمال نشده';if($('#motionAuto').checked){motionAutoTimer=setTimeout(renderMotion,600);}}
function applyFriendlyMotionControls(){const speed=$('#animSpeedPreset')?.value||'custom',strength=$('#animStrengthPreset')?.value||'custom',speedMap={fast:[.28,.16],normal:[.48,.26],smooth:[.74,.34]},strengthMap={subtle:26,normal:45,strong:72};if(speedMap[speed]){$('#animIn').value=speedMap[speed][0];$('#animOut').value=speedMap[speed][1];}if(strengthMap[strength]!=null)$('#animStrength').value=strengthMap[strength];}

const COMPOSER_PREVIEW_MODE={
  acSmoothRise:'whole-rise',acSoftSlide:'whole-left',acScaleEase:'whole-scale',acElasticSoft:'whole-elastic',acBlurFloat:'word-blur',acTrackingFlow:'char-spread',acWordCascade:'word-rise',acLineSweep:'line-left',
  acWordLift:'word-rise',acWordFall:'word-drop',acWordSlideLeft:'word-left',acWordSlideRight:'word-right',acWordScale:'word-scale',acWordBlur:'word-blur',acWordStagger:'word-stagger',acWordSwing:'word-swing',
  acCharSides:'char-sides',acCharRise:'char-rise',acCharDrop:'char-drop',acCharSpread:'char-spread',acCharWave:'char-wave',acCharRotate:'char-rotate',acCharFocus:'char-focus',acCharFlow:'char-flow',
  acLineRise:'line-rise',acLineSlideLeft:'line-left',acLineSlideRight:'line-right',acLineScale:'line-scale',acLineBlur:'line-blur',acLineCascade:'line-cascade',
  acWordFade:'word-fade',acWordTracking:'word-spread',acWordRotate:'word-swing',acWordBounce:'word-bounce',acCharLeft:'char-left',acCharRight:'char-right',acCharScale:'char-scale',acCharFlip:'char-rotate',acCharBounce:'char-bounce',acLineDrop:'line-drop',acLineTracking:'line-spread',acLineRotate:'line-rotate',acLineFade:'line-fade'
};
function motionPreviewMode(preset,outro){
 if(preset==='none')return 'none';
 if(outro){return {fade:'whole-fade',slideDown:'whole-drop',slideLeftOut:'whole-left',slideRightOut:'whole-right',scaleOut:'whole-scale',softDropOut:'whole-drop',splitClose:'whole-split',blurOut:'whole-blur'}[preset]||'whole-fade';}
 return COMPOSER_PREVIEW_MODE[preset]||({rise:'whole-rise',fade:'whole-fade',floatIn:'whole-rise',microBounce:'whole-elastic',pop:'whole-scale',slide:'whole-left',spring:'whole-elastic',elastic:'whole-elastic',zoomIn:'whole-zoom',zoomOut:'whole-scale',pushUp:'whole-rise',drop:'whole-drop',tracking:'char-spread',blur:'char-focus',wordUp:'word-rise',typewriter:'char-flow',wordPop:'word-scale',focus:'char-focus',letterSpread:'char-spread',lineReveal:'line-rise',wipeChars:'char-flow',kineticWords:'word-stagger',trackingTight:'char-spread',drift:'whole-left',cinema:'whole-zoom',maskRise:'whole-rise',softBlurUp:'word-blur',cinemaDrift:'whole-left',splitCenter:'whole-split',wipeLeft:'char-left',wipeRight:'char-right',headlineDrop:'line-drop'}[preset]||'whole-fade');
}
function previewTokens(mode){
 if(mode.indexOf('char-')===0)return Array.from('MOTION').map((x,i)=>`<span style="--i:${i}">${x}</span>`).join('');
 if(mode.indexOf('word-')===0)return ['VARNA','MOTION','TEXT'].map((x,i)=>`<span style="--i:${i}">${x}</span>`).join(' ');
 if(mode.indexOf('line-')===0)return ['VARNA MOTION','SMOOTH TEXT'].map((x,i)=>`<span style="--i:${i}">${x}</span>`).join('<br>');
 return '<span style="--i:0">VARNA MOTION</span>';
}
function motionPresetLabel(value){const raw=String(value||'none').replace(/^mirror:/,'');const b=document.querySelector('.preset[data-preset="'+raw+'"] b');return b?b.textContent:(raw==='none'?'بدون موشن':raw);}
function refreshMotionCardSelection(){const phase=$('#motionTargetPhase')?.value||'intro',intro=$('#animIntroPreset')?.value||'none',outRaw=String($('#animOutroPreset')?.value||'none').replace(/^mirror:/,'');$$('.preset[data-preset]').forEach(x=>{const v=x.dataset.preset||'none',active=phase==='intro'?v===intro:(phase==='outro'?v===outRaw:(v===intro&&v===outRaw));x.classList.toggle('active',active);if(x.getAttribute('aria-pressed')!==String(active))x.setAttribute('aria-pressed',String(active));});if($('#motionTargetHint'))$('#motionTargetHint').textContent=phase==='intro'?'کارت انتخابی روی شروع متن · IN اعمال می‌شود.':phase==='outro'?'کارت انتخابی روی پایان متن · OUT اعمال می‌شود.':'همین موشن با رفتار ورود و خروج متناظر روی IN + OUT اعمال می‌شود.';if($('#motionIntroName'))$('#motionIntroName').textContent=motionPresetLabel(intro);if($('#motionOutroName'))$('#motionOutroName').textContent=motionPresetLabel(outRaw);toggleTypewriterOptions();}
// Small static path diagrams remain legible with reduced motion and do not
// add animation timers. The full motion preview still uses the preset engine.
function motionSymbol(mode,preset){
 const action=mode.split('-').pop();
 const paths={
  none:'M4 7H32', fade:'M4 7h1m4 0h3m4 0h5m4 0h7',
  rise:'M4 11C19 11 12 3 32 3', drop:'M4 3C19 3 12 11 32 11',
  left:'M4 7H32M10 2L4 7l6 5', right:'M4 7H32M26 2l6 5-6 5',
  spread:'M3 7h30M8 3 3 7l5 4M28 3l5 4-5 4', split:'M3 10 16 4m4 0 13 6',
  scale:'M4 7Q28 7 32 2M4 7Q28 7 32 12',
  zoom:'M4 2Q10 7 32 7M4 12Q10 7 32 7',
  blur:'M7 5v4m5-6v8m5-10v12m5-10v8m5-6v4',
  focus:'M12 2H7v10h5m12-10h5v10h-5M16 7h4',
  stagger:'M4 11h8V7h10V3h10', cascade:'M4 3h8v4h10v4h10',
  swing:'M4 2Q18 22 32 2', wave:'M3 7Q7-3 11 7T19 7T27 7T35 7',
  bounce:'M3 11Q10-8 17 11Q22 1 27 11Q30 6 33 11',
  elastic:'M3 11C12 11 10-5 18 5S24 3 29 6L33 6',
  rotate:'M4 10Q18-5 32 10M26 10h6V4',
  flow:'M3 8Q10-3 18 7T33 6'
 };
 const key=preset==='microBounce'?'bounce':preset==='floatIn'?'flow':action;
 return '<svg viewBox="0 0 36 14" aria-hidden="true"><path d="'+(paths[key]||paths.spread)+'"/></svg>';
}
function decorateMotionCards(){
 $$('.preset[data-preset]').forEach(btn=>{if(btn.querySelector('.motion-card-preview'))return;const preset=btn.dataset.preset||'fade',mode=motionPreviewMode(preset,false),pv=document.createElement('span');const symbol=btn.querySelector('i');
 if(symbol){symbol.setAttribute('aria-hidden','true');symbol.innerHTML=motionSymbol(mode,preset);}
 pv.setAttribute('aria-hidden','true');
 pv.className='motion-card-preview mp-'+mode;pv.innerHTML='<span class="motion-card-preview-inner">'+previewTokens(mode)+'</span>';if(btn.insertBefore)btn.insertBefore(pv,btn.firstChild);});
}
function showMotionSample(btn){const stage=$('#motionShowcase .motion-showcase-stage');if(!stage||!btn)return;const mode=motionPreviewMode(btn.dataset.preset||'fade',false),preview=document.createElement('span');preview.className='motion-card-preview mp-'+mode;preview.innerHTML='<span class="motion-card-preview-inner">'+previewTokens(mode)+'</span>';stage.replaceChildren(preview);$('#motionShowcaseName').textContent=btn.querySelector('b')?.textContent||'موشن';}
function initMotionGallery(){const cards=$$('.ghaf-motion-presets .preset[data-preset]');function filter(category){$$('.motion-category-tabs [data-motion-cat]').forEach(b=>{b.classList.toggle('active',b.dataset.motionCat===category);b.setAttribute('aria-pressed',String(b.dataset.motionCat===category));});let visible=0;cards.forEach(b=>{const group=b.dataset.motionCat||'clean',name=b.dataset.preset||'',sub=/^acWord/.test(name)?'composer-word':/^acChar/.test(name)?'composer-char':/^acLine/.test(name)?'composer-line':'';b.hidden=!(category==='all'||category===group||category===sub);if(!b.hidden)visible++;});const chosen=cards.find(x=>x.classList.contains('active')&&!x.hidden)||cards.find(x=>!x.hidden);showMotionSample(chosen);localStorage.setItem('VARNA_MOTION_CATEGORY',category);}
 $$('.motion-category-tabs [data-motion-cat]').forEach(btn=>btn.addEventListener('click',()=>filter(btn.dataset.motionCat)));
 cards.forEach(btn=>{btn.addEventListener('mouseenter',()=>showMotionSample(btn));btn.addEventListener('focus',()=>showMotionSample(btn));});
 const category=localStorage.getItem('VARNA_MOTION_CATEGORY')||'clean';filter($$('.motion-category-tabs [data-motion-cat]').some(x=>x.dataset.motionCat===category)?category:'clean');}

const USER_MOTION_LIBRARY_KEY='VARNA_USER_MOTION_PRESETS_V2',USER_BG_LIBRARY_KEY='VARNA_BG_STYLES_V2';
function readUserLibrary(key){try{const x=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(x)?x:[];}catch(e){return [];}}
function writeUserLibrary(key,items){localStorage.setItem(key,JSON.stringify(items||[]));}
function motionBuilderValues(){const speed=$('#motionBuilderSpeed')?.value||'normal',dur={fast:.28,normal:.48,smooth:.74}[speed]||.48;return {mode:'native',preset:'',outPreset:'none',inDur:dur,outDur:Math.max(.16,Math.min(.42,dur*.56)),startOffset:0,strength:45,based:$('#motionBuilderBased')?.value||'words',ffx:'',textyleIn:textyleSelection.IN||'',textyleOut:textyleSelection.OUT||'',opacity:$('#mbOpacity')?.checked!==false,position:!!$('#mbPosition')?.checked,scale:!!$('#mbScale')?.checked,rotation:!!$('#mbRotation')?.checked,blur:!!$('#mbBlur')?.checked,tracking:!!$('#mbTracking')?.checked,skew:false,px:+($('#mbX')?.value||0),py:+($('#mbY')?.value||0),scaleV:+($('#mbScaleV')?.value||80),rotV:+($('#mbRot')?.value||0),blurV:18,trackV:42,skewV:0,typeSound:false,typeSoundDb:-22,syncMode:$('#motionSyncMode')?.value||'separate',speedPreset:speed,strengthPreset:'normal'};}
function applyBuilderValues(a){showMotionMode('native');if($('#animIntroPreset'))$('#animIntroPreset').value='none';if($('#animOutroPreset'))$('#animOutroPreset').value='none';if($('#animIn'))$('#animIn').value=a.inDur??.48;if($('#animOut'))$('#animOut').value=a.outDur??.26;if($('#animOffset'))$('#animOffset').value=a.startOffset??0;if($('#animStrength'))$('#animStrength').value=a.strength??45;if($('#naBased'))$('#naBased').value=a.based||'words';[['naOpacity','opacity'],['naPosition','position'],['naScale','scale'],['naRotation','rotation'],['naBlur','blur'],['naTracking','tracking'],['naSkew','skew']].forEach(([id,k])=>{if($('#'+id))$('#'+id).checked=!!a[k];});[['naPX','px'],['naPY','py'],['naScaleV','scaleV'],['naRotV','rotV'],['naBlurV','blurV'],['naTrackV','trackV'],['naSkewV','skewV']].forEach(([id,k])=>{if($('#'+id))$('#'+id).value=a[k]??0;});if($('#animSpeedPreset'))$('#animSpeedPreset').value=a.speedPreset||'custom';if($('#animStrengthPreset'))$('#animStrengthPreset').value=a.strengthPreset||'custom';motionDraft=animFromUI();draftForId=S.current()?.id||null;refreshMotionCardSelection();updateAdvancedMotionSummary();scheduleDraft();}
function renderUserMotionPresets(){const root=$('#userMotionPresets');if(!root)return;const items=readUserLibrary(USER_MOTION_LIBRARY_KEY);root.innerHTML='';if(!items.length){root.innerHTML='<small class="muted">هنوز Motion Preset شخصی ذخیره نشده است.</small>';return;}items.forEach((item,i)=>{const row=document.createElement('div');row.className='saved-style-row';row.innerHTML=`<button class="btn tiny secondary user-motion-use">${esc(item.name||('Motion '+(i+1)))}</button><button class="btn tiny danger user-motion-delete" title="حذف">×</button>`;row.querySelector('.user-motion-use').addEventListener('click',()=>{applyBuilderValues(item.anim||{});toast('Motion Preset بارگذاری شد','success');});row.querySelector('.user-motion-use').addEventListener('dblclick',()=>{applyBuilderValues(item.anim||{});openMotionDraftScope(item.name||'Motion');});row.querySelector('.user-motion-delete').addEventListener('click',()=>{const next=readUserLibrary(USER_MOTION_LIBRARY_KEY);next.splice(i,1);writeUserLibrary(USER_MOTION_LIBRARY_KEY,next);renderUserMotionPresets();});root.appendChild(row);});}
$('#btnUseBuilderNow')?.addEventListener('click',()=>{applyBuilderValues(motionBuilderValues());toast('تنظیمات Motion Builder برای Preview آماده شد','success');});
$('#btnSaveMotionPreset')?.addEventListener('click',()=>{const name=String($('#motionBuilderName')?.value||'').trim();if(!name){toast('برای موشن یک نام وارد کن','error');return;}const items=readUserLibrary(USER_MOTION_LIBRARY_KEY),anim=motionBuilderValues(),idx=items.findIndex(x=>String(x.name).toLowerCase()===name.toLowerCase());const record={name,anim,updatedAt:Date.now()};if(idx>=0)items[idx]=record;else items.push(record);writeUserLibrary(USER_MOTION_LIBRARY_KEY,items);renderUserMotionPresets();toast('Motion Preset ذخیره شد','success');});
function renderSavedBgStyles(){const root=$('#savedBgStyles');if(!root)return;const items=readUserLibrary(USER_BG_LIBRARY_KEY);root.innerHTML='';if(!items.length)return;items.forEach((item,i)=>{const row=document.createElement('div');row.className='saved-style-row';row.innerHTML=`<button class="btn tiny secondary saved-bg-use">${esc(item.name||('Style '+(i+1)))}</button><button class="btn tiny danger saved-bg-delete" title="حذف">×</button>`;row.querySelector('.saved-bg-use').addEventListener('click',()=>{loadBgUI(Object.assign({},S.defaults().bg,item.bg,{enabled:true,preset:''}));bgChanged(true);$$('[data-bg-preset]').forEach(x=>x.classList.remove('active'));toast('استایل بک‌گراند بارگذاری شد','success');});row.querySelector('.saved-bg-delete').addEventListener('click',()=>{const next=readUserLibrary(USER_BG_LIBRARY_KEY);next.splice(i,1);writeUserLibrary(USER_BG_LIBRARY_KEY,next);renderSavedBgStyles();});root.appendChild(row);});}
$('#btnSaveBgStyle')?.addEventListener('click',()=>{const name=String($('#bgCustomName')?.value||'').trim();if(!name){toast('نام استایل را وارد کن','error');return;}const items=readUserLibrary(USER_BG_LIBRARY_KEY),bg=bgFromUI(),idx=items.findIndex(x=>String(x.name).toLowerCase()===name.toLowerCase());const record={name,bg,updatedAt:Date.now()};if(idx>=0)items[idx]=record;else items.push(record);writeUserLibrary(USER_BG_LIBRARY_KEY,items);renderSavedBgStyles();toast('استایل بک‌گراند ذخیره شد','success');});

function animChanged(){motionDraft=animFromUI();draftForId=S.current()?.id||null;updateAdvancedMotionSummary();scheduleDraft();}
$$('.mode').forEach(m=>m.addEventListener('click',()=>{showMotionMode(m.dataset.animMode);animChanged();}));
function chooseMotionPresetCard(p){const phase=$('#motionTargetPhase')?.value||'intro',v=p.dataset.preset||'none';if(phase==='outro'){if($('#animOutroPreset'))$('#animOutroPreset').value=v==='none'?'none':'mirror:'+v;}else if(phase==='both'){if($('#animIntroPreset'))$('#animIntroPreset').value=v;if($('#animOutroPreset'))$('#animOutroPreset').value=v==='none'?'none':'mirror:'+v;}else{if($('#animIntroPreset'))$('#animIntroPreset').value=v;}refreshMotionCardSelection();animChanged();}
function openMotionDraftScope(label){const g=S.current();if(!g){toast('اول متن انتخاب کن','error');return;}$('#motionScopePresetName').textContent=label;$('#motionScopeCaptionText').textContent='«'+S.text(g).slice(0,110)+'»';motionScopeRequest={id:g.id,anim:JSON.parse(JSON.stringify(motionDraft))};showModal('motionScopeModal');$('#motionScopeSelected')?.focus?.();}
function openMotionScopeModal(p){if(!S.current()){toast('اول متن انتخاب کن','error');return;}chooseMotionPresetCard(p);openMotionDraftScope(p.querySelector('b')?.textContent||p.dataset.preset||'Motion');}

$$('.preset').forEach(p=>{p.addEventListener('click',()=>chooseMotionPresetCard(p));p.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();openMotionScopeModal(p);}});p.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();openMotionScopeModal(p);});});
['animIn','animOffset','animOut','animStrength','naOpacity','naPosition','naScale','naRotation','naBlur','naTracking','naSkew','naPX','naPY','naScaleV','naRotV','naBlurV','naTrackV','naSkewV','naBased','motionSyncMode','typeSoundEnabled','typeSoundDb'].forEach(id=>$('#'+id)?.addEventListener('change',animChanged));['animSpeedPreset','animStrengthPreset'].forEach(id=>$('#'+id)?.addEventListener('change',()=>{applyFriendlyMotionControls();animChanged();}));
$('#animScope').addEventListener('change',()=>{loadAnimUI($('#animScope').value==='selected'&&S.current()?S.animFor(S.current()):S.settings.anim);invalidateMotion();});
function syncedBgForAnim(a,bg){const out=JSON.parse(JSON.stringify(bg||S.settings.bg)),mode=a.syncMode||'separate',centerOpen=(a.preset==='letterSpread'||a.preset==='stretchIn'||a.preset==='splitCenter');if(!out.enabled)return out;if(mode==='separate'&&!centerOpen)return out;const map={fade:'fade',rise:'slide',slide:'slide',drift:'glide',pop:'pop',spring:'pop',elastic:'pop',wordPop:'softScale',focus:'fade',blur:'fade',cinema:'fade',tracking:'fade',typewriter:'fade',zoomIn:'softScale',zoomOut:'softScale',pushUp:'slide',drop:'slide',snap:'pop',swing:'pop',letterSpread:'fade',lineReveal:'reveal',wipeChars:'reveal',maskRise:'reveal',softBlurUp:'fade',kineticWords:'softScale',microBounce:'pop',cinemaDrift:'glide',splitCenter:'centerReveal',wipeLeft:'reveal',wipeRight:'reveal',trackingTight:'fade',headlineDrop:'slide'};if(a.preset==='letterSpread'||a.preset==='stretchIn'||a.preset==='splitCenter')out.motion='centerReveal';else out.motion=map[a.preset]||'fade';out.motionDur=Math.max(.08,+a.inDur||.3);out.motionDelay=Math.max(0,+a.startOffset||0)+(mode==='textFirst'?.08:0);if(mode==='bgFirst')out.motionDelay=Math.max(0,(+a.startOffset||0)-.08);return out;}
async function commitMotionScope(scope,request){const g=request?S.groups.find(x=>x.id===request.id):S.current();if(request&&g){S.select(g.id);motionDraft=JSON.parse(JSON.stringify(request.anim));draftForId=g.id;}if(!g){toast('اول متن انتخاب کن','error');return false;}if(!motionDraft||draftForId!==g.id){toast('موشن را برای همین متن انتخاب کن','error');return false;}scope=scope==='all'?'all':'selected';const bg=scope==='selected'?S.bgFor(g):S.settings.bg;if((motionDraft.syncMode||'separate')==='separate')S.setAnim(scope,motionDraft);else S.setMotionBundle(scope,motionDraft,syncedBgForAnim(motionDraft,bg));if($('#animScope'))$('#animScope').value=scope;renderMotionCaptions();loadBgUI(scope==='selected'?S.bgFor(g):S.settings.bg);motionDraftDirty=false;motionScopeRequest=null;$('#motionDraftStatus').textContent='موشن برای '+(scope==='selected'?'همین متن':'همه متن‌ها')+' ذخیره شد';toast('موشن'+((motionDraft.syncMode||'separate')!=='separate'?' + بک‌گراند':'')+' اعمال شد','success');schedulePreview(true);return true;}
function projectStageCommitted87(route) {
  document.dispatchEvent(new CustomEvent('varna:stage-committed87',{detail:{route}}));
}
$('#motionApply').addEventListener('click',async()=>{
  if(await commitMotionScope($('#animScope').value)) projectStageCommitted87('motion');
});
$('#motionScopeSelected')?.addEventListener('click',async()=>{if(await commitMotionScope('selected',motionScopeRequest))closeModal();});
$('#motionScopeAll')?.addEventListener('click',async()=>{if(await commitMotionScope('all',motionScopeRequest))closeModal();});
function stopMotion(){clearInterval(motionTimer);motionTimer=null;}
function invalidateMotion(){motionGeneration++;clearTimeout(motionAutoTimer);motionPending=false;stopMotion();$('#motionStatus').textContent=motionFrames.length?'تصویر قبلی حفظ شد؛ تغییرات نیاز به به‌روزرسانی دارند.':'برای دیدن نتیجه، پیش‌نمایش را بساز.';}
function renderMotionCaptions(){const e=$('#motionCaption');if(!e)return;e.innerHTML='';S.groups.forEach((g,i)=>{const o=document.createElement('option');o.value=g.id;const a=S.animFor(g);o.textContent=`${i+1}. ${S.text(g).slice(0,65)} · ${a.mode==='native'?'Native':a.preset||'بدون موشن'}`;e.appendChild(o);});e.value=S.current()?.id||'';}
function showMotionFrame(i){if(!motionFrames.length)return;const j=Math.max(0,Math.min(motionFrames.length-1,+i||0));$('#motionFrame').src=motionFrames[j];$('#motionFrame').hidden=false;$('#motionScrub').value=j;}
function playMotion(){stopMotion();if(!motionFrames.length||document.hidden||!$('#page-motion').classList.contains('active'))return;let i=0;showMotionFrame(i);motionTimer=setInterval(()=>{i=(i+1)%motionFrames.length;showMotionFrame(i);},motionFrameMs);}
async function renderMotion(){if(B.outputBusy)return;if(motionRendering){motionGeneration++;motionPending=true;return;}const g=currentExport();if(!g){toast('اول متن انتخاب کن','error');return;}if(draftForId===g.id&&motionDraft&&motionDraftDirty){g.anim=JSON.parse(JSON.stringify(motionDraft));if((motionDraft.syncMode||'separate')!=='separate')g.bg=syncedBgForAnim(motionDraft,g.bg);}stopMotion();const generation=++motionGeneration;motionRendering=true;let session=null,folder=null;clearTimeout(previewTimer);$('#motionStatus').textContent='ساخت پیش‌نمایش متن خودت روی ویدیو…';try{let destination47=await host('checkOutput',{fallbackCompId:S.source?.compId,fallbackCompName:S.source?.comp});if(!destination47.comp)throw Error('کامپوزیشن مقصد پیش‌نمایش پیدا نشد.');if(destination47.id==null)destination47=await host('getActiveCompInfo');folder=N.makeMotionTemp();const pq=$('#motionPreviewQuality')?.value||'full',fps=pq==='fast'?4:10,maxDuration=pq==='fast'?3:8,maxSize=pq==='fast'?360:640;session=await host('beginMotionPreview',{compId:destination47.id,group:g,folder,method:$('#motionRenderMethod').value,maxDuration,maxSize});const count=Math.max(1,Math.ceil(session.duration*fps)),frames=[];for(let i=0;i<count;i++){if(generation!==motionGeneration)break;const r=await host('motionPreviewFrame',{token:session.token,index:i,time:session.start+i/fps});frames.push(await N.waitFrame(r.path,()=>generation!==motionGeneration));$('#motionStatus').textContent=`فریم ${i+1} از ${count}`;}if(generation===motionGeneration&&frames.length){motionFrames=frames;motionFrameMs=1000/fps;$('#motionScrub').max=Math.max(0,frames.length-1);$('#motionStatus').textContent=`پیش‌نمایش ${pq==='fast'?'سریع':'کامل'} · ${session.duration.toFixed(1)} ثانیه · ${fps}fps · بدون صدا`+(sceneRepairNote47([g])?' · '+sceneRepairNote47([g]):'');playMotion();}}catch(e){if(!/PREVIEW_CANCELLED/.test(e.message))$('#motionStatus').textContent='خطای پیش‌نمایش: '+e.message;}finally{if(session)try{await host('endMotionPreview',{token:session.token});}catch(e){log('پاک‌سازی Preview: '+e.message);}if(folder)N.cleanMotionTemp(folder);motionRendering=false;if(motionPending){motionPending=false;setTimeout(renderMotion,0);}}}
document.addEventListener('varna:page',event=>{if(event.detail.name!=='motion')stopMotion();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMotion();});
$('#motionRender').addEventListener('click',renderMotion);$('#motionPlay').addEventListener('click',()=>motionTimer?stopMotion():playMotion());$('#motionCancel').addEventListener('click',()=>{invalidateMotion();$('#motionStatus').textContent='لغو شد';});$('#motionScrub').addEventListener('input',e=>{stopMotion();showMotionFrame(e.target.value);});$('#motionRenderMethod').addEventListener('change',invalidateMotion);
$('#motionCaption').addEventListener('change',e=>{S.select(+e.target.value);renderAll();});$('#motionPrev').addEventListener('click',()=>$('#prevCaption').click());$('#motionNext').addEventListener('click',()=>$('#nextCaption').click());
$('#motionClear').addEventListener('click',()=>{if(!S.current())return;S.setAnim('selected',{mode:'simple',preset:'',ffx:''});renderAll();});$('#motionOutput').addEventListener('click',()=>openPage('output'));
$('#motionSave').addEventListener('click',()=>{const folder=B.chooseFolder('پوشه ذخیره پروژه GHAF');if(!folder)return;try{N.saveMotionProject(folder,{version:1,source:S.source,words:S.words,groups:S.groups,nextGroup:S.nextGroup,selectedId:S.selectedId,baselineGroups:S.baselineGroups,baselineWords:S.baselineWords,settings:{style:S.settings.style,anim:S.settings.anim,bg:S.settings.bg,layout:S.settings.layout,language:S.settings.language}});toast('پروژه ذخیره شد','success');}catch(e){toast(e.message,'error');}});
$('#motionLoad').addEventListener('click',()=>{const path=B.chooseFile('پروژه GHAF',['json']);if(!path)return;try{const x=N.loadMotionProject(path);invalidateMotion();S.source=x.source;S.words=x.words;S.groups=x.groups;S.nextGroup=Math.max(1,...x.groups.map(g=>+g.id||0))+1;S.selectedId=x.selectedId;S.baselineGroups=x.baselineGroups||[];S.baselineWords=x.baselineWords||x.words||[];Object.assign(S.settings,x.settings);S.undoStack=[];S.redoStack=[];S.selectedWordIds.clear();selectedGroups.clear();S.saveSettings();loadControls();renderAll();toast('پروژه باز شد؛ کامپ متناظر را فعال کن','success');}catch(e){toast(e.message,'error');}});


// Background
function bgFromUI(){const prior=$('#bgScope').value==='selected'&&S.current()?S.bgFor(S.current()):S.settings.bg;return {...(prior.cgGlass94?{cgGlass94:prior.cgGlass94}:{}),motion81:$('#bgMotion').dataset.native81==='true'?prior.motion81||null:null,reflow67:prior.reflow67||null,roundMode:$('#bgRoundMode')?.value||'circular',independentMotion:$('#bgMotionIndependent')?.value!=='follow',outPreset:$('#bgOutMotion')?.value||'none',outDur:+($('#bgOutDuration')?.value||0),vendorMode:prior.vendorMode||'standalone',vendorBase:prior.vendorBase||null,vendorBlendOpacity:prior.vendorBlendOpacity??70,vendorEffects:prior.vendorEffects||[],aeOptics:$('#bgAEOptics')?.checked===true,aeGlass:{lightAngle:+($('#aeLightAngle')?.value??45),lightIntensity:+($('#aeLightIntensity')?.value??100),refraction:+($('#aeRefraction')?.value??100),depth:+($('#aeDepth')?.value??70),dispersion:+($('#aeDispersion')?.value??50),frost:+($('#aeFrost')?.value??0),splay:+($('#aeSplay')?.value??0),magnify:+($('#aeMagnify')?.value??0),effectScale:+($('#aeEffectScale')?.value??2),rimScale:+($('#aeRimScale')?.value??.5)},surfaceGradient:paintOptions('bgGrad'),strokeGradient:paintOptions('rimGrad'),preset:$('#bgPreset')?.value??'',roughness:+($('#bgRoughness')?.value??18),specular:+($('#bgSpecular')?.value??55),enabled:$('#bgEnabled').checked,engine:['liquid','aeGlass','textGlow','cosmic','glassary'].includes($('#bgStyle').value)?'native':($('#bgEngine').value||'auto'),style:$('#bgStyle').value||'solid',hex:$('#bgColor').value,opacity:+$('#bgOpacity').value||0,padding:+$('#bgPadding').value||0,round:+$('#bgRound').value||0,borderOpacity:+$('#bgBorderOpacity').value||0,highlightOpacity:+$('#bgHighlightOpacity').value||0,shadowOpacity:+$('#bgShadowOpacity').value||0,glassBlur:+$('#bgGlassBlur').value||0,glassSaturation:+($('#bgGlassSaturation').value??100),gradientEnabled:$('#bgGradientEnabled')?.checked===true,gradientColor2:$('#bgGradientColor2')?.value??'#DFF5FF',gradientAngle:+($('#bgGradientAngle')?.value??135),gradientBalance:+($('#bgGradientBalance')?.value??0),gradientX1:+($('#bgGradientX1')?.value??.18),gradientY1:+($('#bgGradientY1')?.value??.18),gradientX2:+($('#bgGradientX2')?.value??.82),gradientY2:+($('#bgGradientY2')?.value??.82),rimGradient:$('#bgRimGradient')?.checked!==false,rimColor1:$('#bgRimColor1')?.value??'#FFFFFF',rimColor2:$('#bgRimColor2')?.value??'#BFD7E8',rimAngle:+($('#bgRimAngle')?.value??135),rimBalance:+($('#bgRimBalance')?.value??0),borderWidth:+($('#bgBorderWidth')?.value??1.35),edgeDepth:+($('#bgEdgeDepth')?.value??52),lensing:+($('#bgLensing')?.value??44),edgeWave:+($('#bgEdgeWave')?.value??18),glowEnabled:$('#bgGlowEnabled')?.checked===true,glowIntensity:+($('#bgGlowIntensity')?.value??.45),glowRadius:+($('#bgGlowRadius')?.value??24),glowColor:$('#bgGlowColor')?.value??'#FFFFFF',alwaysVisible:$('#bgAlwaysVisible')?.checked===true,followTyping:$('#bgFollowTyping')?.checked!==false,offsetX:+($('#bgOffsetX')?.value||0),offsetY:+($('#bgOffsetY')?.value||0),motion:$('#bgMotion').value||'none',motionDelay:Math.max(0,+$('#bgMotionDelay').value||0),motionDur:+$('#bgMotionDur').value||.28};}
function syncBackgroundModel(bg){
 const model=$('#bgModelHead');
 if(model.hasAttribute('data-native-models')){
  model.value=bg.style==='aeGlass'?(bg.vendorMode==='combined'&&bg.vendorEffects?.some(item=>item.effect==='cosmic')?'glassGlow':'aeGlass'):bg.style==='glassary'?'glassary':'liquid';
 }else model.value=bg.vendorMode==='combined'&&bg.vendorEffects?.length?bg.vendorEffects[bg.vendorEffects.length-1].effect:bg.style;
}
function loadBgUI(b){if(!b)return;document.dispatchEvent(new CustomEvent('varna:bg67',{detail:b}));$('#bgRoundMode').value=b.roundMode||'circular';$('#bgMotionIndependent').value=b.independentMotion===false?'follow':'independent';$('#bgOutMotion').value=b.outPreset||'none';$('#bgOutDuration').value=b.outDur??.25;$('#bgRound').disabled=b.roundMode==='capsule';if($('#bgAEOptics'))$('#bgAEOptics').checked=!!b.aeOptics;[['aeLightAngle','lightAngle',45],['aeLightIntensity','lightIntensity',100],['aeRefraction','refraction',100],['aeDepth','depth',70],['aeDispersion','dispersion',50],['aeFrost','frost',0],['aeSplay','splay',0],['aeMagnify','magnify',0],['aeEffectScale','effectScale',2],['aeRimScale','rimScale',.5]].forEach(([id,key,def])=>{if($('#'+id))$('#'+id).value=b.aeGlass?.[key]??def;});loadPaintOptions('bgGrad',b.surfaceGradient);loadPaintOptions('rimGrad',b.strokeGradient);[['bgGradientX1',b.gradientX1??.18],['bgGradientY1',b.gradientY1??.18],['bgGradientX2',b.gradientX2??.82],['bgGradientY2',b.gradientY2??.82]].forEach(([id,v])=>{if($('#'+id))$('#'+id).value=v;});$('#bgEnabled').checked=!!b.enabled;$('#bgEngine').value=b.engine||'auto';$('#bgStyle').value=b.style||'solid';syncBackgroundModel(b);$('#bgColor').value=b.hex||'#FFFFFF';$('#bgOpacity').value=b.opacity??14;$('#bgPadding').value=b.padding??38;$('#bgRound').value=b.round??30;$('#bgBorderOpacity').value=b.borderOpacity??48;$('#bgHighlightOpacity').value=b.highlightOpacity??28;$('#bgShadowOpacity').value=b.shadowOpacity??14;$('#bgGlassBlur').value=b.glassBlur??26;$('#bgGlassSaturation').value=b.glassSaturation??116;if($('#bgGradientEnabled'))$('#bgGradientEnabled').checked=b.gradientEnabled!==false;if($('#bgGradientColor2'))$('#bgGradientColor2').value=b.gradientColor2||'#DFF5FF';if($('#bgGradientAngle'))$('#bgGradientAngle').value=b.gradientAngle??135;if($('#bgGradientBalance'))$('#bgGradientBalance').value=b.gradientBalance??0;if($('#bgGradientX1'))$('#bgGradientX1').value=b.gradientX1??.18;if($('#bgGradientY1'))$('#bgGradientY1').value=b.gradientY1??.18;if($('#bgGradientX2'))$('#bgGradientX2').value=b.gradientX2??.82;if($('#bgGradientY2'))$('#bgGradientY2').value=b.gradientY2??.82;if($('#bgRimGradient'))$('#bgRimGradient').checked=b.rimGradient!==false;if($('#bgRimColor1'))$('#bgRimColor1').value=b.rimColor1||'#FFFFFF';if($('#bgRimColor2'))$('#bgRimColor2').value=b.rimColor2||'#BFD7E8';if($('#bgRimAngle'))$('#bgRimAngle').value=b.rimAngle??135;if($('#bgRimBalance'))$('#bgRimBalance').value=b.rimBalance??0;if($('#bgBorderWidth'))$('#bgBorderWidth').value=b.borderWidth??1.35;if($('#bgEdgeDepth'))$('#bgEdgeDepth').value=b.edgeDepth??52;if($('#bgLensing'))$('#bgLensing').value=b.lensing??44;if($('#bgEdgeWave'))$('#bgEdgeWave').value=b.edgeWave??18;if($('#bgGlowEnabled'))$('#bgGlowEnabled').checked=!!b.glowEnabled;if($('#bgGlowIntensity'))$('#bgGlowIntensity').value=b.glowIntensity??.45;if($('#bgGlowRadius'))$('#bgGlowRadius').value=b.glowRadius??24;if($('#bgGlowColor'))$('#bgGlowColor').value=b.glowColor||'#FFFFFF';$('#bgAlwaysVisible').checked=!!b.alwaysVisible;$('#bgFollowTyping').checked=b.followTyping!==false;if($('#typingGlassBox'))$('#typingGlassBox').checked=b.followTyping!==false;$('#bgOffsetX').value=b.offsetX??0;$('#bgOffsetY').value=b.offsetY??0;$('#bgMotion').value=b.motion||'none';$('#bgMotionDur').value=b.motionDur??.28;$('#bgMotionDelay').value=b.motionDelay??0;if($('#bgMotionSpeed'))$('#bgMotionSpeed').value=(+b.motionDur||.28)<=.2?'fast':((+b.motionDur||.28)>=.4?'smooth':'normal');const match=b.preset&&BG_PRESETS[b.preset]?b.preset:'';if($('#bgPreset'))$('#bgPreset').value=match;$$('[data-bg-preset]').forEach(x=>{x.classList.toggle('active',x.dataset.bgPreset===match);x.setAttribute('aria-pressed',String(x.dataset.bgPreset===match));});if($('#bgRoughness'))$('#bgRoughness').value=b.roughness??18;if($('#bgSpecular'))$('#bgSpecular').value=b.specular??55;refreshBgPreview(b);['bgColor','bgGradientColor2','bgRimColor1','bgRimColor2','bgGlowColor'].forEach(syncHexFor);updateLiquidOutputs();updateBgEngineStatus();window.VarnaAppearance?.syncVendor();}
const BG_PRESETS={
  'apple-liquid':{style:'liquid',hex:'#FFFFFF',gradientColor2:'#DCEEFF',gradientAngle:138,gradientBalance:-8,rimGradient:true,rimColor1:'#FFFFFF',rimColor2:'#9FC5E3',rimAngle:142,rimBalance:0,borderWidth:1.35,opacity:9,padding:38,round:34,borderOpacity:54,highlightOpacity:34,shadowOpacity:11,glassBlur:28,glassSaturation:112,edgeDepth:60,lensing:56,edgeWave:14,roughness:12,specular:74},
  'solid-clean':{style:'solid',hex:'#10151D',gradientEnabled:false,gradientColor2:'#10151D',opacity:82,padding:34,round:22,borderOpacity:18,borderWidth:1.2,rimGradient:false,rimColor1:'#FFFFFF',rimColor2:'#FFFFFF',shadowOpacity:14,glassBlur:0,glassSaturation:100},
  'text-glow':{style:'textGlow',hex:'#FFFFFF',opacity:0,padding:0,round:0,borderOpacity:0,highlightOpacity:0,shadowOpacity:0,glassBlur:0,glassSaturation:100,glowEnabled:true,glowIntensity:1.15,glowRadius:34,glowColor:'#FFFFFF'},
  'apple-clear':{style:'liquid',hex:'#FFFFFF',gradientColor2:'#DDF3FF',gradientAngle:138,gradientBalance:-8,rimColor1:'#FFFFFF',rimColor2:'#AFC6D5',rimAngle:142,opacity:10,padding:38,round:34,borderOpacity:52,highlightOpacity:30,shadowOpacity:10,glassBlur:24,glassSaturation:112,edgeDepth:56,lensing:48,edgeWave:14},
  'apple-frosted':{style:'liquid',hex:'#F8FBFF',gradientColor2:'#D8E9F4',gradientAngle:150,gradientBalance:8,rimColor1:'#FFFFFF',rimColor2:'#B5C4CE',rimAngle:145,opacity:17,padding:40,round:32,borderOpacity:46,highlightOpacity:26,shadowOpacity:13,glassBlur:38,glassSaturation:106,edgeDepth:48,lensing:34,edgeWave:10},
  'crystal-glass':{style:'liquid',hex:'#FFFFFF',gradientColor2:'#CFF6FF',gradientAngle:128,gradientBalance:-18,rimColor1:'#FFFFFF',rimColor2:'#B7ECF6',rimAngle:125,opacity:12,padding:36,round:29,borderOpacity:60,highlightOpacity:36,shadowOpacity:9,glassBlur:20,glassSaturation:124,edgeDepth:64,lensing:55,edgeWave:20},
  'smoke-glass':{style:'liquid',hex:'#647080',gradientColor2:'#202832',gradientAngle:155,gradientBalance:16,rimColor1:'#DCE2E8',rimColor2:'#5E6874',rimAngle:152,opacity:19,padding:38,round:30,borderOpacity:38,highlightOpacity:18,shadowOpacity:24,glassBlur:34,glassSaturation:90,edgeDepth:58,lensing:40,edgeWave:14},
  'dark-glass':{style:'liquid',hex:'#303A47',gradientColor2:'#101720',gradientAngle:145,gradientBalance:14,rimColor1:'#DDE6EE',rimColor2:'#4E5C6A',rimAngle:140,opacity:22,padding:38,round:29,borderOpacity:34,highlightOpacity:15,shadowOpacity:26,glassBlur:32,glassSaturation:88,edgeDepth:52,lensing:36,edgeWave:12},
  'blue-glass':{style:'liquid',hex:'#A5D8FF',gradientColor2:'#4D7DFF',gradientAngle:132,gradientBalance:4,rimColor1:'#F7FDFF',rimColor2:'#7CAFFF',rimAngle:132,opacity:13,padding:40,round:32,borderOpacity:47,highlightOpacity:28,shadowOpacity:13,glassBlur:28,glassSaturation:130,edgeDepth:58,lensing:48,edgeWave:18},
  'aqua-glass':{style:'liquid',hex:'#B8FFF8',gradientColor2:'#2ED4D0',gradientAngle:125,gradientBalance:-4,rimColor1:'#F5FFFF',rimColor2:'#61DED7',rimAngle:128,opacity:12,padding:39,round:32,borderOpacity:48,highlightOpacity:30,shadowOpacity:12,glassBlur:27,glassSaturation:136,edgeDepth:60,lensing:50,edgeWave:18},
  'warm-glass':{style:'liquid',hex:'#FFF4E8',gradientColor2:'#FFD1AC',gradientAngle:145,gradientBalance:-2,rimColor1:'#FFFFFF',rimColor2:'#E9C5A6',rimAngle:146,opacity:13,padding:39,round:31,borderOpacity:46,highlightOpacity:29,shadowOpacity:13,glassBlur:28,glassSaturation:116,edgeDepth:55,lensing:42,edgeWave:15},
  'neon-edge':{style:'liquid',hex:'#AAB3FF',gradientColor2:'#7A5CFF',gradientAngle:120,gradientBalance:8,rimColor1:'#FFFFFF',rimColor2:'#8B79FF',rimAngle:118,opacity:12,padding:36,round:25,borderOpacity:70,highlightOpacity:35,shadowOpacity:20,glassBlur:23,glassSaturation:148,edgeDepth:62,lensing:50,edgeWave:24,glowEnabled:true,glowIntensity:.55,glowRadius:28,glowColor:'#8B79FF'},
  'soft-black':{style:'solid',hex:'#080B12',opacity:68,padding:34,round:22,borderOpacity:0,highlightOpacity:0,shadowOpacity:18,glassBlur:0,glassSaturation:100},
  'bold-dark':{style:'solid',hex:'#02040A',opacity:88,padding:32,round:14,borderOpacity:10,highlightOpacity:0,shadowOpacity:24,glassBlur:0,glassSaturation:100},
  'light-label':{style:'solid',hex:'#FFFFFF',opacity:92,padding:28,round:18,borderOpacity:0,highlightOpacity:0,shadowOpacity:12,glassBlur:0,glassSaturation:100},
  'clean-white':{style:'solid',hex:'#FFFFFF',opacity:96,padding:32,round:26,borderOpacity:8,highlightOpacity:0,shadowOpacity:10,glassBlur:0,glassSaturation:100},
  'editorial':{style:'solid',hex:'#F1E7D3',opacity:96,padding:26,round:6,borderOpacity:0,highlightOpacity:0,shadowOpacity:8,glassBlur:0,glassSaturation:100},
  'brand-accent':{style:'solid',hex:'#6E55FF',opacity:88,padding:32,round:20,borderOpacity:18,highlightOpacity:0,shadowOpacity:22,glassBlur:0,glassSaturation:100},
  'paper-label':{style:'solid',hex:'#F3EBDD',opacity:94,padding:30,round:8,borderOpacity:12,highlightOpacity:0,shadowOpacity:10,glassBlur:0,glassSaturation:100},
  'mono-outline':{style:'solid',hex:'#111111',opacity:18,padding:34,round:18,borderOpacity:86,highlightOpacity:0,shadowOpacity:0,glassBlur:0,glassSaturation:100},
  'electric-blue':{style:'liquid',hex:'#C7EBFF',gradientColor2:'#129BFF',gradientAngle:116,gradientBalance:10,rimColor1:'#FFFFFF',rimColor2:'#20B4FF',rimAngle:116,opacity:13,padding:36,round:22,borderOpacity:72,highlightOpacity:38,shadowOpacity:22,glassBlur:20,glassSaturation:150,edgeDepth:68,lensing:54,edgeWave:28,glowEnabled:true,glowIntensity:.55,glowRadius:26,glowColor:'#129BFF'},
  'champagne':{style:'liquid',hex:'#FFF7EC',gradientColor2:'#E5BD8D',gradientAngle:142,gradientBalance:-5,rimColor1:'#FFFFFF',rimColor2:'#D7B080',rimAngle:142,opacity:13,padding:39,round:34,borderOpacity:50,highlightOpacity:32,shadowOpacity:12,glassBlur:30,glassSaturation:114,edgeDepth:57,lensing:43,edgeWave:16},
  'broadcast-blue':{style:'solid',hex:'#17689A',opacity:94,padding:30,round:10,borderOpacity:16,highlightOpacity:0,shadowOpacity:18,glassBlur:0,glassSaturation:100},
  'news-red':{style:'solid',hex:'#B61E35',opacity:96,padding:28,round:7,borderOpacity:12,highlightOpacity:0,shadowOpacity:16,glassBlur:0,glassSaturation:100},
  'minimal-line':{style:'solid',hex:'#101820',opacity:12,padding:36,round:8,borderOpacity:72,highlightOpacity:0,shadowOpacity:0,glassBlur:0,glassSaturation:100},
  'soft-capsule':{style:'solid',hex:'#111820',opacity:64,padding:32,round:42,borderOpacity:10,highlightOpacity:0,shadowOpacity:12,glassBlur:0,glassSaturation:100},
  'luxury-gold':{style:'liquid',hex:'#FFF5DB',gradientColor2:'#C89B58',gradientAngle:140,gradientBalance:12,rimColor1:'#FFFDF7',rimColor2:'#D7AE68',rimAngle:140,opacity:14,padding:38,round:25,borderOpacity:56,highlightOpacity:34,shadowOpacity:14,glassBlur:24,glassSaturation:118,edgeDepth:62,lensing:44,edgeWave:18},
  'magazine-tag':{style:'solid',hex:'#ECE6D8',opacity:97,padding:25,round:3,borderOpacity:0,highlightOpacity:0,shadowOpacity:8,glassBlur:0,glassSaturation:100},
  'hud-panel':{style:'liquid',hex:'#BDF7FF',gradientColor2:'#0CB7D8',gradientAngle:118,gradientBalance:18,rimColor1:'#FFFFFF',rimColor2:'#1BD5F2',rimAngle:118,opacity:10,padding:34,round:13,borderOpacity:76,highlightOpacity:28,shadowOpacity:18,glassBlur:18,glassSaturation:154,edgeDepth:66,lensing:50,edgeWave:22},
  'violet-glow':{style:'liquid',hex:'#D8CFFF',gradientColor2:'#7A46FF',gradientAngle:125,gradientBalance:12,rimColor1:'#FFFFFF',rimColor2:'#9675FF',rimAngle:125,opacity:12,padding:37,round:29,borderOpacity:62,highlightOpacity:34,shadowOpacity:20,glassBlur:24,glassSaturation:154,edgeDepth:64,lensing:50,edgeWave:24,glowEnabled:true,glowIntensity:.65,glowRadius:34,glowColor:'#8F72FF'},
  'ice-glow':{style:'liquid',hex:'#FFFFFF',gradientColor2:'#BDEEFF',gradientAngle:132,gradientBalance:-12,rimColor1:'#FFFFFF',rimColor2:'#9AD9EF',rimAngle:132,opacity:11,padding:39,round:33,borderOpacity:58,highlightOpacity:36,shadowOpacity:10,glassBlur:30,glassSaturation:126,edgeDepth:62,lensing:54,edgeWave:19,glowEnabled:true,glowIntensity:.42,glowRadius:28,glowColor:'#BDEEFF'},
  'varna-opal':{style:'liquid',hex:'#EBDFFF',gradientColor2:'#64CBE0',gradientAngle:126,rimColor1:'#FFFFFF',rimColor2:'#B68CE8',rimAngle:135,opacity:13,padding:37,round:34,borderOpacity:59,highlightOpacity:34,shadowOpacity:13,glassBlur:28,glassSaturation:132,edgeDepth:62,lensing:48,edgeWave:23,motion:'orbPulse'},
  'varna-aurora':{style:'liquid',hex:'#BFF0EC',gradientColor2:'#8E78E8',gradientAngle:155,rimColor1:'#F5FFFB',rimColor2:'#AB8DDD',rimAngle:144,opacity:14,padding:39,round:31,borderOpacity:50,highlightOpacity:35,shadowOpacity:16,glassBlur:32,glassSaturation:142,edgeDepth:59,lensing:47,edgeWave:21,motion:'cosmicFloat'},
  'varna-prism':{style:'liquid',hex:'#E6FAFF',gradientColor2:'#61A8EF',gradientAngle:120,rimColor1:'#FFFFFF',rimColor2:'#90B4FA',rimAngle:122,opacity:12,padding:38,round:27,borderOpacity:70,highlightOpacity:43,shadowOpacity:13,glassBlur:22,glassSaturation:137,edgeDepth:70,lensing:61,edgeWave:28,motion:'glassWave'},
  'white-halo':{style:'liquid',hex:'#FFFFFF',gradientColor2:'#EEF7FF',gradientAngle:145,gradientBalance:-10,rimColor1:'#FFFFFF',rimColor2:'#C9D7E2',rimAngle:145,opacity:9,padding:40,round:34,borderOpacity:54,highlightOpacity:34,shadowOpacity:9,glassBlur:27,glassSaturation:112,edgeDepth:58,lensing:48,edgeWave:14,glowEnabled:true,glowIntensity:.34,glowRadius:22,glowColor:'#FFFFFF'}
};
function refreshBgPreview(b){const v=$('#bgPresetPreview');if(v){const glow=b.style==='textGlow',o=b.surfaceGradient||{},a=o.reverse?(b.gradientColor2||b.hex):(b.hex||'#FFFFFF'),c=o.reverse?b.hex:(b.gradientColor2||b.hex||'#FFFFFF');v.style.background=glow?'transparent':b.gradientEnabled===false?a:(o.type==='radial'?`radial-gradient(circle,${a},${c})`:`linear-gradient(${(b.gradientAngle??135)+90}deg,${a},${c})`);v.style.borderRadius=b.roundMode==='capsule'?'9999px':Math.max(0,+b.round||0)+'px';v.style.boxShadow=!glow&&(b.style==='aeGlass'||b.aeOptics)?'inset 0 2px 2px #ffffffaa, inset 0 -2px 5px #a0c9eb88, 0 8px 22px #132a4b44':(!glow&&b.glowEnabled?'0 0 20px '+(b.glowColor||'#FFFFFF')+'66':'none');v.style.backdropFilter=b.style==='aeGlass'||b.aeOptics?'blur(12px) saturate(1.2)':'none';v.style.textShadow=glow?'0 0 '+Math.min(40,b.glowRadius??24)+'px '+(b.glowColor||'#FFFFFF'):'none';v.style.borderColor=glow?'transparent':'';v.dataset.motion=b.motion||'none';}const label=$('#bgPresetPreviewName');if(label)label.textContent=(document.querySelector('[data-bg-preset="'+(b.preset||'')+'"] b')?.textContent)||'شخصی';}

function applyBgPreset(name){
 const preset=BG_PRESETS[name];if(!preset)return;
 const scope=$('#bgScope').value;
 S.editBg(scope,current=>{
  const b={...S.defaults().bg,glowEnabled:false,gradientEnabled:preset.style==='liquid',rimGradient:true,roughness:18,specular:55,...preset};
  for(const key of ['motion81','reflow67','roundMode','independentMotion','outPreset','outDur','motionDelay','motionDur','alwaysVisible','followTyping','offsetX','offsetY','aeOptics','aeGlass']){
   if(current[key]!==undefined)b[key]=current[key];
  }
  b.motion=preset.motion||current.motion;b.enabled=true;b.engine='native';b.preset=name;
  b.vendorEffects=(current.vendorEffects||[]).filter(item=>current.vendorMode==='combined'&&item.effect!=='glassary'&&(item.effect!=='cosmic'||current.style!=='aeGlass'));
  b.vendorMode=b.vendorEffects.length?'combined':'standalone';
  b.vendorBlendOpacity=current.vendorBlendOpacity;
  if(name==='apple-frosted'){b.roughness=65;b.specular=24;b.glassSaturation=135;}
  if(name==='crystal-glass'){b.roughness=8;b.specular=78;}
  return Object.assign(b,gradientEndpoints(b.gradientAngle,b.gradientBalance));
 });
 loadBgUI($('#bgScope').value==='selected'&&S.current()?S.bgFor(S.current()):S.settings.bg);
 schedulePreview();
}
$$('[data-bg-preset]').forEach(el=>{const p=BG_PRESETS[el.dataset.bgPreset],sw=el.querySelector('.bg-swatch');if(!p||!sw)return;const a=p.hex||'#fff',b=p.gradientColor2||a;sw.style.setProperty('background',p.style==='textGlow'?'radial-gradient(circle,'+a+' 0%,rgba(120,190,255,.35) 25%,transparent 68%)':(p.style==='liquid'?'linear-gradient(135deg,'+a+','+b+')':(p.gradientEnabled!==false?'linear-gradient(135deg,'+a+','+b+')':a)),'important');sw.innerHTML='<span class="swatch-glass">Aa</span>';if(sw.querySelector('.swatch-glass'))sw.querySelector('.swatch-glass').style.borderRadius=Math.min(18,p.round||0)+'px';});
$$('[data-bg-preset]').forEach(el=>el.addEventListener('click',()=>applyBgPreset(el.dataset.bgPreset)));
$('#bgPreset')?.addEventListener('change',e=>applyBgPreset(e.target.value));
$$('.bg-category-tabs [data-bg-cat]').forEach(tab=>tab.addEventListener('click',()=>{const cat=tab.dataset.bgCat;$$('.bg-category-tabs [data-bg-cat]').forEach(x=>x.classList.toggle('active',x===tab));$$('[data-bg-preset]').forEach(x=>x.hidden=cat!=='all'&&x.dataset.bgCat!==cat);if($('#savedBgStyles'))$('#savedBgStyles').hidden=cat!=='all'&&cat!=='saved';}));
function updateLiquidOutputs(){refreshPaintOptions('bgGrad');refreshPaintOptions('rimGrad');const pairs=[['bgGradientAngle','bgGradientAngleOut','°'],['bgGradientBalance','bgGradientBalanceOut',''],['bgRimAngle','bgRimAngleOut','°']];pairs.forEach(([id,out,suf])=>{const a=$('#'+id),b=$('#'+out);if(a&&b)b.textContent=String(a.value)+suf;});renderGradientHandles();}
function gradientCoords(){return {x1:Math.max(0,Math.min(1,+($('#bgGradientX1')?.value??.18))),y1:Math.max(0,Math.min(1,+($('#bgGradientY1')?.value??.18))),x2:Math.max(0,Math.min(1,+($('#bgGradientX2')?.value??.82))),y2:Math.max(0,Math.min(1,+($('#bgGradientY2')?.value??.82)))};}
function renderGradientHandles(){const box=$('#bgGradientSurface'),a=$('#bgGradientHandleA'),b=$('#bgGradientHandleB'),ln=$('#bgGradientAxis');if(!box||!a||!b||!ln)return;const p=gradientCoords(),ca=$('#bgColor')?.value||'#FFFFFF',cb=$('#bgGradientColor2')?.value||'#DFF5FF';a.style.left=(p.x1*100)+'%';a.style.top=(p.y1*100)+'%';b.style.left=(p.x2*100)+'%';b.style.top=(p.y2*100)+'%';a.style.background=ca;b.style.background=cb;const dx=p.x2-p.x1,dy=p.y2-p.y1,ang=Math.atan2(dy,dx)*180/Math.PI,len=Math.sqrt(dx*dx+dy*dy)*100;ln.style.left=(p.x1*100)+'%';ln.style.top=(p.y1*100)+'%';ln.style.width=len+'%';ln.style.transform='rotate('+ang+'deg)';box.style.background=`linear-gradient(${+($('#bgGradientAngle')?.value??135)}deg,${ca}aa,${cb}88),var(--r6-input)`;}
function setGradientHandle(which,x,y){x=Math.max(.02,Math.min(.98,x));y=Math.max(.02,Math.min(.98,y));const X=$('#bgGradientX'+which),Y=$('#bgGradientY'+which);if(X)X.value=x.toFixed(4);if(Y)Y.value=y.toFixed(4);const p=gradientCoords(),dx=p.x2-p.x1,dy=p.y2-p.y1,angle=(Math.atan2(dy,dx)*180/Math.PI+360)%360,mx=(p.x1+p.x2)/2-.5,my=(p.y1+p.y2)/2-.5,balance=Math.max(-100,Math.min(100,Math.round((mx+my)*100)));if($('#bgGradientAngle'))$('#bgGradientAngle').value=Math.round(angle);if($('#bgGradientBalance'))$('#bgGradientBalance').value=balance;updateLiquidOutputs();queueBgPreview();}
function gradientEndpoints(degrees=135,balance=0){
 const angle=degrees*Math.PI/180,offset=balance/100*.18;
 const dx=Math.cos(angle)*.34,dy=Math.sin(angle)*.34,center=.5+offset;
 const clamp=value=>Number(Math.max(.02,Math.min(.98,value)).toFixed(4));
 return {gradientX1:clamp(center-dx),gradientY1:clamp(center-dy),gradientX2:clamp(center+dx),gradientY2:clamp(center+dy)};
}
function setGradientHandlesFromAngle(){
 const ends=gradientEndpoints(+($('#bgGradientAngle')?.value??135),+($('#bgGradientBalance')?.value||0));
 for(const [key,value] of Object.entries(ends)){
  const input=$('#bg'+key[0].toUpperCase()+key.slice(1));if(input)input.value=value;
 }
 renderGradientHandles();
}
function bindGradientHandles(){
 const box=$('#bgGradientSurface');if(!box)return;
 function bind(el,which){
  if(!el)return;
  el.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   e.preventDefault();
   const rect=box.getBoundingClientRect();
   const before=gradientCoords();
   const priorAngle=$('#bgGradientAngle').value,priorBalance=$('#bgGradientBalance').value;
   el.setPointerCapture?.(e.pointerId);
   const move=ev=>{if(ev.pointerId===e.pointerId)setGradientHandle(which,(ev.clientX-rect.left)/Math.max(1,rect.width),(ev.clientY-rect.top)/Math.max(1,rect.height));};
   function finish(ev){
    if(ev.pointerId!==e.pointerId)return;
    el.removeEventListener('pointermove',move);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])el.removeEventListener(type,finish);
    if(ev.type==='pointercancel'){
     for(const [key,value]of Object.entries(before))$('#bgGradient'+key.toUpperCase()).value=value;
     $('#bgGradientAngle').value=priorAngle;$('#bgGradientBalance').value=priorBalance;
     updateLiquidOutputs();queueBgPreview();
    }else bgChanged();
   }
   move(e);
   el.addEventListener('pointermove',move);
   for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,finish);
  });
 }
 bind($('#bgGradientHandleA'),1);bind($('#bgGradientHandleB'),2);
 for(const id of ['bgGradientAngle','bgGradientBalance'])$('#'+id)?.addEventListener('change',setGradientHandlesFromAngle);
 renderGradientHandles();
}
$$('[data-bg-mode]').forEach(el=>el.addEventListener('click',()=>{if(el.dataset.bgMode==='aeGlass'){ $('#bgStyle').value='aeGlass';$('#bgEngine').value='native';$('#bgEnabled').checked=true;updateBgEngineStatus();bgChanged();return;}const preset={solid:'solid-clean',liquid:'apple-liquid',textGlow:'text-glow'}[el.dataset.bgMode];applyBgPreset(preset);}));
function updateBgEngineStatus(){
  const chosen=$('#bgStyle')?.value||'solid',stored=$('#bgScope').value==='selected'&&S.current()?S.bgFor(S.current()):S.settings.bg;syncBackgroundModel(stored);$('#aeGlassControls').hidden=chosen!=='aeGlass'&&chosen!=='liquid'&&!stored.aeOptics;
  $$('[data-bg-mode]').forEach(el=>{const active=el.dataset.bgMode===$('#bgStyle')?.value;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});
  const e=$('#bgEngine')?.value||'auto',x=$('#bgEngineStatus');if(!x)return;
  const style=$('#bgStyle')?.value||'solid',liquid=style==='liquid';x.textContent=style==='cosmic'||style==='glassary'?style+' روی Shape دنبال‌کنندهٔ اندازهٔ متن اجرا می‌شود.':style==='aeGlass'?'AE Glass روی همان Shape دنبال‌کنندهٔ متن اجرا می‌شود.':style==='textGlow'?'هالهٔ نور دور متن؛ بدون باکس بک‌گراند.':(liquid?'شیشه با لبهٔ روشن، بازتاب نرم و محوشدگی ویدیوی پشت متن.':(e==='textbox2'?'TextBox 2 روی همان Text Layer اعمال می‌شود.':(e==='native'?'GHAF Native فعال است؛ Helperها Shy و مخفی‌اند و متن را دنبال می‌کنند.':'Auto: اول TextBox 2؛ اگر پیدا نشود GHAF Native اجرا می‌شود.')));
}
let bgPreviewFrame;
function queueBgPreview(){
 if(bgPreviewFrame!=null)return;
 bgPreviewFrame=requestAnimationFrame(()=>{bgPreviewFrame=null;refreshBgPreview(bgFromUI());});
}
const bgMotionInputs={bgAEOptics:'aeOptics',bgMotionIndependent:'independentMotion',bgOutMotion:'outPreset',bgOutDuration:'outDur',bgAlwaysVisible:'alwaysVisible',bgFollowTyping:'followTyping',bgMotion:'motion',bgMotionDelay:'motionDelay',bgMotionDur:'motionDur'};
function bgChanged(preset,motionInput){const b=bgFromUI();const scope=$('#bgScope').value;if(motionInput){const key=bgMotionInputs[motionInput];S.editBg(scope,prior=>{prior[key]=b[key];if(motionInput==='bgMotion')prior.motion81=null;if(motionInput==='bgOutMotion'&&prior.motion81)delete prior.motion81.outPreset;return prior;});}else S.setBg(scope,b,{preserveVendor:true});if(bgPreviewFrame!=null){cancelAnimationFrame(bgPreviewFrame);bgPreviewFrame=null;}refreshBgPreview(b);if(motionInput==='bgAEOptics'){updateBgEngineStatus();window.VarnaReflowUI67?.queueOutput(scope);}window.VarnaReflowUI67?.animate();schedulePreview();}
['bgRoundMode','bgMotionIndependent','bgOutMotion','bgOutDuration','bgAlwaysVisible','bgFollowTyping','bgOffsetX','bgOffsetY','bgAEOptics','aeLightAngle','aeLightIntensity','aeRefraction','aeDepth','aeDispersion','aeFrost','aeSplay','aeMagnify','aeEffectScale','aeRimScale','bgRoughness','bgSpecular','bgEnabled','bgEngine','bgColor','bgOpacity','bgPadding','bgRound','bgBorderOpacity','bgHighlightOpacity','bgShadowOpacity','bgGlassBlur','bgGlassSaturation','bgGradientEnabled','bgGradientColor2','bgGradientAngle','bgGradientBalance','bgRimGradient','bgRimColor1','bgRimColor2','bgRimAngle','bgRimBalance','bgBorderWidth','bgEdgeDepth','bgLensing','bgEdgeWave','bgGlowEnabled','bgGlowIntensity','bgGlowRadius','bgGlowColor','bgMotion','bgMotionDelay','bgMotionDur'].forEach(id=>{const el=$('#'+id);if(!el)return;el.addEventListener('change',()=>{if(['bgGradientAngle','bgGradientBalance'].includes(id))setGradientHandlesFromAngle();updateLiquidOutputs();bgChanged(false,Object.prototype.hasOwnProperty.call(bgMotionInputs,id)?id:null);});if(el.type==='range'||el.type==='color')el.addEventListener('input',()=>{if(['bgGradientAngle','bgGradientBalance'].includes(id))setGradientHandlesFromAngle();updateLiquidOutputs();queueBgPreview();});});
$('#bgModelHead')?.addEventListener('change',e=>{const mode=e.target.value;if(e.target.hasAttribute('data-native-models')||['cosmic','glassary','orb'].includes(mode))return;const cfg=bgFromUI();cfg.vendorEffects=(cfg.vendorEffects||[]).filter(x=>!['cosmic','glassary'].includes(x.effect));S.setBg($('#bgScope').value,cfg);if(mode==='aeGlass'){$('#bgStyle').value='aeGlass';$('#bgEngine').value='native';$('#bgEnabled').checked=true;updateBgEngineStatus();bgChanged();}else applyBgPreset({liquid:'apple-liquid',solid:'solid-clean',textGlow:'text-glow'}[mode]);});
$('#bgStyle')?.addEventListener('change',()=>{if(['liquid','aeGlass','textGlow'].includes($('#bgStyle').value)){if($('#bgStyle').value==='liquid'&&+$('#bgOpacity').value>=55)$('#bgOpacity').value=26;$('#bgEngine').value='native';if($('#bgStyle').value==='liquid'&&+$('#bgGlassBlur').value<=0)$('#bgGlassBlur').value=22;}updateBgEngineStatus();bgChanged();});
$('#bgRoundMode').addEventListener('change',()=>{$('#bgRound').disabled=$('#bgRoundMode').value==='capsule';});
$('#bgScope').addEventListener('change',()=>loadBgUI($('#bgScope').value==='selected'&&S.current()?S.bgFor(S.current()):S.settings.bg));
$('#btnCheckTextBox').addEventListener('click',async()=>{try{const x=await host('detectTextBox2');$('#textBoxStatus').textContent=x.installed?'TextBox 2 آماده است — در Auto از Helper Native استفاده نمی‌شود':'TextBox 2 پیدا نشد — Auto به GHAF Native می‌رود';toast(x.installed?'TextBox 2 آماده است':'TextBox 2 پیدا نشد',x.installed?'success':'error');}catch(e){toast(e.message,'error');}});$('#btnPreviewBg').addEventListener('click',()=>{if(!$('#livePreview').checked){setLivePreviewEnabled(true);}schedulePreview(true);});
async function refreshCaptionBatches(groups,updateMotion=false,graph=groups){
 if(B.outputBusy)throw Error('پس از پایان ساخت خروجی دوباره اجرا کن.');
 const batchSize=12;
 if(groups.length<=batchSize||graph.some(g=>g.bg?.reflow67?.enabled))return B.call('refreshCaptionStyles',{groups,allGroups67:graph,updateMotion},{timeout:180000});

 const comp=await host('getActiveCompInfo');
 if(comp.id==null)throw Error('کامپوزیشن فعال پیدا نشد.');
 let updated=0,skipped=0;
 try{
  for(let i=0;i<groups.length;i+=batchSize){
   if(B.outputBusy)throw Error('ساخت خروجی شروع شد.');
   const result=await B.call('refreshCaptionStyles',{groups:groups.slice(i,i+batchSize),allGroups67:graph,updateMotion,compId:comp.id},{timeout:180000});
   updated+=Number(result.updated)||0;skipped+=Number(result.skipped)||0;
   if(i+batchSize<groups.length)await new Promise(resolve=>setTimeout(resolve,30));
  }
 }catch(e){if(updated)throw Error(updated+' لایه به‌روز شد؛ ادامه متوقف شد: '+e.message);throw e;}
 return {updated,skipped};
}
$('#btnUpdateCaptions')?.addEventListener('click',async()=>{
 const btn=$('#btnUpdateCaptions');btn.disabled=true;
 try{
  const groups=S.exportGroups(),scope=$('#bgScope').value;
  const chosen=scope==='selected'&&S.current()?groups.filter(g=>g.id===S.current().id):groups;
  if(!chosen.length)throw Error('کپشنی برای به‌روزرسانی پیدا نشد');
  const result=await refreshCaptionBatches(chosen,false,groups);
  toast(result.updated+' کپشن ساخته‌شده به‌روزرسانی شد','success');schedulePreview();
 }catch(e){toast('به‌روزرسانی: '+e.message,'error');}finally{btn.disabled=false;}
});

// Safe zone — exact geometry from the user-provided Safest Zone v1.0.1 preset data
function safePresetByKey(key){return safePresets.find(p=>p.key===key)||safePresets[0]||null;}
function safeUiPreset(){const base=safePresetByKey($('#safePresetSelect').value);if(!base)return null;const v=id=>+$('#safeMargin'+id).value;const m={left:v('Left'),right:v('Right'),top:v('Top'),bottom:v('Bottom')};const w=+$('#safeWidth').value,h=+$('#safeHeight').value;const q=window.VarnaSafe.resolve(base,{width:w,height:h,margins:m,mode:$('#safeGeometryMode')?.value||'reference'});return window.VarnaSafeCalibration?.geometry(q)||q;}
function persistSafeUi(){const preset=safeUiPreset();if(!preset)return;S.settings.safe.manual={width:preset.width,height:preset.height,margins:window.VarnaSafe.margins(preset),mode:$('#safeGeometryMode')?.value||'reference'};S.saveSettings();renderSafeMini(preset);}
function largestInnerRect(p){
  if(!p)return null;let best=null,bestArea=-1;
  (p.customPaths||[]).forEach(op=>{
    if(+op.mode!==3)return;
    (op.paths||[]).slice(1).forEach(path=>{
      const vs=path.vertices||[];if(!vs.length)return;
      const xs=vs.map(v=>+v[0]),ys=vs.map(v=>+v[1]);
      const r={x1:Math.min(...xs),y1:Math.min(...ys),x2:Math.max(...xs),y2:Math.max(...ys)};
      const a=(r.x2-r.x1)*(r.y2-r.y1);if(a>bestArea){bestArea=a;best=r;}
    });
  });return best;
}
let safeAvatarCache={path:'',data:''};
function safeSocialFromUI(){return {layout:window.VarnaSafeCalibration?.current(),platform:$('#safeSocialPlatform')?.value||'auto',name:$('#safeSocialName')?.value||'Varna Studio',handle:$('#safeSocialHandle')?.value||'varna.studio',caption:$('#safeSocialCaption')?.value||'Create with Varna',likes:$('#safeSocialLikes')?.value||'1.2K',comments:$('#safeSocialComments')?.value||'86',shares:$('#safeSocialShares')?.value||'24',verified:$('#safeSocialVerified')?.checked!==false,opacity:+($('#safeSocialOpacity')?.value??35),avatarPath:S.settings.safe.social?.avatarPath||''};}
function safeAssetData(file){try{if(!window.require||!file)return '';const fs=window.require('fs');if(!fs.existsSync(file))return '';const type=/\.jpe?g$/i.test(file)?'image/jpeg':'image/png';return 'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');}catch(e){log('Safe guide image: '+e.message);return '';}}
function socialSVG(p,sample){const o=safeSocialFromUI(),file=o.avatarPath||extensionFile('assets/safe-guides/varna-social-cover.png');if(safeAvatarCache.path!==file)safeAvatarCache={path:file,data:safeAssetData(file)};o.avatar=safeAvatarCache.data;const contentFile=extensionFile(p.width>p.height?'assets/safe-guides/varna-social-wide.png':'assets/safe-guides/varna-social-cover.png');o.content=sample?(contentFile===file?safeAvatarCache.data:safeAssetData(contentFile)):'';o.sample=sample;o.layout=window.VarnaSafeCalibration?.current();o.referenceImage=sample?window.VarnaSafeCalibration?.referenceData():'';o.showReference=sample&&$('#safeReferenceVisible')?.checked;o.referenceOpacity=+($('#safeReferenceOpacity')?.value??35);o.showChrome=$('#safeShowChrome')?.checked!==false;o.maskOpacity=+($('#safeOverlayOpacity')?.value??22);o.maskColor=$('#safeOverlayColor')?.value||'#000000';return window.VarnaSocialGuide.svg(p,o);}
function renderSafeMini(p){if(!p)return;const model=window.VarnaSocialGuide,profile=model?.profiles[$('#safeSocialPlatform')?.value==='auto'?model.detect(p):$('#safeSocialPlatform')?.value],kind=profile?.kind;for(const id of ['safeSocialLikes','safeSocialComments','safeSocialShares'])if($('#'+id))$('#'+id).disabled=kind==='story'||kind==='tv';for(const id of ['safeSocialVerified','safeSocialAvatar','safeSocialDefaultAvatar'])if($('#'+id))$('#'+id).disabled=kind==='tv';const hostEl=$('#safeMiniPreview');if(!hostEl||!p||!window.VarnaSocialGuide)return;hostEl.innerHTML='<div class="safe-mini-canvas social-guide-canvas" style="aspect-ratio:'+p.width+'/'+p.height+'">'+socialSVG(p,$('#safeSocialSample')?.checked!==false)+'</div>';}
async function saveSafeGuidePNG(p){if(!window.require)throw Error('ذخیرهٔ راهنمای تصویری باید داخل After Effects انجام شود.');const svg=socialSVG(p,false),nr=window.require,fs=nr('fs'),path=nr('path'),os=nr('os'),crypto=nr('crypto'),folder=path.join(nr('process').env.LOCALAPPDATA||os.homedir(),'VarnaMotionStudio','Guides'),name='varna-guide-'+crypto.createHash('sha256').update(svg).digest('hex').slice(0,24)+'.png',file=path.join(folder,name);if(fs.existsSync(file)&&fs.statSync(file).size>100)return file;const canvas=document.createElement('canvas'),scale=Math.min(1,2048/Math.max(p.width,p.height));canvas.width=Math.max(1,Math.round(p.width*scale));canvas.height=Math.max(1,Math.round(p.height*scale));await new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));let done=false;const timer=setTimeout(()=>finish(Error('رندر تصویر سیف‌زون کامل نشد.')),10000);function finish(error){if(done)return;done=true;clearTimeout(timer);URL.revokeObjectURL(url);error?reject(error):resolve();}img.onload=()=>{try{canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);finish();}catch(e){finish(e);}};img.onerror=()=>finish(Error('تصویر راهنمای سیف‌زون بارگذاری نشد.'));img.src=url;});const data=canvas.toDataURL('image/png').split(',')[1];if(!data)throw Error('فایل PNG سیف‌زون ساخته نشد.');fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(file,nr('buffer').Buffer.from(data,'base64'));return file;}
function loadSafeSocial(){const o=S.settings.safe.social||{};for(const [key,id]of Object.entries({platform:'safeSocialPlatform',name:'safeSocialName',handle:'safeSocialHandle',caption:'safeSocialCaption',likes:'safeSocialLikes',comments:'safeSocialComments',shares:'safeSocialShares',opacity:'safeSocialOpacity'}))if(o[key]!=null&&$('#'+id))$('#'+id).value=o[key];if($('#safeSocialVerified'))$('#safeSocialVerified').checked=o.verified!==false;safeAvatarCache={path:'',data:''};}
['safeSocialPlatform','safeSocialName','safeSocialHandle','safeSocialCaption','safeSocialLikes','safeSocialComments','safeSocialShares','safeSocialOpacity','safeSocialVerified','safeSocialSample'].forEach(id=>$('#'+id)?.addEventListener('input',()=>{S.settings.safe.social=safeSocialFromUI();S.saveSettings();renderSafeMini(safeUiPreset());scheduleProjectStateSave();}));
$('#safeSocialAvatar')?.addEventListener('click',()=>{const file=B.chooseFile('تصویر پروفایل صفحه',['png','jpg','jpeg']);if(!file)return;S.settings.safe.social=Object.assign(safeSocialFromUI(),{avatarPath:file});S.saveSettings();safeAvatarCache={path:'',data:''};renderSafeMini(safeUiPreset());});
$('#safeSocialDefaultAvatar')?.addEventListener('click',()=>{S.settings.safe.social=Object.assign(safeSocialFromUI(),{avatarPath:''});S.saveSettings();safeAvatarCache={path:'',data:''};renderSafeMini(safeUiPreset());});
function loadSafePreset(key){
  const p=safePresetByKey(key);if(!p)return;
  S.settings.safe.presetKey=p.key;S.saveSettings();
  $('#safePresetSelect').value=p.key;$('#safePresetName').textContent=p.name;
  const saved=S.settings.safe.manual,restore=saved&&S.settings.safe.manualKey===p.key;if($('#safeGeometryMode'))$('#safeGeometryMode').value=restore?saved.mode||'reference':'reference';const m=restore&&saved.mode==='manual'?saved.margins:window.VarnaSafe.margins(p);$('#safeWidth').value=restore?saved.width:p.width;$('#safeHeight').value=restore?saved.height:p.height;['Left','Right','Top','Bottom'].forEach(k=>$('#safeMargin'+k).value=m[k.toLowerCase()]);
  $('#safePresetInfo').textContent=`${p.width}×${p.height}  •  ${p.ratio}`+(p.note?'  •  '+p.note:'');
  renderSafeMini(restore?safeUiPreset():p);
  // Keep smart text grouping reasonably conservative using the largest inner safe rectangle.
  const r=window.VarnaSafe.inner(p);
  if(r&&S.source){
    S.settings.safe.left=r.x1;S.settings.safe.right=p.width-r.x2;S.settings.safe.top=r.y1;S.settings.safe.bottom=p.height-r.y2;
    S.settings.safe.width=p.width;S.settings.safe.height=p.height;
  }
}
function initSafePresetUI(){
  const sel=$('#safePresetSelect');if(!sel)return;sel.innerHTML='';
  safePresets.forEach(p=>{const o=document.createElement('option');o.value=p.key;o.textContent=p.name;sel.appendChild(o);});
  const wanted=S.settings.safe.presetKey||'Meta / InstagramREELS916';
  loadSafePreset(safePresetByKey(wanted)?.key||safePresets[0]?.key);
}
$('#safePresetSelect')?.addEventListener('change',e=>{S.settings.safe.active=false;loadSafePreset(e.target.value);});
['safeOverlayColor','safeOverlayOpacity','safeShowChrome'].forEach(id=>$('#'+id)?.addEventListener('input',()=>renderSafeMini(safeUiPreset())));
['safeGeometryMode','safeWidth','safeHeight','safeMarginLeft','safeMarginRight','safeMarginTop','safeMarginBottom'].forEach(id=>$('#'+id)?.addEventListener('change',()=>{try{S.settings.safe.manualKey=$('#safePresetSelect').value;persistSafeUi();}catch(e){toast(e.message,'error');loadSafePreset($('#safePresetSelect').value);}}));
$('#btnApplySafe').addEventListener('click',async()=>{
  const preset=safeUiPreset();if(!preset){toast('Preset پیدا نشد','error');return;}if(!window.VarnaSafe.inner(preset)){toast('ناحیهٔ امن خالی است؛ حاشیه‌ها یا حریم دکمه‌ها را اصلاح کن.','error');return;}
  const p={preset:preset,overlayColor:$('#safeOverlayColor').value,overlayOpacity:+$('#safeOverlayOpacity').value,guideLayer:$('#safeGuideLayer').checked,lockLayer:$('#safeLockLayer').checked,resize:$('#safeResize').checked,showChrome:$('#safeShowChrome').checked,chrome:window.VarnaSafe.chrome(preset)};
  const nextSafe={appliedGeometry:preset,presetKey:preset.key,manualKey:preset.key,manual:{width:preset.width,height:preset.height,margins:window.VarnaSafe.margins(preset),mode:$('#safeGeometryMode')?.value||'reference'},active:true,enforceText:$('#safeEnforceText').checked,showChrome:p.showChrome,overlayColor:p.overlayColor,overlayOpacity:p.overlayOpacity,guideLayer:p.guideLayer,lockLayer:p.lockLayer,resize:p.resize,social:safeSocialFromUI()};
  try{p.socialGuidePath=await saveSafeGuidePNG(preset);p.visible=$('#safeVisible').checked;await host('createSafeZone',p);Object.assign(S.settings.safe,nextSafe);S.saveSettings();scheduleProjectStateSave();$('#safeSocialStatus').textContent='راهنمای تصویری روی Composition اعمال شد.';toast('سیف‌زون و رابط صفحه به‌روز شدند','success');projectStageCommitted87('safe');}catch(e){toast(e.message,'error');}
});
$('#btnRemoveSafe').addEventListener('click',()=>host('removeSafeZone').then(()=>{S.settings.safe.active=false;S.saveSettings();toast('Safe Zone حذف شد','success');}).catch(e=>toast(e.message,'error')));
$('#safeEnforceText')?.addEventListener('change',e=>{S.settings.safe.enforceText=e.target.checked;S.saveSettings();});
$('#safeVisible')?.addEventListener('change',e=>{S.settings.safe.visible=e.target.checked;S.saveSettings();host('setSafeZoneVisible',{visible:e.target.checked}).catch(err=>toast(err.message,'error'));});

function updateLocalEngineBadge(){const run=N.localAIStatus?.()||{};if($('#activeLocalRole'))$('#activeLocalRole').textContent=run.running?(run.role||'فعال'):'هیچ';if($('#activeLocalModel'))$('#activeLocalModel').textContent=run.running?(String(run.model||'').split(/[\\/]/).pop()||'varna-local'):'در زمان نیاز خودکار بارگذاری می‌شود.';}
function checkLocalRoles(showToast=true){saveLocalAIControls();const r=N.checkLocalRoles?N.checkLocalRoles(S.settings.localAI):null;if(!r)return null;S.settings.localAI=Object.assign({},S.settings.localAI,r.paths||{});S.settings.vision.model=S.settings.localAI.visionModel||'';S.saveSettings();const ready=r.ready||{},parts=[['Runtime',ready.runtime],['Type',ready.type||ready.text],['Text',ready.text],['Translator',ready.translator],['Vision',ready.vision],['mmproj',ready.mmproj]];if($('#localAIStatus'))$('#localAIStatus').textContent=parts.map(x=>(x[1]?'✓ ':'✗ ')+x[0]).join(' · ');if($('#visionCentralStatus'))$('#visionCentralStatus').textContent='Vision: '+(S.settings.localAI.visionModel||'پیدا نشد')+(ready.mmproj?' · mmproj OK':' · mmproj پیدا نشد');updateSfxVisionStatus();if(showToast)toast(parts.every(x=>x[1]||x[0]==='Type')?'همه مسیرهای اصلی آماده‌اند':'بعضی مسیرها نیاز به اصلاح دارند',parts.every(x=>x[1]||x[0]==='Type')?'success':'error');return r;}
$('#btnCheckLocalRoles')?.addEventListener('click',()=>checkLocalRoles(true));
$('#btnTestTextModel')?.addEventListener('click',async()=>{saveLocalAIControls();try{$('#localAIStatus').textContent='در حال تست مدل اصلاح متن…';const ans=await N.chatRole('text',S.settings.localAI,[{role:'system',content:'Reply with OK only.'},{role:'user',content:'test'}],0,msg=>$('#localAIStatus').textContent=msg);$('#localAIStatus').textContent='مدل اصلاح متن آماده است: '+String(ans).slice(0,40);updateLocalEngineBadge();toast('مدل اصلاح متن آماده است','success');}catch(e){$('#localAIStatus').textContent=e.message;toast(e.message,'error');}});
$('#btnTestVisionModel')?.addEventListener('click',async()=>{saveLocalAIControls();try{$('#localAIStatus').textContent='در حال بارگذاری Vision…';await N.prepareLocalRole('vision',S.settings.localAI,msg=>$('#localAIStatus').textContent=msg);$('#localAIStatus').textContent='Vision آماده است.';updateLocalEngineBadge();toast('Vision آماده است','success');}catch(e){$('#localAIStatus').textContent=e.message;toast(e.message,'error');}});

// AI review
$('#aiPreset').addEventListener('change',()=>{$('#aiPrompt').value=aiPrompts[$('#aiPreset').value]||'';});
$('#btnDetectLm').addEventListener('click',async()=>{status('بررسی مدل اصلاح متن');try{saveLocalAIControls();await N.prepareLocalRole('text',S.settings.localAI,msg=>status(msg));updateLocalEngineBadge();toast('مدل اصلاح متن آماده است','success');}catch(e){toast(e.message,'error');}finally{status('آماده');}});
async function runAISuggestions(selectedOnly,customInstruction){
  saveLocalAIControls();checkLocalRoles(false);
  const gs=selectedOnly?[S.current()].filter(Boolean):S.groups;
  if(!gs.length)return;
  const mode=$('#correctionMemoryMode')?.value||'auto';
  const memory=N.loadCorrectionMemory?N.loadCorrectionMemory():{items:[]};
  if(mode!=='off'&&memory.items?.length)applyMemoryToTranscript({undo:false});
  const payload=gs.map(g=>({id:g.id,text:S.text(g)}));
  const instruction=customInstruction||$('#aiPrompt').value.trim()||aiPrompts[$('#aiPreset').value]||aiPrompts.spelling;
  const memoryHint=mode!=='off'&&memory.items?.length?'\nخود واژه، همسایه‌های آن و املای نزدیک را برای پیشنهاد بررسی کن؛ تغییر فقط پس از تأیید کاربر قطعی می‌شود.': '';
  status('مدل در حال بررسی متن‌ها');
  try{
    S.pendingAI=await N.suggestCorrections(payload,{localAI:S.settings.localAI,instruction:instruction+memoryHint},{onProgress:(i,n)=>status(`اصلاح ${i} از ${n}`),onStatus:msg=>status(msg)});
    pendingIndex=S.pendingAI.length?0:-1;
    renderPending();
    toast(S.pendingAI.length?S.pendingAI.length+' پیشنهاد آماده بررسی است':'مدل تغییری پیشنهاد نکرد',S.pendingAI.length?'success':'');
    openPage('ai');
  }catch(e){toast(e.message,'error');}
  finally{status('آماده');}
}
$('#btnAiSelected').addEventListener('click',()=>runAISuggestions(true));$('#btnAiAll').addEventListener('click',()=>runAISuggestions(false));
function renderPending(){const b=$('#pendingList');b.innerHTML='';$('#pendingCount').textContent=S.pendingAI.length+' مورد';S.pendingAI.forEach((p,i)=>{const el=document.createElement('button');el.className='pending-item'+(i===pendingIndex?' active':'');el.innerHTML=`<b>کپشن ${S.groupIndex(p.groupId)+1}</b><span>${esc(p.original)} → ${esc(p.suggestion)}</span>`;el.addEventListener('click',()=>{pendingIndex=i;renderPending();});b.appendChild(el);});const p=S.pendingAI[pendingIndex];$('#aiOriginal').value=p?.original||'';$('#aiSuggestion').value=p?.suggestion||'';}
function correctionTokenNorm(x){return String(x||'').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ـ‌]/g,'').replace(/^[«(\[{"']+|[،؛:,.!?؟…»\)\]}"']+$/g,'').toLowerCase();}
const correctionRiskySingles=new Set(['و','یا','به','از','در','که','را','با','تا','من','تو','او','ما','این','آن','هم','یک']);
function correctionAutoSafePair(wrong,right){return C.safeAuto(wrong,right,'token');}
function correctionPairs(original,corrected){
  const a=String(original||'').trim().split(/\s+/).filter(Boolean),b=String(corrected||'').trim().split(/\s+/).filter(Boolean),pairs=[];if(!a.length||!b.length)return pairs;
  // Equal token counts are learned word-by-word. Very short/common words are retained as
  // manual-only memory so a one-off edit such as «و» -> «9» can never rewrite the transcript.
  if(a.length===b.length){
    for(let k=0;k<a.length;k++)if(correctionTokenNorm(a[k])!==correctionTokenNorm(b[k])){
      pairs.push({wrong:a[k],right:b[k],mode:'token',autoApply:false});
      if(k>0&&k<a.length-1&&correctionTokenNorm(a[k-1])===correctionTokenNorm(b[k-1])&&correctionTokenNorm(a[k+1])===correctionTokenNorm(b[k+1])){
        const wrong=[a[k-1],a[k],a[k+1]].join(' '),right=[a[k-1],b[k],a[k+1]].join(' ');
        if(!/[،؛.!?؟]$/.test(a[k-1])&&C.safeAuto(wrong,right,'context'))pairs.push({wrong,right,canonical:b[k],mode:'context',autoApply:true});
      }
    }
    return pairs;
  }
  const n=a.length,m=b.length,lcs=Array.from({length:n+1},()=>Array(m+1).fill(0));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)lcs[i][j]=correctionTokenNorm(a[i])===correctionTokenNorm(b[j])?1+lcs[i+1][j+1]:Math.max(lcs[i+1][j],lcs[i][j+1]);
  let i=0,j=0,wrong=[],right=[],lastMatchA=-1;
  const flush=(nextA)=>{
    let w=wrong.join(' ').trim(),r=right.join(' ').trim();if(!w&&!r){wrong=[];right=[];return;}
    // Insertions and one->many/many->one edits must be contextual. Use unchanged
    // neighbours as anchors instead of teaching a dangerous global replacement.
    const left=lastMatchA>=0?a[lastMatchA]:null,next=nextA<n?a[nextA]:null;
    {
      let cw=w,cr=r,anchors=0;
      if(left){cw=(left+(cw?' '+cw:''));cr=(left+(cr?' '+cr:''));anchors++;}
      if(next){cw=(cw?cw+' ':'')+next;cr=(cr?cr+' ':'')+next;anchors++;}
      if(cw&&cr&&correctionTokenNorm(cw)!==correctionTokenNorm(cr))pairs.push({wrong:cw,right:cr,mode:anchors>=2?'context':'manual',autoApply:anchors>=2&&C.safeAuto(cw,cr,'context'),canonical:r});
    }
    wrong=[];right=[];
  };
  while(i<n||j<m){if(i<n&&j<m&&correctionTokenNorm(a[i])===correctionTokenNorm(b[j])){flush(i);lastMatchA=i;i++;j++;continue;}if(j<m&&(i===n||lcs[i][j+1]>=lcs[i+1][j]))right.push(b[j++]);else if(i<n)wrong.push(a[i++]);}
  flush(i);for(const mark of C.diffMarks(original,corrected))if(mark.from&&mark.to&&!pairs.some(x=>C.phrase(x.wrong)===C.phrase(mark.from)&&C.phrase(x.right)===C.phrase(mark.to)))pairs.push({wrong:mark.from,right:mark.to,mode:'token',autoApply:false});return pairs.filter(x=>String(x.wrong).split(/\s+/).length<=10&&String(x.right).split(/\s+/).length<=12);
}
function correctionDb(){if(N.effectiveCorrectionMemory||N.loadCorrectionMemory)return N.effectiveCorrectionMemory?.()||N.loadCorrectionMemory?.()||{items:[]};try{return C.database(JSON.parse(localStorage.getItem('VARNA_SHARED_CORRECTIONS56')||'{}'));}catch(e){return {items:[]};}}
function applyMemoryToTranscript(options){
 options=options||{};const db=options.db||correctionDb(),list=[];
 for(const g of S.groups){const sourceText=S.text(g);for(const a of C.reviewMatches(sourceText,db,{protectedPhrases:S.projectBrain?.entityLocks||[],excluded:g.correctionExclusions||[]}))list.push({...a,groupId:g.id,sourceText,textStart:a.start,textEnd:a.end,start:S.groupStart(g),end:S.groupEnd(g)});}
 renderMemoryAmbiguities(list);if($('#correctionMemoryLastApplied'))$('#correctionMemoryLastApplied').textContent=list.length+' مورد برای بررسی';return {hits:0,captions:0,proposals:list.length};
}
function learnApprovedCorrection(original,corrected){const pairs=correctionPairs(original,corrected);if(!pairs.length)return;const remember=$('#correctionLearnEnabled')?.checked!==false&&!!N.learnCorrectionPairs;if(remember)N.learnCorrectionPairs(pairs);if($('#correctionMemoryMode')?.value!=='off'&&$('#correctionApplyAll')?.checked!==false)applyMemoryToTranscript({undo:false,db:remember?correctionDb():C.learn({},pairs)});renderCorrectionMemory();}
let manualCorrectionSnapshot=null,manualCorrectionTimer=null,manualCorrectionBaseline=new Map();
function beginManualCorrectionLearning(){const g=S.current();if(g){S.pushUndo();manualCorrectionSnapshot={groupId:g.id,text:S.text(g)};manualCorrectionBaseline.set(g.id,S.text(g));}}
function commitManualCorrectionLearning(opts){opts=opts||{};clearTimeout(manualCorrectionTimer);const snap=manualCorrectionSnapshot;if(!snap)return 0;manualCorrectionSnapshot=null;const g=S.group(snap.groupId);if(!g)return 0;const final=S.text(g);if(final===snap.text)return 0;S.setTextAnchored(g.id,final);recordCorrectionMarks(g,snap.text,final);learnApprovedCorrection(snap.text,final);manualCorrectionBaseline.set(g.id,S.text(g));if(!opts.silent){renderAll();schedulePreview(true);}return 1;}
function scheduleAutomaticCorrectionLearning(){/* Commit on blur, change or explicit apply, never while a word is half typed. */}
function learnCurrentTranscriptCorrections(){
  if(!N.learnCorrectionPairs||!S.baselineWords?.length)return 0;const base=new Map(S.baselineWords.map(w=>[w.id,String(w.text||'')])),pairs=[];
  S.groups.filter(g=>!g.manual).forEach(g=>{const original=(g.wordIds||[]).map(id=>base.get(id)||'').filter(Boolean).join(' ').replace(/\s+/g,' ').trim(),current=S.text(g).replace(/\s+/g,' ').trim();if(original&&current&&original!==current)pairs.push(...correctionPairs(original,current));});
  const seen=new Set(),unique=pairs.filter(p=>{const k=correctionTokenNorm(p.wrong)+'→'+correctionTokenNorm(p.right);if(!k||seen.has(k))return false;seen.add(k);return true;});if(unique.length)N.learnCorrectionPairs(unique);renderCorrectionMemory();return unique.length;
}
['reviewText','globalCaptionText'].forEach(id=>{$('#'+id)?.addEventListener('focus',beginManualCorrectionLearning);$('#'+id)?.addEventListener('blur',()=>commitManualCorrectionLearning());$('#'+id)?.addEventListener('change',commitManualCorrectionLearning);});
$('#globalCaptionText')?.addEventListener('input',()=>scheduleAutomaticCorrectionLearning());
$('#btnLearnCurrentCorrections')?.addEventListener('click',()=>{commitManualCorrectionLearning();const n=learnCurrentTranscriptCorrections();if($('#correctionMemoryLastApplied'))$('#correctionMemoryLastApplied').textContent=n?`${n} اصلاح فعلی به حافظه اضافه شد`:'اصلاح جدیدی برای یادگیری پیدا نشد';toast(n?`${n} اصلاح در حافظه دائمی ذخیره شد`:'اصلاح جدیدی پیدا نشد',n?'success':'');});
$('#btnApproveOne').addEventListener('click',()=>{const p=S.pendingAI[pendingIndex];if(!p)return;if(!S.group(p.groupId)||S.text(S.group(p.groupId))!==p.original){toast('این کپشن تغییر کرده؛ پیشنهادها را دوباره بساز','error');return;}const final=$('#aiSuggestion').value.trim()||p.suggestion;S.pushUndo();(S.setTextAnchored||S.setText)(p.groupId,final);recordCorrectionMarks(S.group(p.groupId),p.original,final);learnApprovedCorrection(p.original,final);S.pendingAI.splice(pendingIndex,1);pendingIndex=Math.min(pendingIndex,S.pendingAI.length-1);renderPending();renderAll();schedulePreview(true);});$('#btnRejectOne').addEventListener('click',()=>{if(pendingIndex<0)return;S.pendingAI.splice(pendingIndex,1);pendingIndex=Math.min(pendingIndex,S.pendingAI.length-1);renderPending();});$('#btnApproveAll').addEventListener('click',()=>{if(!S.pendingAI.length)return;const approved=S.pendingAI.filter(p=>S.group(p.groupId)&&S.text(S.group(p.groupId))===p.original);if(!approved.length){toast('متن‌ها تغییر کرده‌اند؛ پیشنهادها را دوباره بساز','error');return;}S.pushUndo();approved.forEach(p=>{S.setTextAnchored(p.groupId,p.suggestion);recordCorrectionMarks(S.group(p.groupId),p.original,p.suggestion);});const pairs=approved.flatMap(p=>correctionPairs(p.original,p.suggestion));if(pairs.length){const remember=$('#correctionLearnEnabled')?.checked!==false&&!!N.learnCorrectionPairs;if(remember)N.learnCorrectionPairs(pairs);if($('#correctionMemoryMode')?.value!=='off'&&$('#correctionApplyAll')?.checked!==false)applyMemoryToTranscript({undo:false,db:remember?correctionDb():C.learn({},pairs)});}const stale=S.pendingAI.length-approved.length;S.pendingAI=[];pendingIndex=-1;renderPending();renderCorrectionMemory();renderAll();schedulePreview(true);if(stale)toast(stale+' پیشنهاد قدیمی کنار گذاشته شد؛ دوباره پیشنهاد بگیر');});$('#btnRejectAll').addEventListener('click',()=>{S.pendingAI=[];pendingIndex=-1;renderPending();});
function renderCorrectionMemory(){const db=N.loadCorrectionMemory?.()||{items:[]},all=C.groups(db),q=C.key($('#correctionSearch')?.value||'');if($('#correctionMemoryCount'))$('#correctionMemoryCount').textContent=all.length+' واژهٔ صحیح · '+(db.items||[]).length+' شکل اشتباه';const box=$('#correctionMemoryList');if(!box)return;box.innerHTML='';const list=all.filter(g=>!q||C.key(g.right+' '+g.aliases.map(x=>x.wrong).join(' ')).includes(q));for(const g of list.slice(0,160)){const row=document.createElement('div');row.className='memory-family';const head=document.createElement('div');head.className='memory-family-head';const title=document.createElement('b');title.textContent=g.right;const edit=document.createElement('button');edit.className='btn tiny';edit.textContent='اصلاح واژهٔ نهایی';edit.onclick=()=>{const right=prompt('شکل صحیح برای همهٔ این حالت‌ها:',g.right);if(!right?.trim())return;N.replaceCorrectionCanonical?.(g.right,right.trim());if($('#correctionApplyAll')?.checked!==false)applyMemoryToTranscript();renderCorrectionMemory();renderAll();schedulePreview(true);};head.append(title,edit);row.appendChild(head);const aliases=document.createElement('div');aliases.className='memory-aliases';for(const x of g.aliases){const pill=document.createElement('button');pill.className='alias-chip';pill.textContent=x.wrong+(x.autoApply?' · تطبیق زمینه':' · تطبیق واژه')+' ×';pill.title=(x.autoApply?'این قانون در تطبیق دقیق قابل اعمال است. ':'این قانون به‌تنهایی خودکار اعمال نمی‌شود. ')+'کلیک برای حذف از حافظه';pill.onclick=()=>{N.deleteCorrectionPair?.(x.wrong,x.right);renderCorrectionMemory();};aliases.appendChild(pill);}row.appendChild(aliases);box.appendChild(row);}if(!list.length)box.textContent=q?'نتیجه‌ای پیدا نشد.':'با اولین اصلاح، حافظهٔ شخصی شما ساخته می‌شود.';scheduleProjectStateSave();}

let pendingMemoryAmbiguities=[];
function selectedWordPhrase(){const g=S.current();if(!g||g.manual)return '';return (g.wordIds||[]).filter(id=>S.selectedWordIds.has(id)).map(id=>{const w=S.word(id);return w?(w.editedText!=null?w.editedText:w.text):'';}).filter(Boolean).join(' ');}
function renderMemoryAmbiguities(list){pendingMemoryAmbiguities=Array.isArray(list)?list:[];const jump=$('#btnReviewAmbiguities');if(jump){jump.hidden=!pendingMemoryAmbiguities.length;jump.textContent='نیاز به تأیید: '+pendingMemoryAmbiguities.length;}const box=$('#correctionAmbiguityBox'),root=$('#correctionAmbiguityList');if(!box||!root)return;box.hidden=!pendingMemoryAmbiguities.length;root.innerHTML='';pendingMemoryAmbiguities.forEach(a=>{const row=document.createElement('div');row.className='ambiguity-row';row.style.borderColor='#deb641';row.style.background='rgba(222,182,65,.13)';row.innerHTML='<b>🟡 '+esc(a.wrong)+'</b><small>'+fmt(a.start)+' → '+fmt(a.end)+' · نیاز به تأیید</small><div class="ambiguity-actions"></div>';const act=row.querySelector('.ambiguity-actions');(a.candidates||[]).forEach(c=>{const b=document.createElement('button');b.className='btn tiny secondary';b.textContent='تأیید همین مورد: '+c.right;b.onclick=()=>{const g=S.group(a.groupId);if(!g||S.text(g)!==a.sourceText){toast('متن تغییر کرده؛ دوباره بررسی کن','error');return;}S.pushUndo();const before=S.text(g),replacement=c.right;S.setTextAnchored(g.id,before.slice(0,a.textStart)+replacement+before.slice(a.textEnd));recordCorrectionMarks(g,before,S.text(g));applyMemoryToTranscript({undo:false});renderAll();schedulePreview(true);toast('این مورد تأیید و اصلاح شد','success');};act.appendChild(b);});root.appendChild(row);});renderCaptions();renderCorrectionPreview();}
$('#btnLearnSelectionQuick')?.addEventListener('click',()=>{const x=selectedWordPhrase();if(!x){toast('اول یک یا چند کلمه را در بخش «کلمات همین کپشن» انتخاب کن','error');return;}openPage('ai');const wrong=$('#memoryWrong'),right=$('#memoryRight');if(wrong)wrong.value=x;if(right){right.value='';setTimeout(()=>right.focus(),60);}setTimeout(()=>document.querySelector('.correction-memory-card')?.scrollIntoView({block:'start',behavior:'smooth'}),80);});
$('#btnReviewAmbiguities')?.addEventListener('click',()=>{openPage('ai');setTimeout(()=>document.querySelector('.correction-memory-card')?.scrollIntoView({block:'start',behavior:'smooth'}),80);});
$('#btnUseSelectedWordsMemory')?.addEventListener('click',()=>{const x=selectedWordPhrase();if(!x){toast('اول یک یا چند کلمه را در Review انتخاب کن','error');return;}$('#memoryWrong').value=x;$('#memoryRight').focus();});
function selectedContextRule(wrong,right){
  const g=S.current(),caption=g&&S.text(g);if(!caption)return null;
  const tokens=caption.trim().split(/\s+/).filter(Boolean),source=wrong.trim().split(/\s+/).filter(Boolean);
  if(!source.length||tokens.length<source.length+2)return null;
  const matches=[];for(let i=1;i<tokens.length-source.length;i++){
    if(source.every((w,j)=>C.token(w)===C.token(tokens[i+j])))matches.push(i);
  }
  if(matches.length!==1)return null;
  const i=matches[0],before=tokens[i-1],after=tokens[i+source.length],pair={wrong:[before,...source,after].join(' '),right:[before,right,after].join(' '),mode:'context',canonical:right};
  if(/[،؛.!?؟]$/.test(before)||!C.safeAuto(pair.wrong,pair.right,'context'))return null;
  return Object.assign(pair,{autoApply:true});
}
$('#btnSaveDirectCorrection')?.addEventListener('click',()=>{
  const variants=$('#memoryWrong').value.split(/\n|؛/).map(x=>x.trim()).filter(Boolean),right=$('#memoryRight').value.trim();
  if(!variants.length||!right){toast('شکل‌های اشتباه و واژهٔ صحیح را کامل کن','error');return;}
  try{
    const pairs=[];for(const wrong of variants){const autoApply=C.safeAuto(wrong,right,'direct');pairs.push({wrong,right,mode:'direct',autoApply});if(!autoApply){const context=selectedContextRule(wrong,right);if(context)pairs.push(context);}}
    N.learnCorrectionPairs(pairs);const safe=pairs.filter(x=>x.autoApply).length;
    if(safe&&$('#correctionApplyAll')?.checked!==false)applyMemoryToTranscript();
    renderCorrectionMemory();renderAll();schedulePreview(true);
    toast(safe?'اصلاح ذخیره شد؛ '+safe+' قانون امن قابل اعمال است':'اصلاح ذخیره شد؛ برای اعمال سراسریِ این مورد، متن دارای واژهٔ قبل و بعد را اصلاح کن',safe?'success':'');
  }catch(e){toast(e.message,'error');}
});
$('#btnApplyMemoryNow')?.addEventListener('click',()=>{const r=applyMemoryToTranscript();renderAll();schedulePreview(true);toast(r.proposals+' مورد برای بررسی پیدا شد');});
$('#correctionApplyAll')?.addEventListener('change',e=>localStorage.setItem('VARNA_CORRECTION_ALL',String(e.target.checked)));
$('#correctionSearch')?.addEventListener('input',()=>{if($('#correctionMemoryList'))$('#correctionMemoryList').hidden=false;renderCorrectionMemory();});
$('#btnSuggestVariants')?.addEventListener('click',()=>{const box=$('#memoryVariantSuggestions');box.innerHTML='';const candidates=C.suggest(S.groups.map(g=>S.text(g)).join(' '),correctionDb());if(!candidates.length)box.textContent='شکل مشابه جدیدی پیدا نشد.';for(const pair of candidates){const row=document.createElement('div');row.className='variant-row';const label=document.createElement('span');label.textContent=pair.wrong+' ← '+pair.right;const button=document.createElement('button');button.className='btn tiny secondary';button.textContent='ثبت شکل پیشنهادی · تأیید هر مورد';button.onclick=()=>{N.learnCorrectionPairs([pair]);applyMemoryToTranscript();renderAll();renderCorrectionMemory();row.remove();};row.append(label,button);box.appendChild(row);}});
$('#btnOpenCorrectionMemory')?.addEventListener('click',()=>{const box=$('#correctionMemoryList');if(!box)return;box.hidden=!box.hidden;renderCorrectionMemory();});
function openCorrectionMemoryPanel(){openPage('ai');const box=$('#correctionMemoryList');if(box)box.hidden=false;renderCorrectionMemory();setTimeout(()=>document.querySelector('.correction-memory-card')?.scrollIntoView({block:'start',behavior:'smooth'}),60);}
function updateCaptionRuleChoices(){const select=$('#memoryRuleForCaption'),g=S.current();if(!select)return;const previous=select.value;select.innerHTML='';const rules=C.rules(correctionDb()).filter(x=>g&&(C.key(S.text(g)).includes(x.wrongKey)||C.key(S.text(g)).includes(x.rightKey)||(g.memoryAppliedEdits||[]).some(e=>e.ruleKey===x.wrongKey)));for(const rule of rules){const opt=document.createElement('option');opt.value=rule.wrongKey;opt.textContent=rule.wrong+' ← '+(rule.canonical||rule.right)+((g.correctionExclusions||[]).includes(rule.wrongKey)?' · مستثنا':'');select.appendChild(opt);}if(rules.some(x=>x.wrongKey===previous))select.value=previous;$('#memoryExclusionStatus').textContent=g?(rules.length?'اصلاحات مرتبط با کپشن انتخابی':'برای کپشن انتخابی قانون مرتبطی پیدا نشد'):'یک کپشن انتخاب کن';}
$('#btnToggleCaptionCorrection')?.addEventListener('click',()=>{const g=S.current(),key=$('#memoryRuleForCaption')?.value;if(!g||!key){toast('یک کپشن و یک قانون مرتبط انتخاب کن','error');return;}S.pushUndo();const set=new Set(g.correctionExclusions||[]);set.has(key)?set.delete(key):set.add(key);g.correctionExclusions=[...set];g.preserve=true;if(set.has(key)){let current=S.text(g);const edits=(g.memoryAppliedEdits||[]).filter(e=>e.ruleKey===key);for(let i=edits.length-1;i>=0;i--){const e=edits[i],exact=current.slice(e.start,e.start+e.to.length)===e.to,first=current.indexOf(e.to),at=exact?e.start:(first>=0&&first===current.lastIndexOf(e.to)?first:-1);if(at>=0)current=current.slice(0,at)+e.from+current.slice(at+e.to.length);}if(current!==S.text(g)){S.setTextAnchored(g.id,current);manualCorrectionBaseline.set(g.id,current);g.memoryAppliedEdits=(g.memoryAppliedEdits||[]).filter(e=>e.ruleKey!==key);renderAll();}}updateCaptionRuleChoices();scheduleProjectStateSave();toast(set.has(key)?'این کپشن از این قانون مستثنا شد':'استثنای این کپشن برداشته شد','success');});
$('#btnClearCorrectionMemory')?.addEventListener('click',()=>{if(!N.clearCorrectionMemory)return;if(confirm('حافظه اصلاح کلمات پاک شود؟')){N.clearCorrectionMemory();renderCorrectionMemory();toast('حافظه اصلاح کلمات پاک شد','success');}});
$('#btnExportCorrectionMemory')?.addEventListener('click',()=>{try{commitManualCorrectionLearning({silent:true});learnCurrentTranscriptCorrections();const folder=B.chooseFolder('پوشه خروجی حافظه اصلاحات');if(!folder)return;const r=N.exportCorrectionMemory(folder);renderCorrectionMemory();toast((r.count||0)+' اصلاح خروجی گرفته شد','success');log('Correction Memory export: '+r.file);}catch(e){toast(e.message,'error');}});
$('#btnImportCorrectionMemory')?.addEventListener('click',()=>{try{const file=B.chooseFile('انتخاب Varna Correction Memory',['json']);if(!file)return;const r=N.importCorrectionMemory(file);renderCorrectionMemory();toast('حافظه وارد شد · '+(r.total||0)+' اصلاح آماده است','success');}catch(e){toast(e.message,'error');}});
function learnCorrectionShortcut(){commitManualCorrectionLearning({silent:true});const n=learnCurrentTranscriptCorrections();renderCorrectionMemory();if($('#correctionMemoryLastApplied'))$('#correctionMemoryLastApplied').textContent=n?`${n} اصلاح با میانبر ثبت شد`:'ویرایش فعلی در حافظه بررسی شد';toast(n?`${n} اصلاح یاد گرفته شد`:'حافظه اصلاحات به‌روز است',n?'success':'');}

$('#correctionMemoryMode')?.addEventListener('change',()=>{localStorage.setItem('VARNA_CORRECTION_MEMORY_MODE',$('#correctionMemoryMode').value);});
$('#correctionLearnEnabled')?.addEventListener('change',()=>{localStorage.setItem('VARNA_CORRECTION_LEARN',$('#correctionLearnEnabled').checked?'1':'0');});

$('#btnChat').addEventListener('click',async()=>{const q=$('#chatInput').value.trim();if(!q)return;const logEl=$('#chatLog');logEl.insertAdjacentHTML('beforeend',`<div class="bubble user">${esc(q)}</div>`);$('#chatInput').value='';const context=S.groups.map((g,i)=>`[${i+1}] ${S.text(g)}`).join('\n');try{saveLocalAIControls();const ans=await N.chatRole('text',S.settings.localAI,[{role:'system',content:'You are an assistant for editing video subtitles. Answer in Persian unless asked otherwise.'},{role:'user',content:'متن کپشن‌ها:\n'+context+'\n\nدستور کاربر:\n'+q}],.4,msg=>status(msg));logEl.insertAdjacentHTML('beforeend',`<div class="bubble ai">${esc(ans)}</div>`);logEl.scrollTop=logEl.scrollHeight;updateLocalEngineBadge();}catch(e){toast(e.message,'error');}});

// Translation
let translationPendingIndex=-1;
async function ensureTranslateLocal(){saveLocalAIControls();const r=N.checkLocalRoles(S.settings.localAI);if(!r.ready.translator)throw new Error('مدل Translator در مسیر مشخص‌شده پیدا نشد.');return r.paths.translatorModel;}
function renderTranslationPending(){
  const b=$('#translatePendingList');if(!b)return;b.innerHTML='';
  $('#translatePendingCount').textContent=(S.pendingTranslation||[]).length+' مورد';
  (S.pendingTranslation||[]).forEach((p,i)=>{
    const el=document.createElement('button');el.className='pending-item'+(i===translationPendingIndex?' active':'');
    el.innerHTML=`<b>کپشن ${S.groupIndex(p.groupId)+1}</b><span>${esc(p.original)} → ${esc(p.suggestion)}</span>`;
    el.addEventListener('click',()=>{translationPendingIndex=i;renderTranslationPending();});b.appendChild(el);
  });
  const p=(S.pendingTranslation||[])[translationPendingIndex];
  $('#translateOriginal').value=p?.original||'';$('#translateSuggestion').value=p?.suggestion||'';
}
$('#btnTranslateCheckLm')?.addEventListener('click',async()=>{
  try{saveLocalAIControls();await N.prepareLocalRole('translator',S.settings.localAI,msg=>$('#translateStatus').textContent=msg);$('#translateStatus').textContent='مدل Translator آماده است.';updateLocalEngineBadge();}catch(e){$('#translateStatus').textContent='خطا: '+e.message;}
});
async function translate(selectedOnly){
  const gs=selectedOnly?[S.current()].filter(Boolean):S.groups;if(!gs.length)return;
  const items=gs.map(g=>({id:g.id,text:S.text(g)}));
  $('#translateStatus').textContent='در حال ساخت پیشنهادهای ترجمه...';
  try{
    await ensureTranslateLocal();const target=$('#translateTarget').value;S.settings.translate.target=target;S.saveSettings();
    const out=await N.translate(items,{localAI:S.settings.localAI,target},{onProgress:(i,n)=>$('#translateStatus').textContent=`ترجمه ${i} از ${n}`,onStatus:msg=>$('#translateStatus').textContent=msg});updateLocalEngineBadge();
    S.pendingTranslation=out.map(x=>({groupId:x.groupId,original:S.text(S.group(x.groupId)),suggestion:x.text}));
    translationPendingIndex=S.pendingTranslation.length?0:-1;renderTranslationPending();
    $('#translateStatus').textContent=S.pendingTranslation.length?`${S.pendingTranslation.length} ترجمه آماده بررسی است.`:'ترجمه‌ای دریافت نشد';
    toast(S.pendingTranslation.length?'ترجمه‌ها آماده تأیید هستند':'ترجمه‌ای دریافت نشد',S.pendingTranslation.length?'success':'error');
  }catch(e){$('#translateStatus').textContent='خطا: '+e.message;toast(e.message,'error');}
}
$('#btnTranslateSelected').addEventListener('click',()=>translate(true));
$('#btnTranslateAll').addEventListener('click',()=>translate(false));
$('#btnTranslateApproveOne').addEventListener('click',()=>{
  const p=S.pendingTranslation[translationPendingIndex];if(!p)return;
  if(!S.translationOriginal.has(p.groupId))S.translationOriginal.set(p.groupId,S.group(p.groupId)?.textOverride);
  S.pushUndo();S.setText(p.groupId,$('#translateSuggestion').value.trim()||p.suggestion);
  S.pendingTranslation.splice(translationPendingIndex,1);translationPendingIndex=Math.min(translationPendingIndex,S.pendingTranslation.length-1);
  renderTranslationPending();renderAll();schedulePreview(true);
});
$('#btnTranslateRejectOne').addEventListener('click',()=>{
  if(translationPendingIndex<0)return;S.pendingTranslation.splice(translationPendingIndex,1);
  translationPendingIndex=Math.min(translationPendingIndex,S.pendingTranslation.length-1);renderTranslationPending();
});
$('#btnTranslateApproveAll').addEventListener('click',()=>{
  if(!S.pendingTranslation.length)return;S.pushUndo();
  S.pendingTranslation.forEach(p=>{if(!S.translationOriginal.has(p.groupId))S.translationOriginal.set(p.groupId,S.group(p.groupId)?.textOverride);S.setText(p.groupId,p.suggestion);});
  S.pendingTranslation=[];translationPendingIndex=-1;renderTranslationPending();renderAll();schedulePreview(true);
});
$('#btnTranslateRejectAll').addEventListener('click',()=>{S.pendingTranslation=[];translationPendingIndex=-1;renderTranslationPending();});
$('#btnClearTranslation').addEventListener('click',()=>{
  S.pushUndo();for(const [id,v] of S.translationOriginal){const g=S.group(id);if(g){g.textOverride=v;g.preserve=!!v;}}
  S.translationOriginal.clear();S.pendingTranslation=[];translationPendingIndex=-1;renderTranslationPending();renderAll();schedulePreview(true);$('#translateStatus').textContent='ترجمه‌های تأییدشده به متن قبل برگشتند';
});

// Smart Sound FX · R13 — Timeline + Vision + Beat + learning
let sfxCatalog=N.loadSfxCatalog?N.loadSfxCatalog():{version:2,folders:[],items:[],learning:{}},sfxComp=null,sfxSuggestions=[],sfxAtmosphereSuggestions=[],lastSfxAnalysis=null,lastBeatAnalysis=null,audioMixPlan=null;
const SFX_LEVEL_MAP={density:{low:{maxPerMin:7},balanced:{maxPerMin:14},rich:{maxPerMin:24}},motion:{low:{sensitivity:38},balanced:{sensitivity:56},high:{sensitivity:76}},mix:{soft:{targetDb:-23},balanced:{targetDb:-18},strong:{targetDb:-13}},duck:{low:{duckDb:3},balanced:{duckDb:7},strong:{duckDb:12}},variety:{low:{variety:35},balanced:{variety:70},high:{variety:92}}};
const SFX_EVENT_CATEGORIES=['whoosh','hit','pop','click','riser','downer','glitch','typing','ui','foley','mechanical','tonal','other','none'];
const SFX_ATMOS_CATEGORIES=new Set(['ambience','nature','city','room']);
function applySfxLevelControls(){const x={density:$('#sfxDensityLevel')?.value||'balanced',motion:$('#sfxMotionLevel')?.value||'balanced',mix:$('#sfxMixLevel')?.value||'balanced',duck:$('#sfxDuckLevel')?.value||'balanced',variety:$('#sfxVarietyLevel')?.value||'balanced'};const set=(id,v)=>{const el=$('#'+id);if(el&&v!=null)el.value=v;};set('sfxMaxPerMin',SFX_LEVEL_MAP.density[x.density]?.maxPerMin);set('sfxSensitivity',SFX_LEVEL_MAP.motion[x.motion]?.sensitivity);set('sfxTargetDb',SFX_LEVEL_MAP.mix[x.mix]?.targetDb);set('sfxDuckDb',SFX_LEVEL_MAP.duck[x.duck]?.duckDb);set('sfxVariety',SFX_LEVEL_MAP.variety[x.variety]?.variety);}
function audioStandardFromUI(){const preset=$('#audioStandardPreset')?.value||'web',map={web:-16,broadcast:-23,atsc:-24};let target=preset==='custom'?+($('#audioTargetLUFS')?.value||-16):map[preset];if(!Number.isFinite(target))target=-16;const x=Object.assign({},S.settings.sfx?.audioStandard||{},{preset,targetLUFS:target,truePeak:+($('#audioTruePeak')?.value||-1),duckDb:+($('#audioDuckDb')?.value||9),applyDucking:$('#audioApplyDucking')?.checked!==false});return x;}
function saveSfxSettings(){S.settings.sfx=Object.assign({},S.settings.sfx||{},{libraryPath:$('#sfxLibraryPath')?.value.trim()||'',maxPerMin:+($('#sfxMaxPerMin')?.value||14),sensitivity:+($('#sfxSensitivity')?.value||56),targetDb:+($('#sfxTargetDb')?.value||-18),duckDb:+($('#sfxDuckDb')?.value||7),measureAudio:$('#sfxMeasureAudio')?.checked!==false,aiMode:$('#sfxAiMode')?.value||'pro',visualEnabled:$('#sfxVisualEnabled')?.checked!==false,visionEvery:+($('#sfxVisionEvery')?.value||2.2),visionMaxFrames:+($('#sfxVisionMaxFrames')?.value||21),sceneThreshold:+($('#sfxSceneThreshold')?.value||.34),choiceCount:8,styleProfile:$('#sfxStyleProfile')?.value||'modern-clean',variety:+($('#sfxVariety')?.value||70),avoidRepeats:$('#sfxAvoidRepeats')?.checked!==false,learnChoices:$('#sfxLearnChoices')?.checked!==false,beatSync:$('#sfxBeatMode')?.value!=='off',beatMode:$('#sfxBeatMode')?.value||'soft',environmentSuggestions:$('#sfxEnvironmentSuggestions')?.checked!==false,densityLevel:$('#sfxDensityLevel')?.value||'balanced',motionLevel:$('#sfxMotionLevel')?.value||'balanced',mixLevel:$('#sfxMixLevel')?.value||'balanced',duckLevel:$('#sfxDuckLevel')?.value||'balanced',varietyLevel:$('#sfxVarietyLevel')?.value||'balanced',eventPolicy:{cuts:$('#sfxUseCuts')?.checked!==false,scenes:$('#sfxUseScenes')?.checked!==false,motion:$('#sfxUseMotion')?.checked!==false,effects:$('#sfxUseEffects')?.checked!==false,markers:$('#sfxUseMarkers')?.checked!==false,typography:$('#sfxUseTypography')?.checked===true,captions:$('#sfxUseCaptions')?.checked===true},audioStandard:Object.assign(audioStandardFromUI(),{mixProfile:$('#audioMixProfile')?.value||'social'})});S.saveSettings();}
function loadSfxSettings(){if($('#sfxBeatMode'))$('#sfxBeatMode').value=S.settings.sfx?.beatMode||(S.settings.sfx?.beatSync===false?'off':'soft');const x=S.settings.sfx||{},p=x.eventPolicy||{},a=x.audioStandard||{};const val=(id,v)=>{const el=$('#'+id);if(el)el.value=v??'';},chk=(id,v)=>{const el=$('#'+id);if(el)el.checked=!!v;};val('sfxLibraryPath',x.libraryPath||'');val('sfxDensityLevel',x.densityLevel||'balanced');val('sfxMotionLevel',x.motionLevel||'balanced');val('sfxMixLevel',x.mixLevel||'balanced');val('sfxDuckLevel',x.duckLevel||'balanced');val('sfxVarietyLevel',x.varietyLevel||'balanced');val('sfxMaxPerMin',x.maxPerMin||14);val('sfxSensitivity',x.sensitivity||56);val('sfxTargetDb',x.targetDb==null?-18:x.targetDb);val('sfxDuckDb',x.duckDb==null?7:x.duckDb);val('sfxAiMode',x.aiMode||'pro');val('sfxVisionEvery',x.visionEvery||2.2);val('sfxVisionMaxFrames',x.visionMaxFrames||21);val('sfxSceneThreshold',x.sceneThreshold||.34);val('sfxStyleProfile',x.styleProfile||'modern-clean');val('sfxVariety',x.variety==null?70:x.variety);chk('sfxMeasureAudio',x.measureAudio!==false);chk('sfxVisualEnabled',x.visualEnabled!==false);chk('sfxAvoidRepeats',x.avoidRepeats!==false);chk('sfxLearnChoices',x.learnChoices!==false);chk('sfxBeatSync',x.beatSync!==false);chk('sfxEnvironmentSuggestions',x.environmentSuggestions!==false);chk('sfxUseCuts',p.cuts!==false);chk('sfxUseScenes',p.scenes!==false);chk('sfxUseMotion',p.motion!==false);chk('sfxUseEffects',p.effects!==false);chk('sfxUseMarkers',p.markers!==false);chk('sfxUseTypography',p.typography===true);chk('sfxUseCaptions',p.captions===true);val('audioMixProfile',a.mixProfile||'social');val('audioStandardPreset',a.preset||'web');val('audioTargetLUFS',a.targetLUFS==null?-16:a.targetLUFS);val('audioTruePeak',a.truePeak==null?-1:a.truePeak);val('audioDuckDb',a.duckDb==null?9:a.duckDb);chk('audioApplyDucking',a.applyDucking!==false);renderSfxLibraryStatus();renderSfxSources();}
function renderSfxLibraryStatus(){const counts={};(sfxCatalog.items||[]).forEach(x=>counts[x.category]=(counts[x.category]||0)+1);const learned=(sfxCatalog.learning?.accepted||[]).length+(sfxCatalog.learning?.rejected||[]).length+(sfxCatalog.learning?.replaced||[]).length;$('#sfxLibraryStatus').textContent=(sfxCatalog.items||[]).length+' فایل — '+Object.keys(counts).sort().map(k=>k+': '+counts[k]).join(' · ')+(learned?' · '+learned+' تصمیم یادگرفته‌شده':'');}
function renderSfxSources(){const box=$('#sfxSourceList');if(!box)return;box.innerHTML='';const roots=[...(sfxCatalog.folders||[])];roots.forEach(folder=>{const items=(sfxCatalog.items||[]).filter(x=>String(x.path||'').toLowerCase().startsWith(String(folder).toLowerCase())),cnt=items.length,bundled=items.some(x=>x.source==='bundled'),row=document.createElement('div');row.className='sfx-source-row'+(bundled?' bundled':'');row.innerHTML=`<div><b>${bundled?'MisterHorse / Animation Composer SFX':esc(folder.replace(/\\/g,'/').split('/').filter(Boolean).pop()||folder)}</b><small>${cnt} فایل · ${bundled?'داخلی Varna':esc(folder)}</small></div><button class="btn tiny ${bundled?'secondary':'danger-soft'}" ${bundled?'disabled':''}>${bundled?'داخلی':'حذف'}</button>`;if(!bundled)row.querySelector('button').addEventListener('click',()=>{sfxCatalog.folders=(sfxCatalog.folders||[]).filter(x=>x!==folder);sfxCatalog.items=(sfxCatalog.items||[]).filter(x=>!String(x.path||'').toLowerCase().startsWith(String(folder).toLowerCase()));N.saveSfxCatalog(sfxCatalog);renderSfxSources();renderSfxLibraryStatus();});box.appendChild(row);});if(!roots.length)box.innerHTML='<div class="hint">هنوز منبع صوتی ثبت نشده است.</div>';}
function mergeSfxFolder(folder,source='user',packageName=''){if(!folder)return 0;const items=N.scanAudioAssets(folder,7000).map(x=>Object.assign(x,{source,package:packageName||x.package||''}));sfxCatalog.folders=sfxCatalog.folders||[];if(!sfxCatalog.folders.includes(folder))sfxCatalog.folders.push(folder);const keep=(sfxCatalog.items||[]).filter(x=>!String(x.path||'').toLowerCase().startsWith(String(folder).toLowerCase()));sfxCatalog.items=keep.concat(items);N.saveSfxCatalog(sfxCatalog);renderSfxLibraryStatus();renderSfxSources();return items.length;}
function ensureBundledSfx(){try{const folder=extensionFile('assets/sfx/misterhorse');if(!folder)return 0;const has=(sfxCatalog.items||[]).some(x=>x.source==='bundled'&&String(x.path||'').toLowerCase().startsWith(folder.toLowerCase()));if(has)return (sfxCatalog.items||[]).filter(x=>x.source==='bundled').length;return mergeSfxFolder(folder,'bundled','MisterHorse / Animation Composer SFX');}catch(e){log('Bundled SFX: '+e.message);return 0;}}
$('#btnChooseSfxFolder')?.addEventListener('click',()=>{const f=B.chooseFolder('پوشه Sound FX شخصی');if(f){$('#sfxLibraryPath').value=f;saveSfxSettings();}});
$('#btnAddSfxFolder')?.addEventListener('click',()=>{try{const n=mergeSfxFolder($('#sfxLibraryPath').value.trim(),'user','User Library');toast(n+' فایل از کتابخانه شخصی اضافه شد','success');}catch(e){toast(e.message,'error');}});
$('#btnScanSfx')?.addEventListener('click',()=>{try{const n=mergeSfxFolder($('#sfxLibraryPath').value.trim(),'user','User Library');toast(n+' فایل صوتی بازخوانی شد','success');}catch(e){toast(e.message,'error');}});
$('#btnUseActiveCompSfx')?.addEventListener('click',async()=>{try{sfxComp=await host('getActiveCompInfo');$('#sfxCompName').textContent=sfxComp.name;$('#sfxCompInfo').textContent=`${sfxComp.width}×${sfxComp.height} · ${sfxComp.duration.toFixed(1)}s · ${sfxComp.layers} لایه`;toast('کامپوزیشن نهایی انتخاب شد','success');}catch(e){toast('یک Composition را فعال کن','error');}});
function sfxTokens(x){return String((x?.name||'')+' '+(x?.folder||'')+' '+(x?.category||'')+' '+((x?.tags||[]).join(' '))).toLowerCase().replace(/[^a-z0-9آ-ی]+/g,' ').split(/\s+/).filter(Boolean);}
function eventSignature(e){return [e?.type||'event',e?.meta?.property||e?.meta?.preset||'',Math.round((+e?.strength||0)/10)*10,String(e?.visual?.action||'').toLowerCase().slice(0,28)].join('|');}
function rankSfxCandidates(cat,tags,seed,count=6,usedPaths,event){const ambient=SFX_ATMOS_CATEGORIES.has(cat),all=(sfxCatalog.items||[]).filter(x=>window.VarnaSfxPolicy.eligible(x,cat,event)),wanted=String(tags||'').toLowerCase().split(/[^a-z0-9آ-ی]+/).filter(Boolean),profile=S.settings.sfx?.styleProfile||'modern-clean',variety=clamp(+S.settings.sfx?.variety||70,0,100),learning=sfxCatalog.learning||{},fileScores=learning.fileScores||{},catScores=learning.eventCategory||{},sig=event?eventSignature(event):'',profiles={'modern-clean':{up:['clean','modern','soft','crisp','subtle','premium','minimal','smooth','airy','glass','light'],down:['cartoon','comedy','retro','vintage','game','horror','monster','dirty']},'cinematic':{up:['cinematic','deep','impact','trailer','epic','bass','dramatic','big','organic'],down:['cartoon','toy','comedy','cheap']},'tech-ui':{up:['ui','tech','digital','clean','click','tap','future','interface','glitch','data'],down:['organic','cartoon','vintage','acoustic']},'minimal':{up:['soft','subtle','short','light','clean','tiny','minimal','gentle'],down:['epic','huge','big','boom','hard','aggressive']},'energetic':{up:['fast','punch','impact','hard','bright','energetic','snap','power'],down:['soft','ambient','slow','gentle']}};let h=0;String(seed).split('').forEach(c=>h=(h*31+c.charCodeAt(0))>>>0);const prof=profiles[profile]||profiles['modern-clean'];return all.map((x,i)=>{const text=((x.name||'')+' '+(x.folder||'')).toLowerCase(),toks=sfxTokens(x);let score=x.category===cat?110:(cat==='ui'&&['click','tonal'].includes(x.category)?75:(cat==='hit'&&x.category==='pop'?34:0));wanted.forEach(t=>{if(toks.some(k=>k.includes(t)||t.includes(k)))score+=11;});prof.up.forEach(t=>{if(text.includes(t))score+=8;});prof.down.forEach(t=>{if(text.includes(t))score-=20;});if(/music|song|beat|loop|melody|theme|full track|background music/.test(text)&&!ambient)score-=200;if(/ambient|ambience|atmo|forest|city|traffic|room tone/.test(text)&&!ambient)score-=170;if(/demo|preview|test/.test(text))score-=24;score+=(+fileScores[x.path]||0)*14;if(sig)score+=(+catScores[sig+'|'+x.category]||0)*8;if(usedPaths&&usedPaths.has(x.path))score-=S.settings.sfx?.avoidRepeats!==false?85:24;score+=(((h+i*17)%101)/100-.5)*(variety*.15);return {x,score};}).filter(v=>v.score>-80).sort((a,b)=>b.score-a.score).slice(0,Math.max(1,count)).map(v=>v.x);}
function sfxEventAllowed(e){return window.VarnaSfxPolicy.allowed(e,S.settings.sfx?.eventPolicy||{});}
function categoryForEvent(e){const str=+e.strength||0;if(e.type==='cut'){if(str<66)return 'none';return str>88?'pop':'click';}if(e.type==='scene'){return str>88?'hit':(str>72?'whoosh':'none');}if(e.type==='typography'){const p=String(e.meta?.preset||'');if(p==='typewriter')return 'typing';if(/pop|elastic|bounce|snap|swing|punch/i.test(p))return str>88?'hit':'pop';if(/glitch/i.test(p))return 'glitch';if(/focus|blur|tracking|drift|rise|slide|zoom|push|drop|spread|reveal|wipe|cascade|flow|sides|rotate/i.test(p))return str<60?'none':'whoosh';return str>78?'ui':'none';}if(e.type==='effect'){const prop=String(e.meta?.property||'').toLowerCase();if(/glitch|distort|noise|turbulent|channel|rgb/.test(prop))return 'glitch';if(/zoom|scale|position|transform|blur|wipe|transition/.test(prop))return str<58?'none':'whoosh';return str>84?'hit':(str>68?'ui':'none');}if(e.type==='textIn'){const cap=String(e.caption||'');if(/[0-9۰-۹]|کد|code/i.test(cap))return 'click';return str>84?'pop':'none';}if(e.type==='textOut')return str>72?'whoosh':'none';if(e.type==='marker')return str>82?'hit':'click';if(e.type==='motion'){const prop=String(e.meta?.property||'');if(str<58)return 'none';if(prop==='opacity')return str>72?'pop':'none';return 'whoosh';}return 'none';}
function speechAt(t,captions){return (captions||[]).some(c=>t>=+c.start-.08&&t<=+c.end+.08);}function captionAt(t,captions){const c=(captions||[]).find(c=>t>=+c.start-.15&&t<=+c.end+.15);return c?String(c.rawText||c.text||''):'';}function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
async function sfxLoudness(file){if(!file)return null;if(file.mean!=null)return file.mean;try{const r=await N.measureAudio(file.path,S.settings.ffmpeg);file.mean=r.mean;file.max=r.max;N.saveSfxCatalog(sfxCatalog);return r.mean;}catch(e){log('SFX Loudness '+file.name+': '+e.message);return null;}}
function parseJsonArray(text){const a=String(text||'').indexOf('['),b=String(text||'').lastIndexOf(']');if(a<0||b<a)throw Error('JSON array پیدا نشد');return JSON.parse(String(text).slice(a,b+1));}
async function aiPlanSfx(events,analysis){if(events.length>24){const result=new Map();for(let start=0;start<events.length;start+=24){const chunk=await aiPlanSfx(events.slice(start,start+24),analysis);if(chunk)for(const [id,value] of chunk)result.set(id+start,value);}return result.size?result:null;}if(!['hybrid','pro'].includes(S.settings.sfx.aiMode||'pro')||!events.length)return null;const compact=events.map((e,i)=>({i,time:+e.time.toFixed(3),type:e.type,strength:Math.round(e.strength),property:e.meta?.property||e.meta?.preset||'',caption:captionAt(e.time,analysis.captions).slice(0,90),reason:e.reason,visual:e.visual||null,rule:categoryForEvent(e)}));const messages=[{role:'system',content:'You are a meticulous professional sound designer. Decide whether a discrete one-shot SFX helps each event. Never use ambience/music/nature/room/city for a cut, popup or transition. Small cuts should usually be silent. Match zoom/whip motion with short whoosh, popup/UI with pop/click/UI, glitch with glitch, large impact with hit, buildup only with riser. Avoid repetitive sounds and avoid SFX on every caption. Return ONLY valid JSON array of {i,category,intensity,align,confidence,tags,why}, category one of '+JSON.stringify(SFX_EVENT_CATEGORIES)+'. Use none aggressively when silence is better.'},{role:'user',content:'Timeline/vision events:\n'+JSON.stringify(compact)}];try{const ans=await N.chatRole('type',S.settings.localAI,messages,.1,msg=>{$('#sfxAnalysisDetail').textContent=msg;});const parsed=parseJsonArray(ans),map=new Map();parsed.forEach(x=>{if(Number.isInteger(+x.i))map.set(+x.i,x);});return map;}catch(e){log('SFX local planner fallback: '+e.message);return null;}}
async function addSceneChangeEvents(analysis,forMusic){if(!forMusic&&(S.settings.sfx.aiMode||'pro')!=='pro'||!N.detectSceneChanges)return;for(const v of (analysis.videoSources||[]).slice(0,4)){try{const cuts=await N.detectSceneChanges(v.path,S.settings.ffmpeg,S.settings.sfx.sceneThreshold||.34,90),stretch=(+v.stretch||100)/100;for(const st of cuts){const ct=(+v.startTime||0)+st*stretch;if(ct>=+v.inPoint-.05&&ct<=+v.outPoint+.05)analysis.events.push({time:ct,type:'scene',strength:88,layer:v.layer,reason:'Visual scene change',meta:{sourceTime:st}});}}catch(e){log('Scene detect '+v.layer+': '+e.message);}}}
async function visionAnalyzeSfx(analysis,events){
 if((S.settings.sfx.aiMode||'pro')!=='pro'||S.settings.sfx.visualEnabled===false)return [];
 const ready=N.checkLocalRoles(S.settings.localAI);if(!ready.ready.vision||!ready.ready.mmproj){log('Vision: مدل یا mmproj آماده نیست.');return [];}
 const count=Math.max(1,Math.floor(Math.min(48,+S.settings.sfx.visionMaxFrames||21)/3)),candidates=[];
 for(const e of events.slice().sort((a,b)=>b.strength-a.strength)){if(candidates.length>=count)break;if(!candidates.some(x=>Math.abs(x.time-e.time)<.3))candidates.push(e);}
 if(!candidates.length&&S.settings.sfx.environmentSuggestions)candidates.push({time:analysis.comp.duration/2,type:'environment'});
 const out=[];let folder;try{
  folder=N.makeMotionTemp();for(const event of candidates){
   const times=[-.12,0,.12].map(d=>clamp(event.time+d,0,analysis.comp.duration-1/analysis.comp.frameRate));
   const rendered=await host('renderSfxAnalysisFrames',{times,folder}),frames=rendered.frames||[];if(frames.length!==3)continue;
   for(const frame of frames)frame.data=await N.waitFrame(frame.path,()=>false);
   const prompt='Compare before/event/after frames at seconds '+JSON.stringify(times)+'. Event: '+event.type+'. Return one JSON object with action,motion,category,intensity,shouldSound,why,environment,ambienceTags,tags. category must be whoosh,hit,pop,click,riser,glitch,ui,typing,foley,mechanical,tonal,none. Environment audio is separate. If no meaningful visual event, shouldSound=false and category=none. Captions alone should not trigger sound.';
   const answer=await N.chatVisionRole(S.settings.localAI,'Analyze this temporal triplet conservatively for sound design. Return JSON only.',prompt,frames,msg=>$('#sfxAnalysisDetail').textContent=msg);
   const a=answer.indexOf('{'),b=answer.lastIndexOf('}');if(a>=0&&b>a){const v=JSON.parse(answer.slice(a,b+1));out.push(Object.assign({},v,{time:event.time,eventType:event.type}));}
  }return out;
 }catch(e){log('Vision: '+e.message);return out;}finally{if(folder)N.cleanMotionTemp(folder);}
}
function attachVision(events,vision){if(!vision?.length)return;for(const e of events){let best=null,dist=.34;for(const v of vision){const d=Math.abs(+v.time-e.time);if(d<dist){dist=d;best=v;}}if(best)e.visual={action:best.action||'',motion:best.motion||'',impact:best.impact||'',category:best.category||'',intensity:best.intensity,tags:best.tags||'',shouldSound:best.shouldSound,why:best.why||'',environment:best.environment||'',ambienceTags:best.ambienceTags||''};}}
function musicSourceFromAnalysis(analysis){const arr=analysis.audioSources||[],rx=/music|song|beat|theme|underscore|track|موزیک|آهنگ/i;return arr.find(a=>rx.test((a.layer||'')+' '+(a.path||'')))||null;}
async function analyzeCompBeat(analysis){if(S.settings.sfx?.beatSync===false)return null;const src=musicSourceFromAnalysis(analysis);if(!src?.path)return null;try{const b=await N.analyzeBeats(src.path,S.settings.ffmpeg,{maxSec:Math.min(600,analysis.comp.duration+5)}),ratio=(+src.stretch||100)/100,start=+src.startTime||0;b.compBeats=(b.beats||[]).map(t=>start+t*ratio).filter(t=>t>=+src.inPoint-.03&&t<=+src.outPoint+.03);b.layer=src.layer;return b;}catch(e){log('Beat analysis: '+e.message);return null;}}
function maybeSnapToBeat(e,time,beat){return window.VarnaSfxPolicy.snap(Object.assign({},e,{time}),beat,S.settings.sfx.beatSync===false?'off':(S.settings.sfx.beatMode||'soft'));}
function environmentCategory(env,tags){const x=(String(env||'')+' '+String(tags||'')).toLowerCase();if(/forest|jungle|nature|tree|bird|park|garden|outdoor rural/.test(x))return 'nature';if(/city|street|traffic|urban|road|metro/.test(x))return 'city';if(/office|studio|room|interior|home|indoor|hall/.test(x))return 'room';return 'ambience';}
function buildAtmosphereSuggestions(vision,analysis){sfxAtmosphereSuggestions=[];if(S.settings.sfx?.environmentSuggestions===false||!vision?.length)return;const groups=new Map();for(const v of vision){const env=String(v.environment||'').trim(),tags=String(v.ambienceTags||'').trim();if(!env&&!tags)continue;const cat=environmentCategory(env,tags),key=cat+'|'+(env||tags);if(!groups.has(key))groups.set(key,{cat,env:env||cat,tags,count:0,time:+v.time||0});groups.get(key).count++;}const best=[...groups.values()].sort((a,b)=>b.count-a.count).slice(0,3);for(const g of best){const f=rankSfxCandidates(g.cat,g.env+' '+g.tags,'env_'+g.time,4,null,null)[0];if(!f)continue;sfxAtmosphereSuggestions.push({enabled:false,ambient:true,time:Math.max(0,g.time),eventTime:Math.max(0,g.time),align:'start',category:g.cat,path:f.path,file:f,candidates:rankSfxCandidates(g.cat,g.env+' '+g.tags,'env_'+g.time,4),db:-25,confidence:Math.min(96,58+g.count*8),reason:'محیط دیده‌شده: '+g.env,evidence:'Vision environment · '+(g.tags||g.cat),originalPath:f.path,originalCategory:g.cat});}}
function renderAtmosphereSuggestions(){const box=$('#sfxAtmosphereSuggestions');if(!box)return;box.innerHTML='';if(!sfxAtmosphereSuggestions.length){box.innerHTML='<div class="hint">پیشنهاد محیطی قابل اطمینانی پیدا نشد یا Vision خاموش است.</div>';return;}sfxAtmosphereSuggestions.forEach((x,i)=>{const row=document.createElement('div');row.className='sfx-atmo-row';row.innerHTML=`<label class="sfx-enable"><input type="checkbox" ${x.enabled?'checked':''}/></label><div><b>${esc(x.category)} · ${Math.round(x.confidence)}%</b><small>${esc(x.reason)}</small><span>${esc(x.evidence)}</span></div><select></select><button class="btn tiny">▶</button>`;const chk=row.querySelector('input'),sel=row.querySelector('select'),play=row.querySelector('button');(x.candidates||[]).forEach((f,j)=>{const o=document.createElement('option');o.value=f.path;o.textContent=(j+1)+'. '+f.name;sel.appendChild(o);});sel.value=x.path;chk.addEventListener('change',()=>{x.enabled=chk.checked;if(!x.enabled&&N.learnSfxDecision&&S.settings.sfx.learnChoices!==false){N.learnSfxDecision([{action:'reject',signature:eventSignature(x.event),category:x.category,path:x.path,eventType:x.eventType,visualContext:x.event?.visual,strength:x.event?.strength}]);x.rejectionRecorded=true;}});sel.addEventListener('change',()=>{x.path=sel.value;x.file=(x.candidates||[]).find(f=>f.path===x.path)||x.file;});let audio=null;play.addEventListener('click',()=>{if(!x.path)return;if(audio&&!audio.paused){audio.pause();play.textContent='▶';return;}audio=new Audio(N.fileURL(x.path));audio.volume=.18;audio.onended=()=>play.textContent='▶';audio.play();play.textContent='■';});box.appendChild(row);});}
function renderSfxSuggestions(){const b=$('#sfxSuggestionList');if(!b)return;b.innerHTML='';$('#sfxSuggestionCount').textContent=sfxSuggestions.length+' پیشنهاد';sfxSuggestions.forEach((x,i)=>{const row=document.createElement('div');row.className='sfx-row pro';row.innerHTML=`<label class="sfx-enable"><input type="checkbox" ${x.enabled!==false?'checked':''}/></label><b>${fmt(x.time)}</b><div class="sfx-main"><strong>${Math.round(x.confidence||70)}% · <span class="sfx-event-tag">${esc(x.eventType||'event')}</span></strong><small>${esc(x.reason)}</small><span class="sfx-analysis-evidence">${esc(x.evidence||'Timeline / Vision')}</span></div><select class="sfx-category"></select><div class="sfx-volume-wrap"><small>Gain <b class="gain-label">${Number(x.db||0).toFixed(1)} dB</b></small><input class="sfx-gain" type="range" min="-30" max="12" step="0.5" value="${Number(x.db||0)}"/><select class="sfx-choice"></select></div><button class="btn tiny sfx-play">▶</button>`;const chk=row.querySelector('.sfx-enable input'),catSel=row.querySelector('.sfx-category'),sel=row.querySelector('.sfx-choice'),play=row.querySelector('.sfx-play'),gain=row.querySelector('.sfx-gain'),gainLabel=row.querySelector('.gain-label');SFX_EVENT_CATEGORIES.filter(c=>c!=='none').forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=c;catSel.appendChild(o);});catSel.value=x.category||'whoosh';function refill(){const choices=rankSfxCandidates(catSel.value,[x.visualTags,x.reason,S.settings.sfx?.styleProfile].filter(Boolean).join(' '),x.time+'_'+i,+S.settings.sfx.choiceCount||8,null,x.event);x.category=catSel.value;x.candidates=choices;sel.innerHTML='';choices.forEach((f,j)=>{const o=document.createElement('option');o.value=f.path;o.textContent=(j+1)+'. '+f.name;sel.appendChild(o);});if(!choices.length){const o=document.createElement('option');o.textContent='صدای مناسب در این دسته پیدا نشد';sel.appendChild(o);x.path='';return;}if(!choices.some(c=>c.path===x.path)){x.file=choices[0];x.path=choices[0].path;}sel.value=x.path;}refill();chk.addEventListener('change',()=>{x.enabled=chk.checked;if(!x.enabled&&N.learnSfxDecision&&S.settings.sfx.learnChoices!==false){N.learnSfxDecision([{action:'reject',signature:eventSignature(x.event),category:x.category,path:x.path,eventType:x.eventType,visualContext:x.event?.visual,strength:x.event?.strength}]);x.rejectionRecorded=true;}});catSel.addEventListener('change',()=>{x.userChanged=true;refill();});sel.addEventListener('change',()=>{const f=(x.candidates||[]).find(c=>c.path===sel.value);if(f){x.userChanged=true;x.file=f;x.path=f.path;}});gain.addEventListener('input',()=>{x.db=+gain.value;gainLabel.textContent=(+gain.value).toFixed(1)+' dB';});let audio=null;play.addEventListener('click',()=>{try{if(audio&&!audio.paused){audio.pause();play.textContent='▶';return;}if(!x.path)return;audio=new Audio(N.fileURL(x.path));audio.volume=Math.max(.03,Math.min(1,Math.pow(10,(+x.db||-10)/20)));audio.onended=()=>play.textContent='▶';audio.play();play.textContent='■';}catch(e){toast('Preview صدا اجرا نشد','error');}});b.appendChild(row);});if(!sfxSuggestions.length)b.innerHTML='<div class="hint">رویداد مناسبی برای SFX پیدا نشد؛ Varna سکوت را ترجیح داد.</div>';renderAtmosphereSuggestions();}
async function analyzeSfx(){saveSfxSettings();N.beginLocalAIJob?.();if(!(sfxCatalog.items||[]).length){N.endLocalAIJob?.();toast('اول کتابخانه SFX را اسکن کن','error');return;}const state=$('#sfxAnalysisState'),detail=$('#sfxAnalysisDetail');try{state.textContent='در حال تحلیل کامپوزیشن…';detail.textContent='Timeline → Scene → Beat → Vision → Local Planner';sfxComp=await host('getActiveCompInfo');status('تحلیل Timeline');const analysis=await host('analyzeComposition',{captions:S.exportGroups()});lastSfxAnalysis=analysis;await addSceneChangeEvents(analysis);analysis.events=(analysis.events||[]).sort((a,b)=>a.time-b.time);let dialogueMean=null;if(S.settings.sfx.measureAudio&&analysis.audioSources?.length){const vals=[];for(const a of analysis.audioSources.slice(0,5)){try{const r=await N.measureAudio(a.path,S.settings.ffmpeg);if(r.mean!=null)vals.push(r.mean);}catch(e){log('Audio measure: '+e.message);}}if(vals.length)dialogueMean=vals.reduce((a,b)=>a+b,0)/vals.length;}lastBeatAnalysis=await analyzeCompBeat(analysis);const sens=+S.settings.sfx.sensitivity||56,minStrength=Math.max(18,82-sens*.68),maxCount=Math.max(1,Math.ceil(analysis.comp.duration/60*(+S.settings.sfx.maxPerMin||14))),events=(analysis.events||[]).filter(e=>e.strength>=minStrength&&sfxEventAllowed(e));events.forEach(e=>e.caption=captionAt(e.time,analysis.captions));events.splice(120);const vision=await visionAnalyzeSfx(analysis,events);attachVision(events,vision);buildAtmosphereSuggestions(vision,analysis);const planner=await aiPlanSfx(events,analysis),ranked=events.slice().sort((a,b)=>b.strength-a.strength),chosen=[];for(const e of ranked){if(chosen.length>=maxCount)break;if(chosen.some(x=>Math.abs(x.time-e.time)<(S.settings.sfx.densityLevel==='low'?.8:.35)))continue;if(e.visual&&e.visual.shouldSound===false&&e.type!=='marker')continue;let idx=events.indexOf(e),ad=planner?.get(idx),cat=ad?.category||((e.visual?.category&&SFX_EVENT_CATEGORIES.includes(e.visual.category))?e.visual.category:categoryForEvent(e));if(!SFX_EVENT_CATEGORIES.includes(cat)||cat==='none'||SFX_ATMOS_CATEGORIES.has(cat)||cat==='music')continue;if(e.type==='cut'&&['hit','riser','downer'].includes(cat))cat='click';chosen.push(Object.assign({},e,{plannedCategory:cat,aiDecision:ad}));}chosen.sort((a,b)=>a.time-b.time);const used=new Set(),out=[];for(const e of chosen){const ad=e.aiDecision||{},cat=e.plannedCategory||categoryForEvent(e),tags=[ad.tags,e.visual?.tags,e.visual?.motion,e.reason,e.caption].filter(Boolean).join(' '),f=rankSfxCandidates(cat,tags,e.time+'_'+e.layer,1,used,e)[0];if(!f)continue;used.add(f.path);let db=+S.settings.sfx.targetDb||-18;if(speechAt(e.time,analysis.captions))db-=+S.settings.sfx.duckDb||7;if(S.settings.sfx.measureAudio){const mean=await sfxLoudness(f);if(Number.isFinite(mean))db=clamp(db+((-18)-mean),-30,3);if(Number.isFinite(f.max))db=Math.min(db,-1-f.max);}const snapped=maybeSnapToBeat(e,e.time,lastBeatAnalysis);out.push({enabled:true,time:snapped.time,eventTime:snapped.time,originalEventTime:e.time,beatOffset:snapped.beatOffset,align:ad.align==='end'?'end':'start',category:cat,file:f,path:f.path,candidates:rankSfxCandidates(cat,tags,e.time+'_'+e.layer,+S.settings.sfx.choiceCount||8,used,e),db,confidence:Math.max(45,Math.min(99,+ad.confidence||(+e.visual?.intensity||e.strength))),reason:(ad.why||e.visual?.why||e.reason)+(snapped.beatOffset!=null?' · Beat snap '+(snapped.beatOffset>=0?'+':'')+snapped.beatOffset.toFixed(3)+'s':''),evidence:[e.type,e.meta?.property||e.meta?.preset||'',e.visual?.action||'',e.visual?.motion||''].filter(Boolean).join(' · '),visualTags:tags,eventType:e.type,event:e,originalPath:f.path,originalCategory:cat});}sfxSuggestions=out;renderSfxSuggestions();state.textContent=`${out.length} Cue رویدادی · ${sfxAtmosphereSuggestions.length} پیشنهاد محیطی`;detail.textContent=`Timeline ${analysis.events?.length||0} · Vision ${vision.length} · Planner ${planner?planner.size:0} · Beat ${lastBeatAnalysis?.bpm?lastBeatAnalysis.bpm+' BPM ('+lastBeatAnalysis.confidence+'%)':'ندارد'} · سکوت برای رویدادهای ضعیف حفظ شد`;toast('تحلیل Sound Design آماده شد','success');}catch(e){state.textContent='تحلیل ناموفق';detail.textContent=e.message;toast('خطای SFX: '+e.message,'error');log('SFX Analyze: '+e.stack||e.message);}finally{N.endLocalAIJob?.();status('آماده');}}
$('#btnAnalyzeSfx')?.addEventListener('click',async()=>{const b=$('#btnAnalyzeSfx');if(b.disabled)return;b.disabled=true;try{await analyzeSfx();}finally{b.disabled=false;}});
function currentSfxPlan(){return sfxSuggestions.concat(sfxAtmosphereSuggestions).filter(x=>x.enabled!==false&&x.path).map(x=>({time:x.time,eventTime:x.eventTime??x.time,align:x.align||'start',category:x.category,path:x.path,db:x.db,ambient:!!x.ambient,duration:x.duration,originalEventTime:x.originalEventTime}));}
$('#btnPreviewSfxPlan')?.addEventListener('click',async()=>{try{const plan=currentSfxPlan();if(!plan.length){toast('هیچ پیشنهاد فعالی نیست','error');return;}const r=await host('applySfxPlan',{plan,preview:true,compId:lastSfxAnalysis?.comp?.id});if(r.errors?.length)throw Error(r.created+' صدا ساخته شد؛ '+r.errors.map(x=>x.error).join(' · '));toast(r.created+' Preview صوتی در زمان واقعی رویدادها ساخته شد','success');}catch(e){toast('Host SFX Preview: '+e.message,'error');}});
$('#btnClearSfxPreview')?.addEventListener('click',async()=>{try{const r=await host('removeSfxPreview');toast((r.removed||0)+' Preview پاک شد','success');}catch(e){toast(e.message,'error');}});
$('#btnRemoveSfx')?.addEventListener('click',async()=>{try{const r=await host('removeGhafSfx');toast((r.removed||0)+' SFX حذف شد','success');}catch(e){toast(e.message,'error');}});
$('#btnApplySfx')?.addEventListener('click',async()=>{try{const plan=currentSfxPlan();if(!plan.length){toast('هیچ پیشنهاد فعالی نیست','error');return;}const r=await host('applySfxPlan',{plan,preview:false,compId:lastSfxAnalysis?.comp?.id});if(r.errors?.length)throw Error(r.created+' صدا ساخته شد؛ '+r.errors.map(x=>x.error).join(' · '));await host('removeSfxPreview');if(S.settings.sfx?.learnChoices!==false&&N.learnSfxDecision){const records=[];for(const x of sfxSuggestions){const sig=eventSignature(x.event);if(x.enabled===false&&!x.rejectionRecorded)records.push({action:'reject',signature:sig,category:x.originalCategory||x.category,path:x.originalPath||x.path,eventType:x.eventType});else if(x.enabled===false)continue;else if(x.userChanged||x.path!==x.originalPath||x.category!==x.originalCategory)records.push({action:'replace',signature:sig,category:x.category,path:x.path,fromPath:x.originalPath,fromCategory:x.originalCategory,visualContext:x.event?.visual,strength:x.event?.strength,timingAdjustment:(x.time-x.originalEventTime)||0,eventType:x.eventType});else records.push({action:'accept',signature:sig,category:x.category,path:x.path,eventType:x.eventType});}N.learnSfxDecision(records);sfxCatalog=N.loadSfxCatalog();renderSfxLibraryStatus();}toast(r.created+' SFX اعمال شد و انتخاب‌ها برای دفعات بعد یاد گرفته شدند','success');}catch(e){toast('Host SFX Apply: '+e.message,'error');}});
function updateSfxVisionStatus(){const st=$('#sfxVisionStatus'),detail=$('#sfxVisionStatusDetail'),r=N.checkLocalRoles?.(S.settings.localAI),run=N.localAIStatus?.();if(st)st.textContent=r?.ready?.vision?(run?.running&&run.role==='vision'?'Vision آماده و فعال است':'مدل Vision پیدا شد؛ هنگام Analyze خودکار بارگذاری می‌شود.'):'مدل Vision در مسیر مشخص‌شده پیدا نشد.';if(detail)detail.textContent=(r?.paths?.visionModel?String(r.paths.visionModel).split(/[\\/]/).pop():'Qwen2.5-VL-3B')+(r?.ready?.mmproj?' · mmproj آماده':' · mmproj لازم است');}
$('#btnCheckVision')?.addEventListener('click',()=>{saveLocalAIControls();const r=checkLocalRoles(false);updateSfxVisionStatus();toast(r?.ready?.vision&&r?.ready?.mmproj?'Vision آماده است':'مسیر Vision/mmproj را بررسی کن',r?.ready?.vision&&r?.ready?.mmproj?'success':'error');});
$('#btnOpenVisionSettings')?.addEventListener('click',()=>{openPage('audio');setTimeout(()=>$('#visionModelSettings')?.scrollIntoView({behavior:'smooth',block:'center'}),60);});
['sfxDensityLevel','sfxMotionLevel','sfxMixLevel','sfxDuckLevel','sfxVarietyLevel'].forEach(id=>$('#'+id)?.addEventListener('change',()=>{applySfxLevelControls();saveSfxSettings();}));['sfxBeatMode','sfxBeatSync','sfxEnvironmentSuggestions','sfxLearnChoices','sfxVisualEnabled','sfxUseCuts','sfxUseScenes','sfxUseMotion','sfxUseEffects','sfxUseMarkers','sfxUseTypography','sfxUseCaptions','sfxAvoidRepeats'].forEach(id=>$('#'+id)?.addEventListener('change',saveSfxSettings));

$('#btnResetSfxLearning')?.addEventListener('click',()=>{if(confirm('یادگیری ساندافکت پاک شود؟')){N.resetSfxLearning?.();sfxCatalog=N.loadSfxCatalog();renderSfxLibraryStatus();toast('یادگیری صدا پاک شد');}});
// R13 Audio standardization — loudness-aware gain + optional dialogue ducking
function classifyAudioRole(a){const x=((a?.layer||'')+' '+(a?.path||'')).toLowerCase();if(/^ghaf_sfx_|varna_sfx_|sfx|sound fx|whoosh|hit|impact|click|pop|glitch/.test(x)||/\\sfx\\|\/sfx\//.test(x))return 'sfx';if(/music|song|track|theme|beat|underscore|موزیک|آهنگ/.test(x))return 'music';if(/ambience|ambient|atmo|forest|jungle|city|traffic|room tone|environment|محیط/.test(x))return 'ambience';return 'dialogue';}
function roleTarget(role,a){const base=+a.targetLUFS||-16,profiles={social:[0,-10,-14,-6],dialogue:[0,-15,-18,-10],balanced:[0,-9,-13,-6],cinematic:[0,-7,-12,-4]},v=profiles[a.mixProfile||'social']||profiles.social,off={dialogue:v[0],music:v[1],ambience:v[2],sfx:v[3]};return base+(+off[role]||0);}
async function analyzeAudioMix(){
 saveSfxSettings();await syncProjectContext();const st=$('#audioMixStatus'),detail=$('#audioMixDetail');st.textContent='در حال اندازه‌گیری صدا…';
 try{const analysis=await host('analyzeComposition',{captions:S.exportGroups()}),settings=S.settings.sfx.audioStandard||audioStandardFromUI(),cache=new Map(),plan=[],warnings=[];
  for(const a of analysis.audioSources||[]){
   if(!a.path||a.timeRemap||(+a.stretch||100)<=0){warnings.push((a.layer||'Source')+' نیاز به رندر صوتی دارد');continue;}
   const ratio=(+a.stretch||100)/100,range={start:Math.max(0,(a.inPoint-a.startTime)/ratio),duration:(a.outPoint-a.inPoint)/ratio},key=a.path+'|'+range.start+'|'+range.duration;
   let m=cache.get(key);if(!m){m=await N.measureLoudness(a.path,S.settings.ffmpeg,range);cache.set(key,m);}
   if(!Number.isFinite(m.integrated)){warnings.push(a.layer+': صدای قابل اندازه‌گیری پیدا نشد');continue;}
   const role=classifyAudioRole(a),target=roleTarget(role,settings),base=Math.max(...(a.balanceBase||a.levels||[0,0]).map(Number));
   let gain=target-m.integrated-base;if(Number.isFinite(m.truePeak))gain=Math.min(gain,(+settings.truePeak)-m.truePeak-base);gain=clamp(gain,-48,18);
   plan.push({layerId:a.layerId,layerIndex:a.layerIndex,layerName:a.layer,path:a.path,role,gainDb:+gain.toFixed(2),measuredLUFS:m.integrated,truePeak:m.truePeak,targetLUFS:target,inPoint:+a.inPoint||0,outPoint:+a.outPoint||0});
  }
  const captionWindows=S.exportGroups().map(x=>({start:x.start,end:x.end}));
  const duckWindows=captionWindows.length?captionWindows:plan.filter(x=>x.role==='dialogue').map(x=>({start:x.inPoint,end:x.outPoint}));
  audioMixPlan={compId:analysis.comp.id,plan,duckWindows,truePeak:settings.truePeak,duckDb:+settings.duckDb||0,applyDucking:settings.applyDucking!==false};
  st.textContent=plan.length+' منبع صوتی تحلیل شد';detail.textContent=plan.map(x=>x.role+': '+x.measuredLUFS.toFixed(1)+' LUFS → '+x.gainDb.toFixed(1)+' dB').slice(0,8).join(' · ')+(warnings.length?' · '+warnings.join(' · '):'');return audioMixPlan;
 }catch(e){st.textContent='تحلیل صدا ناموفق';detail.textContent=e.message;throw e;}
}
$('#btnAnalyzeAudioMix')?.addEventListener('click',async()=>{try{await analyzeAudioMix();toast('تحلیل Loudness آماده شد','success');}catch(e){toast(e.message,'error');}});
$('#btnApplyAudioBalance')?.addEventListener('click',async()=>{try{const plan=await analyzeAudioMix(),r=await host('applyAudioBalance',plan);$('#audioMixStatus').textContent=`${r.applied||0} لایه تراز شد${r.skipped?' · '+r.skipped+' لایه حفظ شد':''}`;$('#audioMixDetail').textContent='Gain بر اساس Loudness منبع تنظیم شد'+(plan.applyDucking?' و Music/Ambience زیر بازه‌های Dialogue Duck شد.':'؛ Ducking خاموش است.')+' · True Peak هر منبع محدود شده؛ Master نهایی همچنان در خروجی باید Meter شود.';if(r.warnings?.length)$('#audioMixDetail').textContent+=' · '+r.warnings.join(' · ');toast('تراز صوتی اعمال شد؛ '+(r.skipped||0)+' لایه حفظ شد','success');}catch(e){toast('Audio Balance: '+e.message,'error');}});
$('#audioStandardPreset')?.addEventListener('change',()=>{const m={web:-16,broadcast:-23,atsc:-24},v=$('#audioStandardPreset').value;if(m[v]!=null)$('#audioTargetLUFS').value=m[v];saveSfxSettings();audioMixPlan=null;});['audioMixProfile','audioTargetLUFS','audioTruePeak','audioDuckDb','audioApplyDucking'].forEach(id=>$('#'+id)?.addEventListener('change',()=>{saveSfxSettings();audioMixPlan=null;}));


// Settings profiles — libraries are deliberately stored elsewhere and are never reset/imported here.
let settingsProfiles=[];
function settingsSnapshot(){return JSON.parse(JSON.stringify(S.settings));}
async function renderSettingsProfiles(){const box=$('#settingsProfileList');if(!box)return;let folder='';try{folder=(await host('getProjectLocation')).folder||'';}catch(e){}window.__varnaProjectFolder=folder;if($('#profileStorageHint'))$('#profileStorageHint').textContent=folder?'Profileهای این پروژه در '+folder+' ذخیره می‌شوند.':'پروژه AEP هنوز ذخیره نشده؛ فعلاً Profile در فضای عمومی Varna ذخیره می‌شود.';settingsProfiles=N.listSettingsProfiles?N.listSettingsProfiles(folder):[];box.innerHTML='';settingsProfiles.forEach(p=>{const row=document.createElement('div');row.className='settings-profile-row';row.innerHTML=`<button class="profile-pick"><b>${esc(p.name)}</b><small>${esc((p.createdAt||'').replace('T',' ').slice(0,16))}</small></button><button class="btn tiny danger-soft">حذف</button>`;row.querySelector('.profile-pick').addEventListener('click',()=>{box.querySelectorAll('.settings-profile-row').forEach(x=>x.classList.remove('active'));row.classList.add('active');row.dataset.id=p.id;if($('#settingsProfileName'))$('#settingsProfileName').value=p.name;});row.querySelector('.danger-soft').addEventListener('click',()=>{N.deleteSettingsProfile(p.id,window.__varnaProjectFolder||'');renderSettingsProfiles();});box.appendChild(row);});if(!settingsProfiles.length)box.innerHTML='<div class="hint">هنوز پروفایل تنظیماتی ذخیره نشده است.</div>';}
function selectedSettingsProfile(){const id=$('#settingsProfileList .settings-profile-row.active')?.dataset.id;return settingsProfiles.find(x=>x.id===id)||null;}
function applySettingsObject(obj){if(!obj||typeof obj!=='object')return;const merge=(a,b)=>{for(const k of Object.keys(b)){if(['__proto__','constructor','prototype'].includes(k))continue;if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object')merge(a[k],b[k]);else a[k]=b[k];}return a;};S.settings=merge(S.defaults(),JSON.parse(JSON.stringify(obj)));S.saveSettings();loadControls();loadLocalAIControls();loadSfxSettings();renderAll();updateKashidaAvailability();schedulePreview(true);}
$('#btnSaveSettingsProfile')?.addEventListener('click',()=>{try{const name=$('#settingsProfileName')?.value.trim()||'';N.saveSettingsProfile(name,settingsSnapshot(),window.__varnaProjectFolder||'');renderSettingsProfiles();toast('پروفایل تنظیمات ذخیره شد','success');}catch(e){toast(e.message,'error');}});
$('#btnApplySettingsProfile')?.addEventListener('click',()=>{const p=selectedSettingsProfile();if(!p){toast('یک پروفایل را انتخاب کن','error');return;}applySettingsObject(p.settings);toast('پروفایل اعمال شد','success');});
$('#btnExportSettingsProfile')?.addEventListener('click',()=>{try{const folder=B.chooseFolder('پوشه Export تنظیمات Varna');if(!folder)return;const name=$('#settingsProfileName')?.value.trim()||'Varna_Settings';const f=N.exportSettingsProfile(folder,name,settingsSnapshot());toast('فایل تنظیمات ذخیره شد: '+f,'success');}catch(e){toast(e.message,'error');}});
$('#btnImportSettingsProfile')?.addEventListener('click',()=>{try{const f=B.chooseFile('Import تنظیمات Varna',['json']);if(!f)return;const x=N.importSettingsProfile(f);applySettingsObject(x.settings);if($('#settingsProfileName'))$('#settingsProfileName').value=x.name||'Imported';toast('تنظیمات Import و اعمال شد','success');}catch(e){toast(e.message,'error');}});
$('#btnResetSettingsNow')?.addEventListener('click',()=>{S.resetToDefaults({preserveSystem:true});loadControls();loadLocalAIControls();loadSfxSettings();renderAll();toast('تنظیمات کاری به پیش‌فرض برگشت؛ Libraryها حفظ شدند','success');});

// Output
async function refreshOutputTargets36(){try{const r=await host('getOutputComps36'),select=$('#outputTarget36'),previous=select.value;select.innerHTML='<option value="">خودکار · کامپوزیشن فعال یا منبع</option>';for(const c of r.items||[]){const option=document.createElement('option');option.value=String(c.id);option.textContent=c.name+' · '+c.width+'×'+c.height;select.appendChild(option);}if((r.items||[]).some(c=>String(c.id)===previous))select.value=previous;else select.value='';}catch(e){$('#output35Status').textContent='خواندن کامپوزیشن‌ها: '+e.message;}}
$('#outputReadTargets36').addEventListener('click',refreshOutputTargets36);
document.querySelector('.nav-item[data-page="output"]')?.addEventListener('click',refreshOutputTargets36);
async function checkOutput(options={}){const target=options.target??$('#outputTarget36').value,light=options.profile==='light';let lines=[],hostOk=false,compInfo=null,safeMismatch=false,hostError41=null;const outputBlocking36=[];lines.push((S.groups.length?'✓':'✗')+' کپشن‌ها — '+S.groups.length);try{let c;try{c=await host('checkOutput',{compId:target?Number(target):undefined,fallbackCompId:S.source?.compId,fallbackCompName:S.source?.comp});}catch(first){if(B.nativeBusy&&B.waitForIdle)await B.waitForIdle({timeout:120000});if(B.reconnect)await B.reconnect();c=await host('checkOutput',{compId:target?Number(target):undefined,fallbackCompId:S.source?.compId,fallbackCompName:S.source?.comp});}hostOk=!!c.comp;compInfo=c;lines.push((c.comp?'✓':'✗')+' Composition — '+(c.compName||'ندارد'));}catch(e){hostError41=e;lines.push('✗ After Effects Host — '+e.message);}const audit=S.auditTranscript({fps:S.source?.fps||25});const overlaps=audit.issues.filter(x=>x.type==='overlap');if(overlaps.length)lines.push('⚠ '+overlaps.length+' هم‌پوشانی کپشن؛ هشدار است و زمان‌بندی خروجی تغییر نمی‌کند');const estimates=audit.issues.filter(x=>x.type==='estimate');if(estimates.length)lines.push('⚠ '+estimates.length+' زمان واژهٔ تخمینی؛ با صدا بررسی کن');if(S.settings.safe.active&&S.settings.safe.enforceText){const p=safeUiPreset(),ratio=p.width/p.height,actual=compInfo?.width&&compInfo?.height?compInfo.width/compInfo.height:null;if(actual&&Math.abs(actual/ratio-1)>.05){lines.push('✗ نسبت تصویر Composition با Safe Zone متفاوت است؛ گزینهٔ تغییر ابعاد را فعال کن یا Preset درست را انتخاب کن');safeMismatch=true;}else lines.push('✓ محدودسازی متن به Safe Zone فعال است');}const anyBg=!light&&S.groups.some(g=>S.bgFor(g).enabled),needsTB=!light&&S.groups.some(g=>{const b=S.bgFor(g);return b.enabled&&!b.aeOptics&&!['liquid','aeGlass','textGlow'].includes(b.style)&&b.engine==='textbox2'&&b.gradientEnabled===false&&b.rimGradient===false;});if(needsTB&&hostOk){try{const found=typeof compInfo.textBox2==='boolean'?compInfo.textBox2:(await host('detectTextBox2')).installed;lines.push((found?'✓':'✗')+' TextBox 2 — '+(found?'آماده':'برای حالت TextBox 2 نصب نیست'));if(!found)outputBlocking36.push('TextBox 2 نصب نیست. در مدل بک‌گراند موتور Auto یا Native را انتخاب کن.');}catch(e){lines.push('⚠ TextBox 2 — بررسی نشد');}}else if(anyBg)lines.push('✓ Background — Native/Auto قابل ساخت است');else lines.push('• Background خاموش');lines.push('• خروجی کپشن‌به‌کپشن و مطابق ترتیب انتخابی ساخته می‌شود');if(!S.groups.length)outputBlocking36.push('کپشنی برای ساخت وجود ندارد.');if(hostError41)outputBlocking36.push('بررسی ارتباط با افتر کامل نشد: '+hostError41.message);else if(!hostOk)outputBlocking36.push('کامپوزیشن مقصد پیدا نشد. دکمهٔ «خواندن کامپوزیشن‌های پروژه» را بزن و مقصد را از فهرست بالای حالت خروجی انتخاب کن.');if(safeMismatch)outputBlocking36.push('نسبت تصویر Safe Zone با کامپوزیشن مقصد متفاوت است؛ Preset متناسب انتخاب کن یا محدودسازی متن در Safe Zone را خاموش کن.');$('#checkOutput').textContent=lines.join('\n');return {comp:compInfo,errors:outputBlocking36};}
async function buildOutputSafe(comp,groups,options){
  const {mode,jsonComment,clearOld,profile,update}=options;
  return window.VarnaOutput35.build({call:(...args)=>B.call(...args),reconnect:()=>B.reconnect(),waitForIdle:()=>B.waitForIdle?B.waitForIdle({timeout:120000}):Promise.resolve(),inspectSession:id=>B.call('getOutputSession41',{requestId41:id},{timeout:120000}),profile41:profile,prepared:true,markerBatches:comp.markerBatches===true,yield:()=>new Promise(resolve=>{const t=setTimeout(resolve,profile==='light'?80:40);if(t&&t.ref)t.ref();}),phase:(phase,g)=>{const names={begin:'آماده‌سازی جلسهٔ خروجی',build:'ساخت کپشن‌ها',commit:'نهایی‌سازی خروجی؛ حفظ خروجی قبلی تا موفقیت',cleanup:'انتظار پایان دستور و پاک‌سازی خروجی نیمه‌ساخته'};$('#output35Status').textContent=names[phase]||phase;},cancelled:()=>window.VarnaOutputControl37?.cancelled===true,update37:update,progress:(done,total,g)=>{status(`ساخت کپشن ${Math.min(done+1,total)} از ${total} · ${Number(g.start).toFixed(2)} ثانیه`);$('#output35Status').textContent=`${done} از ${total} کپشن آماده · دستور بعدی پس از پاسخ افتر اجرا می‌شود`;GHAFPageProgress.set(Math.round(done/total*100),`ساخت ${done}/${total}`);}},comp,groups,mode,jsonComment,clearOld);
}
function selectedOutputOptions(){
 return {mode:$('#outputMode').value,profile:$('#outputPerformance41')?.value||'steady',target:$('#outputTarget36').value,jsonComment:$('#jsonComment').checked,clearOld:$('#clearOld').checked,analyze:$('#outputAnalyze41')?.checked,update:window.VarnaOutputControl37?.update===true};
}
function preparedOutputGroups(options){
 const groups=window.VarnaOutput35.prepare(S.exportGroups(),options.profile);
 if(!groups.length)throw Error('کپشنی برای ساخت وجود ندارد.');
  if(groups.some(g=>g.highlight37?.rawIndices38?.length&&g.anim?.smartTemplate))throw Error('هایلایت روی قالب Smart به متن داخلی قالب نیاز دارد؛ برای این کپشن از Text Layer وارنا استفاده کن.');
  if(options.mode==='marker'){
   if(groups.some(g=>window.VarnaBackgroundMotion81.isAnimated(g.bg)))throw Error('برای خروجی با موشن پس‌زمینه، خروجی Text Layer جدا را انتخاب کن.');
   if(groups.some(g=>g.anim?.template38?.id||g.anim?.smartTemplate))throw Error('برای قالب‌های پروژه و موگرت، خروجی Text Layer جدا را انتخاب کن.');
   if(groups.some(g=>g.stack37||g.word39||g.anim?.word39||g.highlight37?.rawIndices38?.length||(g.anim?.kinetic40&&g.anim.kinetic40.enabled!==false)))throw Error('برای هایلایت، موشن واژه یا چیدمان پله‌ای، خروجی Text Layer جدا را انتخاب کن.');
   if(groups.some(g=>g.safeBox))throw Error('برای محدودسازی هر کپشن در Safe Zone، خروجی Text Layer را انتخاب کن.');
   if(groups.some(g=>{const a=g.anim||{};return a.mode==='native'||(a.preset&&a.preset!=='none')||a.typingEnabled===true;}))throw Error('برای موشن جداگانه، خروجی Text Layer را انتخاب کن.');
  }
 return groups;
}
let outputBusy35=false;
$('#btnCheckOutput').addEventListener('click',()=>{if(!outputBusy35&&!B.outputBusy)checkOutput(selectedOutputOptions());});
$('#btnBuildOutput').addEventListener('click',async()=>{
 if(outputBusy35||B.outputBusy)return;
 outputBusy35=true;$('#btnBuildOutput').disabled=true;
 let complete=false,previewRemoved=false;
 const options=selectedOutputOptions();
 if(window.VarnaOutputControl37)window.VarnaOutputControl37.cancelled=false;
 const cancel37=$('#cancelOutput37');
 if(cancel37){cancel37.hidden=false;cancel37.disabled=false;cancel37.textContent='توقف ساخت و پاک‌سازی خروجی نیمه‌ساخته';}
 try{
  let groups=preparedOutputGroups(options);
  B.outputBusy=true;
  if(!options.analyze)window.VarnaHighlightUI38?.cancel?.();
  invalidateMotion();clearTimeout(previewTimer);previewEpoch++;previewAgain=false;
  $('#output35Status').textContent='بررسی مقصد خروجی…';status('آماده‌سازی خروجی');
  if(B.waitForIdle)await B.waitForIdle({timeout:120000});
  if(B.blocked&&B.reconnect)await B.reconnect();
  if(window.VarnaOutputControl37?.cancelled)throw Error('ساخت با درخواست شما متوقف شد.');
  if(window.VarnaHighlightUI38&&S.keywordsEnabled88()&&options.analyze){
   status('بررسی کلمات برجسته پیش از خروجی…');
   await window.VarnaHighlightUI38.ensure();groups=preparedOutputGroups(options);
  }
  const preflight=await checkOutput(options);
  if(preflight.errors.length)throw Error(preflight.errors.join('\n'));
  if(window.VarnaOutputControl37?.cancelled)throw Error('ساخت با درخواست شما متوقف شد.');
  GHAFPageProgress.start('ساخت خروجی');
  const comp=preflight.comp?.id!=null?preflight.comp:await host('getActiveCompInfo');
  $('#output35Status').textContent='پاک‌سازی پیش‌نمایش مقصد پیش از ساخت…';
  await host('removeLivePreview',{compId:comp.id});previewRemoved=true;lastLivePreviewSignature='';
  const r=await buildOutputSafe(comp,groups,options);complete=true;
  S.settings.livePreview=false;S.saveSettings();
  for(const id of ['livePreview','livePreviewGlobal'])if($('#'+id))$('#'+id).checked=false;
  $('#output35Status').textContent=r.created+' خروجی کامل ساخته شد.'+(sceneRepairNote47(groups)?' · '+sceneRepairNote47(groups):'')+(r.reused37?' · '+r.reused37+' کپشن بدون تغییر حفظ شد.':'')+(window.VarnaHighlightUI38?.outputNote()?' · '+window.VarnaHighlightUI38.outputNote():'');status('خروجی کامل شد');toast(r.created+' خروجی ساخته شد','success');
 }catch(e){GHAFPageProgress.fail();$('#output35Status').textContent='خروجی کامل نشد: '+e.message;status('ساخت خروجی متوقف شد');toast(e.message,'error');log('Output: '+(e.stack||e.message));}
 finally{
  B.outputBusy=false;scheduleProjectStateSave();
  if(cancel37)cancel37.hidden=true;
  outputBusy35=false;$('#btnBuildOutput').disabled=false;
  if(complete)GHAFPageProgress.set(100,'خروجی کامل شد');
  else if(previewRemoved&&S.settings.livePreview)schedulePreview(true);
 }
});
$('#btnExportSrt')?.addEventListener('click',()=>{try{if(!S.groups.length){toast('کپشنی برای SRT وجود ندارد','error');return;}const folder=B.chooseFolder('پوشه ذخیره SRT');if(!folder)return;const file=N.exportSrtFile(folder,S.exportGroups(),S.source?.layer||'GHAF_Subtitles');if($('#exportSrtProjectData')?.checked)N.exportSubtitleBundle(file,projectSnapshot());$('#srtStatus').textContent='ذخیره شد: '+file;toast('SRT و اطلاعات انتخابی ذخیره شد','success');projectStageCommitted87('output');}catch(e){toast(e.message,'error');}});
$('#btnImportSrt')?.addEventListener('click',()=>{try{const file=B.chooseFile('انتخاب فایل SRT',['srt']);if(!file)return;const items=N.parseSrtFile(file);if(!confirm(`${items.length} کپشن از SRT وارد شود و کپشن‌های فعلی جایگزین شوند؟`))return;const backup=N.importSubtitleBundle(file);if(backup&&backup.version===2&&Array.isArray(backup.groups)&&Array.isArray(backup.words)){S.pushUndo();S.groups=backup.groups;S.words=backup.words;S.nextGroup=backup.nextGroup||Math.max(1,...backup.groups.map(g=>+g.id||0))+1;S.selectedId=S.groups[0]?.id||null;S.baselineGroups=backup.baselineGroups||[];S.baselineWords=backup.baselineWords||[];Object.assign(S.settings,backup.settings||{});S.saveSettings();loadControls();S.selectedWordIds.clear();}else S.importManualCaptions(items);selectedGroups.clear();renderAll();$('#srtStatus').textContent=`${items.length} کپشن از SRT وارد شد${backup?' · تنظیمات و ویرایش‌ها بازیابی شدند':''}`;toast('SRT وارد شد','success');openPage('text');}catch(e){toast(e.message,'error');}});

// Shortcuts
// Local AI runtime · R13 — fixed role folders, no external model manager
const resourceFields={profile:'resourceProfile',threads:'resourceThreads',gpuLayers:'localGPU',context:'localContext',batchSize:'resourceBatch',ubatchSize:'resourceMicroBatch',maxTokens:'resourceTokens',priority:'resourcePriority',reserveRamGB:'resourceReserve'};
function localAIFromUI(){const x=Object.assign({},N.defaultLocalAI||{},S.settings.localAI||{});for(const [key,id] of Object.entries({root:'localRoot',runtimeDir:'localRuntimeDir',typeDir:'localTypeDir',textDir:'localTextDir',translatorDir:'localTranslatorDir',visionDir:'localVisionDir',mmproj:'localProjector',port:'localPort',...resourceFields})){const el=$('#'+id);if(el)x[key]=el.type==='number'?Number(el.value):el.value.trim();}x.releaseAfterJob=$('#resourceReleaseAfterJob')?.checked!==false;x.whisperGPU=$('#resourceWhisperGPU')?.checked!==false;return R.normalize(x,N.hardwareInfo?.().cores||8);}
function saveLocalAIControls(){const raw=localAIFromUI(),resolved=N.resolveLocalPaths?.(raw)||raw;S.settings.localAI=Object.assign(raw,{exe:resolved.exe||raw.exe,typeModel:resolved.typeModel||'',textModel:resolved.textModel||'',translatorModel:resolved.translatorModel||'',visionModel:resolved.visionModel||'',mmproj:resolved.mmproj||''});N.configureResources?.(raw);S.settings.threads=raw.threads;S.settings.vision=S.settings.vision||{};S.settings.vision.model=raw.visionModel||'';S.saveSettings();updateResourceSummary();updateLocalEngineBadge();return raw;}
function loadLocalAIControls(){const x=R.normalize(Object.assign({},N.defaultLocalAI||{},S.settings.localAI||{}),N.hardwareInfo?.().cores||8);for(const [key,id] of Object.entries({root:'localRoot',runtimeDir:'localRuntimeDir',typeDir:'localTypeDir',textDir:'localTextDir',translatorDir:'localTranslatorDir',visionDir:'localVisionDir',mmproj:'localProjector',port:'localPort',...resourceFields})){if($('#'+id))$('#'+id).value=x[key]??'';}if($('#resourceReleaseAfterJob'))$('#resourceReleaseAfterJob').checked=x.releaseAfterJob;if($('#resourceWhisperGPU'))$('#resourceWhisperGPU').checked=x.whisperGPU;N.configureResources?.(x);updateResourceSummary();updateLocalEngineBadge();}
function updateResourceSummary(){const x=localAIFromUI(),hw=N.hardwareInfo?.(),run=N.localAIStatus?.();if($('#resourceSummary'))$('#resourceSummary').textContent=x.threads+' رشته CPU · '+x.gpuLayers+' لایه GPU · Context '+x.context.toLocaleString()+' · یک پردازش هم‌زمان';if($('#hardwareSummary'))$('#hardwareSummary').textContent=hw?hw.cores+' رشتهٔ سیستم · '+hw.freeRamGB.toFixed(1)+' GB حافظه آزاد از '+hw.totalRamGB.toFixed(0)+' GB':'اطلاعات سخت‌افزار داخل پنل After Effects نمایش داده می‌شود';if($('#resourceRuntime'))$('#resourceRuntime').textContent=run?.running?'فعال · '+(run.role||'')+' · '+(run.busy||0)+' در حال اجرا · '+(run.queued||0)+' در صف':'موتور خاموش؛ در زمان نیاز بارگذاری می‌شود';}
$('#resourceProfile')?.addEventListener('change',e=>{if(e.target.value==='custom')return;S.settings.localAI=Object.assign(localAIFromUI(),N.resourcePreset?.(e.target.value)||R.preset(e.target.value,8));loadLocalAIControls();saveLocalAIControls();});
Object.entries(resourceFields).filter(([k])=>!['profile','gpuLayers','context'].includes(k)).forEach(([key,id])=>$('#'+id)?.addEventListener('change',()=>{if($('#resourceProfile'))$('#resourceProfile').value='custom';saveLocalAIControls();loadLocalAIControls();}));
$('#resourceWhisperGPU')?.addEventListener('change',()=>{if($('#resourceProfile'))$('#resourceProfile').value='custom';saveLocalAIControls();});
$('#resourceReleaseAfterJob')?.addEventListener('change',saveLocalAIControls);
$('#btnReleaseResources')?.addEventListener('click',()=>{$('#stopLocalAI')?.click();updateResourceSummary();});
$('#chooseLocalRoot')?.addEventListener('click',()=>{const f=B.chooseFolder('ریشه whisper.cpp');if(f){$('#localRoot').value=f;const rt=$('#localRuntimeDir');if(rt&&!rt.value.trim())rt.value=f;saveLocalAIControls();checkLocalRoles(false);}});
$('#chooseRuntimeDir')?.addEventListener('click',()=>{const f=B.chooseFolder('پوشه llama.cpp runtime');if(f){$('#localRuntimeDir').value=f;saveLocalAIControls();checkLocalRoles(false);}});
$$('.role-folder').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.dataset.roleFolder,el=$('#'+id),f=B.chooseFolder('پوشه مدل');if(f&&el){el.value=f;saveLocalAIControls();checkLocalRoles(false);}}));
['localRoot','localRuntimeDir','localTypeDir','localTextDir','localTranslatorDir','localVisionDir','localPort','localGPU','localContext'].forEach(id=>$('#'+id)?.addEventListener('change',()=>{if(['localGPU','localContext'].includes(id)&&$('#resourceProfile'))$('#resourceProfile').value='custom';saveLocalAIControls();checkLocalRoles(false);}));
$('#chooseProjector')?.addEventListener('click',()=>{const f=B.chooseFile('mmproj سازگار با Vision',['gguf']);if(f){$('#localProjector').value=f;saveLocalAIControls();checkLocalRoles(false);}});
$('#localProjector')?.addEventListener('change',()=>{saveLocalAIControls();checkLocalRoles(false);});
$('#stopLocalAI')?.addEventListener('click',()=>{N.stopLocalAI();updateLocalEngineBadge();if($('#localAIStatus'))$('#localAIStatus').textContent='موتور محلی متوقف شد؛ در کار بعدی خودکار اجرا می‌شود.';});



// AE-style shortcuts are scoped to the focused panel; input editors retain native undo/clipboard.
function editingTarget(e){const el=e.target;return !!el&&(el.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||!!el.closest?.('.ghaf-modal'));}
let captionClipboard=null;
function selectedCaptionExports(){const ids=selectedGroups.size?[...selectedGroups]:[S.selectedId];return S.exportGroups().filter(g=>ids.includes(g.id));}
function pasteCaptions(items,plain){if(!items?.length&& !plain)return;S.pushUndo();const added=[];if(items?.length){items.forEach(x=>{const id=S.nextGroup++;S.groups.push({id,manual:true,preserve:true,wordIds:[],text:String(x.rawText||x.text||''),start:+x.start||0,end:Math.max((+x.start||0)+.04,+x.end||1),textOverride:null,styleOverride:x.style||null,animOverride:x.anim||null,bgOverride:x.bg||null});added.push(id);});}else {const id=S.nextGroup++,start=S.current()?S.groupEnd(S.current()):0;S.groups.push({id,manual:true,preserve:true,wordIds:[],text:plain,start,end:start+2});added.push(id);}S.groups.sort((a,b)=>S.groupStart(a)-S.groupStart(b));selectedGroups.clear();added.forEach(id=>selectedGroups.add(id));S.select(added[0]);renderAll();}
['copy','cut'].forEach(type=>document.addEventListener(type,e=>{if(editingTarget(e))return;const items=selectedCaptionExports();if(!items.length||!e.clipboardData)return;const plain=items.map(x=>x.rawText).join('\n');e.clipboardData.setData('text/plain',plain);try{e.clipboardData.setData('application/x-ghaf-captions+json',JSON.stringify(items));}catch(ignore){}captionClipboard={items,plain};e.preventDefault();if(type==='cut'){S.deleteGroups(items.map(x=>x.id));selectedGroups.clear();renderAll();}}));
document.addEventListener('paste',e=>{if(editingTarget(e)||!e.clipboardData)return;const plain=e.clipboardData.getData('text/plain');let items=null;try{const parsed=JSON.parse(e.clipboardData.getData('application/x-ghaf-captions+json')||'null');if(Array.isArray(parsed)&&parsed.every(x=>typeof x.text==='string'&&Number.isFinite(+x.start)&&Number.isFinite(+x.end)))items=parsed;}catch(ignore){}if(!items&&captionClipboard?.plain===plain)items=captionClipboard.items;if(items||plain){e.preventDefault();pasteCaptions(items,plain);}});
document.addEventListener('keydown',e=>{if(!$('#modalBackdrop').hidden)return;const ctrl=e.ctrlKey||e.metaKey,key=e.code||('Key'+String(e.key).toUpperCase());
  const kcode=e.keyCode||e.which||0,primary=ctrl&&e.altKey;
  if(ctrl&&!e.altKey&&!e.shiftKey&&(key==='KeyS'||kcode===83)&&projectStateReady){e.preventDefault();e.stopPropagation();clearTimeout(projectSaveTimer);(async()=>{while(projectSaveBusy)await new Promise(done=>setTimeout(done,30));const embedded=await flushProjectState(),info=await B.call('saveCurrentProject',{}, {timeout:180000});projectStateFile=info.file||projectStateFile;toast(embedded?'پروژه و دادهٔ پنل ذخیره شدند':'پروژه ذخیره شد؛ دادهٔ پنل نیاز به بررسی دارد',embedded?'success':'error');})().catch(x=>toast('ذخیرهٔ پروژه انجام نشد: '+x.message,'error'));return;}
  if(e.altKey&&!e.shiftKey){
    const actions=[openSplitPopup,openMergePopup,openQuickStyle,()=>{const r=applyMemoryToTranscript();renderAll();schedulePreview(true);toast(r.proposals+' مورد برای بررسی پیدا شد');},learnCorrectionShortcut];
    const digit=primary?({Digit1:1,Numpad1:1,Digit2:2,Numpad2:2,Digit3:3,Numpad3:3,Digit4:4,Numpad4:4,Digit5:5,Numpad5:5}[key]||({49:1,97:1,50:2,98:2,51:3,99:3,52:4,100:4,53:5,101:5}[kcode])):({KeyL:1,KeyK:2,KeyJ:3,KeyH:4,KeyG:5}[key]||({76:1,75:2,74:3,72:4,71:5}[kcode]));
    if(digit){e.preventDefault();e.stopImmediatePropagation();actions[digit-1]();return;}
  }
  if(editingTarget(e))return;
  if(ctrl&&key==='KeyZ'){e.preventDefault();if((e.shiftKey?S.redo():S.undo()))renderAll();}
  else if(ctrl&&key==='KeyA'){e.preventDefault();selectedGroups.clear();S.groups.forEach(g=>selectedGroups.add(g.id));renderCaptions();}
  else if(ctrl&&key==='KeyD'){e.preventDefault();pasteCaptions(selectedCaptionExports(),'');}
  else if(ctrl&&['KeyC','KeyX','KeyV'].includes(key)){document.execCommand({KeyC:'copy',KeyX:'cut',KeyV:'paste'}[key]);e.preventDefault();}
  else if((e.key==='Delete'||e.key==='Backspace')&&!ctrl){e.preventDefault();$('#btnDeleteCaption').click();}
},true);
function registerPanelShortcuts(){try{const interest=[];[65,67,68,83,86,88,90].forEach(keyCode=>{[false,true].forEach(shiftKey=>interest.push({keyCode,ctrlKey:true,shiftKey}));});[71,72,74,75,76].forEach(keyCode=>interest.push({keyCode,ctrlKey:false,altKey:true,shiftKey:false}));[49,50,51,52,53,97,98,99,100,101].forEach(keyCode=>interest.push({keyCode,ctrlKey:true,altKey:true,shiftKey:false}));interest.push({keyCode:75,ctrlKey:true,altKey:false,shiftKey:false});interest.push({keyCode:46});window.__adobe_cep__?.registerKeyEventsInterest(JSON.stringify(interest));}catch(e){log('ثبت میانبرهای پنل: '+e.message);}}
// AE may recreate or blur the CEP webview. Reclaim key events when this panel becomes active.
registerPanelShortcuts();window.addEventListener('focus',registerPanelShortcuts);document.addEventListener('visibilitychange',()=>{if(!document.hidden)registerPanelShortcuts();});

async function resetSettingsForNewAfterEffectsSession(){try{const info=await host('sessionInfo'),key='GHAF_AE_SESSION_ID',prev=localStorage.getItem(key);S.loadSettings();if(!prev||prev!==String(info.sessionId)){S.resetToDefaults({preserveSystem:true});localStorage.setItem(key,String(info.sessionId));return true;}return false;}catch(e){log('Session reset check: '+e.message);return false;}}

async function init(){
  // RC6: keep the proven RC4 panel lifecycle, but do not perform heavy scans or continuous host polling at AE startup.
  S.loadSettings();loadSafeSocial();initSafePresetUI();
  if($('#installedProfile')){const p=N.installProfile?.();$('#installedProfile').textContent=p&&p.level!=='Unknown'?'نصب '+p.level+' · بسته‌ها: '+(p.packs||[]).join('، '):'این نصب قدیمی است یا اطلاعات سطح نصب در دسترس نیست.';}
  applyUITheme();bindAeThemeSync();renderSavedBgStyles();renderUserMotionPresets();renderCorrectionMemory();decorateMotionCards();initMotionGallery();refreshMotionCardSelection();bindGradientHandles();
  if($('#livePreviewMode'))$('#livePreviewMode').value=localStorage.getItem('VARNA_LIVE_PREVIEW_MODE')||'fast';
  if($('#correctionMemoryMode'))$('#correctionMemoryMode').value=localStorage.getItem('VARNA_CORRECTION_MEMORY_MODE')||'auto';
  if($('#correctionLearnEnabled'))$('#correctionLearnEnabled').checked=localStorage.getItem('VARNA_CORRECTION_LEARN')!=='0';
  loadControls();loadLocalAIControls();loadSfxSettings();renderSfxSuggestions();renderSettingsProfiles();toggleTypewriterOptions();primeFontSelectLight();
  const ms=$('#modelStatus');if(ms)ms.textContent='مدل‌ها فقط هنگام نیاز اسکن می‌شوند.';
  $('#aiPrompt').value=aiPrompts.spelling;$('#btnCancel').disabled=true;
  // Never resume preview automatically. It can create AE layers/effects during host startup.
  S.settings.livePreview=false;if($('#livePreview'))$('#livePreview').checked=false;if($('#livePreviewGlobal'))$('#livePreviewGlobal').checked=false;
  if($('#playheadFollowCaptions'))$('#playheadFollowCaptions').checked=localStorage.getItem('VARNA_FOLLOW_PLAYHEAD')!=='0';
  renderAll();renderBrainPlan();renderTranslationPending();updateKashidaAvailability();
  if($('#safeOverlayOpacity'))$('#safeOverlayOpacity').value=S.settings.safe.overlayOpacity==null?22:S.settings.safe.overlayOpacity;
  if($('#safeOverlayColor'))$('#safeOverlayColor').value=S.settings.safe.overlayColor||'#000000';
  if($('#safeGuideLayer'))$('#safeGuideLayer').checked=S.settings.safe.guideLayer!==false;
  if($('#safeLockLayer'))$('#safeLockLayer').checked=S.settings.safe.lockLayer!==false;
  if($('#safeVisible'))$('#safeVisible').checked=S.settings.safe.visible!==false;
  if($('#safeResize'))$('#safeResize').checked=!!S.settings.safe.resize;
  if($('#safeEnforceText'))$('#safeEnforceText').checked=S.settings.safe.enforceText!==false;
  if($('#safeShowChrome'))$('#safeShowChrome').checked=S.settings.safe.showChrome!==false;
  initSafePresetUI();stopPlayheadFollow();
  // One small handshake after UI is already usable; no font/model/SFX scan here.
  setTimeout(async()=>{let bootError='';try{const p=await host('ping');status('آماده');log('After Effects '+p.host+' متصل شد.');await restoreProjectState();}catch(e){bootError=e.message;status('پنل آماده · Host در اولین عملیات دوباره بررسی می‌شود');log('Host handshake: '+e.message);}finally{window.VarnaBoot49?.hostReady(bootError);}},700);
}
if($('#correctionApplyAll'))$('#correctionApplyAll').checked=localStorage.getItem('VARNA_CORRECTION_ALL')!=='false';
const navPaths={audio:'M4 10v4m4-8v12m4-15v18m4-15v12m4-8v4',text:'M4 5h16M12 5v15M8 20h8',motion:'m5 4 14 8-14 8z',table:'M3 4h18v16H3zM3 10h18M10 4v16',bg:'M4 4h16v16H4zM8 4v16m4-12h5m-5 4h5m-5 4h5',safe:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M8 8h8v8H8z',ai:'m4 12 5 5L20 5M4 4h5M4 8h3',translate:'M3 5h12M9 2v3m-4 0c0 6 4 9 8 10m0-10c0 6-4 9-9 11m10 5 4-11 4 11m-6-4h5',broll:'M3 5h18v14H3zM7 8l4 4-4 4M13 8h5m-5 4h5m-5 4h5',sfx:'M9 18V5l11-2v13M9 18c0 4-6 4-6 1s6-4 6-1m11-2c0 4-6 4-6 1s6-4 6-1',director:'M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z',resources:'M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4m-6 3v4',settings:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',brand:'M12 3l3 5 5 3-5 3-3 5-3-5-5-3 5-3z',output:'M12 16V3m-4 4 4-4 4 4M4 14v7h16v-7'};
Object.assign(navPaths,{music:'M3 10v4M7 6v12M12 3v18M17 7v10M21 10v4',templates:'M3 4h18v16H3zM3 10h18M11 10v10',keywords:'M4 20h8M6 16l9-12 5 4-9 12H6z',kinetic:'M3 5h12M9 5v15M5 20h8M18 3v6M15 6h6'});
$$('.nav-item').forEach(el=>{const icon=el.querySelector('.nav-icon');if(icon)icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(navPaths[el.dataset.page]||navPaths.text)+'"/></svg>';el.setAttribute('aria-label',el.textContent.trim());});
$('#btnAudioResources')?.addEventListener('click',()=>openPage('resources'));
$('#captionSearch')?.addEventListener('input',renderCaptions);
$$('.nav-item').forEach(el=>{el.title=el.textContent.trim();el.addEventListener('click',()=>{const page=el.dataset.page;if(page==='resources')updateResourceSummary();if(page==='audio')refreshModelList();if(page==='text'){loadFonts().catch(e=>log('Font lazy load: '+e.message));if($('#playheadFollowCaptions')?.checked)startPlayheadFollow();}else stopPlayheadFollow();if(page==='sfx'){try{ensureBundledSfx();updateSfxVisionStatus();}catch(e){log('SFX lazy load: '+e.message);}}});});
$('#uiTheme')?.addEventListener('change',e=>applyUITheme(e.target.value));

$('#correctionMemoryMode')?.addEventListener('change',e=>localStorage.setItem('VARNA_CORRECTION_MEMORY_MODE',e.target.value));
$('#correctionLearnEnabled')?.addEventListener('change',e=>localStorage.setItem('VARNA_CORRECTION_LEARN',e.target.checked?'1':'0'));
$('#bgMotionSpeed')?.addEventListener('change',e=>{const dur={fast:.18,normal:.28,smooth:.48}[e.target.value];if(dur){$('#bgMotionDur').value=dur;bgChanged();}});
function emergencyRelease(){try{stopPlayheadFollow();clearTimeout(previewTimer);clearTimeout(motionAutoTimer);stopMotion();motionFrames=[];}catch(e){}try{window.VarnaMusicEngine?.stop(true);}catch(e){}try{if(N&&N.shutdown)N.shutdown();}catch(e){}}
window.VarnaSafeView={refresh(){renderSafeMini(safeUiPreset());},preset:safeUiPreset};
function setQuickKeywordsOff88(off){
  const brain=S.projectBrain||(S.projectBrain={brief:'',profile:'auto',plan:null});
  if (Boolean(brain.quickKeywordsOff88)===off) return;
  if (off) {
    brain.quickKeywordsOff88=true;
    window.VarnaHighlightUI38?.cancel();
  } else {
    delete brain.quickKeywordsOff88;
  }
  document.dispatchEvent(new Event('varna:keywords88'));
  window.VarnaActions.refresh();
  window.VarnaStudio37?.render();
  if (!off) window.VarnaHighlightUI38?.schedule();
}
window.VarnaActions={applyBgPreset,setQuickKeywordsOff88,buildDesign45(){if(B.outputBusy){toast('ساخت خروجی در حال اجراست.','error');return;}$('#outputPerformance41').value='steady';if($('#outputMode').value==='marker')$('#outputMode').value='separateFirst';window.VarnaUI.open('output');$('#btnBuildOutput').click();},async previewCurrent(){if(B.outputBusy)throw Error('پس از پایان خروجی، پیش‌نمایش را اجرا کن.');if(B.blocked)await B.reconnect();await setLivePreviewEnabled(true);clearTimeout(previewTimer);return updatePreview(true,true);},refresh(){renderAll();const g=S.current();loadStyleUI($('#styleScope').value==='selected'&&g?S.styleFor(g):S.settings.style);loadBgUI($('#bgScope').value==='selected'&&g?S.bgFor(g):S.settings.bg);loadAnimUI($('#animScope').value==='selected'&&g?S.animFor(g):S.settings.anim);schedulePreview(true);scheduleProjectStateSave();},applyVendor(effect,target,parameters,scope){S.setAppearanceEffect(effect,target,parameters,scope,{textGlass:$('#textMaterial')?.value==='cosmicGlass',mode:$('#vendorBackgroundMode')?.value||'standalone',opacity:+($('#vendorBlendOpacity')?.value??70)});this.refresh();},removeVendor(effect,target,scope){S.removeAppearanceEffect(effect,target,scope);this.refresh();},applySmart(cfg,scope){if(!S.current())throw Error('اول یک کپشن را انتخاب کن');const anim=JSON.parse(JSON.stringify(scope==='all'?S.settings.anim:S.animFor(S.current())));anim.smartTemplate=cfg;S.setAnim(scope,anim);renderAll();schedulePreview(true);}};
window.addEventListener('beforeunload',emergencyRelease);window.addEventListener('unload',emergencyRelease);window.addEventListener('focus',refreshProjectOnFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPlayheadFollow();flushProjectState();try{if(N&&N.releaseIdleMemory)N.releaseIdleMemory();}catch(e){}}else{refreshProjectOnFocus();if(activePageName()==='text'&&$('#playheadFollowCaptions')?.checked)startPlayheadFollow();}});
init().then(()=>window.VarnaBoot49?.uiReady()).catch(e=>{window.VarnaBoot49?.fail(e.message);status('راه‌اندازی کامل نشد');log(e.stack||e.message);toast(e.message,'error');});

window.VarnaActions.refreshCaptionBatches=refreshCaptionBatches;
window.VarnaActions.setTyping=function(a,b,scope){if(b)S.setMotionBundle(scope,a,b);else S.setAnim(scope,a);loadAnimUI(a);if(b)loadBgUI(b);renderAll();schedulePreview(true);};
window.VarnaActions.setMaterial=function(mode){const originals=S.groups.map(g=>({g,style:JSON.parse(JSON.stringify(S.styleFor(g)))}));const scope=$('#styleScope').value,g=S.current();if(scope==='selected'&&!g)throw Error('اول یک کپشن را انتخاب کن');const cfg=JSON.parse(JSON.stringify(scope==='all'?S.settings.style:S.styleFor(g)));cfg.vendorEffects=(cfg.vendorEffects||[]).filter(e=>e.effect!=='cosmic');if(cfg.cgGlass94)cfg.cgGlass94.enabled=false;cfg.aeGlassText=mode==='aeGlass';cfg.fillMode=mode==='gradient'?'gradient':'solid';cfg.textSolidOpacity=+($('#textSolidOpacity')?.value??0);S.setStyle(scope,cfg);if(scope==='all')for(const item of originals){item.style.vendorEffects=(item.style.vendorEffects||[]).filter(e=>e.effect!=='cosmic');if(item.style.cgGlass94)item.style.cgGlass94.enabled=false;item.style.aeGlassText=cfg.aeGlassText;item.style.fillMode=cfg.fillMode;item.style.textSolidOpacity=cfg.textSolidOpacity;item.g.styleOverride=item.style;}loadStyleUI(cfg);renderAll();schedulePreview(true);};

window.VarnaActions.commitTextPreview66=()=>schedulePreview(true);window.VarnaActions.scheduleProjectSave=scheduleProjectStateSave;window.VarnaActions.setLivePreview=setLivePreviewEnabled;window.VarnaActions.safeGuideSVG=function(p,sample){return socialSVG(p,!!sample);};window.VarnaActions.loadSafeSocial=loadSafeSocial;
window.VarnaActions.typingSoundPath=function(){return extensionFile('assets/sfx/ghaf_type_click.wav');};

})();
