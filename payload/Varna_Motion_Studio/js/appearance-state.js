/* Creative settings only. Brand snapshots never include engine paths, credentials or transcript timing. */
(function(w){'use strict';const S=w.GHAFState,copy=x=>JSON.parse(JSON.stringify(x));
function targets(scope){if(scope==='selected'){const g=S.current();if(!g)throw Error('اول یک کپشن را انتخاب کن.');return [g];}return S.groups;}
function effectCfg(cfg,effect,target,parameters,options){cfg=copy(cfg);cfg.vendorEffects=(cfg.vendorEffects||[]).filter(e=>e.effect!==effect);cfg.vendorEffects.push({effect,parameters:copy(parameters||[])});if(target==='background'){
 const mode=options.mode==='combined'?'combined':'standalone';if(['liquid','aeGlass','solid'].includes(cfg.style))cfg.vendorBase={style:cfg.style,opacity:cfg.opacity,gradientEnabled:cfg.gradientEnabled,glassBlur:cfg.glassBlur};
 if(mode==='combined'){const base=cfg.vendorBase||S.defaults().bg;cfg.style=base.style==='aeGlass'?'aeGlass':'liquid';cfg.opacity=base.opacity??9;cfg.gradientEnabled=base.gradientEnabled!==false;cfg.glassBlur=base.glassBlur??28;}
 else{cfg.style=effect==='foil82'?'solid':effect;cfg.opacity=100;cfg.gradientEnabled=false;cfg.glassBlur=0;cfg.vendorEffects=cfg.vendorEffects.filter(e=>e.effect===effect);}
 cfg.vendorMode=mode;cfg.vendorBlendOpacity=Math.max(0,Math.min(100,Number(options.opacity)||0));cfg.enabled=true;cfg.engine='native';
 }else if(effect==='cosmic')cfg.aeGlassText=options.textGlass===true;return cfg;}
S.setAppearanceEffect=function(effect,target,parameters,scope,options={}){if(!['cosmic','glassary','foil82'].includes(effect)||!['text','background'].includes(target))throw Error('افکت یا مقصد معتبر نیست.');const gs=targets(scope),key=target==='text'?'style':'bg',override=key+'Override';S.pushUndo();if(scope!=='selected')S.settings[key]=effectCfg(S.settings[key],effect,target,parameters,options);for(const g of gs){g[override]=effectCfg(target==='text'?S.styleFor(g):S.bgFor(g),effect,target,parameters,options);g.preserve=true;}S.saveSettings();};
S.removeAppearanceEffect=function(effect,target,scope){const gs=targets(scope),key=target==='text'?'style':'bg';function clear(cfg){cfg=copy(cfg);cfg.vendorEffects=(cfg.vendorEffects||[]).filter(e=>e.effect!==effect);if(target==='background'&&(cfg.style===effect||effect==='foil82'&&cfg.vendorBase&&!cfg.vendorEffects.length)){Object.assign(cfg,cfg.vendorBase||{style:'liquid',opacity:9,gradientEnabled:true,glassBlur:28});cfg.vendorMode='standalone';}return cfg;}S.pushUndo();const before=gs.map(g=>[g,target==='text'?S.styleFor(g):S.bgFor(g)]);if(scope!=='selected')S.settings[key]=clear(S.settings[key]);for(const[g,cfg]of before)g[key+'Override']=clear(cfg);S.saveSettings();};
S.setBackdropMaterial=function(scope,kind){
 S.editBg(scope,bg=>{
  const previous=bg.vendorEffects||[];
  const setting=effect=>previous.find(item=>item.effect===effect)||{effect,parameters:[]};
  const overlay=bg.vendorMode==='combined'&&previous.some(item=>item.effect==='glassary');
  bg.style=kind==='shape'?'glassary':'aeGlass';
  bg.enabled=true;bg.engine='native';bg.preset='';
  bg.aeOptics=false;
  if(bg.cgGlass94?.enabled)bg.cgGlass94.enabled=false;
  if(kind==='shape'){
   bg.hex='#FFFFFF';bg.opacity=100;bg.gradientEnabled=false;bg.glassBlur=0;
   bg.vendorMode='standalone';bg.vendorEffects=[setting('glassary')];
  }else{
   bg.vendorEffects=kind==='glow'?[setting('cosmic')]:[];
   if(overlay)bg.vendorEffects.push(setting('glassary'));
   bg.vendorMode=bg.vendorEffects.length?'combined':'standalone';
   bg.vendorBlendOpacity=bg.vendorBlendOpacity??70;
  }
  return bg;
 });
};
S.setBackdropGlassary=function(scope,enabled){
 S.editBg(scope,bg=>{
  if(bg.style==='glassary'&&bg.vendorMode!=='combined')return bg;
  const previous=bg.vendorEffects||[],glassary=previous.find(item=>item.effect==='glassary');
  bg.vendorEffects=previous.filter(item=>item.effect!=='glassary');
  if(enabled){
   bg.vendorEffects.push(glassary||{effect:'glassary',parameters:[]});
   bg.enabled=true;bg.engine='native';
  }
  if(bg.vendorMode==='combined'||enabled)bg.vendorMode=bg.vendorEffects.length?'combined':'standalone';
  return bg;
 });
};
S.setTextGlassOptions=function(scope,options){const gs=targets(scope);S.pushUndo();if(scope!=='selected')S.settings.style.textAEGlass=copy(options);for(const g of gs){const st=S.styleFor(g);st.textAEGlass=copy(options);g.styleOverride=st;}S.saveSettings();};
const BRAND_KEY='VARNA_BRANDS_V1';
// Selecting a starting brand changes defaults for NEW work, never existing captions.
S.newBrand54=function(){S.pushUndo();const defaults=S.defaults();for(const key of ['style','bg','anim','layout','safe','caption37','caption38'])if(defaults[key])S.settings[key]=copy(defaults[key]);for(const g of S.groups){for(const key of ['styleOverride','bgOverride','animOverride','layoutOverride','look48','highlight37','sceneTemplate38','sceneLayout40','kinetic40','word39'])delete g[key];}S.settings.activeBrandId='';S.settings.brandWorkflow49=true;S.saveSettings();return null;};
S.startBrand49=function(id){const b=id&&S.mergeBrandLibrary().find(x=>x.id===id);if(id&&!b)throw Error('برند انتخابی پیدا نشد.');if(!b)return S.newBrand54();S.pushUndo();const cfg=copy(b.appearance);for(const k of ['style','bg','anim','layout','safe'])if(cfg[k])S.settings[k]=cfg[k];if(cfg.style)S.settings.style.brandStyled=true;S.settings.activeBrandId=b.id;S.settings.brandWorkflow49=true;S.saveSettings();return copy(b);};
function persistBrands(){try{localStorage.setItem(BRAND_KEY,JSON.stringify(S.settings.brands||[]));}catch(e){}}
S.mergeBrandLibrary=function(){let saved=[];try{saved=JSON.parse(localStorage.getItem(BRAND_KEY)||'[]');}catch(e){}const map=new Map();for(const b of [].concat(Array.isArray(saved)?saved:[],S.settings.brands||[])){if(!b||b.version!==1||!b.id||!b.appearance)continue;const previous=map.get(b.id);if(!previous||(b.updatedAt||0)>=(previous.updatedAt||0))map.set(b.id,copy(b));}S.settings.brands=[...map.values()];return S.settings.brands;};
S.saveBrand=function(info,id){const name=String(info.name||'').trim();if(!name||name.length>80)throw Error('نام برند را وارد کن.');const g=S.current(),components=info.components||{},cfg={};if(components.text)cfg.style=S.styleFor(g);if(components.bg)cfg.bg=S.bgFor(g);if(components.motion)cfg.anim=S.animFor(g);if(components.layout)cfg.layout=copy(S.settings.layout);if(components.safe)cfg.safe=copy(S.settings.safe);if(!Object.keys(cfg).length&&!(info.assets||[]).length)throw Error('ظاهر یا فایل پایهٔ برند را انتخاب کن.');const list=S.mergeBrandLibrary(),old=id&&list.find(b=>b.id===id);if(id&&!old)throw Error('برند انتخابی پیدا نشد.');const brand={version:1,updatedAt:Date.now(),id:id||'brand_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7),name,business:String(info.business||'').slice(0,160),note:String(info.note||'').slice(0,800),components:copy(components),appearance:cfg,assets:copy(info.assets||old?.assets||[]),projectNotes:String(info.projectNotes??old?.projectNotes??'').slice(0,4000)};S.pushUndo();S.settings.brands=list.filter(b=>b.id!==brand.id).concat([brand]);S.saveSettings();persistBrands();return copy(brand);};
S.deleteBrand=function(id){if(!(S.settings.brands||[]).some(b=>b.id===id))return false;S.pushUndo();S.settings.brands=S.settings.brands.filter(b=>b.id!==id);S.saveSettings();persistBrands();return true;};
S.applyBrand=function(id,scope){const brand=(S.settings.brands||[]).find(b=>b.id===id);if(!brand||brand.version!==1)throw Error('یک برند ذخیره‌شده را انتخاب کن.');const gs=targets(scope);if(!gs.length&&!(brand.assets||[]).length&&!brand.appearance.safe)throw Error('اول زیرنویس بساز یا فایل پایهٔ برند اضافه کن.');const cfg=copy(brand.appearance||{});if(scope==='selected'&&cfg.layout)throw Error('چیدمان خطوط سراسری است؛ این برند را روی همهٔ کپشن‌ها اعمال کن.');S.pushUndo();for(const key of ['style','bg','anim'])if(cfg[key]){if(key==='style')cfg[key].brandStyled=true;if(scope!=='selected')S.settings[key]=copy(cfg[key]);for(const g of gs){g[key+'Override']=copy(cfg[key]);g.preserve=true;}}if(cfg.layout)S.settings.layout=copy(cfg.layout);if(cfg.safe)S.settings.safe=copy(cfg.safe);S.settings.activeBrandId=id;S.saveSettings();return {name:brand.name,count:gs.length,updateMotion:!!cfg.anim};};
for(const name of ['undo','redo']){const base=S[name];S[name]=function(){const result=base();if(result)persistBrands();return result;};}
})(window);
