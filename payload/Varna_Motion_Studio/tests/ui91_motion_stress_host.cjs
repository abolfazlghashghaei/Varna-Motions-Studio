/* Exercise the production host and output client using the constrained AE layer model. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const output=require('../js/output35');
const motion=require('../js/background-motion81-core');
const fixture=fs.readFileSync(path.join(__dirname,'rc46_host.cjs'),'utf8').split('// Prove that this model')[0];
const sandbox={require,__dirname,console,Buffer,process,setTimeout,clearTimeout};
vm.createContext(sandbox);
vm.runInContext(fixture+';stressFixture={H,c,ctx,call};',sandbox);
const {H,c,ctx,call}=sandbox.stressFixture;
const addLayer=c.add.bind(c);
c.add=(...args)=>{
 const layer=addLayer(...args);
 layer.moveToBeginning=function(){const i=c._layers.indexOf(this);c._layers.splice(i,1);c._layers.unshift(this);};
 return layer;
};
const captions=['سلام، این نمونه برای بررسی رشد کادر است.','ابزار Varna — گفتار فارسی و English 2026','نور و حرکت روی یک قاب','عبارت چند‌بخشی 👩🏽‍💻 و عدد ۱۲۳'];
const variants=['plain','solid-static','glass','follow-motion','grow-and-scale','fixed-and-rotate','continuous'];
const lengths=[1,3,9,33,65];
const optionSets=[
 {profile:'steady',clearOld:false,jsonComment:false,update:false},
 {profile:'steady',clearOld:true,jsonComment:true,update:true},
 {profile:'light',clearOld:false,jsonComment:true,update:false},
 {profile:'light',clearOld:true,jsonComment:false,update:true}
];
const reports=[];
const plain=v=>JSON.parse(JSON.stringify(v));
const transform=(layer,prop)=>layer.property('ADBE Transform Group').property('ADBE '+prop);
function makeGroups(count,variant,marker){
 return Array.from({length:count},(_,index)=>{
  const text=captions[index%captions.length],start=.1+index*.8;
  const appearance={enabled:variant!=='plain',engine:'native',style:variant==='glass'?'liquid':'solid',hex:'#23376c',opacity:87,padding:12,round:20,
   glassBlur:variant==='glass'?6:0,lensing:0,edgeWave:0,gradientEnabled:false,rimGradient:false,
   independentMotion:variant!=='follow-motion'&&variant!=='grow-and-scale',followTyping:variant!=='fixed-and-rotate',motion:'none',motionDur:.15,outPreset:'none',outDur:.12};
  const presets={'glass':'pulse:soft','follow-motion':'wipe-left:quick','grow-and-scale':'expand-x:soft','fixed-and-rotate':'rotate-left:cinema','continuous':'expand-both:soft'};
  const background=presets[variant]?motion.applyPreset(appearance,presets[variant]):appearance;
  if(variant==='continuous')background.reflow67={enabled:true,duration:.32,curve:'smooth',gap:.2};
  const anim={mode:'simple',preset:'none',outPreset:'none',typeSound:false,inDur:.28,startOffset:.04,syncMode:'together'};
  if(!marker&&['follow-motion','continuous'].includes(variant))anim.preset='pop';
  if(!marker&&['grow-and-scale','fixed-and-rotate'].includes(variant)){
   Object.assign(anim,{preset:variant==='grow-and-scale'?'pop':'swing',typingEnabled:true,typingDuration:.38});
  }
  return {id:index+1,text,rawText:text,start,end:start+.63,style:{size:42,fontPS:'ArialMT',fill:'#ffffff',x:50,y:80,rtl:true},bg:background,anim};
 });
}
async function run(count,variant,options,flow,index){
 const mode=flow==='interrupt'?(variants.indexOf(variant)%2===0?'marker':'separateLast'):flow;
 const groups=makeGroups(count,variant,mode==='marker');
 const blocked=mode==='marker'&&options.profile==='steady'&&groups.some(g=>motion.isAnimated(g.bg));
 const requests=[];
 const baseline=c.add('text');baseline.name='GHAF_CAP_previous';
 const userLayer=c.add('text');userLayer.name='Untouched footage';
 const userTransform=transform(userLayer,'Position').value;
 let cancelled=false;
 let fault=flow==='interrupt'?options.update?'invalid-reply':'cancel':null;
 const dep={
  profile41:options.profile,update37:options.update,markerBatches:true,
  cancelled:()=>cancelled,yield:async()=>{},
  waitForIdle:async()=>{},reconnect:async()=>{},
  call:async(method,payload)=>{
   requests.push({method,count:payload.groups?.length||0});
   const result=call(method,payload);
   if(!result.ok)throw Error(result.error);
   if(method==='buildOutput'&&fault){
    if(fault==='invalid-reply'){fault=null;throw Object.assign(Error('missing CEP reply'),{code:'HOST_INVALID_RESPONSE'});}
    cancelled=true;
   }
   return result.data;
  }
 };
 dep.inspectSession=id=>dep.call('getOutputSession41',{requestId41:id});
 const started=performance.now();
 try {
  if(blocked){
   await assert.rejects(output.build(dep,{id:c.id},groups,mode,options.jsonComment,true),/موشن پس‌زمینه|REFLOW_REQUIRES_TEXT_LAYERS/);
   assert(c._layers.includes(baseline));
   assert.equal(c.numLayers,2,'incompatible marker mode retains the existing comp');
   assert(requests.some(r=>r.method==='abortOutputSession'));
  }else if(flow==='interrupt'){
   await assert.rejects(output.build(dep,{id:c.id},groups,mode,options.jsonComment,true),/missing CEP reply|متوقف/);
   assert(c._layers.includes(baseline));
   assert.equal(c.numLayers,2,'rollback removes staged output layers');
   assert(requests.some(r=>r.method==='abortOutputSession'));
  }else{
   const result=await output.build(dep,{id:c.id},groups,mode,options.jsonComment,options.clearOld);
   assert.equal(result.created,mode==='marker'?1:count);
   assert.equal(c._layers.includes(baseline),!(options.clearOld||options.update));
   const builds=requests.filter(r=>r.method==='buildOutput');
   assert.equal(builds.length,mode==='marker'?Math.ceil(count/32):count);
   if(mode==='marker'){
    const layer=c._layers.find(l=>/^GHAF_MARKER_CAPTIONS_/.test(l.name));
    assert(layer?.enabled);
    const markers=layer.property('ADBE Marker');
    assert.equal(markers.keyValue(1).comment,groups[0].text);
    for(const cue of groups){
     assert(markers.keys.some(k=>k.t===cue.start&&k.v.comment===cue.text));
     assert(markers.keys.some(k=>Math.abs(k.t-cue.end)<1e-8&&k.v.comment===''));
    }
    if(options.jsonComment){
     const payload=JSON.parse(layer.comment.split('GHAF_CAPTIONS_JSON=')[1]);
     assert.equal(payload.length,count);
     assert.equal(payload[count-1].rawText,groups[count-1].text);
    }else assert(!String(layer.comment||'').includes('GHAF_CAPTIONS_JSON'));
   }else{
    const texts=c._layers.filter(l=>l!==baseline&&/^GHAF_CAP_/.test(l.name));
    assert.equal(texts.length,count);
    assert.equal(new Set(texts.map(l=>l.name)).size,count);
    const expected=groups.map(g=>g.id);
    if(mode==='separateLast')expected.reverse();
    assert.deepEqual(Array.from(texts,l=>+l.comment.split('\n')[0].split(':')[1]),expected);
    assert(texts.every(l=>l.enabled&&!l.guideLayer));
    const text=texts[0],backgrounds=c._layers.filter(l=>/^__GHAF_NATIVE_BG__/.test(l.name));
    const typing=text.property('ADBE Text Properties').property('ADBE Text Document').expression;
    if(options.profile==='light')assert.equal(backgrounds.length,0);
    if(options.profile==='steady'&&variant==='continuous'){
     assert.equal(backgrounds.length,1,'linked captions share the configured surface');
     assert(texts.every(l=>transform(l,'Scale').expression||transform(l,'Scale').numKeys));
     const shared=c._layers.filter(l=>String(l.comment).includes('VARNA_REFLOW67'));
     assert.equal(shared.length,2,'one surface and one hidden measurement anchor');
     assert.equal(shared.find(l=>l.name.startsWith('__VARNA_BG_ANCHOR__')).enabled,false);
    }
    if(options.profile==='steady'&&['grow-and-scale','fixed-and-rotate'].includes(variant)){
     assert(typing&&typing.includes('inPoint'),'typing expression survives text intro');
     assert(transform(text,variant==='grow-and-scale'?'Scale':'Rotate Z').expression||transform(text,variant==='grow-and-scale'?'Scale':'Rotate Z').numKeys);
     assert.equal(c._layers.filter(l=>l.name.startsWith('__GHAF_TYPE_MEASURE__')).length,variant==='fixed-and-rotate'?count:0);
     assert(backgrounds.length>=count);
    }
   }
  }
  assert(c._layers.includes(userLayer));
  assert.deepEqual(transform(userLayer,'Position').value,userTransform);
  assert.equal(H._outputSession,null);
  if(process.env.VARNA_ARTIFACTS&&count===3&&variant==='grow-and-scale'&&options.update&&options.profile==='steady'&&flow!=='interrupt'){
   const layers=H._outputLayers(c).map(layer=>({
    name:layer.name,enabled:layer.enabled,guideLayer:layer.guideLayer||false,start:layer.inPoint,end:layer.outPoint,
    markers:layer.property('ADBE Marker').keys.map(key=>({time:key.t,comment:key.v.comment}))
   }));
   fs.writeFileSync(path.join(process.env.VARNA_ARTIFACTS,'model-'+mode+'.json'),JSON.stringify({mode,groups,layers:plain(layers)},null,2)+'\n');
  }
  reports.push({suite:'host-model',id:index,mode,flow,variant,count,...options,
   result:'pass',blocked,ms:Math.round(performance.now()-started),commands:requests.length});
 }finally{H._deleteLayers(H._layerSet(c));}
}
async function main(){
 c.duration=1000;
 let index=0;
 const dimensions=[[720,1280],[1080,1920],[1920,1080],[3840,2160],[7680,4320]];
 for(const [i,count] of lengths.entries()){
  [c.width,c.height]=dimensions[i];
  for(const variant of variants)for(const options of optionSets)
   for(const flow of ['separateFirst','separateLast','marker','interrupt'])await run(count,variant,options,flow,++index);
 }
 const matrixCount=560;
 assert.equal(reports.length,matrixCount);
 // Exercise both layer orders and deliberate Marker validation for each catalog entry.
 for(const preset of motion.catalog())for(const mode of ['separateFirst','separateLast','marker']){
  const groups=makeGroups(2,'solid-static',mode==='marker').map((g,i)=>({...g,bg:motion.applyPreset({...g.bg,hex:i?'#1a8c94':'#63d5bf',opacity:i?23:0},preset.id)}));
  const result=call('buildOutput',{compId:c.id,groups,mode,strict:true,clearOld:true});
  if(mode==='marker'){assert(!result.ok);assert.match(result.error,/موشن پس‌زمینه/);assert.equal(c.numLayers,0);}
  else{
   assert(result.ok,result.error);
   const shapes=c._layers.filter(l=>/^__GHAF_NATIVE_BG__/.test(l.name));
   assert.equal(shapes.length,2,'each cue retains a single visible surface');
   const expected=mode==='separateFirst'?groups:[...groups].reverse();
   shapes.forEach((shape,i)=>{
    const fill=shape.property('ADBE Root Vectors Group').property(1).property('ADBE Vectors Group').property(2);
    assert.equal(fill.property('ADBE Vector Fill Opacity').value,expected[i].bg.opacity);
    assert.deepEqual(plain(fill.property('ADBE Vector Fill Color').value),plain(H._hex(expected[i].bg.hex)));
    assert(transform(shape,'Scale').expression.includes(preset.family));
   });
  }
  reports.push({suite:'host-model',id:++index,mode,variant:'catalog',preset:preset.id,result:'pass',blocked:mode==='marker'});
  H._deleteLayers(H._layerSet(c));
 }
 assert.equal(reports.length,matrixCount+432);
 // Verify unique names across the former three-digit boundary through native buildOutput.
 const group=makeGroups(1,'plain',false)[0];
 for(const offset of [0,999,1000]){
  const result=call('buildOutput',{compId:c.id,groups:[group],mode:'separateFirst',strict:true,offset});
  assert(result.ok,result.error);
 }
 assert.equal(new Set(c._layers.map(l=>l.name.split('_').at(-1))).size,3);
 H._deleteLayers(H._layerSet(c));
 if(process.env.VARNA_HOST_REPORT)fs.writeFileSync(process.env.VARNA_HOST_REPORT,JSON.stringify(reports,null,2)+'\n');
 console.log('PASS '+reports.length+' host-model cases. Production output controller and JSX with simulated AE properties.');
}
main().catch(error=>{console.error('Failed after',reports.length,'cases:',error);process.exitCode=1;});
