// State-enforcing AE queue fixture. This runs the production host, not After Effects.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),actual=fs.readFileSync(path.join(root,'host/ghaf_host.jsx'),'utf8');
const code=process.env.VARNA_QUEUE93_HOST?fs.readFileSync(process.env.VARNA_QUEUE93_HOST,'utf8'):actual;
const companion=fs.readFileSync(path.join(root,'host/composition29.jsx'),'utf8');
const S={DONE:1,QUEUED:2,UNQUEUED:3,RENDERING:4,USER_STOPPED:5,ERR_STOPPED:6,NEEDS_OUTPUT:7,STOPPED:8};
const encode=p=>encodeURIComponent(JSON.stringify(p));let cases=0;
function fixture(options={}){
 const state={calls:0,rendered:false,owned:null,stage:null,removed:[],reloads:0};
 function item(status,enabled,label){
  let current=status,flag=enabled,disableFailed=false,restoreFailed=false;const writes=[];
  return {label,writes,get status(){return current;},set status(v){current=v;},get render(){return flag;},set render(v){
   writes.push({status:current,value:v});
   if(current!==S.QUEUED&&current!==S.UNQUEUED)throw Error('After Effects error: Can not set attribute "render" when RenderQueueItem status is RENDERING, STOPPED, or DONE.');
   if(options.disableFailure&&label==='queued-2'&&!v&&!disableFailed){disableFailed=true;throw Error('disable fixture failure');}
   if(options.restoreFailure&&label==='queued-1'&&v&&!restoreFailed){restoreFailed=true;throw Error('restore fixture failure');}
   flag=v;current=v?S.QUEUED:S.UNQUEUED;
  },remove(){assert.equal(this,state.owned,'only the owned item may be removed');state.removed.push(this);queue.splice(queue.indexOf(this),1);}};
 }
 const queue=[item(S.DONE,true,'done-on'),item(S.DONE,false,'done-off'),item(S.USER_STOPPED,true,'user-stopped'),item(S.ERR_STOPPED,true,'error-stopped'),item(S.STOPPED,true,'stopped'),item(S.NEEDS_OUTPUT,false,'needs-output'),item(999,true,'future-status'),item(S.UNQUEUED,false,'off'),item(S.QUEUED,true,'queued-1'),item(S.QUEUED,true,'queued-2')];
 if(options.renderingItem)queue.push(item(S.RENDERING,true,'rendering'));
 const original=queue.slice(),snapshot=()=>original.map(q=>({label:q.label,status:q.status,render:q.render})),before=snapshot();
 function Comp(){}const source=new Comp();Object.assign(source,{id:17,name:'Source comp',hasAudio:true,duration:12,workAreaStart:2,workAreaDuration:4,width:1920,height:1080,frameRate:30,frameDuration:1/30,openInViewer(){}});
 function File(p){this.fsName=String(p);this.name=this.fsName.split('/').pop();this.parent={getFiles:()=>state.rendered&&!options.missingFile||options.stalePNG?[this]:[]};Object.defineProperty(this,'exists',{get:()=>state.rendered&&!options.missingFile});Object.defineProperty(this,'length',{get:()=>this.exists?4096:0});}
 const outputState={file:null,audio:'Off'};
 function output(){let invalid=false;return {templates:options.noTemplate?[]:['WAV','PNG Sequence'],applyTemplate(){if(options.templateFailure)throw Error('template fixture failure');},getSettings(){assert(!invalid,'reacquire the OutputModule after mutation');return {Format:'WAV','Output Audio':outputState.audio};},setSettings(s){outputState.audio=s['Output Audio'];invalid=true;},get file(){return outputState.file;},set file(f){outputState.file=f;if(options.autoQueued)state.owned.render=true;}};}
 const rq={rendering:!!options.busy,get numItems(){return queue.length;},item:i=>queue[i-1],items:{add(){if(options.addFailure)throw Error('add fixture failure');state.owned=item(S.UNQUEUED,false,'owned');state.owned.outputModule=output;queue.push(state.owned);return state.owned;}},render(){
  state.calls++;assert.deepEqual(queue.filter(q=>q.status===S.QUEUED&&q.render).map(q=>q.label),['owned'],'never render original queued user work');
  this.rendering=true;state.owned.status=S.RENDERING;
  if(options.throwRender){this.rendering=false;state.owned.status=S.ERR_STOPPED;throw Error('render fixture failure');}
  state.owned.status=options.cancel?S.USER_STOPPED:options.error?S.ERR_STOPPED:S.DONE;this.rendering=false;state.rendered=!options.cancel&&!options.error;
  if(options.externalChange)original.find(q=>q.label==='queued-1').status=S.DONE;
 }};
 const app={effects:[],version:'mock-only',project:{renderQueue:rq,numItems:1,item:()=>source,items:{addComp(){state.stage={layers:{add:()=>({})},remove(){this.removed=true;}};return state.stage;}}}};
 const context={app,File,Folder:function(p){this.fsName=p;this.exists=true;},CompItem:Comp,GetSettingsFormat:{STRING:1,STRING_SETTABLE:2},RQItemStatus:S};vm.createContext(context);vm.runInContext(code,context);context.GHAFHost._activeComp=()=>source;
 return {state,context,rq,source,original,before,snapshot,run(mode){if(mode==='companion')vm.runInContext(companion,context);if(mode==='frame')return context.GHAFHost._queueFrame(source,1,new File('C:/tmp/owned/frame_001.png'));const result=JSON.parse(context.GHAFHost.renderCompositionAudio(encode({compId:17,range:'workArea',folder:'C:/tmp/owned'})));if(!result.ok)throw Error(result.error);return result.data.path;}};
}
function protectedHistory(f){for(const q of f.original.filter(q=>!/^queued-/.test(q.label)))assert.deepEqual(q.writes,[],q.label+' must not receive render assignments');}
function cleanup(f){if(f.state.owned)assert(f.state.removed.includes(f.state.owned),'owned queue item cleaned');if(f.state.stage)assert(f.state.stage.removed,'owned audio staging comp cleaned');}
for(const mode of ['frame','inline','companion']){
 for(const opts of [{},{autoQueued:true},{throwRender:true},{cancel:true,stalePNG:true},{error:true},{missingFile:true},{templateFailure:true},{addFailure:true},{disableFailure:true}]){
  const f=fixture(opts),fails=Object.keys(opts).some(k=>!['autoQueued','stalePNG'].includes(k));if(fails)assert.throws(()=>f.run(mode));else assert(f.run(mode).includes('C:/tmp/owned/'));
  protectedHistory(f);assert.deepEqual(f.snapshot(),f.before,'restore original queue exactly after '+mode+' '+JSON.stringify(opts));cleanup(f);cases++;
 }
 for(const opts of [{busy:true},{renderingItem:true}]){
  const f=fixture(opts);assert.throws(()=>f.run(mode));assert.equal(f.state.calls,0);assert(f.original.every(q=>q.writes.length===0),'active render rejection is read-only');assert.deepEqual(f.snapshot(),f.before);cleanup(f);cases++;
 }
 const changed=fixture({externalChange:true});changed.run(mode);protectedHistory(changed);assert.equal(changed.original.find(q=>q.label==='queued-1').status,S.DONE);assert.equal(changed.original.find(q=>q.label==='queued-1').writes.length,1,'do not restore terminal status');assert.equal(changed.original.find(q=>q.label==='queued-2').render,true);cleanup(changed);cases++;
 const restore=fixture({restoreFailure:true});assert.throws(()=>restore.run(mode),/تیک رندر|انتخاب بعضی/);assert.equal(restore.original.find(q=>q.label==='queued-2').render,true,'continue restoring remaining items after one failure');protectedHistory(restore);cleanup(restore);cases++;
 if(mode==='frame'){const missing=fixture({noTemplate:true});assert.throws(()=>missing.run(mode));assert.deepEqual(missing.snapshot(),missing.before);cleanup(missing);cases++;}
}
(async()=>{
 // Real generated CEP script must reload a cached pre-fix adapter, then reuse
 // the corrected adapter on the following call without reloading it again.
 const f=fixture(),h=f.context;h.$={global:h,fileName:'C:/plugin/host/ghaf_host.jsx',evalFile(){f.state.reloads++;vm.runInContext(actual,h);}};delete h.GHAFHost._renderQueueRevision93;
 const c={window:{location:{pathname:'/C:/plugin/index.html'},__adobe_cep__:{evalScript(script,callback){callback(vm.runInContext(script,h));}}},setTimeout,clearTimeout};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'js/cep-bridge.js'),'utf8'),c);
 await c.window.GHAFBridge.call('ping');assert.equal(f.state.reloads,1);assert.equal(h.GHAFHost._renderQueueRevision93,1);await c.window.GHAFBridge.call('ping');assert.equal(f.state.reloads,1);cases++;
 console.log('PASS queue93: '+cases+' production-host cases; immutable DONE/stopped/history untouched; active rendering rejected; queued work restored on success, cancellation and failures; only owned items removed; stale CEP adapter reload verified. Native AE not executed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
