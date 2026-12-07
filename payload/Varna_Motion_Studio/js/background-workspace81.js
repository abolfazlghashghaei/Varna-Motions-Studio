/* One background destination, two flat work areas, all original control nodes. */
(function(w){'use strict';
if(!document.documentElement.hasAttribute('data-ui77'))return;
const S=w.GHAFState,M=w.VarnaBackgroundMotion81,$=s=>document.querySelector(s),page=$('#page-bg');
if(!page||!M||!S)return;
const en=()=>document.documentElement.lang==='en',labels=[],all=M.catalog(),savedKey='VARNA_BG_PRESETS81';
function node(tag,cls){const n=document.createElement(tag);if(cls)n.className=cls;return n;}
function label(n,fa,english){labels.push([n,fa,english]);n.textContent=en()?english:fa;return n;}
function materialLabel(n,fa,english){
 n.dataset.userContent='';
 return label(n,fa,english);
}
function button(fa,english,handler,cls='btn secondary'){const n=label(node('button',cls),fa,english);n.type='button';n.onclick=handler;return n;}
const look=node('section','bg-look81'),motion=node('section','bg-motion81'),common=node('section','bg-common81'),tabs=node('div','bg-tabs81');
tabs.setAttribute('role','tablist');const lookTab=button('ظاهر پس‌زمینه','Appearance',()=>choose('look')),motionTab=button('انیمیشن پس‌زمینه','Animation',()=>choose('motion'));
const tabPairs=[['look',lookTab,look],['motion',motionTab,motion]];
for(const [name,button,panel] of tabPairs){
 button.id='background-tab-'+name;panel.id='background-panel-'+name;
 button.setAttribute('role','tab');button.setAttribute('aria-controls',panel.id);
 panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',button.id);panel.tabIndex=0;
 tabs.append(button);
}
tabs.addEventListener('keydown',event=>{
 const index=tabPairs.findIndex(([,button])=>button===event.target);
 if(index<0||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
 event.preventDefault();
 const next=event.key==='Home'?0:event.key==='End'?tabPairs.length-1:1-index;
 choose(tabPairs[next][0]);tabPairs[next][1].focus();
});
const scopeControl=$('#bgScope');
const scope=scopeControl?.closest('label')||node('label','control');
if(scopeControl&&!scope.contains(scopeControl))scope.append(label(node('span'),'اعمال روی','Apply to'),scopeControl);
if(scopeControl)common.append(scope);
const enableControl=$('#bgEnabled')?.closest('label');
if(enableControl){
 label(enableControl.lastElementChild,'فعال‌سازی پس‌زمینه','Enable background');
 common.append(enableControl);
}
const existing=Array.from(page.children);for(const n of existing)look.append(n);
// Keep original controls connected while resolving/moving them by their IDs.
page.append(look);
const card=node('article','card bg-animation-card81'),heading=label(node('h2'),'انیمیشن پس‌زمینه','Background animation'),intro=label(node('p','bg-description81'),'حرکت را برای پس‌زمینه‌های فعال تنظیم کن.','Set motion for enabled backgrounds.');
card.append(heading,intro);motion.append(card);
function field(id){const target=document.getElementById(id),unit=target?.closest('label.control');if(unit)return unit;return null;}
function group(fa,english){const n=node('section','bg-motion-group81');n.append(label(node('h3'),fa,english));card.append(n);return n;}
const gallery=group('طرح‌های حرکت','Motion presets'),filters=node('div','bg-motion-filter81'),select=node('select'),category=node('select');
select.setAttribute('aria-label','Background motion preset');category.setAttribute('aria-label','Motion family filter');
const categories=[['all','همهٔ حرکت‌ها','All motions'],['reveal','بازشدن','Reveal'],['scale','پاپ و اندازه','Pop & scale'],['slide','جابه‌جایی','Slide'],['rotate','چرخش','Rotation'],['elastic','کشسان','Elastic'],['ambient','حرکت آرام','Ambient']];
for(const [value,fa,english]of categories){const o=label(node('option'),fa,english);o.value=value;category.append(o);}
const grid=node('div','bg-motion-grid81'),more=button('نمایش طرح‌های بیشتر','Show more presets',()=>{limit+=12;renderGallery();}),match=button('هماهنگ با موشن متن','Match saved text motion',()=>apply(M.matchText(S.animFor(S.current())).id));
const phaseRow84=node('div','bg-phase84'),in84=button('ورود کادر','Background IN',()=>setPhase84('in')),out84=button('خروج کادر','Background OUT',()=>setPhase84('out')),normal84=button('معمولی · بدون حرکت','Normal · no motion',()=>apply('none'));phaseRow84.setAttribute('role','group');phaseRow84.setAttribute('aria-label','Entrance and exit');phaseRow84.append(in84,out84,normal84);filters.append(category,select,match);gallery.append(phaseRow84,filters,grid,more);
let limit=12,tab='look',phase84='in';
const timing=group('ورود و خروج','Entrance & exit'),timingGrid=node('div','form-grid two');timing.append(timingGrid);
for(const id of ['bgMotionDur','bgMotionDelay','bgOutMotion','bgOutDuration']){const n=field(id);if(n)timingGrid.append(n);}
const custom=node('div','form-grid two'),strength=node('input'),loop=node('input');strength.type='number';strength.min='.1';strength.max='3';strength.step='.05';strength.value='1';strength.setAttribute('aria-label','Motion strength');loop.type='checkbox';
const strengthLabel=node('label','control');strengthLabel.append(label(node('span'),'شدت حرکت','Motion strength'),strength);const loopLabel=node('label','switch-row');loopLabel.append(loop,node('span','switch'),label(node('span'),'حرکت آرام هنگام نمایش','Ambient movement while visible'));custom.append(strengthLabel,loopLabel);timing.append(custom);
const mode84=node('select');mode84.setAttribute('aria-label','Background motion mode');for(const [value,fa,english]of [['normal','معمولی · هر کپشن جدا','Normal · separate captions'],['continuous','پیوسته · تغییر اندازه','Continuous · resize'],['static','ثابت · بدون حرکت','Static · no motion']]){const o=label(node('option'),fa,english);o.value=value;mode84.append(o);}timing.prepend(mode84);
const continuous=group('تغییر اندازه بین متن‌ها','Resize between captions'),reflow=$('.reflow-panel67');
if(reflow){
 // Gather actual control nodes, including units regrouped by older adapters.
 const flag=$('#bgMotionReflow67')?.closest('label'),resize=node('div','form-grid two');
 for(const id of ['bgMotionReflowDuration67','bgMotionReflowCurve67','bgMotionReflowGap67']){const n=field(id);if(n)resize.append(n);}
 const canvas=$('#bgReflowCanvas67'),reference=canvas?.closest('.reflow-reference67')||node('div','reflow-reference67'),sample=$('#bgMotionSample67')?.closest('label');
 if(canvas)reference.append(canvas);if(sample)reference.append(sample);if(flag)reflow.prepend(flag);
 reflow.append(resize,reference,$('#bgMotionReflowStatus67'));continuous.append(reflow);
}
continuous.append(label(node('p','bg-description81'),'کادر با متن اول باز می‌شود، بین کپشن‌ها اندازه می‌گیرد و با متن آخر بسته می‌شود.','The surface opens on the first caption, resizes between captions, and closes on the last.'));
const advanced=node('details','bg-advanced81');advanced.append(label(node('summary'),'طرح شخصی و حرکت‌های قبلی','Custom presets & legacy motion'));
const legacy=node('div','form-grid two');for(const id of ['bgMotion','bgMotionSpeed','bgMotionIndependent']){const n=field(id);if(n)legacy.append(n);}advanced.append(legacy);
const savedName=node('input'),savedSelect=node('select');savedName.type='text';savedName.maxLength=60;savedName.setAttribute('aria-label','Custom preset name');savedSelect.setAttribute('aria-label','Saved custom preset');
const saveRow=node('div','bg-motion-save81');saveRow.append(savedName,button('ذخیرهٔ طرح','Save preset',save),savedSelect,button('اعمال طرح ذخیره‌شده','Apply saved preset',applySaved),button('حذف طرح ذخیره‌شده','Delete saved preset',deleteSaved));advanced.append(saveRow);card.append(advanced);
page.append(common,tabs,look,motion);page.dataset.bgWorkspace81='true';
// Original IDs and their owners stay in the DOM; empty layout shells no longer
// reserve rows after the real timing controls move to the Animation workspace.
for(const n of look.querySelectorAll('.form-grid'))if(!n.children.length)n.hidden=true;
function current(){return $('#bgScope').value==='selected'&&S.current()?S.bgFor(S.current()):S.settings.bg;}
const styles=$('.bg-style-browser'),styleGrid=$('#bgStyleGallery'),styleCards=[...styleGrid.querySelectorAll('[data-bg-preset]')];
const materials=node('div','bg-materials81'),editor=node('section','bg-material-editor81'),status=node('output');
status.id='materialStatus66';status.setAttribute('role','status');
const library=$('.bg-category-tabs'),savedStyles=$('#savedBgStyles'),styleActions=$('#btnSaveBgStyle').closest('.action-inline');
const cosmetics=$('#aeGlassControls'),extraOptics=$('#bgAEOptics').closest('label');
materialLabel(cosmetics.querySelector('summary'),'تنظیمات AE Glass','AE Glass settings');
const glassaryInput=node('input');glassaryInput.type='checkbox';glassaryInput.id='bgGlassaryOverlay81';
const glassaryToggle=node('label','switch-row');
glassaryToggle.append(glassaryInput,node('span','switch'),materialLabel(node('span'),'ترکیب با Glassary','Combine with Glassary'));
const cosmicOpacity=node('input');cosmicOpacity.type='range';cosmicOpacity.min='0';cosmicOpacity.max='100';
const opacityLabel=node('label','control');
opacityLabel.append(materialLabel(node('span'),'شدت Cosmic · ٪','Cosmic intensity · %'),cosmicOpacity);
const effectControls=node('div','bg-material-fields81');
const blendStyle=node('select'),blendLabel=node('label','control');
const blendBlank=label(node('option'),'انتخاب استایل','Choose a style');
blendBlank.value='';blendStyle.append(blendBlank);
for(const card of styleCards){
 const o=node('option');o.value=card.dataset.bgPreset;o.textContent=card.querySelector('b').textContent;blendStyle.append(o);
}
blendLabel.append(materialLabel(node('span'),'استایل پایه برای ترکیب با Glassary','Base style for the Glassary blend'),blendStyle);
effectControls.append(glassaryToggle,opacityLabel,blendLabel);
const editorTitle=node('strong','bg-material-title81');editor.append(editorTitle,effectControls,cosmetics);
styles.prepend(materials,status);
const choices=[['default','بک‌گراند دیفالت','Default Background','materialDefault81'],
 ['glass','گلس','Glass','materialGlass66'],['shape','گلس شیپ','Glass Shape','materialShape81'],
 ['glow','گلس گلو','Glass Glow','materialCombined66']];
const buttons=new Map();
let visibleMaterial=null,busy=false;
for(const [kind,fa,english,id] of choices){
 const b=button(fa,english,()=>chooseMaterial(kind),'btn secondary');b.id=id;buttons.set(kind,b);materials.append(b);
}
materials.setAttribute('role','group');materials.setAttribute('aria-label','Background materials');
const kindOf=bg=>bg.style==='glassary'&&bg.vendorMode!=='combined'?'shape':bg.style==='aeGlass'?(bg.vendorMode==='combined'&&bg.vendorEffects?.some(item=>item.effect==='cosmic')?'glow':'glass'):'default';
function renderMaterial(bg=current()){
 const applied=kindOf(bg),shown=visibleMaterial||applied,showLibrary=shown==='default';
 for(const [kind,b] of buttons)b.setAttribute('aria-pressed',String(kind===shown));
 for(const part of [library,styleGrid,styleActions])part.hidden=!showLibrary;
 // The category picker continues to own the Saved filter when the default library is open.
 if(!showLibrary)savedStyles.hidden=true;
 else savedStyles.hidden=!['all','saved'].includes(library.querySelector('.active')?.dataset.bgCat||'all');
 const card=showLibrary&&applied==='default'?styleCards.find(el=>el.dataset.bgPreset===bg.preset):null;
 if(card&&!card.hidden){if(card.nextElementSibling!==editor)card.after(editor);}
 else if(styleGrid.nextElementSibling!==editor)styleGrid.after(editor);
 editor.hidden=shown!==applied||card?.hidden===true;
 editorTitle.hidden=!card&&showLibrary;
 editorTitle.textContent=card?card.querySelector('b').textContent:(showLibrary?(en()?'Current background':'پس‌زمینهٔ فعلی'):buttons.get(shown).textContent);
 glassaryToggle.hidden=applied==='shape';
 glassaryInput.checked=applied!=='shape'&&bg.vendorMode==='combined'&&!!bg.vendorEffects?.some(item=>item.effect==='glassary');
 opacityLabel.hidden=applied!=='glow';
 blendLabel.hidden=applied!=='shape';
 cosmicOpacity.value=bg.vendorBlendOpacity??70;
 const optics=applied==='glass'||applied==='glow';
 if(cosmetics.dataset.materialOpen81!==String(optics)){cosmetics.dataset.materialOpen81=String(optics);cosmetics.open=optics;}
 extraOptics.hidden=optics;

}
async function inspectMaterial(kind){
 const bridge=w.GHAFBridge;
 if(kind==='glass'||kind==='glow'){
  if(bridge.available&&(await bridge.call('glassEffectStatus',{})).available===false)
   throw Error(en()?'AE Glass is unavailable in After Effects.':'افکت AE Glass در افتر شناسایی نشد.');
 }
 if(kind==='shape'||kind==='glow'){
  try{await bridge.call('vendorEffectSchema',{effect:kind==='shape'?'glassary':'cosmic',target:'background',preferSelection:false});}
  catch(e){if(!/\bNO_COMP\b/.test(e.message))throw e;}
 }
}
async function changeMaterial(update,inspect){
 if(busy)return;
 const target=$('#bgScope').value,selected=S.current()?.id;
 busy=true;status.textContent=inspect?(en()?'Checking effect…':'در حال بررسی افکت…'):'';
 for(const b of buttons.values())b.disabled=true;
 glassaryInput.disabled=true;
 try{
  if(inspect)await inspect();
  status.textContent='';
  if($('#bgScope').value!==target||(target==='selected'&&S.current()?.id!==selected))return;
  update(target);
  w.VarnaActions.refresh();
  w.VarnaReflowUI67?.queueOutput(target);
 }catch(e){status.textContent=e.message;renderMaterial();}
 finally{
  busy=false;
  for(const b of buttons.values())b.disabled=false;
  glassaryInput.disabled=false;
 }
}
function chooseMaterial(kind){
 if(kind==='default'){
  visibleMaterial='default';status.textContent='';renderMaterial();return;
 }
 changeMaterial(scope=>{visibleMaterial=null;S.setBackdropMaterial(scope,kind);},()=>inspectMaterial(kind));
}
glassaryInput.addEventListener('change',()=>{
 const enabled=glassaryInput.checked;
 changeMaterial(scope=>S.setBackdropGlassary(scope,enabled),enabled?()=>inspectMaterial('shape'):null);
});
blendStyle.addEventListener('change',()=>{
 const preset=blendStyle.value;if(!preset)return;
 blendStyle.value='';
 changeMaterial(()=>{visibleMaterial=null;w.VarnaActions.applyBgPreset(preset,true);});
});
cosmicOpacity.addEventListener('change',()=>changeMaterial(scope=>{
 S.editBg(scope,bg=>{if(kindOf(bg)==='glow')bg.vendorBlendOpacity=Number(cosmicOpacity.value);return bg;});
}));
library.addEventListener('click',()=>renderMaterial());
styleGrid.addEventListener('click',e=>{if(e.target.closest('[data-bg-preset]'))visibleMaterial=null;});
scopeControl.addEventListener('change',()=>{visibleMaterial=null;renderMaterial();});
document.addEventListener('varna:bg67',e=>renderMaterial(e.detail));
renderMaterial();

function choose(value){tab=value==='motion'?'motion':'look';look.hidden=tab!=='look';motion.hidden=tab!=='motion';for(const [name,button] of tabPairs){button.setAttribute('aria-selected',String(tab===name));button.tabIndex=tab===name?0:-1;}try{localStorage.setItem('VARNA_BG_TAB81',tab);}catch(_){}document.dispatchEvent(new CustomEvent('varna:workspacepage67'));if(tab==='motion')w.VarnaReflowUI67?.animate();}
const thumbPalettes={
 reveal:['#77e4c4','#2b6b64'],scale:['#d4b8ff','#6154a9'],slide:['#8cc9ff','#365a9e'],
 rotate:['#ffd4a2','#9d6049'],elastic:['#ffaaca','#8f4e74'],ambient:['#c9ee99','#527646']
};
let galleryKey='',activeThumb=null,stopThumb=null;
function renderGallery(){
 const value=category.value||'all',key=[value,limit,phase84,en()].join('/'),bg=current();
 const selected=phase84==='out'?bg.motion81?.outPreset:bg.motion81?.preset;
 if(galleryKey!==key){
  galleryKey=key;
  stopThumb?.();stopThumb=null;activeThumb=null;
  const rank={soft:0,quick:1,cinema:2,bold:3,spring:4,precise:5};
  const items=all.filter(p=>value==='all'||p.category===value).sort((a,b)=>rank[a.id.split(':')[1]]-rank[b.id.split(':')[1]]);
  const empty=node('option');empty.textContent=en()?'Choose a motion preset':'یک طرح حرکت انتخاب کن';empty.value='';
  select.replaceChildren(empty);
  for(const p of items){const o=node('option');o.value=p.id;o.textContent=en()?p.en:p.fa;select.append(o);}
  const cards=document.createDocumentFragment();
  for(const p of items.slice(0,limit)){
   const b=node('button','bg-motion-preset81');b.type='button';b.dataset.bgPreset81=p.id;
   const icon=node('canvas','bg-thumb84');icon.width=240;icon.height=112;icon.setAttribute('aria-hidden','true');
   const title=node('span');title.textContent=en()?p.en:p.fa;b.append(icon,title);cards.append(b);
   const preview=M.applyPreset({},phase84==='out'?'none':p.id),exit=phase84==='out';
   if(exit){preview.motion81.outPreset=p.id;preview.outDur=p.inDur;}
   const draw=makeThumb(icon,p,preview,exit),rest=()=>draw(exit?3.6-p.inDur*.5:p.inDur*.7);
   const play=()=>{if(activeThumb===b)return;stopThumb?.();activeThumb=b;stopThumb=w.VarnaPreviewClock84.add(icon,draw);};
   const stop=()=>{if(b.matches(':hover,:focus-visible'))return;if(activeThumb===b){stopThumb?.();stopThumb=null;activeThumb=null;}rest();};
   rest();
   b.addEventListener('pointerenter',play);b.addEventListener('pointerleave',stop);
   b.addEventListener('focus',play);b.addEventListener('blur',stop);
   b.onclick=()=>apply(p.id);
  }
  grid.replaceChildren(cards);more.hidden=items.length<=limit;
 }
 select.value=selected||'';
 for(const b of grid.children)b.setAttribute('aria-pressed',String(b.dataset.bgPreset81===selected));
 normal84.setAttribute('aria-pressed',String(selected==='none'));
}
function roundedThumb(ctx,x,y,width,height,radius){
 ctx.beginPath();ctx.moveTo(x+radius,y);
 ctx.arcTo(x+width,y,x+width,y+height,radius);ctx.arcTo(x+width,y+height,x,y+height,radius);
 ctx.arcTo(x,y+height,x,y,radius);ctx.arcTo(x,y,x+width,y,radius);ctx.closePath();
}
function makeThumb(canvas,preset,bg,exit){
 const ctx=canvas.getContext('2d'),cfg=M.resolve(bg),[accent,ink]=thumbPalettes[preset.category];
 const surface=ctx.createLinearGradient(-59,-18,65,21);
 surface.addColorStop(0,ink);surface.addColorStop(1,'#1b2437');
 const scene=ctx.createLinearGradient(0,0,240,112);
 scene.addColorStop(0,'#1d2837');scene.addColorStop(1,'#141a26');
 return time=>{
  const sample=M.sample(cfg,Math.min(3.599,time<3.6?time:(exit?0:3.599)),0,3.6,132,44,false);
  ctx.fillStyle=scene;ctx.fillRect(0,0,240,112);
  ctx.fillStyle='#516278';
  ctx.globalAlpha=.32;
  for(let x=16;x<240;x+=16)for(let y=16;y<112;y+=16)ctx.fillRect(x,y,1,1);
  ctx.globalAlpha=1;
  roundedThumb(ctx,54,34,132,44,13);ctx.strokeStyle='#526476';ctx.setLineDash([3,5]);ctx.stroke();ctx.setLineDash([]);
  ctx.save();ctx.translate(120+sample.x,56+sample.y);ctx.rotate(sample.rotation*Math.PI/180);
  ctx.scale(sample.scaleX/100,sample.scaleY/100);ctx.globalAlpha=sample.opacity/100;
  roundedThumb(ctx,-66,-22,132,44,13);ctx.fillStyle=surface;ctx.fill();ctx.strokeStyle=accent;ctx.lineWidth=1.5;ctx.stroke();
  ctx.restore();
  roundedThumb(ctx,101,49,38,4,2);ctx.fillStyle='#f0f3f8';ctx.fill();
  roundedThumb(ctx,109,60,22,3,1.5);ctx.fillStyle='#a1adc3';ctx.fill();
 };
}
function setPhase84(value){phase84=value==='out'?'out':'in';in84.setAttribute('aria-pressed',String(phase84==='in'));out84.setAttribute('aria-pressed',String(phase84==='out'));renderGallery();}
function sync(bg){bg=bg||current();mode84.value=bg.reflow67?.enabled?'continuous':bg.motion81?.preset==='none'?'static':'normal';$('#bgMotion').dataset.native81=String(!!bg.motion81);const cfg=M.resolve(bg);strength.value=cfg.strength;loop.checked=cfg.loop;loop.disabled=!bg.motion81;renderGallery();}
const motionKeys=['motion81','motionDur','motionDelay','outPreset','outDur'],motionBeforeStatic=new Map();
function motionValues(bg){return Object.fromEntries(motionKeys.filter(key=>Object.prototype.hasOwnProperty.call(bg,key)).map(key=>[key,bg[key]]));}
function commit(edit){
 const scope=$('#bgScope').value;
 S.editBg(scope,edit);w.VarnaActions.refresh();w.VarnaReflowUI67?.queueOutput(scope);
}
function apply(id){
 try{
  const preset=M.find(id);
  if(!preset)throw Error('UNKNOWN_BACKGROUND_PRESET');
  commit(bg=>{
   if(phase84==='out'){
    if(!bg.motion81)bg=M.applyPreset(bg,'none');
    bg.motion81.outPreset=id;bg.outDur=preset.inDur;return bg;
   }
   const previous=bg.motion81?.outPreset,previousDuration=bg.outDur;
   const next=M.applyPreset(bg,id);
   if(previous){next.motion81.outPreset=previous;next.outDur=previousDuration;}
   return next;
  });
 }catch(e){$('#bgMotionReflowStatus67').textContent=e.message;}
}
mode84.onchange=()=>{
 const selectedMode=mode84.value,flag=$('#bgMotionReflow67');
 flag.checked=selectedMode==='continuous';
 const config=w.VarnaReflowUI67.read();
 commit((bg,id)=>{
  bg.reflow67=config;
  if(selectedMode==='static'){
   if(bg.motion81?.preset!=='none'||bg.motion81?.outPreset!=='none')motionBeforeStatic.set(id,motionValues(bg));
   const next=M.applyPreset(bg,'none');next.motion81.outPreset='none';next.outPreset='none';
   return next;
  }
  if(!bg.motion81||bg.motion81.preset==='none'){
   const last=motionBeforeStatic.get(id);motionBeforeStatic.delete(id);
   return last?.motion81?Object.assign(bg,last):M.applyPreset(bg,'expand-x:soft');
  }
  return bg;
 });
};
select.onchange=()=>{if(select.value)apply(select.value);};category.onchange=()=>{limit=12;renderGallery();};
for(const control of [strength,loop])control.onchange=()=>{
 const amount=Math.max(.1,Math.min(3,+strength.value||1)),ambient=loop.checked;
 commit(bg=>{
  if(!bg.motion81)bg=M.applyPreset(bg,'expand-x:soft');
  if(control===strength)bg.motion81.strength=amount;
  else bg.motion81.loop=ambient;
  return bg;
 });
};
// A deliberate selection in the old picker opts out of the new native preset.
$('#bgMotion').addEventListener('change',()=>{$('#bgMotion').dataset.native81='false';},true);
function saved(){try{const list=JSON.parse(localStorage.getItem(savedKey)||'[]');return Array.isArray(list)?list.filter(x=>x&&typeof x.name==='string'&&M.find(x.bg?.motion81?.preset)).slice(-500):[];}catch(_){return [];}}
function savedChoices(){savedSelect.replaceChildren();for(const [i,p]of saved().entries()){const o=node('option');o.value=i;o.textContent=p.name;savedSelect.append(o);}}
function save(){const name=savedName.value.trim(),bg=current();if(!name||!bg.motion81){$('#bgMotionReflowStatus67').textContent=en()?'Choose a motion and enter a name first.':'اول طرح حرکت و نام آن را انتخاب کن.';return;}try{const list=saved().filter(p=>p.name!==name);list.push({name,bg:motionValues(bg)});localStorage.setItem(savedKey,JSON.stringify(list.slice(-500)));savedChoices();}catch(e){$('#bgMotionReflowStatus67').textContent=e.message;}}
function applySaved(){const p=saved()[+savedSelect.value];if(p)commit(bg=>Object.assign(bg,motionValues(JSON.parse(JSON.stringify(p.bg)))));}
function deleteSaved(){const list=saved();if(!list[+savedSelect.value])return;list.splice(+savedSelect.value,1);try{localStorage.setItem(savedKey,JSON.stringify(list));savedChoices();}catch(e){$('#bgMotionReflowStatus67').textContent=e.message;}}
const reveal=w.VarnaUI.reveal;w.VarnaUI.reveal=function(n){if(n&&page.contains(n)){if(motion.contains(n))choose('motion');else if(look.contains(n))choose('look');}return reveal(n);};
document.addEventListener('varna:bg67',e=>sync(e.detail));
document.addEventListener('varna:language52',()=>{for(const [n,fa,english]of labels)n.textContent=en()?english:fa;renderGallery();renderMaterial();});
document.addEventListener('varna:page',()=>{if(w.VarnaUI.current()==='bg')sync();});
let initial='look';try{initial=localStorage.getItem('VARNA_BG_TAB81')||'look';}catch(_){}choose(initial);setPhase84('in');sync();savedChoices();
w.VarnaBackgroundWorkspace81={choose,apply,sync,current,tab:()=>tab};
})(window);
