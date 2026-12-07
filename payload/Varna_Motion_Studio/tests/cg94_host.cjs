const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),D=require('../js/cg-glass94-core'),host=fs.readFileSync(path.join(root,'host/ghaf_host.jsx'),'utf8'),mod=fs.readFileSync(path.join(root,'host/cg-glass94.jsx'),'utf8');
assert(host.includes(mod.trim()),'inline host and source adapter must be identical');
assert.equal(D.looks.length,9);assert.equal(D.controls.length,41);assert.equal(D.ids.P_FROST,23);assert.equal(D.ids.P_WOBBLE,78);assert.equal(D.ids.P_LIQUID_LETTERS,81);assert.equal(D.ids.P_THRESHOLD,83);
function fixture(options={}){let id=0,undo=0,ends=0,originalCreates=0;const layers=[];
 const comp={time:2,get numLayers(){return layers.length;},layer:i=>layers[i-1],get selectedLayers(){return layers.filter(l=>l.selected);},layers:{addShape(){return layer('helper');}}};
 function layer(name){const effects=[],properties=new Map(),l={id:++id,name,comment:'',selected:true,inPoint:1,outPoint:6,containingComp:comp,parent:null,property(k){if(k!=='ADBE Effect Parade')return {property:key=>{if(!properties.has(key))properties.set(key,{value:100,expression:'',setValue(v){this.value=v;}});return properties.get(key);}};return {get numProperties(){return effects.length;},canAddProperty:()=>!options.missing,property:i=>effects[i-1],addProperty(match){const params=new Map(),fx={matchName:match,name:match,property(key){if(options.missingParam&&key.endsWith('-0023'))return null;if(!params.has(key)){const disk=Number(key.slice(-4)),row=D.controls.find(r=>r.id===disk);params.set(key,{value:row?.kind==='K_COLOR'?[0,0,0,1]:0,numKeys:0,values:[],setValue(v){if(options.failSet&&disk===23)throw Error('fixture write failed');this.value=v;this.values.push({value:v});},setValueAtTime(t,v){this.numKeys++;this.values.push({time:t,value:v});}});}return params.get(key);},remove(){effects.splice(effects.indexOf(this),1);},params};effects.push(fx);return fx;}};},moveAfter(target){layers.splice(layers.indexOf(this),1);layers.splice(layers.indexOf(target)+1,0,this);},remove(){layers.splice(layers.indexOf(this),1);},effects};layers.unshift(l);return l;}
 const selected=layer('Persian text'),app={effects:options.missing?[]:[{matchName:D.match},{matchName:D.brightnessMatch}],beginUndoGroup(){undo++;},endUndoGroup(){ends++;}};
 const c={app};vm.createContext(c);vm.runInContext('var GHAFHost={_applyBg:function(){return true;},_createCaption:function(){return null;},_deleteLayers:function(){},_removeNativeBg:function(){}};var GHAFJSON=JSON;',c);vm.runInContext(mod,c);const H=c.GHAFHost;H._activeComp=()=>comp;H._ok=x=>JSON.stringify({ok:true,data:x});H._err=x=>JSON.stringify({ok:false,error:String(x)});vm.runInContext('GHAFHost._parse=function(x){return JSON.parse(decodeURIComponent(x));};',c);
 H._nativeBgPrefix='__VARNA_BG__';H._layerSet=()=>layers.slice();H._newLayers=(c,old)=>layers.filter(l=>!old.includes(l));H._removeTextBoxBg=()=>{};H._applyBgMarkerMotion=(shape,b)=>shape.markerMotion=b.markerDriven;H._glassHelper=(text,b)=>{assert.equal(b.opacity,100,'glass shape has a complete alpha outline');const shape=layer('Rect');shape.parent=text;return shape;};
 const config=i=>JSON.parse(JSON.stringify({enabled:true,mode:'alpha',params:D.looks[i].values,host:{},tracks:{}}));
 // JSON must be parsed inside the same VM just as real ExtendScript does.
 const use=cfg=>{c.inputJSON=JSON.stringify(cfg);return vm.runInContext('GHAFHost._cgSet94(target,JSON.parse(inputJSON))',c);};c.target=selected;
 return {H,c,comp,selected,layers,config,use,undo:()=>[undo,ends]};}
let cases=0;
for(let look=0;look<9;look++){
 const f=fixture(),cfg=f.config(look);assert(f.use(cfg));const fx=f.selected.effects[0];assert.equal(fx.matchName,D.match);assert.equal(fx.property(D.match+'-0023').value,cfg.params[5]);assert.deepEqual(JSON.parse(JSON.stringify(fx.property(D.match+'-0040').value)),Array.from(cfg.params.slice(9,12)).concat(1));assert.equal(fx.property(D.match+'-0056').value,cfg.params[30]+1);
 assert.equal(f.layers.length,2);const helper=f.layers[1];assert.equal(helper.name,'Liquid Glass backdrop');assert(helper.adjustmentLayer);assert.equal(helper.comment,'VARNA_CG_BACKDROP94:'+f.selected.id);assert.equal(helper.effects[0].matchName,'ADBE Slider Control');assert.equal(helper.inPoint,1);assert.equal(helper.outPoint,6);assert(f.selected.selected);assert(!helper.selected);
 f.use(cfg);assert.equal(f.selected.effects.length,1);assert.equal(f.layers.length,2,'repeat application reuses only owned effect/helper');f.use({...cfg,enabled:false});assert.equal(f.selected.effects.length,0);assert.equal(f.layers.length,1);cases++;
}
{
 const f=fixture(),cfg=f.config(0);cfg.mode='brightness';cfg.host={P_THRESHOLD:.4,P_INVERT:1};cfg.tracks={P_FROST:[{time:0,value:3},{time:2,value:25}]};f.use(cfg);const fx=f.selected.effects[0];assert.equal(fx.matchName,D.brightnessMatch);assert.equal(fx.property(D.brightnessMatch+'-0083').value,.4);assert.deepEqual(JSON.parse(JSON.stringify(fx.property(D.brightnessMatch+'-0023').values)),[{time:1,value:3},{time:3,value:25}]);cases++;
}
for(const change of [c=>c.params[5]=-1,c=>c.params[1]=Infinity,c=>c.params[9]=2,c=>c.mode='unknown',c=>c.tracks={P_FROST:[{time:-1,value:3}]},c=>c.tracks={P_FROST:[{time:1,value:9999}]},c=>c.tracks={P_TINT:[{time:1,value:[1,2,3]}]}]){
 const f=fixture(),cfg=f.config(0);change(cfg);assert.throws(()=>f.use(cfg));assert.equal(f.selected.effects.length,0);assert.equal(f.layers.length,1);cases++;
}
for(const opts of [{missing:true},{missingParam:true},{failSet:true}]){const f=fixture(opts);assert.throws(()=>f.use(f.config(0)));assert.equal(f.selected.effects.length,0);assert.equal(f.layers.length,1);cases++;}
{
 const f=fixture(),foreign=f.selected.property('ADBE Effect Parade').addProperty(D.match);foreign.name='User glass';f.use(f.config(0));f.use({...f.config(0),enabled:false});assert.equal(f.selected.effects[0],foreign);assert.equal(f.selected.effects.length,1);cases++;
}
{
 const f=fixture(),cfg=f.config(2),r=JSON.parse(f.H.applyCGGlass94(encodeURIComponent(JSON.stringify({config:cfg}))));assert(r.ok,r.error);assert.deepEqual(f.undo(),[1,1]);cases++;
 const bad=fixture();bad.H.applyCGGlass94(encodeURIComponent(JSON.stringify({config:{enabled:true,params:[]}})));assert.deepEqual(bad.undo(),[0,0],'do not end an undo group that was never started');cases++;
}
{
 const f=fixture();f.c.bgJSON=JSON.stringify({enabled:true,opacity:65,padding:12,cgGlass94:f.config(6)});assert(vm.runInContext('GHAFHost._applyBg(target,JSON.parse(bgJSON))',f.c));
 const shape=f.layers.find(l=>l.name==='__VARNA_BG__'+f.selected.name);assert(shape);assert.equal(shape.parent,f.selected);assert.equal(shape.property('ADBE Transform Group').property('ADBE Opacity').value,65);assert(shape.markerMotion);
 const helper=f.layers[f.layers.indexOf(shape)+1];assert.equal(helper.comment,'VARNA_CG_BACKDROP94:'+shape.id);helper.moveAfter(f.selected);assert.equal(f.H._cgRepair94(f.comp),1);assert.equal(f.layers[f.layers.indexOf(shape)+1],helper,'repair restores backdrop directly below its owner');cases++;
}
{
 const f=fixture(),motion=require('../js/background-motion81-core');
 f.H._typingActive=()=>false;
 f.c.VarnaBackgroundMotion81=motion;
 vm.runInContext(fs.readFileSync(path.join(root,'host/background81.jsx'),'utf8'),f.c);
 const bg=motion.applyPreset({enabled:true,opacity:0,padding:12,cgGlass94:f.config(6)},'expand-x:soft');
 for(const opacity of [0,28,65,100]){
  bg.opacity=opacity;
  f.c.bgJSON=JSON.stringify(bg);
  assert(vm.runInContext('GHAFHost._applyBg(target,JSON.parse(bgJSON))',f.c));
  const shape=f.layers.find(l=>l.name==='__VARNA_BG__'+f.selected.name);
  f.H._backgroundMotion81(shape,bg);
  const channel=shape.property('ADBE Transform Group').property('ADBE Opacity');
  assert.equal(channel.value,opacity);
  const settled=vm.runInNewContext(channel.expression,{value:channel.value,time:3,parent:shape.parent});
  assert.equal(settled,opacity,'motion must not turn a translucent glass surface opaque');
  shape.remove();f.H._cgRemoveHelper94(shape);cases++;
 }
}
const license=fs.readFileSync(path.join(root,'assets/vendor/cgsudo08/LICENSE'),'utf8');assert(license.includes('MIT License'));
console.log('PASS CG94: '+cases+' native-adapter cases; all 9 exact looks, stable SDK match IDs, 4-channel colors, menu offsets, brightness, relative keyframes, validation, owned helper adjacency/reuse/cleanup, foreign-effect preservation and undo boundaries. Native AE not executed.');
