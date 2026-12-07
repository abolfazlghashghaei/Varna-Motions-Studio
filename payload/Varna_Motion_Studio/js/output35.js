(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.VarnaOutput35=api;})(typeof window==='undefined'?null:window,function(){'use strict';
function plan(groups,mode){if(!Array.isArray(groups)||!groups.length)throw Error('کپشنی برای خروجی وجود ندارد.');if(!['separateFirst','separateLast','marker'].includes(mode))throw Error('حالت خروجی معتبر نیست.');const list=groups.map((g,index)=>{if(!Number.isFinite(+g.start)||!Number.isFinite(+g.end)||+g.start<0||+g.end<=+g.start)throw Error('زمان کپشن '+(index+1)+' معتبر نیست.');return {group:g,index};}).sort((a,b)=>(+a.group.start-+b.group.start)||a.index-b.index);return mode==='separateLast'?list.reverse():list;}
function prepare(groups,profile){if(profile!=='light')return groups;return groups.map(g=>{const x=JSON.parse(JSON.stringify(g));x.anim={mode:'simple',preset:'none',outPreset:'none',typeSound:false};x.bg={enabled:false};delete x.word39;delete x.stack37;const st=x.style||{};st.fillMode='solid';st.glowEnabled=false;st.aeGlassText=false;st.vendorEffects=[];delete st.cosmic;delete st.textyle;delete st.cgGlass94;st.brandStyled=false;x.style=st;return x;});}
async function build(dep,comp,groups,mode,jsonComment,clearOld){
 const list=plan(dep.prepared?groups:prepare(groups,dep.profile41),mode);
 const phase=(name,g)=>dep.phase&&dep.phase(name,g);
 const cancel=()=>{if(dep.cancelled&&dep.cancelled())throw Error('ساخت با درخواست شما متوقف شد.');};
 const marker=mode==='marker';
 cancel();
 // Older hosts can still create a marker layer in one call.
 if(marker&&!dep.markerBatches){
  phase('build');
  return dep.call('buildOutput',{compId:comp.id,groups:list.map(x=>x.group),mode,jsonComment,clearOld:clearOld||dep.update37===true,strict:true},{timeout:600000});
 }
 const requestId41='output41_'+Date.now()+'_'+Math.random().toString(36).slice(2);
 const timeout={timeout:600000};
 let token=null,created=0,reused37=0,errors=[],beginSent=false;
 try{
  phase('begin');
  beginSent=true;
  const begin=await dep.call('beginOutputSession',{compId:comp.id,expected:list.length,clearOld:clearOld||(marker&&dep.update37===true),update37:!marker&&dep.update37===true,requestId41,mode,...(!marker&&list.some(x=>x.group.bg?.enabled&&x.group.bg?.reflow67?.enabled)?{reflowGroups67:list.map(x=>x.group)}:{})},timeout);
  token=begin.token;
  if(!token)throw Error('شناسهٔ جلسهٔ خروجی دریافت نشد.');
  const chunkSize=marker?32:1;
  for(let done=0;done<list.length;){
   cancel();
   const x=list[done],batch=list.slice(done,done+chunkSize).map(item=>item.group);
   phase('build',x.group);
   if(dep.progress)dep.progress(done,list.length,x.group);
   const payload={compId:comp.id,groups:batch,mode,jsonComment,clearOld:false,strict:true,sessionToken:token,offset:x.index,done};
   if(marker)payload.nextStart=list[done+batch.length]?.group.start;
   const r=await dep.call('buildOutput',payload,timeout);
   if(Number(r.created)!==1||(marker&&Number(r.processed)!==batch.length)||(r.errors||[]).some(e=>!e.recovered))throw Error('ساخت از کپشن '+(x.index+1)+' کامل نشد.');
   done+=batch.length;
   created=marker?1:created+1;
   reused37+=Number(r.reused37)||0;
   errors.push(...(r.errors||[]));
   if(dep.progress)dep.progress(done,list.length,x.group);
   if(done<list.length)await (dep.yield?dep.yield():new Promise(resolve=>setTimeout(resolve,dep.profile41==='light'?80:40)));
  }
  cancel();phase('commit');
  await dep.call('commitOutputSession',{token},timeout);
  return {created,reused37,errors,sequential:true,profile41:dep.profile41||'steady'};
 }catch(e){
  if(!beginSent)throw e;
  try{
   phase('cleanup');
   if(dep.waitForIdle)await dep.waitForIdle();
   if(dep.reconnect)await dep.reconnect();
   if(dep.inspectSession&&(e.code==='HOST_TIMEOUT'||e.code==='HOST_STILL_BUSY'||e.code==='HOST_INVALID_RESPONSE'||!token)){
    const state=await dep.inspectSession(requestId41);
    if(state.receipt?.status==='committed')return {created:state.receipt.created,reused37,errors,sequential:true,recovered41:true};
    if(!token)token=state.session?.token;
   }
   if(token)await dep.call('abortOutputSession',{token},timeout);
   else if(e.code==='HOST_TIMEOUT')throw Error('نتیجهٔ شروع جلسه تأیید نشد؛ خروجی قبلی دست‌نخورده است.');
  }catch(cleanup){throw Error(e.message+'؛ پاک‌سازی خروجی نیمه‌ساخته تأیید نشد: '+cleanup.message);}
  throw e;
 }
}
return {plan,prepare,build};});
