// Shared background staging retains the independent text animation.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path'),C=require('../js/reflow67-core.js'),O=require('../js/output35.js');
const root=path.resolve(__dirname,'..'),prefix=fs.readFileSync(__dirname+'/r14.cjs','utf8').split('(async()=>{try{')[0],sandbox={require,__dirname,console,Buffer,process,setTimeout,clearTimeout};vm.createContext(sandbox);vm.runInContext(prefix+';fixture67={hostContext,Layer};',sandbox);const {H,c,ctx,call}=sandbox.fixture67.hostContext();ctx.app.project.itemByID=id=>id===c.id?c:null;ctx.app.project.numItems=1;ctx.app.project.item=()=>c;
sandbox.fixture67.Layer.prototype.duplicate=function(){const l=this.containingComp.layers.addText(this.property('ADBE Text Properties').property('ADBE Text Document').value.text);l.property('ADBE Text Properties').property('ADBE Text Document').setValue(this.property('ADBE Text Properties').property('ADBE Text Document').value);for(const name of ['ADBE Position','ADBE Anchor Point','ADBE Scale','ADBE Opacity'])l.property('ADBE Transform Group').property(name).setValue(this.property('ADBE Transform Group').property(name).value);l.inPoint=this.inPoint;l.outPoint=this.outPoint;l.name=this.name;return l;};
const bg={enabled:true,engine:'native',style:'solid',hex:'#223344',padding:16,round:24,motion:'none',outPreset:'none',reflow67:{enabled:true,duration:.4,gap:.2,curve:'spring'}};
const groups=[{id:1,text:'one two three four five six seven eight nine ten',start:1,end:3,style:{size:40,x:50,y:70},anim:{mode:'simple',preset:'none',outPreset:'none',typeSound:false},bg},{id:2,text:'one two three four five',start:3,end:5,style:{size:40,x:50,y:70},anim:{mode:'simple',preset:'none',outPreset:'none',typeSound:false},bg}];
function layers(){return c._layers.filter(l=>String(l.comment).includes('VARNA_REFLOW67'));}function carrier(){return layers().find(l=>l.name.startsWith('__VARNA_BG_ANCHOR__'));}function evaluate(expression,time){return JSON.parse(JSON.stringify(vm.runInNewContext(expression,{time})));}
let r=call('buildOutput',{compId:c.id,groups,mode:'separateFirst',strict:true,clearOld:true});assert(r.ok,r.error);assert.equal(layers().length,2);const ref=carrier(),size=ref.property('ADBE Effect Parade').property('VARNA_REFLOW_SIZE67').property(1),wide=evaluate(size.expression,1),narrow=evaluate(size.expression,3.5);assert(wide[0]>narrow[0]);assert.equal(ref.enabled,false);assert.equal(ref.inPoint,1);assert.equal(ref.outPoint,5);const surface=layers().find(l=>l!==ref),shape=surface.property('ADBE Root Vectors Group').property(1).property('ADBE Vectors Group').property(1).property('ADBE Vector Shape');assert(shape.expression.includes('rect67'));assert(shape.expression.includes('q=24'));assert.equal(surface.property('ADBE Transform Group').property('ADBE Scale').numKeys,0,'reflow changes geometric bounds instead of transform Scale');assert(H._outputLayers(c).includes(ref));
const before=c._layers.slice();r=call('buildOutput',{compId:c.id,groups:[{...groups[0],bg:{...bg,style:'textGlow'}}],clearOld:true,strict:true});assert.equal(r.ok,false);assert(before.every(l=>c._layers.includes(l)),'failed preflight retains existing output');
r=call('updateLivePreview',{compId:c.id,groups,focusViewer:false});assert(r.ok,r.error);const live=c._layers.filter(l=>String(l.comment).includes('VARNA_LIVE_OWNER')),liveCarrier=live.find(l=>l.name.startsWith('__VARNA_BG_ANCHOR__'));assert(liveCarrier&&!liveCarrier.enabled);const roots=live.filter(l=>l.name.startsWith('__VARNA_LIVE_CAP_'));r=call('updateLivePreview',{compId:c.id,groups,focusViewer:false});assert(r.ok,r.error);assert(roots.every(l=>c._layers.includes(l)),'unchanged caption roots remain reusable');assert(!c._layers.includes(liveCarrier),'shared geometry is refreshed without stacking old planes');r=call('removeLivePreview',{compId:c.id});assert(r.ok,r.error);assert(!c._layers.some(l=>String(l.comment).includes('VARNA_LIVE_OWNER')));
const stage=call('beginOutputSession',{compId:c.id,expected:2,clearOld:true,reflowGroups67:groups});assert(stage.ok,stage.error);const staged=H._outputSession.created.slice();assert(staged.length);r=call('abortOutputSession',{token:stage.data.token});assert(r.ok,r.error);assert(staged.every(l=>!c._layers.includes(l)));assert(before.every(l=>c._layers.includes(l)),'aborting staged geometry keeps previous output');
const refreshed=groups.map(g=>({...g,style:{...g.style,size:50}}));r=call('refreshCaptionStyles',{groups:[refreshed[0]],allGroups67:refreshed});assert(r.ok,r.error);assert.equal(layers().length,2);assert.notEqual(carrier(),ref);const off=groups.map(g=>({...g,bg:{...g.bg,reflow67:{enabled:false}}}));r=call('refreshCaptionStyles',{groups:off,allGroups67:off});assert(r.ok,r.error);assert.equal(layers().length,0,'switching off restores per-caption backgrounds');
// Use the real native placement and ownership code with modeled vendor effects.
const beforeMaterials=H._layerSet(c);
const convertGlassary=H._convertGlassaryShape,applyAEGlass=H._applyAEGlass,aeGlassInfo=H._aeGlassInfo;
H._convertGlassaryShape=shape=>shape.property('ADBE Effect Parade').addProperty('Glassary');
H._applyAEGlass=shape=>shape.property('ADBE Effect Parade').addProperty('AE Glass');
H._aeGlassInfo=()=>({available:true,matchName:'AE Glass'});
const effects=[{effect:'glassary',parameters:[]}],cosmic=[{effect:'cosmic',parameters:[]}];
try{
 for(const [style,items,shared] of [
  ['solid',effects,false],['liquid',effects,false],['aeGlass',effects,false],
  ['textGlow',effects,false],['textGlow',effects,true],['aeGlass',cosmic,false],
  ['aeGlass',[...cosmic,...effects],false]
 ]){
  const cue={...groups[0],bg:{...bg,style,opacity:27,glassBlur:5,lensing:0,edgeWave:0,vendorMode:'combined',vendorEffects:items,reflow67:{...bg.reflow67,enabled:shared}}};
  const existing=H._layerSet(c);
  const output=call('buildOutput',{compId:c.id,groups:[cue],mode:'separateFirst',strict:true});
  assert(output.ok,output.error);
  const added=H._newLayers(c,existing);
  const surface=added.find(l=>/^__GHAF_NATIVE_BG__(?:GHAF_CAP_|__VARNA_BG_ANCHOR__)/.test(l.name));
  assert(surface,'the material has one main surface');
  if(style==='textGlow'){
   const fill=surface.property('ADBE Root Vectors Group').property(1).property('ADBE Vectors Group').property(2);
   assert.equal(fill.property('ADBE Vector Fill Opacity').value,0,'the halo adds no fill beneath Glassary');
   const text=added.find(l=>/^VARNA_CAPTION_ID/.test(l.comment));
   assert(text.property('ADBE Effect Parade').property('VARNA Background Text Glow'),'the text halo remains visible');
  }
  assert.equal(added.filter(l=>l.name.includes('VENDOR_OPTICS_')).length,items.filter(x=>x.effect==='glassary').length);
  assert.equal(added.filter(l=>l.name.includes('COSMIC_COLOR_')).length,items.filter(x=>x.effect==='cosmic').length);
  H._deleteLayers(added);
 }
}finally{
 H._deleteLayers(H._newLayers(c,beforeMaterials));
 H._convertGlassaryShape=convertGlassary;H._applyAEGlass=applyAEGlass;H._aeGlassInfo=aeGlassInfo;
}
const run=C.runs([{order:0,id:1,start:0,end:1,signature:'x',bounds:[600,100,500,300],config:bg.reflow67},{order:1,id:2,start:1,end:2,signature:'x',bounds:[300,100,500,300],config:bg.reflow67}])[0];assert.equal(C.at(run,2)[0],300);assert(C.at(run,1.12)[0]<600);for(let t=0;t<2;t+=.01){const exact=C.at(run,t),expression=JSON.parse(JSON.stringify(vm.runInNewContext(C.expression(run,JSON.stringify),{time:t})));assert.deepEqual(expression,exact);}
(async()=>{const commands=[];await O.build({call:async(method,p)=>{commands.push({method,p});return method==='beginOutputSession'?{token:'test'}:method==='buildOutput'?{created:1}:{created:2};},yield:async()=>{}},{id:c.id},groups,'separateFirst',false,true);assert.equal(commands[0].p.reflowGroups67.length,2);console.log('PASS67 reflow: native text measurement, one changing surface, fixed corner radius, shared expression math, staging/abort preservation, preview reuse/cleanup, selected refresh with complete graph and switch-off restoration (modeled AE).');})().catch(e=>{console.error(e);process.exitCode=1;});
