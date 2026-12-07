(function(){
'use strict';
const q=id=>document.getElementById(id), key=(r,c)=>r+':'+c;
const MAX_CELLS=400;let timingInitialized=false;let tableFontPS="ArialMT";
const startEnglish=localStorage.getItem('VARNA_LANGUAGE52')==='en';
const model={cells:startEnglish?[['Header 1','Header 2','Header 3'],['Row 2','',''],['Row 3','','']]:[['عنوان ۱','عنوان ۲','عنوان ۳'],['ردیف ۲','',''],['ردیف ۳','','']],rows:[1,1,1],cols:[1,1,1],merges:[],settings:{},stylePreset:'clean'};
let anchor=[0,0],selection={r0:0,r1:0,c0:0,c1:0},timeline={time:0,duration:10,frameRate:30,markers:[]};
const TABLE_STYLES={
 clean:{fill:'#FFFFFF',stroke:'#CBD5E1',text:'#17212B',line:1.5,roundness:18,frameOpacity:96,cellOpacity:82,headerFill:'#E8F3FA',headerText:'#123B55',headerOpacity:100,zebraFill:'#F7FAFC',zebraOpacity:94},
 glass:{fill:'#EAF4FA',stroke:'#9BB8C9',text:'#213746',line:1,roundness:22,frameOpacity:24,cellOpacity:20,headerFill:'#D7EAF5',headerText:'#153B55',headerOpacity:42,zebraFill:'#F4FAFD',zebraOpacity:15},
 dark:{fill:'#101722',stroke:'#41546A',text:'#F5F8FA',line:1,roundness:16,frameOpacity:94,cellOpacity:78,headerFill:'#1C2C3D',headerText:'#FFFFFF',headerOpacity:100,zebraFill:'#151F2C',zebraOpacity:88},
 editorial:{fill:'#F4F0E8',stroke:'#171717',text:'#171717',line:1.8,roundness:0,frameOpacity:100,cellOpacity:100,headerFill:'#171717',headerText:'#FFFFFF',headerOpacity:100,zebraFill:'#E9E2D6',zebraOpacity:100},
 luxury:{fill:'#12100D',stroke:'#C8A86B',text:'#F5EAD4',line:1.2,roundness:10,frameOpacity:96,cellOpacity:78,headerFill:'#B18A4A',headerText:'#120F0B',headerOpacity:100,zebraFill:'#1B1711',zebraOpacity:90},
 tech:{fill:'#07131C',stroke:'#36C4E8',text:'#DFF8FF',line:1,roundness:8,frameOpacity:88,cellOpacity:42,headerFill:'#0A2A39',headerText:'#7EEBFF',headerOpacity:92,zebraFill:'#0A1B27',zebraOpacity:62},
 broadcast:{fill:'#F9FBFC',stroke:'#176BA0',text:'#153149',line:1.2,roundness:8,frameOpacity:100,cellOpacity:100,headerFill:'#176BA0',headerText:'#FFFFFF',headerOpacity:100,zebraFill:'#EDF5FA',zebraOpacity:100},
 outline:{fill:'#FFFFFF',stroke:'#88939D',text:'#222B32',line:.8,roundness:0,frameOpacity:0,cellOpacity:0,headerFill:'#FFFFFF',headerText:'#111820',headerOpacity:0,zebraFill:'#FFFFFF',zebraOpacity:0},
 softCards:{fill:'#F4F6F8',stroke:'#D4DCE3',text:'#253542',line:.8,roundness:24,frameOpacity:62,cellOpacity:94,headerFill:'#E2EDF4',headerText:'#1D465D',headerOpacity:100,zebraFill:'#FAFBFC',zebraOpacity:100},
 aeGlass:{fill:'#F7FBFF',stroke:'#FFFFFF',text:'#17212B',line:1.0,roundness:26,frameOpacity:100,cellOpacity:100,headerFill:'#EDF7FF',headerText:'#173348',headerOpacity:100,zebraFill:'#E9F5FF',zebraOpacity:100,liquidGlass:true,glassEngine:'aeGlass',glassRim:68,glassTint2:'#DCEEFF',glassAngle:135,glassBalance:-8,glassRim1:'#FFFFFF',glassRim2:'#C6E5F5',glassDepth:62,glassLensing:48,glassWave:12,roundMode:'outerCorners'},
 liquidGlass:{fill:'#F7FBFF',stroke:'#FFFFFF',text:'#17212B',line:1.0,roundness:26,frameOpacity:9,cellOpacity:4,headerFill:'#EDF7FF',headerText:'#173348',headerOpacity:11,zebraFill:'#E9F5FF',zebraOpacity:5,liquidGlass:true,glassRim:58,glassTint2:'#DCEEFF',glassAngle:135,glassBalance:-8,glassRim1:'#FFFFFF',glassRim2:'#C6E5F5',glassDepth:48,glassLensing:38,glassWave:12,roundMode:'outerCorners'},
 glassDark:{fill:'#17212B',stroke:'#F4F8FF',text:'#F7FAFC',line:1.0,roundness:24,frameOpacity:13,cellOpacity:5,headerFill:'#2B3C4C',headerText:'#FFFFFF',headerOpacity:12,zebraFill:'#20313F',zebraOpacity:6,liquidGlass:true,glassRim:48,glassTint2:'#334B61',glassAngle:145,glassBalance:4,glassRim1:'#FFFFFF',glassRim2:'#83A8C5',glassDepth:44,glassLensing:34,glassWave:10,roundMode:'outerCorners'},
 minimalBlack:{fill:'#FFFFFF',stroke:'#161A1D',text:'#171A1C',line:1,roundness:0,frameOpacity:0,cellOpacity:0,headerFill:'#FFFFFF',headerText:'#111111',headerOpacity:0,zebraFill:'#FFFFFF',zebraOpacity:0},
 dataBlue:{fill:'#F7FBFD',stroke:'#5B8DAB',text:'#17384B',line:1,roundness:6,frameOpacity:94,cellOpacity:92,headerFill:'#245D7C',headerText:'#FFFFFF',headerOpacity:100,zebraFill:'#EAF4F8',zebraOpacity:100}
};
function owner(r,c){return model.merges.find(m=>r>=m.r&&r<m.r+m.rs&&c>=m.c&&c<m.c+m.cs)||null;}
function status(t){if(q('tableStatus'))q('tableStatus').textContent=t;}
function sync(){q('tableRows').value=model.rows.length;q('tableCols').value=model.cols.length;q('tableRowIndex').max=model.rows.length;q('tableColIndex').max=model.cols.length;}
function currentSettings(r,c){return model.settings[key(r,c)]||(model.settings[key(r,c)]={});}
function dimensions(){}
function num(id,fallback){const el=q(id);return el&&el.value!==''&&Number.isFinite(+el.value)?+el.value:fallback;}
function markerTime(value){if(value===''||value==null)return null;const i=+value,m=timeline.markers[i];return m?+m.time:null;}
function globalStart(){return Math.max(0,+q('tableStart').value||0);}
function globalEnd(){const st=globalStart(),raw=+q('tableEnd').value;return Number.isFinite(raw)?raw:st;}
function globalDuration(){return Math.max(.05,globalEnd()-globalStart());}
function syncDuration(){const st=globalStart(),en=globalEnd(),dur=globalDuration(),max=Math.max(.1,+timeline.duration||10);if(q('tableDuration'))q('tableDuration').value=dur.toFixed(3);if(q('tableRangeSummary'))q('tableRangeSummary').textContent=formatTime(st)+' → '+formatTime(en);if(q('tableStartLabel'))q('tableStartLabel').textContent=formatTime(st);if(q('tableEndLabel'))q('tableEndLabel').textContent=formatTime(en);const sr=q('tableStartRange'),er=q('tableEndRange');if(sr){sr.max=max;sr.value=Math.min(max,st);}if(er){er.max=max;er.value=Math.min(max,en);}const fill=q('tableRangeFill');if(fill){const l=Math.max(0,Math.min(100,st/max*100)),r=Math.max(l,Math.min(100,en/max*100));fill.style.left=l+'%';fill.style.width=Math.max(.35,r-l)+'%';}}
function staggerStart(r,c){const base=globalStart(),delay=Math.max(0,+q('tableDelay').value||0),mode=q('tableStagger').value;if(mode==='all')return base;if(mode==='columns')return base+c*delay;return base+r*delay;}
function cellSlot(r,c){
 const s=currentSettings(r,c),start=s.start!==''&&s.start!=null&&Number.isFinite(+s.start)?Math.max(globalStart(),+s.start):staggerStart(r,c);
 const end=s.duration!==''&&s.duration!=null&&Number.isFinite(+s.duration)?Math.min(globalEnd(),start+Math.max(0,+s.duration)):globalEnd();
 let textStart=start;const mode=s.textTimingMode||'inherit';
 if(mode==='marker')textStart=markerTime(s.textMarker)??start;
 else if((mode==='custom'||mode==='playhead')&&s.textStart!==''&&s.textStart!=null&&Number.isFinite(+s.textStart))textStart=+s.textStart;
 else if(s.textStart!==''&&s.textStart!=null&&Number.isFinite(+s.textStart))textStart=+s.textStart;
 textStart=Math.max(start,Math.min(end-1/(+timeline.frameRate||30),textStart));
 let textEnd=s.textEnd!==''&&s.textEnd!=null&&Number.isFinite(+s.textEnd)?+s.textEnd:end;textEnd=Math.min(end,Math.max(textStart+1/(+timeline.frameRate||30),textEnd));
 return {start,end,duration:Math.max(0,end-start),motion:s.motion||'inherit',animDuration:s.animDuration!==''&&s.animDuration!=null?Math.max(0,+s.animDuration):Math.max(0,+q('tableAnimDuration').value||.6),textStart,textEnd,textMotion:s.textMotion||'inherit',textAnimDuration:s.textAnimDuration!==''&&s.textAnimDuration!=null?Math.max(0,+s.textAnimDuration):.3,textAlign:s.textAlign||'center',fontSize:s.fontSize!==''&&s.fontSize!=null&&Number.isFinite(+s.fontSize)?Math.max(6,+s.fontSize):null};
}
function inspect(){document.dispatchEvent(new Event('varna:table-selection90'));let [r,c]=anchor,m=owner(r,c);if(m){r=m.r;c=m.c;}const s=currentSettings(r,c);q('tableSelectedLabel').textContent='خانه '+(r+1)+'،'+(c+1)+(m?' · '+m.rs+'×'+m.cs:'');q('cellStart').value=s.start??'';q('cellDuration').value=s.duration??'';q('cellAnimDuration').value=s.animDuration??'';q('cellMotion').value=s.motion||'inherit';q('cellTextMarker').value=s.textMarker??'';q('cellTextMotion').value=s.textMotion||'inherit';q('cellTextAnimDuration').value=s.textAnimDuration??.3;q('cellTextTimingMode').value=s.textTimingMode||((s.textStart!==''&&s.textStart!=null)?'custom':'inherit');q('cellTextStart').value=s.textStart??'';q('cellTextEnd').value=s.textEnd??'';q('cellTextAlign').value=s.textAlign||'center';q('cellFontSize').value=s.fontSize??'';if(q('cellFontPS'))q('cellFontPS').value=s.fontPS||'';if(q('cellFill'))q('cellFill').value=s.fill||q('tableFill').value;if(q('cellStroke'))q('cellStroke').value=s.stroke||q('tableStroke').value;if(q('cellInk'))q('cellInk').value=s.textColor||q('tableText').value;if(q('cellLine'))q('cellLine').value=s.line??'';if(q('cellTimingPreset'))q('cellTimingPreset').value=(s.start!==''&&s.start!=null)?'custom':'inherit';if(q('cellSpeedPreset')){const d=s.animDuration!==''&&s.animDuration!=null?+s.animDuration:+q('tableAnimDuration').value||.6;q('cellSpeedPreset').value=d<=.28?'fast':d>=.62?'smooth':'normal';}}
function tableDirection(){const v=q('tableDirection')?.value||'rtl';if(v==='auto'){const t=model.cells.flat().join(' ');return /[\u0600-\u06ff]/.test(t)?'rtl':'ltr';}return v==='ltr'?'ltr':'rtl';}
function gridColumnStart(c,span){const dir=tableDirection();if(dir!=='rtl')return c+1;return model.cols.length-(c+span)+1;}
function styleNow(){const base=TABLE_STYLES[model.stylePreset]||TABLE_STYLES.clean;return Object.assign({},base,{fill:q('tableFill').value,stroke:q('tableStroke').value,text:q('tableText').value,line:Math.max(0,+q('tableLine').value||0),roundness:Math.max(0,+q('tableRoundness').value||0),frameOpacity:Math.max(0,Math.min(100,+q('tableFrameOpacity').value||0)),cellOpacity:Math.max(0,Math.min(100,+q('tableCellOpacity').value||0)),headerRow:!!q('tableHeaderRow').checked,zebra:!!q('tableZebra').checked,roundMode:q('tableRoundMode')?.value||'outerCorners',liquidGlass:!!q('tableLiquidGlass')?.checked,glassEngine:q('tableGlassEngine')?.value||'native',glassRim:Math.max(0,Math.min(100,num('tableGlassRim',58))),glassTint2:q('tableGlassTint2')?.value||base.glassTint2||'#DCEEFF',glassAngle:num('tableGlassAngle',135),glassBalance:+q('tableGlassBalance')?.value||0,glassRim1:q('tableGlassRim1')?.value||'#FFFFFF',glassRim2:q('tableGlassRim2')?.value||'#C6E5F5',glassDepth:num('tableGlassDepth',48),glassLensing:num('tableGlassLensing',38),glassWave:num('tableGlassWave',12)});}
function applyTableStyle(name){const st=TABLE_STYLES[name];if(!st)return;model.stylePreset=name;q('tableFill').value=st.fill;q('tableStroke').value=st.stroke;q('tableText').value=st.text;if(q('tableFillHex'))q('tableFillHex').value=st.fill.toUpperCase();if(q('tableStrokeHex'))q('tableStrokeHex').value=st.stroke.toUpperCase();if(q('tableTextHex'))q('tableTextHex').value=st.text.toUpperCase();q('tableLine').value=st.line;q('tableRoundness').value=st.roundness;q('tableFrameOpacity').value=st.frameOpacity;q('tableCellOpacity').value=st.cellOpacity;if(q('tableLiquidGlass'))q('tableLiquidGlass').checked=!!st.liquidGlass;if(q('tableGlassEngine'))q('tableGlassEngine').value=st.glassEngine||'native';if(q('tableGlassRim'))q('tableGlassRim').value=st.glassRim==null?62:st.glassRim;if(q('tableRoundMode'))q('tableRoundMode').value=st.roundMode||(st.liquidGlass?'outerCorners':(st.roundness?'all':'none'));if(q('tableGlassTint2'))q('tableGlassTint2').value=st.glassTint2||'#DCEEFF';if(q('tableGlassAngle'))q('tableGlassAngle').value=st.glassAngle??135;if(q('tableGlassBalance'))q('tableGlassBalance').value=st.glassBalance??0;if(q('tableGlassRim1'))q('tableGlassRim1').value=st.glassRim1||'#FFFFFF';if(q('tableGlassRim2'))q('tableGlassRim2').value=st.glassRim2||'#C6E5F5';if(q('tableGlassDepth'))q('tableGlassDepth').value=st.glassDepth??48;if(q('tableGlassLensing'))q('tableGlassLensing').value=st.glassLensing??38;if(q('tableGlassWave'))q('tableGlassWave').value=st.glassWave??12;syncTableGlassHex();document.querySelectorAll('.table-style-card').forEach(b=>b.classList.toggle('active',b.dataset.tableStyle===name));renderPreview();}
function render(){sync();dimensions();syncDuration();const e=q('tableEditor');e.replaceChildren();e.dir='ltr';e.style.minWidth=Math.max(220,model.cols.length*56)+'px';e.style.height=Math.max(126,model.rows.length*46)+'px';const physicalCols=tableDirection()==='rtl'?[...model.cols].reverse():model.cols;e.style.gridTemplateColumns=physicalCols.map(v=>'minmax(0,'+Math.max(.05,+v||1)+'fr)').join(' ');e.style.gridTemplateRows=model.rows.map(v=>'minmax(0,'+Math.max(.05,+v||1)+'fr)').join(' ');model.cells.forEach((row,r)=>row.forEach((value,c)=>{const m=owner(r,c);if(m&&(m.r!==r||m.c!==c))return;const span=m?m.cs:1,el=document.createElement('div'),input=document.createElement('input');el.dataset.row=r;el.dataset.col=c;el.className='table-cell'+(r>=selection.r0&&r<=selection.r1&&c>=selection.c0&&c<=selection.c1?' selected':'');el.style.gridRow=(r+1)+' / span '+(m?m.rs:1);el.style.gridColumn=gridColumnStart(c,span)+' / span '+span;input.value=value;input.dir=tableDirection()==='auto'?'auto':tableDirection();input.setAttribute('aria-label','ردیف '+(r+1)+' ستون '+(c+1));el.addEventListener('click',ev=>{if(ev.shiftKey){selection={r0:Math.min(anchor[0],r),r1:Math.max(anchor[0],r),c0:Math.min(anchor[1],c),c1:Math.max(anchor[1],c)};}else{anchor=[r,c];selection={r0:r,r1:r,c0:c,c1:c};}render();});input.addEventListener('click',ev=>{ev.stopPropagation();if(ev.shiftKey){selection={r0:Math.min(anchor[0],r),r1:Math.max(anchor[0],r),c0:Math.min(anchor[1],c),c1:Math.max(anchor[1],c)};render();}else{anchor=[r,c];selection={r0:r,r1:r,c0:c,c1:c};e.querySelectorAll('.table-cell').forEach(x=>x.classList.toggle('selected',+x.dataset.row===r&&+x.dataset.col===c));inspect();}});input.addEventListener('input',()=>{model.cells[r][c]=input.value;renderPreview();});el.append(input);e.append(el);}));addResizeHandles(e);inspect();renderPreview();}
 function addResizeHandles(e){
  e.querySelectorAll('.table-resize-handle').forEach(x=>x.remove());
  const dir=tableDirection(), physicalCols=dir==='rtl'?[...model.cols].reverse():[...model.cols], rowWeights=[...model.rows];
  const sum=a=>a.reduce((x,y)=>x+(+y||0),0)||1;
  const commitPhysicalCols=arr=>{model.cols=dir==='rtl'?[...arr].reverse():[...arr];};
  function boundaryHandle(index, column, position) {
    const handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'table-resize-handle ' + (column ? 'col' : 'row');
    handle.dataset.boundary88 = (column ? 'c' : 'r') + index;
    const axis = column ? 'left' : 'top';
    handle.style[axis] = position + '%';
    const english = document.documentElement.lang === 'en';
    const name = column ? (english ? 'Column' : 'ستون') : (english ? 'Row' : 'ردیف');
    handle.setAttribute('aria-label', name + ' ' + (index + 1) + ' / ' + (index + 2));
    handle.title = english ? 'Drag or use arrow keys; Shift changes faster' : 'بکش یا از کلیدهای جهت استفاده کن؛ Shift برای تغییر سریع‌تر';
    function update(base, delta) {
      const pair = base[index] + base[index + 1];
      const min = Math.min(pair / 3, Math.max(.05, column ? 24 / Math.max(80,e.clientWidth)*sum(base) : .05));
      const size = Math.max(min, Math.min(pair-min, base[index]+delta));
      const updated = [...base];
      updated[index] = size;
      updated[index + 1] = pair - size;
      if (column) commitPhysicalCols(updated); else model.rows = updated;
      e.style[column ? 'gridTemplateColumns' : 'gridTemplateRows'] = updated.map(v=>'minmax(0,'+Math.max(.05,v)+'fr)').join(' ');
      let offset = 0;
      for (const [at,node] of Array.from(e.querySelectorAll('.table-resize-handle.'+(column?'col':'row'))).entries()) {
        offset += updated[at];
        node.style[axis] = offset/sum(updated)*100+'%';
      }
      renderPreview();
    }
    const current = () => column && dir === 'rtl' ? [...model.cols].reverse() : [...(column?model.cols:model.rows)];
    handle.addEventListener('keydown',ev=>{
      const [less,more] = column ? ['ArrowLeft','ArrowRight'] : ['ArrowUp','ArrowDown'];
      if (ev.key !== less && ev.key !== more) return;
      ev.preventDefault();ev.stopPropagation();
      const base = current();
      update(base, (ev.key===less?-1:1) * sum(base) * (ev.shiftKey?.05:.01));
    });
    handle.addEventListener('pointerdown',ev=>{
      if (ev.button !== 0) return;
      ev.preventDefault();ev.stopPropagation();
      handle.focus({preventScroll:true});
      const indexOfPointer = ev.pointerId;
      const base = current();
      const rect = e.getBoundingClientRect();
      const length = Math.max(80,column?rect.width:rect.height);
      const start = column?ev.clientX:ev.clientY;
      handle.setPointerCapture(indexOfPointer);
      const move = event => {
        if (event.pointerId === indexOfPointer) update(base,((column?event.clientX:event.clientY)-start)/length*sum(base));
      };
      const end = event => {
        if (event.pointerId !== indexOfPointer) return;
        if (event.type==='pointercancel') update(base,0);
        handle.removeEventListener('pointermove',move);
        handle.removeEventListener('pointerup',end);
        handle.removeEventListener('pointercancel',end);
        handle.removeEventListener('lostpointercapture',end);
      };
      handle.addEventListener('pointermove',move);
      handle.addEventListener('pointerup',end);
      handle.addEventListener('pointercancel',end);
      handle.addEventListener('lostpointercapture',end);
    });
    e.append(handle);
  }
  for (const [weights,column] of [[physicalCols,true],[rowWeights,false]]) {
    let offset = 0;
    for (let index=0;index<weights.length-1;index++) {
      offset += weights[index];
      boundaryHandle(index,column,offset/sum(weights)*100);
    }
  }
}

function resize(rows,cols){rows=Math.max(1,Math.floor(+rows||1));cols=Math.max(1,Math.floor(+cols||1));if(rows*cols>MAX_CELLS){status('برای جلوگیری از هنگ، حداکثر '+MAX_CELLS+' خانه در یک جدول مجاز است.');return false;}while(model.rows.length<rows){model.rows.push(1);model.cells.push(Array(model.cols.length).fill(''));}while(model.rows.length>rows){model.rows.pop();model.cells.pop();}while(model.cols.length<cols){model.cols.push(1);model.cells.forEach(r=>r.push(''));}while(model.cols.length>cols){model.cols.pop();model.cells.forEach(r=>r.pop());}model.merges=model.merges.filter(m=>m.r+m.rs<=rows&&m.c+m.cs<=cols);Object.keys(model.settings).forEach(k=>{const [r,c]=k.split(':').map(Number);if(r>=rows||c>=cols)delete model.settings[k];});anchor=[Math.min(anchor[0],rows-1),Math.min(anchor[1],cols-1)];selection={r0:anchor[0],r1:anchor[0],c0:anchor[1],c1:anchor[1]};render();return true;}
function shift(axis,index,delta){const isRow=axis==='r',vec=isRow?model.rows:model.cols;if(delta===-1&&vec.length<=1)return;const newRows=isRow?vec.length+delta:model.rows.length,newCols=isRow?model.cols.length:vec.length+delta;if(delta===1&&newRows*newCols>MAX_CELLS){status('افزودن این بخش از حد ایمن جدول عبور می‌کند.');return;}if(delta===1){vec.splice(index+1,0,1);if(isRow)model.cells.splice(index+1,0,Array(model.cols.length).fill(''));else model.cells.forEach(row=>row.splice(index+1,0,''));}else{vec.splice(index,1);if(isRow)model.cells.splice(index,1);else model.cells.forEach(row=>row.splice(index,1));}const previous=model.settings,next={};Object.keys(previous).forEach(k=>{let [r,c]=k.split(':').map(Number),v=isRow?r:c;if(delta===-1&&v===index)return;if(v>(delta===1?index:index-1)){if(isRow)r+=delta;else c+=delta;}next[key(r,c)]=previous[k];});model.settings=next;model.merges=model.merges.filter(m=>{const v=m[axis],span=isRow?'rs':'cs';if(delta===-1&&index>=v&&index<v+m[span])return false;if(delta===1&&index>=v&&index<v+m[span]-1)m[span]++;if(v>index)m[axis]+=delta;return true;});anchor=[0,0];selection={r0:0,r1:0,c0:0,c1:0};render();}
function mergedHeader(){model.merges=model.merges.filter(m=>m.r!==0);if(q('tableMergedHeader').checked&&model.cols.length>1)model.merges.push({r:0,c:0,rs:1,cs:model.cols.length});render();}
function renderMarkerOptions(){const sel=q('cellTextMarker');if(!sel)return;const val=sel.value;sel.innerHTML='<option value="">Marker انتخاب نشده</option>';timeline.markers.forEach((m,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+(m.comment||'Marker')+' @ '+formatTime(m.time);sel.appendChild(o);});sel.value=val;const strip=q('tableMarkerStrip');if(strip){strip.innerHTML='';const dur=Math.max(.01,timeline.duration);timeline.markers.forEach(m=>{const d=document.createElement('i');d.className='table-marker-dot';d.style.left=Math.max(0,Math.min(100,m.time/dur*100))+'%';d.dataset.label=m.comment||'';d.title=(m.comment||'Marker')+' '+formatTime(m.time);strip.appendChild(d);});}}
function formatTime(t){t=Math.max(0,+t||0);const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=Math.floor(t%60),ms=Math.round((t-Math.floor(t))*1000);return [h,m,s].map(x=>String(x).padStart(2,'0')).join(':')+'.'+String(ms).padStart(3,'0');}
function syncTableGlassHex(){[['tableFillGlassA','tableFillGlassAHex'],['tableGlassTint2','tableGlassTint2Hex'],['tableGlassRim1','tableGlassRim1Hex'],['tableGlassRim2','tableGlassRim2Hex']].forEach(([c,h])=>{const ce=q(c),he=q(h);if(!ce||!he)return;if(c==='tableFillGlassA')ce.value=q('tableFill')?.value||ce.value;he.value=String(ce.value||'').toUpperCase();});}
function hexAlpha(color,a){const ctx=document.createElement('canvas').getContext('2d');ctx.fillStyle=color;const hex=ctx.fillStyle;if(/^#[0-9a-f]{6}$/i.test(hex))return hex+Math.round(Math.max(0,Math.min(1,a))*255).toString(16).padStart(2,'0');return color;}
function renderPreview(){
 const root=q('tablePreview'),stage=q('tablePreviewStage');if(!root||!stage)return;syncDuration();
 const cw=+timeline.width||1920,ch=+timeline.height||1080,w=Math.min(cw*3,Math.max(80,num('tableWidth',850))),h=Math.min(ch*3,Math.max(60,num('tableHeight',360))),x=num('tableX',cw/2),y=num('tableY',ch/2),st=styleNow(),unified=q('tableUnified')?.checked!==false,time=num('tablePreviewTime',0),fallbackFit=Math.max(q('page-table').dataset.flat69 ? .000001 : .01,Math.min(Math.max(q('page-table').dataset.flat69?1:120,(stage.parentElement.clientWidth||342)-2)/cw,Math.max(56,Math.min(420,innerHeight*(innerHeight<380?.28:.48)))/ch));
 const surface=stage.closest('.vp-surface89');
 const fit=surface&&surface.clientWidth>16&&surface.clientHeight>16?Math.min((surface.clientWidth-16)/cw,(surface.clientHeight-16)/ch):fallbackFit;
 stage.style.aspectRatio=cw+'/'+ch;stage.style.setProperty('height',(ch*fit)+'px','important');stage.style.setProperty('width',(cw*fit)+'px','important');const previousHandle=root.querySelector('.table-stage-resize');const restoreFocus=document.activeElement===previousHandle;root.replaceChildren();root.dir='ltr';root.style.width=(w*fit)+'px';root.style.height=(h*fit)+'px';root.style.left=((x-w/2)*fit)+'px';root.style.top=((y-h/2)*fit)+'px';root.style.borderRadius=(st.roundMode==='none'?0:st.roundness*fit)+'px';root.style.opacity=time>=globalStart()&&time<globalEnd()?'1':'.25';root.dataset.timeOpacity89=root.style.opacity;
 root.style.setProperty('background',unified?(st.liquidGlass||st.glassEngine==='aeGlass'?`linear-gradient(${st.glassAngle}deg,${hexAlpha(st.fill,st.frameOpacity/100)},${hexAlpha(st.glassTint2,st.frameOpacity/100)})`:hexAlpha(st.fill,st.frameOpacity/100)):'transparent','important');root.style.backdropFilter=unified&&st.liquidGlass?'blur(8px)':'none';root.style.border=st.line*fit+'px solid '+st.stroke;root.style.boxSizing='border-box';
 const xs=[0],ys=[0],cs=model.cols.reduce((a,b)=>a+b,0),rs=model.rows.reduce((a,b)=>a+b,0);model.cols.forEach(v=>xs.push(xs[xs.length-1]+v/cs));model.rows.forEach(v=>ys.push(ys[ys.length-1]+v/rs));
 model.cells.forEach((row,r)=>row.forEach((text,c)=>{const m=owner(r,c);if(m&&(m.r!==r||m.c!==c))return;const nc=m?m.cs:1,nr=m?m.rs:1,slot=cellSlot(r,c),own=currentSettings(r,c),cell=document.createElement('div'),sp=document.createElement('span'),left=tableDirection()==='rtl'?1-xs[c+nc]:xs[c],header=st.headerRow&&r===0,zebra=st.zebra&&r%2===1;
 cell.className='table-preview-cell';Object.assign(cell.style,{position:'absolute',left:left*100+'%',top:ys[r]*100+'%',width:(xs[c+nc]-xs[c])*100+'%',height:(ys[r+nr]-ys[r])*100+'%',border:'0',minWidth:'0',minHeight:'0',boxSizing:'border-box'});
 if(!unified){cell.style.background=hexAlpha(own.fill||(header?st.headerFill:zebra?st.zebraFill:st.fill),(header?st.headerOpacity:zebra?st.zebraOpacity:st.cellOpacity)/100);cell.style.opacity=time>=slot.start&&time<slot.end?'1':'0';cell.style.borderRadius=(st.roundMode==='all'?st.roundness*fit:0)+'px';if(st.liquidGlass)cell.style.backdropFilter='blur(8px)';}
 sp.textContent=text;sp.dir=tableDirection();sp.style.color=own.textColor||(header?st.headerText:st.text);sp.style.fontSize=((slot.fontSize||num('tableFont',34))*fit)+'px';sp.style.padding='0';sp.style.textAlign=slot.textAlign;sp.style.width=own.textPadding50==null?'88%':'100%';sp.style.letterSpacing=((+own.tracking50||0)/1000*(slot.fontSize||num('tableFont',34))*fit)+'px';sp.style.margin='0';sp.style.lineHeight='1.2';sp.style.flex='0 0 auto';cell.style.display='flex';cell.style.flexDirection='column';cell.style.alignItems='center';cell.style.justifyContent=own.verticalAlign==='top'?'flex-start':own.verticalAlign==='bottom'?'flex-end':'center';cell.style.padding=own.textPadding50==null?(ys[r+nr]-ys[r])*h*fit*.075+'px 0':Math.min((ys[r+nr]-ys[r])*h*.4,Math.max(0,+own.textPadding50||0))*fit+'px '+Math.min((xs[c+nc]-xs[c])*w*.4,Math.max(0,+own.textPadding50||0))*fit+'px';sp.style.opacity=time>=slot.textStart&&time<slot.textEnd?'1':'0';sp.style.fontFamily=own.fontPS||tableFontPS;cell.appendChild(sp);root.appendChild(cell);
 }));
 window.VarnaTableDividers(model.rows,model.cols,model.merges,tableDirection()).forEach(v=>{const el=document.createElement('i');el.className='table-divider';const horizontal=v[1]===v[3];Object.assign(el.style,{position:'absolute',left:Math.min(v[0],v[2])*100+'%',top:Math.min(v[1],v[3])*100+'%',width:horizontal?Math.abs(v[2]-v[0])*100+'%':st.line*fit+'px',height:horizontal?st.line*fit+'px':Math.abs(v[3]-v[1])*100+'%',background:st.stroke,opacity:String(num('tableDividerOpacity',100)/100),transform:horizontal?'translateY(-50%)':'translateX(-50%)',pointerEvents:'none'});root.appendChild(el);});
 const handle=document.createElement('button');handle.type='button';handle.className='table-stage-resize';handle.title='تغییر اندازهٔ جدول';handle.setAttribute('aria-label',handle.title);root.appendChild(handle);
 handle.addEventListener('keydown',event=>{
  const vertical=event.key==='ArrowUp'||event.key==='ArrowDown';
  if(!vertical&&event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
  event.preventDefault();event.stopPropagation();
  const sign=event.key==='ArrowLeft'||event.key==='ArrowUp'?-1:1,step=event.shiftKey?10:1;
  const input=q(vertical?'tableHeight':'tableWidth');
  input.value=Math.round(Math.max(vertical?60:80,Math.min((vertical?ch:cw)*3,(vertical?h:w)+sign*step)));
  renderPreview();window.VarnaNumeric37?.refresh();
 });
 if(restoreFocus)handle.focus({preventScroll:true});
 const dimensions=q('tableViewport88');if(dimensions)dimensions.textContent=Math.round(w)+' × '+Math.round(h)+' px';
 root.onpointerdown=event=>{
  if(event.button!==0)return;
  event.preventDefault();
  const sizing=event.target===handle, pointer=event.pointerId;
  const startX=event.clientX,startY=event.clientY;
  const setGeometry=(width,height,left,top)=>{
   q('tableWidth').value=Math.round(width);q('tableHeight').value=Math.round(height);
   q('tableX').value=Math.round(left);q('tableY').value=Math.round(top);
  };
  (sizing?handle:root).focus({preventScroll:true});
  root.setPointerCapture(pointer);
  const move=next=>{
   if(next.pointerId!==pointer)return;
   const dx=(next.clientX-startX)/fit,dy=(next.clientY-startY)/fit;
   if(sizing){
    setGeometry(Math.max(80,Math.min(cw*3,w+dx)),Math.max(60,Math.min(ch*3,h+dy)),x,y);
   }else{
    let left=x+dx,top=y+dy;
    if(q('tableSnap66')?.checked&&!next.altKey){
     const near=(value,targets)=>targets.reduce((a,b)=>Math.abs(value-b)<Math.abs(value-a)?b:a,targets[0]);
     const xx=near(left,[w/2,cw/2,cw-w/2]),yy=near(top,[h/2,ch/2,ch-h/2]);
     if(Math.abs(xx-left)<=10/fit)left=xx;
     if(Math.abs(yy-top)<=10/fit)top=yy;
    }
    setGeometry(w,h,Math.max(0,Math.min(cw,left)),Math.max(0,Math.min(ch,top)));
   }
   renderPreview();
  };
  const end=next=>{
   if(next.pointerId!==pointer)return;
   if(next.type==='pointercancel'){setGeometry(w,h,x,y);renderPreview();}
   root.removeEventListener('pointermove',move);
   root.removeEventListener('pointerup',end);
   root.removeEventListener('pointercancel',end);
   root.removeEventListener('lostpointercapture',end);
   window.VarnaNumeric37?.refresh();
  };
  root.addEventListener('pointermove',move);
  root.addEventListener('pointerup',end);
  root.addEventListener('pointercancel',end);
  root.addEventListener('lostpointercapture',end);
 };
 if(q('tablePreviewTimeLabel'))q('tablePreviewTimeLabel').textContent=formatTime(time);
 if(!q('tableViewport88')){
  const readout=document.createElement('output');readout.id='tableViewport88';readout.dir='ltr';
  readout.textContent=Math.round(w)+' × '+Math.round(h)+' px';stage.after(readout);
 }
 ['cellFill','tableCellOpacity','tableZebra'].forEach(id=>{if(q(id)){q(id).disabled=unified;q(id).title=unified?'در حالت یکپارچه، ظاهر از سطح مشترک جدول خوانده می‌شود.':'';}});
 ['cellStroke','cellLine'].forEach(id=>{if(q(id)){q(id).disabled=true;q(id).title='رنگ و ضخامت جداکننده‌های پیوسته را از تنظیمات اصلی خط جدول تعیین کنید.';}});
 const last=globalStart()+Math.max(0,num('tableDelay',0))*(q('tableStagger').value==='columns'?model.cols.length-1:q('tableStagger').value==='rows'?model.rows.length-1:0);if(q('tableTimingHelp'))q('tableTimingHelp').textContent=last>=globalEnd()?'هشدار: بعضی خانه‌ها پس از پایان شروع می‌شوند و ساخته نخواهند شد.':'آخرین ورود: '+formatTime(last)+' · پایان حضور: '+formatTime(globalEnd());
 scheduleTableLive();
 document.dispatchEvent(new Event('varna:tablerender89'));
}
let timelineRequest=null,timelineRefresh=null;
function readTableTimeline(){
 if(!timelineRequest)timelineRequest=Promise.resolve().then(()=>window.GHAFBridge.call('getTimelineInfo',{})).finally(()=>{timelineRequest=null;});
 return timelineRequest;
}
function applyTimelineInfo(info){
 timeline=info;
 timeline.duration=Math.max(.1,+timeline.duration||10);
 if(!timingInitialized){
  q('tableStart').value=Number(timeline.workAreaStart||0).toFixed(3);
  q('tableEnd').value=Math.min(timeline.duration,(+timeline.workAreaStart||0)+(+timeline.workAreaDuration||timeline.duration)).toFixed(3);
  timingInitialized=true;
 }
 updateTimelineControls();renderMarkerOptions();renderPreview();
}
function updateTimelineControls(){
 q('tablePreviewTime').max=timeline.duration;
 q('tablePreviewTime').value=Math.min(timeline.duration,+timeline.time||0);
 if(q('tableStartRange'))q('tableStartRange').max=timeline.duration;
 if(q('tableEndRange'))q('tableEndRange').max=timeline.duration;
}
function refreshTimeline(){
 if(!timelineRefresh)timelineRefresh=readTableTimeline().then(info=>{
  applyTimelineInfo(info);
  status((timeline.markers||[]).length+' Marker خوانده شد.');
 }).catch(error=>status('Timeline: '+error.message)).finally(()=>{timelineRefresh=null;});
 return timelineRefresh;
}

q('tableResize').onclick=()=>resize(q('tableRows').value,q('tableCols').value);
q('tableInsertRow').onclick=()=>shift('r',Math.max(0,Math.min(model.rows.length-1,(+q('tableRowIndex').value||1)-1)),1);q('tableDeleteRow').onclick=()=>shift('r',Math.max(0,Math.min(model.rows.length-1,(+q('tableRowIndex').value||1)-1)),-1);q('tableInsertCol').onclick=()=>shift('c',Math.max(0,Math.min(model.cols.length-1,(+q('tableColIndex').value||1)-1)),1);q('tableDeleteCol').onclick=()=>shift('c',Math.max(0,Math.min(model.cols.length-1,(+q('tableColIndex').value||1)-1)),-1);
function selectionInfo90(){
 const cells=new Set();
 for(let r=selection.r0;r<=selection.r1;r++)for(let c=selection.c0;c<=selection.c1;c++){const m=owner(r,c);cells.add(key(m?m.r:r,m?m.c:c));}
 return {row:anchor[0]+1,column:anchor[1]+1,count:cells.size};
}
function selectedCellSettings(){let [r,c]=anchor,m=owner(r,c);if(m){r=m.r;c=m.c;}return currentSettings(r,c);}
function applyTableTimingPreset(){const el=q('tableTimingPreset');if(!el||el.value==='custom')return;const map={together:['all',0,.35],rows:['rows',.08,.55],columns:['columns',.08,.55],fast:['rows',.04,.28],cinematic:['rows',.14,.8]},v=map[el.value];if(!v)return;q('tableStagger').value=v[0];q('tableDelay').value=v[1];q('tableAnimDuration').value=v[2];renderPreview();}
function applyCellSpeedPreset(){const el=q('cellSpeedPreset');if(!el||el.value==='custom')return;const map={fast:[.22,.18],normal:[.42,.3],smooth:[.7,.5]},v=map[el.value],st=selectedCellSettings();if(!v)return;st.animDuration=v[0];st.textAnimDuration=v[1];q('cellAnimDuration').value=v[0];q('cellTextAnimDuration').value=v[1];renderPreview();}
async function applyCellTimingPreset(){const el=q('cellTimingPreset');if(!el)return;const st=selectedCellSettings();if(el.value==='inherit'){st.start='';st.duration='';q('cellStart').value='';q('cellDuration').value='';}else if(el.value==='playhead'){const tm=await playhead();st.start=tm.toFixed(3);q('cellStart').value=st.start;}renderPreview();}
async function applyTextTimingMode(){const st=selectedCellSettings(),mode=q('cellTextTimingMode').value;st.textTimingMode=mode;if(mode==='inherit'){st.textStart='';st.textEnd='';}else if(mode==='playhead'){st.textStart=(await playhead()).toFixed(3);}else if(mode==='marker'&&q('cellTextMarker').value!==''){const mt=markerTime(q('cellTextMarker').value);if(mt!=null)st.textStart=mt.toFixed(3);}q('cellTextStart').value=st.textStart??'';q('cellTextEnd').value=st.textEnd??'';renderPreview();}
function setRangeEdge(which,value){const max=Math.max(.1,+timeline.duration||10),gap=Math.max(.02,1/(+timeline.frameRate||30));let st=globalStart(),en=globalEnd(),v=Math.max(0,Math.min(max,+value||0));if(which==='start'){st=Math.min(v,en-gap);q('tableStart').value=Math.max(0,st).toFixed(3);}else{en=Math.max(v,st+gap);q('tableEnd').value=Math.min(max,en).toFixed(3);}syncDuration();renderPreview();}
q('tableStartRange')?.addEventListener('input',e=>setRangeEdge('start',e.target.value));q('tableEndRange')?.addEventListener('input',e=>setRangeEdge('end',e.target.value));
if(q('tableTimingPreset'))q('tableTimingPreset').addEventListener('change',applyTableTimingPreset);if(q('cellSpeedPreset'))q('cellSpeedPreset').addEventListener('change',applyCellSpeedPreset);if(q('cellTimingPreset'))q('cellTimingPreset').addEventListener('change',()=>applyCellTimingPreset().catch(e=>status(e.message)));if(q('cellTextTimingMode'))q('cellTextTimingMode').addEventListener('change',()=>applyTextTimingMode().catch(e=>status(e.message)));
q('tableMergedHeader').onchange=mergedHeader;q('tableMerge').onclick=()=>{const r0=selection.r0,c0=selection.c0,rs=selection.r1-r0+1,cs=selection.c1-c0+1;if(rs===1&&cs===1)return;model.merges=model.merges.filter(m=>!(m.r<=selection.r1&&m.r+m.rs-1>=r0&&m.c<=selection.c1&&m.c+m.cs-1>=c0));model.merges.push({r:r0,c:c0,rs,cs});anchor=[r0,c0];selection={r0,r1:r0,c0,c1:c0};render();};q('tableUnmerge').onclick=()=>{const m=owner(anchor[0],anchor[1]);if(m)model.merges=model.merges.filter(x=>x!==m);render();};
[['cellFontPS','fontPS'],['cellFill','fill'],['cellStroke','stroke'],['cellInk','textColor'],['cellLine','line'],['cellStart','start'],['cellDuration','duration'],['cellAnimDuration','animDuration'],['cellMotion','motion'],['cellTextMarker','textMarker'],['cellTextMotion','textMotion'],['cellTextAnimDuration','textAnimDuration'],['cellTextStart','textStart'],['cellTextEnd','textEnd'],['cellTextAlign','textAlign'],['cellFontSize','fontSize']].forEach(([id,prop])=>q(id)?.addEventListener('change',()=>{let [r,c]=anchor,m=owner(r,c);if(m){r=m.r;c=m.c;}const s=currentSettings(r,c),el=q(id);s[prop]=el.value;if(id==='cellTextMarker'&&el.value!==''){s.textTimingMode='marker';q('cellTextTimingMode').value='marker';const mt=markerTime(el.value);if(mt!=null){s.textStart=mt.toFixed(3);q('cellTextStart').value=s.textStart;}}if(id==='cellTextStart'||id==='cellTextEnd'){s.textTimingMode='custom';q('cellTextTimingMode').value='custom';}renderPreview();}));
['tableWidth','tableHeight','tableFill','tableStroke','tableText','tableLine','tableFont','tableStart','tableEnd','tableAnimDuration','tableMotion','tableStagger','tableDelay','tableRoundness','tableCellOpacity','tableFrameOpacity','tableGlassRim','tableGlassAngle','tableGlassBalance','tableGlassDepth','tableGlassLensing','tableGlassWave'].forEach(id=>q(id)?.addEventListener('input',()=>{syncDuration();renderPreview();}));['tableHeaderRow','tableZebra','tableLiquidGlass','tableGlassEngine'].forEach(id=>q(id)?.addEventListener('change',renderPreview));[['tableGlassTint2','tableGlassTint2Hex'],['tableGlassRim1','tableGlassRim1Hex'],['tableGlassRim2','tableGlassRim2Hex']].forEach(([c,h])=>{q(c)?.addEventListener('input',()=>{if(q(h))q(h).value=q(c).value.toUpperCase();renderPreview();});q(h)?.addEventListener('change',()=>{let v=String(q(h).value||'').trim();if(!v.startsWith('#'))v='#'+v;if(/^#[0-9a-fA-F]{6}$/.test(v)){q(c).value=v;q(h).value=v.toUpperCase();renderPreview();}});});if(q('tableFillGlassA'))q('tableFillGlassA').addEventListener('input',()=>{q('tableFill').value=q('tableFillGlassA').value;if(q('tableFillHex'))q('tableFillHex').value=q('tableFill').value.toUpperCase();if(q('tableFillGlassAHex'))q('tableFillGlassAHex').value=q('tableFill').value.toUpperCase();renderPreview();});if(q('tableDirection'))q('tableDirection').addEventListener('change',render);if(q('tableRoundMode'))q('tableRoundMode').addEventListener('change',renderPreview);
document.querySelectorAll('.table-style-card').forEach(b=>b.addEventListener('click',()=>applyTableStyle(b.dataset.tableStyle)));
async function playhead(){const x=await readTableTimeline();if(timeline.compId!=null&&x.compId!==timeline.compId)throw Error('کامپوزیشن فعال تغییر کرده؛ Timeline را تازه‌سازی کنید.');timeline=x;q('tablePreviewTime').value=x.time;return +x.time;}
async function useEdge(kind){try{const t=await playhead();if(kind==='start'){if(t>=globalEnd()){status('شروع باید قبل از پایان باشد؛ ابتدا پایان جدول را تعیین کنید.');return;}q('tableStart').value=t.toFixed(3);}else{if(t<=globalStart()){status('پایان باید بعد از شروع جدول باشد.');return;}q('tableEnd').value=t.toFixed(3);}timingInitialized=true;renderPreview();}catch(e){status(e.message);}}
q('tablePreviewTime').addEventListener('input',()=>{if(q('tableFollowPlayhead'))q('tableFollowPlayhead').checked=false;renderPreview();});q('tableRefreshTimeline').onclick=refreshTimeline;
q('tableUseTime').onclick=q('tableStartPlayhead').onclick=()=>useEdge('start');q('tableEndPlayhead').onclick=()=>useEdge('end');
q('cellTextStartPlayhead').onclick=async()=>{try{const s=selectedCellSettings(),t=await playhead();s.textTimingMode='playhead';s.textStart=t.toFixed(3);q('cellTextTimingMode').value='playhead';q('cellTextStart').value=s.textStart;renderPreview();}catch(e){status(e.message);}};
q('cellTextEndPlayhead').onclick=async()=>{try{const s=selectedCellSettings(),t=await playhead(),slot=cellSlot(anchor[0],anchor[1]);if(t<=slot.textStart){status('پایان متن باید بعد از شروع باشد.');return;}s.textEnd=t.toFixed(3);q('cellTextEnd').value=s.textEnd;renderPreview();}catch(e){status(e.message);}};
function tablePayload(preview){if(model.rows.length*model.cols.length>MAX_CELLS)throw Error('جدول بیش از حد بزرگ است.');const st=styleNow(),start=globalStart(),end=globalEnd();if(!(end>start)||!Number.isFinite(start)||end>timeline.duration+.001)throw Error('بازهٔ شروع و پایان جدول را داخل Composition تعیین کنید.');return {transform89:window.VarnaViewport89?.table.values(),ease66:q('tableMotionEase66')?.value||'smooth',exit66:q('tableMotionExit66')?.value||'none',exitDuration66:num('tableMotionExitDuration66',.25),entrySound66:window.VarnaEntry66?.tableConfig()||null,fontPS:tableFontPS,compId:timeline.compId,unified:q('tableUnified')?.checked!==false,surfaceEntry:q('tableSurfaceEntry')?.value||'soft',dividerOpacity:Math.max(0,Math.min(100,num('tableDividerOpacity',100))),x:num('tableX',(+timeline.width||1920)/2),y:num('tableY',(+timeline.height||1080)/2),preview:!!preview,direction:tableDirection(),cells:model.cells.map(row=>row.slice()),rows:model.rows.slice(),cols:model.cols.slice(),merges:model.merges.map(m=>Object.assign({},m)),cellSettings:JSON.parse(JSON.stringify(model.settings)),markers:(timeline.markers||[]).map(m=>({time:+m.time||0,comment:m.comment||''})),width:Math.min((+timeline.width||1920)*3,Math.max(80,num('tableWidth',850))),height:Math.min((+timeline.height||1080)*3,Math.max(60,num('tableHeight',360))),fill:st.fill,stroke:st.stroke,text:st.text,line:st.line,font:Math.max(6,+q('tableFont').value||34),start,end,duration:end-start,animDuration:Math.max(0,+q('tableAnimDuration').value||.6),motion:q('tableMotion').value,stagger:q('tableStagger').value,delay:Math.max(0,+q('tableDelay').value||0),stylePreset:model.stylePreset,roundness:st.roundness,frameOpacity:st.frameOpacity,cellOpacity:st.cellOpacity,headerRow:st.headerRow,zebra:st.zebra,headerFill:st.headerFill,headerText:st.headerText,headerOpacity:st.headerOpacity,zebraFill:st.zebraFill,zebraOpacity:st.zebraOpacity,roundMode:st.roundMode,liquidGlass:st.liquidGlass,glassEngine:st.glassEngine,aeGlass:Object.fromEntries([['lightAngle',45],['lightIntensity',100],['refraction',100],['depth',70],['dispersion',50],['frost',0],['splay',0],['magnify',0],['effectScale',2],['rimScale',.5]].map(([k,v])=>[k,num('tableAe'+k[0].toUpperCase()+k.slice(1),num('ae'+k[0].toUpperCase()+k.slice(1),v))])),glassRim:st.glassRim,glassTint2:st.glassTint2,glassAngle:st.glassAngle,glassBalance:st.glassBalance,glassRim1:st.glassRim1,glassRim2:st.glassRim2,glassDepth:st.glassDepth,glassLensing:st.glassLensing,glassWave:st.glassWave};}
// Coalesce edits and serialize preview, cleanup and final build. Keep the last valid preview on failure.
var tableQueue=Promise.resolve(),liveTimer=null,liveSignature='',liveRevision=0;
function tableJob(fn){const job=tableQueue.then(fn);tableQueue=job.catch(()=>{});return job;}
function cancelTableLive(){clearTimeout(liveTimer);liveRevision++;liveSignature='';}
function scheduleTableLive(){if(window.VarnaViewport89?.table.editing()){cancelTableLive();return;}if(!q('tableLiveAE')?.checked||timeline.compId==null)return;if((q('tableCommitMode66')?.value||'blur')==='blur'&&document.activeElement?.closest('#tableEditor')){clearTimeout(liveTimer);liveRevision++;liveSignature='';return;}let payload;try{payload=tablePayload(true);}catch(e){status(e.message);return;}const signature=JSON.stringify(payload);if(signature===liveSignature)return;liveSignature=signature;const revision=++liveRevision;clearTimeout(liveTimer);liveTimer=setTimeout(()=>{tableJob(async()=>{if(revision!==liveRevision||!q('tableLiveAE').checked)return;try{const result=await window.GHAFBridge.call('buildVarnaTable',payload);if(!result||!Number.isFinite(+result.layers))throw Error('پاسخ نامعتبر افتر');if(revision===liveRevision)status('پیش‌نمایش زنده به‌روز شد.');}catch(e){if(revision===liveRevision){liveSignature='';q('tableLiveAE').checked=false;status('پیش‌نمایش زنده متوقف شد: '+e.message);}}});},800);}
q('tableEditor').addEventListener('focusout',()=>{if((q('tableCommitMode66')?.value||'blur')==='blur')setTimeout(renderPreview,0);});
q('tableLiveAE')?.addEventListener('change',()=>{cancelTableLive();if(q('tableLiveAE').checked)scheduleTableLive();});
q('tablePreviewAE').onclick=()=>{cancelTableLive();tableJob(async()=>{try{if(timeline.compId==null)await refreshTimeline();const payload=tablePayload(true),result=await window.GHAFBridge.call('buildVarnaTable',payload);if(!result||!Number.isFinite(+result.layers))throw Error('پاسخ نامعتبر افتر');liveSignature=JSON.stringify(payload);status('پیش‌نمایش با '+result.layers+' لایه ساخته شد.');}catch(e){status('خطای پیش‌نمایش: '+e.message);}});};
q('tableClearPreviewAE').onclick=()=>{q('tableLiveAE').checked=false;cancelTableLive();tableJob(async()=>{try{const r=await window.GHAFBridge.call('removeVarnaTablePreview',{compId:timeline.compId});status((r.removed||0)+' لایهٔ پیش‌نمایش پاک شد.');}catch(e){status(e.message);}});};
q('tableBuild').onclick=()=>{q('tableLiveAE').checked=false;cancelTableLive();const button=q('tableBuild');button.disabled=true;tableJob(async()=>{try{if(timeline.compId==null)await refreshTimeline();const payload=tablePayload(false),result=await window.GHAFBridge.call('buildVarnaTable',payload);if(!result||!Number.isFinite(+result.layers))throw Error('پاسخ نامعتبر افتر');status('✓ جدول ساخته شد · '+formatTime(payload.start)+' تا '+formatTime(payload.end));document.dispatchEvent(new CustomEvent('varna:stage-committed87',{detail:{route:'table'}}));}catch(e){status('خطای ساخت: '+e.message);}finally{button.disabled=false;}});};
['tableX','tableY','tableDividerOpacity','tableAeLightAngle','tableAeLightIntensity','tableAeRefraction','tableAeDepth','tableAeDispersion','tableAeFrost','tableAeSplay','tableAeMagnify','tableAeEffectScale','tableAeRimScale'].forEach(id=>q(id)?.addEventListener('input',renderPreview));['tableUnified','tableSurfaceEntry'].forEach(id=>q(id)?.addEventListener('change',renderPreview));
function alignTable48(axis,edge){
 const cw=+timeline.width||1920,ch=+timeline.height||1080;
 const value={x:num('tableX',cw/2),y:num('tableY',ch/2),
  width:Math.min(cw*3,Math.max(80,num('tableWidth',850))),height:Math.min(ch*3,Math.max(60,num('tableHeight',360))),
  scale:100,rotation:0,ax:0,ay:0,...window.VarnaViewport89?.table.values()};
 const extent=axis==='x'?cw:ch,position=window.VarnaTransform89.alignedPosition(value,axis,edge,extent,num('tableAlignMargin48',0));
 q(axis==='x'?'tableX':'tableY').value=Math.round(position*100)/100;
 renderPreview();window.VarnaNumeric37?.refresh();
}
function alignCells48(axis,value){const scope=q('cellAlignScope48').value,seen=new Set();for(let r=0;r<model.rows.length;r++)for(let c=0;c<model.cols.length;c++){if(scope==='current'&&(r!==anchor[0]||c!==anchor[1]))continue;if(scope==='selection'&&(r<selection.r0||r>selection.r1||c<selection.c0||c>selection.c1))continue;const m=owner(r,c),rr=m?m.r:r,cc=m?m.c:c,k=key(rr,cc);if(seen.has(k))continue;seen.add(k);currentSettings(rr,cc)[axis==='x'?'textAlign':'verticalAlign']=value;}inspect();renderPreview();status('تراز '+seen.size+' خانه اعمال شد.');}
function mountAlignment48(){const panel=document.createElement('div');panel.className='align-panel48';panel.id='tableAlignment48';panel.innerHTML='<strong>تراز جدول در کامپوزیشن</strong><div class="align-group48" role="group" aria-label="تراز افقی جدول"></div><div class="align-group48" role="group" aria-label="تراز عمودی جدول"></div><label class="control"><span>فاصله از لبه · پیکسل</span><input id="tableAlignMargin48" type="number" min="0" max="4000" step="1" value="0"></label>';const groups=panel.querySelectorAll('.align-group48');for(const [axis,names]of [['x',['left','center','right']],['y',['top','middle','bottom']]])names.forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.dataset.alignIcon48=name;b.dataset.tableAlign48=name;const label={left:'تراز جدول به چپ قاب',center:'مرکز افقی جدول',right:'تراز جدول به راست قاب',top:'تراز جدول به بالای قاب',middle:'مرکز عمودی جدول',bottom:'تراز جدول به پایین قاب'}[name];b.title=label;b.setAttribute('aria-label',label);b.textContent=label;b.onclick=()=>alignTable48(axis,i===0?'start':i===2?'end':'center');groups[axis==='x'?0:1].append(b);});q('tablePreviewStage').before(panel);
 const cells=document.createElement('div');cells.id='cellAlignment48';cells.className='align-panel48';cells.innerHTML='<strong>تراز متن خانه‌ها</strong><label class="control"><span>اعمال تراز به</span><select id="cellAlignScope48"><option value="current">خانهٔ فعلی</option><option value="selection">محدودهٔ انتخاب‌شده</option><option value="all">همهٔ خانه‌ها</option></select></label><div class="align-group48" role="group" aria-label="تراز متن خانه‌ها"></div>';const cg=cells.querySelector('.align-group48');for(const [axis,names]of [['x',['left','center','right']],['y',['top','middle','bottom']]])names.forEach(name=>{const b=document.createElement('button');b.type='button';b.dataset.alignIcon48=name;b.dataset.cellAlign48=name;const label={left:'متن چپ‌چین',center:'متن وسط‌چین',right:'متن راست‌چین',top:'متن بالای خانه',middle:'متن وسط عمودی خانه',bottom:'متن پایین خانه'}[name];b.title=label;b.setAttribute('aria-label',label);b.textContent=label;b.onclick=()=>alignCells48(axis,name);cg.append(b);});q('cellTextAlign').closest('.control').before(cells);
 const preview=q('tablePreview');preview.tabIndex=0;preview.setAttribute('role','group');preview.setAttribute('aria-label','جای جدول؛ کلیدهای جهت برای جابه‌جایی');preview.addEventListener('keydown',e=>{if(e.target!==preview||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();e.stopPropagation();const horizontal=e.key==='ArrowLeft'||e.key==='ArrowRight',id=horizontal?'tableX':'tableY',step=e.shiftKey?10:e.altKey?.1:1,sign=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;q(id).value=Math.max(0,Math.min(horizontal?(+timeline.width||1920):(+timeline.height||1080),num(id,0)+sign*step));renderPreview();window.VarnaNumeric37?.refresh();});}
q('tableCenter').onclick=()=>{alignTable48('x','center');alignTable48('y','center');};
function tablePageOpen(){return !document.hidden&&q('page-table').classList.contains('active');}
let resizeFrame=0;
window.addEventListener('resize',()=>{
 if(!tablePageOpen()||resizeFrame)return;
 resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;if(tablePageOpen())renderPreview();});
});
let timelinePolling=false;
setInterval(async()=>{
 if(timelinePolling||timelineRefresh||!tablePageOpen()||!q('tableFollowPlayhead')?.checked)return;
 timelinePolling=true;
 try{
  const x=await readTableTimeline();
  if(!tablePageOpen()||!q('tableFollowPlayhead').checked)return;
  if(x.compId!==timeline.compId||x.width!==timeline.width||x.height!==timeline.height){
   if(!timelineRefresh)applyTimelineInfo(x);
   return;
  }
  const time=Number(x.time)||0,duration=Math.max(.1,+x.duration||timeline.duration);
  const changedTime=timeline.time!==time||timeline.duration!==duration;
  const changedMarkers=JSON.stringify(x.markers||[])!==JSON.stringify(timeline.markers||[]);
  timeline.time=time;timeline.duration=duration;
  if(changedMarkers){timeline.markers=x.markers||[];renderMarkerOptions();}
  if(changedTime||changedMarkers){updateTimelineControls();renderPreview();}
 }catch(ignoreTimeline){}finally{timelinePolling=false;}
},850);
document.querySelectorAll('#cellFill,#cellStroke,#cellInk').forEach(el=>el.addEventListener('input',()=>el.dispatchEvent(new Event('change'))));
q('cellStyleReset')?.addEventListener('click',()=>{const s=selectedCellSettings();['fill','stroke','textColor','line','fontPS'].forEach(k=>delete s[k]);inspect();renderPreview();});
window.VarnaTable50={freezePreview:cancelTableLive,enqueue:tableJob,selectionInfo90,selectedWeights69(){return {column:model.cols[anchor[1]],row:model.rows[anchor[0]],columns:model.cols.length,rows:model.rows.length};},setSelectedWeight69(axis,value){if(!['row','column'].includes(axis))return false;value=Number(value);if(!Number.isFinite(value)||value<.05||value>100)return false;const values=axis==='row'?model.rows:model.cols,index=axis==='row'?anchor[0]:anchor[1];values[index]=value;render();return true;},setFont(value){tableFontPS=String(value||"ArialMT");renderPreview();},refreshTimeline,render:renderPreview,payload:tablePayload,timeline:()=>({...timeline}),selected:()=>selectedCellSettings(),align:typeof applyCellAlignment48==='function'?applyCellAlignment48:null};mountAlignment48();applyTableStyle('clean');render();
})();
