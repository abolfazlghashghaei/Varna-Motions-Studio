(function(w){'use strict';const S=w.GHAFState,K=w.VarnaKinetic40,C=w.VarnaCaptions37,$=s=>document.querySelector(s),clone=x=>JSON.parse(JSON.stringify(x));
const card=document.createElement('article');card.className='card';card.id='kineticStudio40';card.dataset.featureTitle='تایپوگرافی پلکانی و چیدمان عبارت‌ها';card.innerHTML=`<div class="card-title"><b>صحنهٔ تایپوگرافی</b><button id="sceneSample40" type="button" class="btn secondary">ساخت نمونهٔ سلام</button></div><p class="hint">هر سطر یک عبارت مستقل است؛ عبارت‌های قبلی می‌مانند. برای اتصال چند کپشن، بازه را انتخاب کن. جای عبارت‌ها را در پیش‌نمایش بکش؛ خروجی، لایه‌های متنی قابل ویرایش دارد.</p><div class="kinetic-grid40"><div class="scene-settings40"><div class="form-grid"><label class="control">دامنه<select id="sceneScope40"><option value="current">کپشن فعلی</option><option value="range">اتصال یک بازه به یک صحنه</option><option value="all">همهٔ کپشن‌ها، هرکدام یک صحنه</option></select></label><label class="control" id="sceneEndRow40" hidden>تا کپشن<select id="sceneEnd40"></select></label><label class="control">چیدمان<select id="scenePattern40" title="انتخاب چیدمان، موقعیت دستی عبارت‌ها را بازنشانی می‌کند؛ حالت آزاد موقعیت‌ها را حفظ می‌کند."><option value="zigzag">زیگزاگ</option><option value="stairs">پلکانی</option><option value="center">وسط‌چین</option><option value="left">چپ‌چین</option><option value="right">راست‌چین</option><option value="free">آزاد</option></select></label><label class="control">ورود<select id="sceneEntry40"><option value="type">تایپ عبارت</option><option value="rise">از پایین</option><option value="drop">از بالا</option><option value="pop">پاپ</option><option value="fade">محو تدریجی</option><option value="none">بدون حرکت</option></select></label><label class="control">زمان‌بندی<select id="sceneTiming40"><option value="speech">مطابق زمان گفتار / کپشن</option><option value="even">ورود یکنواخت</option></select></label><label class="control">نمایش<select id="sceneHold40"><option value="cumulative">عبارت‌های قبلی بمانند</option><option value="single">فقط عبارت فعلی</option></select></label><label class="control">مدت ورود · ثانیه<input id="sceneReveal40" type="number" min=".03" max="2" step=".05" value=".3"></label><label class="control">واژه در هر عبارت<input id="sceneGroup40" type="number" min="1" max="8" step="1" value="1"></label><label class="control">فاصلهٔ سطرها<input id="sceneGap40" type="number" min="1" max="3" step=".05" value="1.35"></label><label class="control">پراکندگی افقی<input id="sceneSpread40" type="range" min="0" max="100" value="32"></label></div><label class="control">هر عبارت در یک سطر<textarea id="sceneLines40" rows="5" dir="auto" placeholder="سلام&#10;من&#10;آقای ایکس&#10;هستم"></textarea></label><div class="button-row"><button id="sceneSplit40" class="btn secondary" type="button">تقسیم خودکار دوباره</button><button id="sceneRead40" class="btn secondary" type="button">خواندن تنظیمات ذخیره‌شده</button></div><details><summary>ناحیه و ظاهر هر عبارت</summary><div class="form-grid"><label class="control">مرکز افقی ٪<input id="sceneX40" type="number" min="5" max="95" value="50"></label><label class="control">مرکز عمودی ٪<input id="sceneY40" type="number" min="5" max="95" value="50"></label><label class="control">عرض ٪<input id="sceneW40" type="number" min="15" max="96" value="72"></label><label class="control">ارتفاع ٪<input id="sceneH40" type="number" min="15" max="94" value="64"></label></div><label class="check"><input id="sceneKeywords40" type="checkbox" checked>رنگ و اندازهٔ کلمات مهم حفظ شود</label></details><div class="button-row"><button id="sceneWords48" type="button" class="btn secondary">ویرایش کلمه‌به‌کلمه</button></div><div id="scenePieces40"></div></div><div class="scene-preview40"><div id="sceneStage40" role="group" aria-label="پیش‌نمایش چیدمان"><p id="sceneEmpty40">یک کپشن انتخاب کن یا نمونه بساز.</p><div class="scene-area40"></div></div><label class="switch-row"><input id="sceneDesign45" type="checkbox" checked/><span class="switch"></span><span>نمای چیدمان کامل</span></label><div class="scene-transport40"><button id="scenePlay40" type="button" class="btn secondary">پخش</button><input id="sceneScrub40" aria-label="زمان پیش‌نمایش" type="range" min="0" max="1000" value="1000"><output id="sceneTime40" aria-live="off"></output></div><p id="sceneTimingNote40" class="hint"></p><p class="hint">اندازه‌گیری فونت در پنل تقریبی است؛ «پیش‌نمایش در افتر» با فونت و رندر واقعی ساخته می‌شود. کلیدهای جهت جای عبارت را تغییر می‌دهند؛ Shift برای حرکت ریزتر.</p></div></div><p id="sceneStatus40" role="status" class="hint"></p><div class="button-row"><button id="sceneApply40" class="btn primary" type="button">اعمال به متن من</button><button id="sceneAe40" class="btn secondary" type="button">پیش‌نمایش در افتر</button><button id="sceneOutput40" class="btn secondary" type="button">اعمال و ساخت خروجی</button><button id="sceneOpen40" class="btn secondary" type="button">باز کردن لایه‌های صحنه در افتر</button></div>`;
$('#page-kinetic .studio40-content').prepend(card);const sceneActions45=card.lastElementChild;sceneActions45.classList.add('scene-actions45');card.querySelector('.card-title').after(sceneActions45);sceneActions45.after($('#sceneStatus40'));let draft=K.config({}),signature='',playing=false,playAt=0,playFrom=0,view=null,activePiece=-1;
const status=t=>{const el=$('#sceneStatus40');if(el.textContent!==t)el.textContent=t;};const controls={pattern:'scenePattern40',entry:'sceneEntry40',timing:'sceneTiming40',hold:'sceneHold40',reveal:'sceneReveal40',group:'sceneGroup40',gap:'sceneGap40'};
function config(){for(const [k,id]of Object.entries(controls))draft[k]=$('#'+id).value;draft.spread=+$('#sceneSpread40').value/100;draft.area={x:+$('#sceneX40').value,y:+$('#sceneY40').value,w:+$('#sceneW40').value,h:+$('#sceneH40').value};draft.useKeywords=$('#sceneKeywords40').checked;return K.config(draft);}
function chosen(){let i=S.groups.findIndex(g=>g.id===S.selectedId);if(i<0)return [];let end=$('#sceneScope40').value==='range'?S.groups.findIndex(g=>g.id===+$('#sceneEnd40').value):i;return S.groups.slice(i,Math.max(i,end)+1);}
function source(list,exported){list=list||chosen();if(!list.length)throw Error('ابتدا کپشن انتخاب کن یا نمونه بساز.');exported=exported||new Map(S.exportGroups().map(cue=>[cue.id,cue]));const first=exported.get(list[0].id),g=clone(first),texts=[],times=[],indices=[];let offset=0,real=true;for(const cue of list){const x=exported.get(cue.id),raw=S.text(cue),ts=K.words(raw),a=S.groupStart(cue),b=S.groupEnd(cue),precise=x.timing38?.length===ts.length;real=real&&precise&&x.timingQuality40!=='cue';texts.push(raw);for(let i=0;i<ts.length;i++)times.push(precise?clone(x.timing38[i]):{text:ts[i],start:a+(b-a)*i/ts.length,end:a+(b-a)*(i+1)/ts.length});for(const ix of x.highlight37?.rawIndices38||[])indices.push(offset+ix);offset+=ts.length;}
 g.rawText=g.text=texts.join(' ');g.start=Math.min(...list.map(S.groupStart));g.end=Math.max(...list.map(S.groupEnd));g.timing38=times;g.timingQuality40=real?'word':'cue';g.style=S.styleFor(list[0]);g.bg=S.bgFor(list[0]);g.protected40=S.settings.caption37?.protected||[];g.highlight37=Object.assign({},g.highlight37||{color:'#F8CB67',scale:100},{rawIndices38:indices,indices});g.ids40=list.map(x=>x.id);return g;}
function setFields(){for(const [k,id]of Object.entries(controls))$('#'+id).value=draft[k];$('#sceneSpread40').value=draft.spread*100;for(const [k,id]of Object.entries({x:'sceneX40',y:'sceneY40',w:'sceneW40',h:'sceneH40'}))$('#'+id).value=draft.area[k];$('#sceneKeywords40').checked=draft.useKeywords;}
function setLines(g){const ts=K.words(g.rawText);$('#sceneLines40').value=draft.segments.map(p=>ts.slice(p.from,p.to).join(' ')).join('\n');}
let pieceSection66='ظاهر و موقعیت';
function rows(){
 const holder=$('#scenePieces40');holder.replaceChildren();let g;try{g=source();}catch(e){return;}const ts=K.words(g.rawText),parts=draft.segments||[];if(!parts.length)return;
 activePiece=Math.max(0,Math.min(parts.length-1,activePiece<0?0:activePiece));
 const picker=document.createElement('label');picker.className='control piece-picker45';const heading=document.createElement('span');heading.textContent='ویرایش مستقل عبارت';const select=document.createElement('select');select.id='scenePieceSelect45';
 parts.forEach((part,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+ts.slice(part.from,part.to).join(' ');select.append(o);});select.value=activePiece;select.onchange=()=>{activePiece=+select.value;rebuildInspector(select);render();};picker.append(heading,select);holder.append(picker);
 const chips=document.createElement('div');chips.className='word-chips48';chips.setAttribute('role','group');chips.setAttribute('aria-label','انتخاب کلمه یا عبارت');parts.forEach((part,i)=>{const b=document.createElement('button');b.type='button';b.textContent=ts.slice(part.from,part.to).join(' ');b.dataset.piece48=i;b.setAttribute('aria-pressed',String(i===activePiece));b.onclick=()=>{activePiece=i;rows();render();};chips.append(b);});holder.append(chips);
 const p=parts[activePiece];if(w.VarnaCreative50){const label=document.createElement('label');label.className='control';label.innerHTML='<span>پیش‌فرض همین کلمه</span>';const presets=document.createElement('select');presets.id='wordPreset50';presets.innerHTML='<option value="">انتخاب استایل…</option>';for(const look of w.VarnaCreative50.looks){const o=document.createElement('option');o.value=look.id;o.textContent=look.name;presets.append(o);}presets.onchange=()=>{if(!presets.value)return;const next=w.VarnaCreative50.word(presets.value,p,Array.from($('#fontSelect').options).map(o=>o.value),g.style.fontPS);Object.assign(p,next);rows();render();};label.append(presets);holder.append(label);}const box=document.createElement('div');box.className='scene-piece-options40 piece-inspector45';holder.append(box);
 const sectionLabel=document.createElement('label');sectionLabel.className='control';sectionLabel.innerHTML='<span>تنظیمات همین کلمه</span><select id="pieceSection66" aria-label="دستهٔ تنظیمات کلمه"></select>';box.before(sectionLabel);const sectionSelect=sectionLabel.querySelector('select');sectionSelect.onchange=()=>{pieceSection66=sectionSelect.value;for(const el of box.children)el.open=el.dataset.section66===pieceSection66;};
 function group(title){const d=document.createElement('details');d.dataset.section66=title;d.open=title===pieceSection66;const option=document.createElement('option');option.value=title;option.textContent=title;sectionSelect.append(option);sectionSelect.value=pieceSection66;const titleNode=document.createElement('summary');titleNode.textContent=title;const grid=document.createElement('div');grid.className='form-grid two';d.append(titleNode,grid);box.append(d);return grid;}
 function control(grid,key,title,type,value,change,limits){const label=document.createElement('label');label.className='control';const name=document.createElement('span');name.textContent=title;let input;
  if(Array.isArray(type)){input=document.createElement('select');for(const [v,t]of type){const option=document.createElement('option');option.value=v;option.textContent=t;input.append(option);}}else{input=document.createElement('input');input.type=type;}
  let lastValue=value;
  input.id='piece45-'+key;input.value=value;if(limits)for(const [k,v]of Object.entries(limits))input[k]=v;
  input.addEventListener(type==='color'||type==='number'?'input':'change',()=>{
   if(type==='number'&&input.value==='')return;
   const value=type==='number'?Math.max(limits.min,Math.min(limits.max,+input.value)):input.value;
   lastValue=value;
   change(value);
   render();
  });
  if(type==='number')input.addEventListener('change',()=>{
   if(input.value==='')input.value=lastValue;
   else input.value=Math.max(limits.min,Math.min(limits.max,+input.value));
  });label.append(name,input);grid.append(label);return input;
 }
 const look=group('ظاهر و موقعیت');control(look,'scale','اندازهٔ نسبی','number',p.scale||1,v=>p.scale=v,{min:.5,max:2,step:.05});control(look,'rotation','چرخش','number',p.rotation||0,v=>p.rotation=v,{min:-30,max:30,step:1});control(look,'color','رنگ متن','color',p.color||g.style.fill||'#ffffff',v=>p.color=v);
 const fontOptions=[['','فونت کپشن']].concat(Array.from($('#fontSelect').options).filter(o=>o.value).map(o=>[o.value,o.textContent]));if(p.fontPS&&!fontOptions.some(x=>x[0]===p.fontPS))fontOptions.push([p.fontPS,p.fontPS+' · ذخیره‌شده']);control(look,'font','فونت عبارت',fontOptions,p.fontPS||'',v=>p.fontPS=v);const loadFonts=document.createElement('button');loadFonts.type='button';loadFonts.className='btn secondary';loadFonts.textContent='خواندن فونت‌های افتر';loadFonts.onclick=()=>$('#btnReloadFonts').click();look.append(loadFonts);
 const advanced=group('فاصلهٔ حروف و دورخط'),look48=K.look48(p.look48),setLook48=(key,value)=>{look48[key]=value;p.look48={...look48};};
 control(advanced,'tracking48','فاصلهٔ حروف','number',look48.tracking??g.style.tracking??0,v=>setLook48('tracking',v),{min:-200,max:600,step:1});control(advanced,'stroke48','دورخط متن',[['inherit','از تنظیم متن'],['on','روشن'],['off','خاموش']],look48.stroke,v=>{setLook48('stroke',v);rows();});
 const strokeFields=document.createElement('fieldset');strokeFields.className='piece-bg-fields45 form-grid two';strokeFields.disabled=look48.stroke!=='on';strokeFields.hidden=strokeFields.disabled;advanced.append(strokeFields);control(strokeFields,'strokeColor48','رنگ دورخط','color',look48.strokeHex,v=>setLook48('strokeHex',v));control(strokeFields,'strokeWidth48','ضخامت دورخط · پیکسل','number',look48.strokeWidth,v=>setLook48('strokeWidth',v),{min:.1,max:20,step:.1});
 const motion=group('ورود و خروج متن'),m=K.motion45(p.motion45,draft),setM=(key,value)=>{m[key]=value;p.motion45={...m};};
 control(motion,'entry','ورود متن',[['inherit','از تنظیم صحنه'],['none','بدون ورود'],['type','تایپ عبارت'],['fade','محو'],['rise','از پایین'],['drop','از بالا'],['pop','پاپ'],['slide','ورود افقی'],['spring','فنری']],m.entry,v=>setM('entry',v));
 control(motion,'out','خروج متن',[['none','بدون خروج'],['fade','محو'],['rise','حرکت عمودی'],['drop','حرکت از بالا'],['pop','جمع‌شدن'],['slide','خروج افقی']],m.out,v=>setM('out',v));
 control(motion,'duration','مدت ورود · ثانیه','number',m.duration,v=>setM('duration',v),{min:.03,max:2,step:.05});control(motion,'outDuration','مدت خروج · ثانیه','number',m.outDuration,v=>setM('outDuration',v),{min:.03,max:2,step:.05});
 control(motion,'delay','تأخیر نسبت به گفتار · ثانیه','number',m.delay,v=>setM('delay',v),{min:0,max:20,step:.05});control(motion,'visible','مدت نمایش · صفر: تا پایان صحنه','number',m.visible,v=>setM('visible',v),{min:0,max:120,step:.1});
 const bg=group('بک‌گراند مستقل عبارت'),b=K.background45(p.background45),setB=(key,value)=>{b[key]=value;p.background45={...b};};
 const mode=control(bg,'bgMode','بک‌گراند',[['inherit','از بک‌گراند کپشن'],['none','بدون بک‌گراند'],['solid','رنگ ساده'],['gradient','گرادیان']],b.mode,v=>{setB('mode',v);syncBackground();});
 const bgSettings=document.createElement('fieldset');bgSettings.className='piece-bg-fields45 form-grid two';bgSettings.disabled=!['solid','gradient'].includes(b.mode);bgSettings.hidden=bgSettings.disabled;bgSettings.setAttribute('aria-label','تنظیمات بک‌گراند عبارت');bg.append(bgSettings);
 control(bgSettings,'bgFill','رنگ اول','color',b.fill,v=>setB('fill',v));const second=control(bgSettings,'bgFill2','رنگ دوم','color',b.fill2,v=>setB('fill2',v));
 const bgAngle=control(bgSettings,'bgAngle48','زاویهٔ گرادیان','number',b.angle,v=>setB('angle',v),{min:0,max:360,step:1});
function syncBackground(){
  bgSettings.disabled=!['solid','gradient'].includes(mode.value);
  bgSettings.hidden=bgSettings.disabled;
  second.disabled=mode.value!=='gradient';bgAngle.disabled=second.disabled;
 }
 syncBackground();
 control(bgSettings,'bgOpacity','شفافیت ٪','number',b.opacity,v=>setB('opacity',v),{min:0,max:100,step:1});control(bgSettings,'bgPadding','فاصله از متن · پیکسل','number',b.padding,v=>setB('padding',v),{min:0,max:160,step:1});control(bgSettings,'bgRound','گردی گوشه‌ها · پیکسل','number',b.round,v=>setB('round',v),{min:0,max:200,step:1});
 control(bgSettings,'bgMotion','ورود بک‌گراند',[['none','بدون حرکت'],['fade','محو'],['pop','پاپ'],['slide','بالا آمدن'],['reveal','بازشدن'],['softScale','بزرگ‌شدن نرم'],['centerReveal','بازشدن از مرکز']],b.motion,v=>setB('motion',v));
 control(bgSettings,'bgDuration','مدت ورود بک‌گراند','number',b.duration,v=>setB('duration',v),{min:.03,max:3,step:.05});control(bgSettings,'bgDelay','تأخیر بک‌گراند','number',b.delay,v=>setB('delay',v),{min:0,max:10,step:.05});
 control(bgSettings,'bgOut','خروج بک‌گراند',[['none','بدون خروج'],['fade','محو'],['scaleOut','جمع‌شدن'],['splitClose','بستن از مرکز'],['slideDown','پایین'],['slideLeftOut','چپ'],['slideRightOut','راست']],b.out,v=>setB('out',v));control(bgSettings,'bgOutDur','مدت خروج بک‌گراند','number',b.outDuration,v=>setB('outDuration',v),{min:.03,max:3,step:.05});
 const resetLook=document.createElement('button');resetLook.type='button';resetLook.className='btn secondary';resetLook.textContent='بازنشانی ظاهر و حرکت همین کلمه';resetLook.onclick=()=>{for(const k of ['color','fontPS','scale','rotation','look48','motion45','background45'])delete p[k];rows();render();};box.append(resetLook);
 const reset=document.createElement('button');reset.type='button';reset.className='btn secondary';reset.textContent='بازگشت موقعیت به چیدمان خودکار';reset.onclick=()=>{delete p.x;delete p.y;render();};box.append(reset);
}
function rebuildInspector(previous){
 const restore=previous&&document.activeElement===previous;
 rows();
 if(restore)$('#'+previous.id)?.focus();
}
function updateParts(parts){
 const current=draft.segments||[];
 const previous=new Map(current.map(part=>[part.from+':'+part.to,part]));
 const next=parts.map(part=>previous.get(part.from+':'+part.to)||part);
 draft.customText='';
 if(next.length===current.length&&next.every((part,i)=>part===current[i]))return;
 draft.segments=next;
 rows();
}
function partition(){
 const g=source();
 updateParts(K.manual(g.rawText,$('#sceneLines40').value));
}
function sync(force){
 const list=chosen();
 if(!list.length){
  signature='';
  $('#sceneEnd40').replaceChildren();
  $('#sceneStage40').style.maxWidth='';
  $('#sceneLines40').value='';
  $('#scenePieces40').replaceChildren();
  setPreviewUnavailable('ابتدا کپشن انتخاب کن یا نمونه بساز.');
  return;
 }
 const selected=list[0], saved=S.animFor(selected).kinetic40;
 const sig=JSON.stringify([list.map(cue=>[cue.id,S.text(cue),S.groupStart(cue),S.groupEnd(cue),cue.sceneTiming40]),saved]);
 if(!force&&sig===signature)return;
 signature=sig;
 const select=$('#sceneEnd40'),prev=select.value;
 select.replaceChildren();
 const at=S.groups.findIndex(x=>x.id===selected.id);
 S.groups.slice(at).forEach((x,i)=>{
  const opt=document.createElement('option');
  opt.value=x.id;
  opt.textContent=(at+i+1)+'. '+S.text(x).slice(0,45);
  select.append(opt);
 });
 select.value=[...select.options].some(x=>x.value===prev)?prev:String(S.groups[Math.min(S.groups.length-1,at+3)]?.id||selected.id);
 const g=source();
 draft=K.config(g.ids40.length===1&&saved||S.settings.kinetic40?.last||{});
 try{K.resolve(g,draft,g.protected40);}catch(e){draft.segments=null;draft.customText='';}
 if(!draft.segments)draft.segments=K.split(g.rawText,draft.group,g.protected40);
 setFields();setLines(g);rows();render();
}
function paint(){if(!view)return;const t=+$('#sceneScrub40').value/1000,span=view.resolved.duration,design=$('#sceneDesign45').checked&&!playing;$('#sceneTime40').textContent=design?'چیدمان کامل':(t*span).toFixed(2)+' ثانیه';
 view.pieces.forEach((el,i)=>{if(design){el.style.visibility='visible';el.style.opacity='1';el.style.clipPath='none';el.style.transform='translate(-50%,-50%) rotate('+view.plan.items[i].rotation+'deg)';const surface=view.surfaces[i],bg=view.backgrounds[i];if(surface){surface.style.visibility='visible';surface.style.opacity=String((+bg.opacity||0)/100);surface.style.transform='translate(-50%,-50%) rotate('+view.plan.items[i].rotation+'deg)';}return;}const p=view.resolved.pieces[i],m=p.motion45,entry=m.entry==='inherit'?view.resolved.config.entry:m.entry,local=(t-p.start)*span,reveal=Math.max(.03,Math.min(m.duration*Math.max(1,(p.to-p.from)*.65),Math.max(.03,((view.resolved.pieces[i+1]?.start??1)-p.start)*span)*.85)),amount=Math.min(1,Math.max(0,local/reveal)),visible=t>=p.start&&(t<p.end||t===1&&p.end===1),out=m.out==='none'?0:Math.max(0,Math.min(1,((t-p.end)*span+Math.min(m.outDuration,(p.end-p.start)*span*.4))/Math.max(.03,Math.min(m.outDuration,(p.end-p.start)*span*.4))));
 el.style.visibility=visible?'visible':'hidden';el.style.opacity=String((visible?(['fade','rise','drop','pop','slide','spring'].includes(entry)?amount:1):0)*(1-out));
 el.style.clipPath=entry==='type'?(view.directions[i]==='rtl'?'inset(0 0 0 '+((1-amount)*100)+'%)':'inset(0 '+((1-amount)*100)+'% 0 0)'):'none';
 const y=entry==='rise'?(1-amount)*16:entry==='drop'?-(1-amount)*16:0,outY=m.out==='rise'?out*16:m.out==='drop'?-out*16:0,scale=(entry==='pop'?.7+.3*amount:1)*(m.out==='pop'?1-.14*out:1);
 const x=(entry==='slide'?-24*(1-amount):0)+(m.out==='slide'?-24*out:0),spring=entry==='spring'?.88+.12*(amount>=1?1:1-Math.exp(-7*amount)*Math.cos(12*amount)):1;el.style.transform='translate(calc(-50% + '+x+'px), calc(-50% + '+(y+outY)+'px)) rotate('+view.plan.items[i].rotation+'deg) scale('+scale*spring+')';
 const background=view.surfaces[i],b=view.backgrounds[i];if(background){const age=(t-p.start)*span-(+b.motionDelay||0),dur=Math.max(.03,+b.motionDur||.25),q=b.motion==='none'?1:Math.min(1,Math.max(0,age/dur)),outDur=Math.max(.03,+b.outDur||.2),qo=b.outPreset==='none'?0:Math.max(0,Math.min(1,((t-p.end)*span+outDur)/outDur));background.style.visibility=visible?'visible':'hidden';background.style.opacity=String((visible?(+b.opacity||0)/100:0)*q*(1-qo));const factor=b.motion==='pop'?.9+.1*q:b.motion==='softScale'?.96+.04*q:b.motion==='reveal'?.18+.82*q:b.motion==='centerReveal'?q:1,dx=b.outPreset==='slideLeftOut'?-24*qo:b.outPreset==='slideRightOut'?24*qo:0,dy=(b.motion==='slide'?22*(1-q):0)+(b.outPreset==='slideDown'?18*qo:0),outScale=b.outPreset==='scaleOut'?1-.08*qo:b.outPreset==='splitClose'?1-qo:1;background.style.transform='translate(calc(-50% + '+dx+'px), calc(-50% + '+dy+'px)) rotate('+view.plan.items[i].rotation+'deg) scale('+factor*outScale+', '+(b.motion==='reveal'||b.motion==='centerReveal'?1:factor)*(b.outPreset==='scaleOut'?1-.08*qo:1)+')';}
 });}
const previewButtons=['scenePlay40','sceneScrub40'];
const sceneButtons=['sceneApply40','sceneAe40','sceneOutput40','sceneOpen40'];
function stopPlayback(){
 playing=false;
 $('#scenePlay40').textContent='پخش';
}
function setPreviewUnavailable(message){
 const stage=$('#sceneStage40');
 stage.querySelectorAll('.scene-piece40,.scene-bg45').forEach(el=>el.remove());
 stage.dataset.empty='true';
 $('#sceneEmpty40').hidden=false;
 $('#sceneEmpty40').textContent=message;
 $('#sceneTimingNote40').textContent='';
 $('#sceneTime40').textContent='';
 view=null;
 stopPlayback();
 for(const id of previewButtons)$('#'+id).disabled=true;
 for(const id of sceneButtons)$('#'+id).disabled=!chosen().length;
 status(message);
}
function setPiecePosition(el,pos,width,height){
 el.style.left=pos.x/width*100+'%';
 el.style.top=pos.y/height*100+'%';
}
function selectPiece(index){
 activePiece=index;
 rows();
 view.pieces.forEach((piece,i)=>{
  piece.className='scene-piece40'+(i===index?' selected45':'');
  piece.setAttribute('aria-pressed',String(i===index));
 });
}
function bindPiece(el,i,stage){
 const {g,plan,width,height,measurements,surfaces}=view;
 const {bounds:b}=plan, pos=plan.items[i];
 let drag;
 el.onclick=()=>selectPiece(i);
 el.onpointerdown=e=>{
  if(e.button!==0)return;
  const rect=stage.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width*width;
  const y=(e.clientY-rect.top)/rect.height*height;
  drag={id:e.pointerId,rect,offsetX:x-pos.x,offsetY:y-pos.y};
  el.setPointerCapture(e.pointerId);
  selectPiece(i);
  el.focus();
  stopPlayback();
  $('#sceneDesign45').checked=true;
  $('#sceneScrub40').value='1000';
  paint();
 };
 el.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {rect,offsetX,offsetY}=drag;
  const x=(e.clientX-rect.left)/rect.width*width-offsetX;
  const y=(e.clientY-rect.top)/rect.height*height-offsetY;
  draft.segments[i].x=Math.max(0,Math.min(1,(x-b.x1)/(b.x2-b.x1)));
  draft.segments[i].y=Math.max(0,Math.min(1,(y-b.y1)/(b.y2-b.y1)));
  const next=K.layout(K.resolve(g,config(),g.protected40),width,height,measurements,g.safeBox).items[i];
  setPiecePosition(el,next,width,height);
  if(surfaces[i])setPiecePosition(surfaces[i],next,width,height);
 };
 el.onlostpointercapture=()=>{
  if(!drag)return;
  drag=null;
  render();
  view?.pieces[i]?.focus();
 };
 el.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  const segment=draft.segments[i],step=e.shiftKey?.005:.02;
  if(e.key==='Home'){delete segment.x;delete segment.y;}
  else{
   // Use the visible position so clamped edges reverse on the first keypress.
   const x=(pos.x-b.x1)/(b.x2-b.x1), y=(pos.y-b.y1)/(b.y2-b.y1);
   segment.x=x+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0);
   segment.y=y+(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0);
  }
  activePiece=i;
  rows();render();
  view?.pieces[i]?.focus();
 };
}
let context,previewWidth=0;
function render(){
 try{
  const g=source(),cfg=config(),r=K.resolve(g,cfg,g.protected40);
  const width=S.source?.compWidth||1080,height=S.source?.compHeight||1920,font=+g.style.size||72;
  const ctx=context||(context=document.createElement('canvas').getContext('2d'));
  const fontFamily=g.style.fontPS||g.style.font||'Arial';
  const indices=new Set(cfg.useKeywords?g.highlight37?.rawIndices38||[]:[]);
  const backgrounds=r.pieces.map(p=>K.pieceBackground(g.bg||{},p));
  const measurements=r.pieces.map((p,i)=>{
   ctx.font=font+'px "'+(p.fontPS||fontFamily)+'"';
   const factor=K.words(p.text).some((_,j)=>indices.has(p.from+j))?Math.max(1,(g.highlight37?.scale||100)/100):1;
   const pad=backgrounds[i].enabled?(+backgrounds[i].padding||0)*2:0;
   return {width:Math.max(font*.5,ctx.measureText(p.text).width+(p.look48.tracking??g.style.tracking??0)/1000*font*Math.max(0,p.text.length-1))*factor+pad,height:font*1.25*factor+pad};
  });
  const plan=K.layout(r,width,height,measurements,g.safeBox),stage=$('#sceneStage40'),b=plan.bounds;
  const previewHeight=Math.max(135,Math.min(365,w.innerHeight*.46));
  stage.style.aspectRatio=width+'/'+height;
  stage.style.maxWidth=Math.min(previewHeight*width/height,430)+'px';
  previewWidth=stage.clientWidth;
  const pixelsPerUnit=(previewWidth||280)/width;
  stage.querySelectorAll('.scene-piece40,.scene-bg45').forEach(el=>el.remove());
  stage.dataset.empty='false';
  $('#sceneEmpty40').hidden=true;
  for(const id of [...previewButtons,...sceneButtons])$('#'+id).disabled=false;
  const pieces=[],surfaces=[];
  view={g,resolved:r,plan,width,height,backgrounds,measurements,pieces,surfaces};
  const area=stage.querySelector('.scene-area40');
  Object.assign(area.style,{left:b.x1/width*100+'%',top:b.y1/height*100+'%',width:(b.x2-b.x1)/width*100+'%',height:(b.y2-b.y1)/height*100+'%'});
  r.pieces.forEach((p,i)=>{
   const pos=plan.items[i],bg=backgrounds[i];
   if(bg.enabled){
    const surface=document.createElement('div');
    surface.id='sceneBg45-'+i;
    surface.className='scene-bg45';
    setPiecePosition(surface,pos,width,height);
    surface.style.width=pos.width/width*100+'%';
    surface.style.height=pos.height/height*100+'%';
    surface.style.borderRadius=(+bg.round||0)*pos.scale*pixelsPerUnit+'px';
    surface.style.background=bg.gradientEnabled?'linear-gradient('+(bg.gradientAngle??135)+'deg,'+(bg.hex||'#182031')+','+(bg.gradientColor2||'#345484')+')':bg.hex||'#182031';
    surfaces[i]=surface;stage.append(surface);
   }
   const el=document.createElement('button');
   el.type='button';
   el.className='scene-piece40'+(i===activePiece?' selected45':'');
   el.setAttribute('aria-pressed',String(i===activePiece));
   el.dataset.index=i;
   el.dir='auto';
   K.words(p.text).forEach((word,j)=>{
    const span=document.createElement('span');
    span.textContent=word+(j+1<p.to-p.from?' ':'');
    if(indices.has(p.from+j)){span.style.color=p.color||g.highlight37.color;span.style.fontSize=(g.highlight37.scale||100)+'%';}
    el.append(span);
   });
   el.title='بکش یا از کلیدهای جهت استفاده کن';
   setPiecePosition(el,pos,width,height);
   el.style.fontFamily=p.fontPS||fontFamily;
   el.style.fontSize=font*pos.scale*pixelsPerUnit+'px';
   el.style.color=p.color||g.style.fill||'#ffffff';
   el.style.letterSpacing=((p.look48.tracking??g.style.tracking??0)/1000*font*pos.scale*pixelsPerUnit)+'px';
   const strokeOn=p.look48.stroke==='on'||p.look48.stroke==='inherit'&&g.style.stroke;
   if(strokeOn)el.style.webkitTextStroke=((p.look48.stroke==='on'?p.look48.strokeWidth:g.style.strokeWidth||2)*pos.scale*pixelsPerUnit)+'px '+(p.look48.stroke==='on'?p.look48.strokeHex:g.style.strokeHex||'#000000');
   pieces.push(el);stage.append(el);
   bindPiece(el,i,stage);
  });
  view.directions=pieces.map(el=>w.getComputedStyle?.(el).direction||'rtl');
  $('#sceneTimingNote40').textContent=r.timingSource==='word'?'زمان واژه‌های گفتار':r.timingSource==='cue'?'زمان کپشن‌ها و تخمین داخل هر کپشن':'ورود یکنواخت؛ زمان دقیق واژه‌ها موجود نیست.';
  paint();
  status('چیدمان داخل پنل آماده است. برای ذخیره، «اعمال به کپشن» را بزن.');
 }catch(e){setPreviewUnavailable(e.message);}
}
function save(){try{partition();const scope=$('#sceneScope40').value,targets=scope==='all'?S.groups.slice():chosen(),exported=new Map(S.exportGroups().map(cue=>[cue.id,cue])),g=source(scope==='all'?[targets[0]]:targets,exported),cfg=config();if(scope==='all'){cfg.segments=null;cfg.customText='';}K.resolve(g,cfg,g.protected40);if(scope==='all')for(const cue of targets)K.resolve(source([cue],exported),Object.assign({},cfg,{segments:null,customText:''}),g.protected40);S.pushUndo();let selected=targets[0];if(scope==='range'&&targets.length>1){const ids=new Set(targets.map(x=>x.id)),where=S.groups.findIndex(x=>ids.has(x.id)),duration=g.end-g.start,words=C.tokens(g.rawText),highlight=words.filter(x=>g.highlight37.rawIndices38.includes(x.index)).map(x=>({key:x.key,ordinal:x.ordinal}));selected={id:S.nextGroup++,manual:true,wordIds:[],text:g.rawText,start:g.start,end:g.end,textOverride:null,styleOverride:clone(S.styleFor(targets[0])),bgOverride:clone(S.bgFor(targets[0])),animOverride:clone(S.animFor(targets[0])),sceneTiming40:{text:g.rawText,quality:g.timingQuality40,words:g.timing38.map(t=>({text:t.text,start:(t.start-g.start)/duration,end:(t.end-g.start)/duration}))},highlight37:Object.assign({},targets[0].highlight37||{},{words:highlight,color:g.highlight37.color,scale:g.highlight37.scale})};S.groups=S.groups.filter(x=>!ids.has(x.id));S.groups.splice(where,0,selected);S.select(selected.id);}
const apply=scope==='all'?targets:[selected];for(const cue of apply){const src=scope==='all'?source([cue],exported):g,span=src.end-src.start;cue.sceneTiming40={text:src.rawText,quality:src.timingQuality40,words:src.timing38.map(t=>({text:t.text,start:(t.start-src.start)/span,end:(t.end-src.start)/span}))};}for(const cue of apply)cue.animOverride=Object.assign({},S.animFor(cue),{mode:'simple',preset:'none',outPreset:'none',template38:null,smartTemplate:null,word39:null,kinetic40:clone(Object.assign({},cfg,scope==='all'?{segments:null,customText:''}:{}))});S.settings.kinetic40={last:Object.assign({},cfg,{segments:null,customText:''})};S.saveSettings();$('#animScope').value='selected';w.VarnaActions.refresh();signature='';w.VarnaStudio40.sync(true);status(scope==='range'&&targets.length>1?'بازه به یک صحنه متصل شد. خروجی را دوباره بساز تا لایه‌های قبلی جایگزین شوند.':'روی '+apply.length+' کپشن اعمال شد. برای دیدن در کامپوزیشن، خروجی یا پیش‌نمایش افتر را بساز.');return true;}catch(e){status(e.message);return false;}}
$('#sceneWords48').onclick=()=>{try{const g=source(),parts=K.individual48(g.rawText,draft.segments);draft.segments=clone(parts);draft.group=1;draft.customText='';setFields();setLines(g);rows();render();status('ویرایش مستقل '+parts.length+' کلمه آماده است.');}catch(e){status(e.message);}};$('#sceneSample40').onclick=()=>{const g=S.addManual(0,4);g.text='سلام من آقای ایکس هستم';$('#sceneScope40').value='current';S.select(g.id);$('#animScope').value='selected';w.VarnaActions.refresh();w.VarnaStudio40.sync(true);};$('#sceneScope40').onchange=()=>{$('#sceneEndRow40').hidden=$('#sceneScope40').value!=='range';sync(true);};$('#sceneEnd40').onchange=()=>sync(true);$('#sceneRead40').onclick=()=>sync(true);$('#sceneSplit40').onclick=()=>{try{draft=config();const g=source();updateParts(K.split(g.rawText,draft.group,g.protected40));setLines(g);render();}catch(e){status(e.message);}};$('#sceneLines40').onchange=()=>{try{partition();render();}catch(e){status(e.message);}};for(const id of Object.values(controls).concat(['sceneSpread40','sceneX40','sceneY40','sceneW40','sceneH40','sceneKeywords40']))$('#'+id).addEventListener('input',render);$('#sceneScrub40').oninput=()=>{$('#sceneDesign45').checked=false;playing=false;$('#scenePlay40').textContent='پخش';paint();};$('#scenePlay40').onclick=()=>{$('#sceneDesign45').checked=false;playing=!playing;playAt=performance.now();playFrom=+$('#sceneScrub40').value/1000;if(playFrom>=1)playFrom=0;$('#scenePlay40').textContent=playing?'توقف':'پخش';};setInterval(()=>{if(!playing||!view)return;if(!$('#page-kinetic').classList.contains('active')||card.classList.contains('workflow-tab-hidden')){stopPlayback();return;}const t=playFrom+(performance.now()-playAt)/1000/view.resolved.duration;$('#sceneScrub40').value=Math.min(1000,t*1000);if(t>=1){playing=false;$('#scenePlay40').textContent='پخش';}paint();},40);$('#sceneApply40').onclick=save;$('#sceneAe40').onclick=()=>{if(save())w.VarnaActions.previewCurrent().catch(e=>status(e.message));};$('#sceneOutput40').onclick=()=>{if(save())w.VarnaActions.buildDesign45();};$('#sceneOpen40').onclick=async()=>{try{const r=await w.GHAFBridge.call('openKineticCaption40',{id:S.current()?.id,fallbackCompId:S.source?.compId,fallbackCompName:S.source?.comp});status('صحنهٔ '+r.name+' باز شد؛ متن‌ها و کنترل مشترک داخل آن هستند.');}catch(e){status(e.message);}};let resizeFrame;
w.addEventListener('resize',()=>{
 w.cancelAnimationFrame(resizeFrame);
 resizeFrame=w.requestAnimationFrame(()=>{if($('#sceneStage40').clientWidth)render();});
});
if(typeof ResizeObserver==='function'){
 const stage=$('#sceneStage40');
 new ResizeObserver(()=>{if(view&&stage.clientWidth&&stage.clientWidth!==previewWidth)render();}).observe(stage);
}$('#sceneGroup40').addEventListener('change',()=>{$('#sceneSplit40').click();});$('#scenePattern40').addEventListener('change',()=>{if($('#scenePattern40').value!=='free')for(const piece of draft.segments||[]){delete piece.x;delete piece.y;}rows();render();});for(const id of Object.values(controls).filter(id=>id!=='sceneGroup40'&&id!=='scenePattern40'))$('#'+id).addEventListener('change',()=>{rows();render();});$('#sceneDesign45').onchange=()=>{playing=false;$('#scenePlay40').textContent='پخش';paint();};new MutationObserver(()=>{if($('#page-kinetic').classList.contains('active'))rows();}).observe($('#fontSelect'),{childList:true});w.VarnaScene40={sync,save,source,config,draft:()=>draft,view:()=>view,render};w.VarnaStudio40.tab('scene');sync(true);
})(window);
