/* RC27: explicit ownership, exact guide geometry, independent surfaces, portable brand assets. */
GHAFHost._typingExpression=function(a){
 a=a||{};var off=Math.max(0,Number(a.startOffset)||0),dur=Math.max(.03,Number(a.inDur)||.42),variance=Math.max(0,Math.min(1,Number(a.typingVariance)||0)),pause=Math.max(0,Math.min(5,Number(a.typingPause)||0)),end=a.typingDuration>0?'a+'+dur:"mt('IN',a+"+dur+")";
 return "var s=(value.text!==undefined?value.text:value.toString()),u=[],w=[],sum=0,pending='';for(var i=0;i<s.length;i++){var ch=s.charAt(i),n=s.charCodeAt(i);if(n>=55296&&n<=56319&&i+1<s.length)ch+=s.charAt(++i);if(/[\\u0300-\\u036f\\u064b-\\u065f\\u0670\\ufe00-\\ufe0f\\u200c\\u200d\\u200e\\u200f\\u2066-\\u2069]/.test(ch)){if(u.length)u[u.length-1]+=ch;else pending+=ch;}else if(u.length&&u[u.length-1].charAt(u[u.length-1].length-1)==='\\u200d')u[u.length-1]+=ch;else{u.push(pending+ch);pending='';}}for(i=0;i<u.length;i++){sum+=1+"+variance+"*((i*17+13)%11)/10+(/[.,;:!?،؛؟]/.test(u[i])?"+pause+":0);w.push(sum);}function mt(n,f){try{for(var k=1;k<=thisLayer.marker.numKeys;k++)if(thisLayer.marker.key(k).comment===n)return thisLayer.marker.key(k).time;}catch(e){}return f;}var a=Math.min(outPoint-.001,inPoint+"+off+"),b=Math.min(outPoint,Math.max(a+.001,"+end+" )),q=Math.max(0,Math.min(1,(time-a)/(b-a))),n=0;if(time>=b)n=u.length;else if(time>=a&&u.length){n=1;var total=w[Math.max(0,u.length-2)]||1;while(n<u.length&&w[n-1]/total<=q)n++;}var out='';"+(a.typingDirection==='reverse'?"for(i=Math.max(0,u.length-n);i<u.length;i++)out+=u[i];":"for(i=0;i<n;i++)out+=u[i];")+"out;";
};
GHAFHost._applyTypewriter=function(layer,g,a){
 var source=layer.property('ADBE Text Properties').property('ADBE Text Document');GHAFHost._clearAnimators(layer);source.expression=GHAFHost._typingExpression(a);source.expressionEnabled=true;
 source.valueAtTime(Math.min(layer.outPoint-.001,layer.inPoint+.05),false);if(source.expressionError)throw Error('TYPEWRITER_EXPRESSION: '+source.expressionError);
 GHAFHost._applyTypingClicks(layer,g,a);return true;
};
GHAFHost._typingActive=function(a){return !!a&&a.typingEnabled!==false&&(a.typingEnabled===true||a.preset==='typewriter');};
GHAFHost._applyCaptionIntro=function(layer,g,a){
 if(GHAFHost._typingActive(a)){
  var typing=a;
  if(Number(a.typingDuration)>0){typing={};for(var k in a)typing[k]=a[k];typing.inDur=Number(a.typingDuration);}
  GHAFHost._applyTypewriter(layer,g,typing);
 }
 if(a.textyleIn)GHAFHost._textylePreset(layer,a.textyleIn,'IN',a);
 else if(a.preset!=='typewriter')GHAFHost._animTransform(layer,g,a);
};
GHAFHost.applyTypingSelection=function(encoded){
 var p=GHAFHost._parse(encoded),c=GHAFHost._activeComp();if(!c)return GHAFHost._err('NO_COMP');var selected=c.selectedLayers||[],texts=[];for(var i=0;i<selected.length;i++)if(selected[i].matchName==='ADBE Text Layer')texts.push(selected[i]);if(!texts.length)return GHAFHost._err('یک یا چند Text Layer را در AE انتخاب کن.');
 function clearMeasurement(text){for(var mi=c.numLayers;mi>=1;mi--){var measured=c.layer(mi);if(measured.name==='__GHAF_TYPE_MEASURE__'+text.name&&String(measured.comment||'')==='VARNA_TYPE_MEASUREMENT'){measured.locked=false;measured.remove();}}}
 app.beginUndoGroup('Varna Typewriter');try{for(i=0;i<texts.length;i++){
  var l=texts[i],a=p.anim||{},src=l.property('ADBE Text Properties').property('ADBE Text Document'),g={id:'selected_'+l.index,text:String(src.valueAtTime(l.outPoint-.001,true).text),start:l.inPoint,end:l.outPoint,anim:a,bg:p.bg||{}};
  GHAFHost._resetCaptionMotion(l,g);GHAFHost._addAnimMarkers(l,g,a);GHAFHost._applyCaptionIntro(l,g,a);if(a.outPreset)GHAFHost._applyOutro(l,g,a);
  // An explicit disabled background must remove the previous owned result too.
  if(p.bg){
   GHAFHost._removeNativeBg(l);
   clearMeasurement(l);
   var m=GHAFHost._prepareTypingBounds(l,g,g.bg);if(!GHAFHost._applyBg(l,g.bg)){clearMeasurement(l);throw Error('BACKGROUND_APPLY_FAILED');}
   GHAFHost._applyBgVendorEffects(l,g.bg);GHAFHost._linkTypingBounds(l,m);GHAFHost._finalizeBackground27(l,g.bg,g);
  }
 }return GHAFHost._ok({updated:texts.length});}catch(e){return GHAFHost._err(String(e));}finally{app.endUndoGroup();}
};
/* Circular radius reaches exactly half the shorter edge. Continuous corners remain an option. */
GHAFHost._continuousShape=function(vec,pad,round,mode){
 var prop=vec.addProperty('ADBE Vector Shape - Group');prop.name='VARNA '+(mode==='continuous'?'Continuous':'Circular')+' Corner';
 prop.property('ADBE Vector Shape').expression='var r=thisLayer.parent.sourceRectAtTime(time,false),p='+Number(pad)+',q='+Number(round)+';var a=r.left-p,b=r.top-p,w=Math.max(2,r.width+2*p),h=Math.max(2,r.height+2*p),x=a+w,y=b+h,d=Math.max(0,Math.min(q,w/2,h/2)),k=d*'+(mode==='continuous'?'.76':'.5522847498307936')+';createPath([[a+d,b],[x-d,b],[x,b+d],[x,y-d],[x-d,y],[a+d,y],[a,y-d],[a,b+d]],[[-k,0],[0,0],[0,-k],[0,0],[k,0],[0,0],[0,k],[0,0]],[[0,0],[k,0],[0,0],[0,k],[0,0],[-k,0],[0,0],[0,-k]],true);';return prop;
};
GHAFHost._backgroundMotion27=function(shape,bg,g){
 if(!shape||!shape.parent)return;var tr=shape.property('ADBE Transform Group'),mot=String(bg.motion||'none'),out=String(bg.outPreset||'none'),dur=Math.max(.03,Number(bg.motionDur)||.28),od=Math.max(0,Number(bg.outDur)||0),delay=Math.max(0,Number(bg.motionDelay)||0),ind=bg.independentMotion!==false;
 var a=g&&g.anim||{},typing=bg.followTyping!==false&&GHAFHost._typingActive(a),inherit=!ind&&(bg.inheritTransform===true||(a.syncMode==='together'&&GHAFHost._isMarkerTransformPreset(String(a.preset||''))));
 if(inherit){mot='none';out='none';}
 var pre="var ls=parent.inPoint,le=Math.max(ls+.001,parent.outPoint),a=Math.min(le-.001,ls+"+delay+"),b=Math.min(le,a+"+dur+");";
 if(!ind&&(mot!=='none'||out!=='none'))pre+="function mt(n,f){try{for(var j=1;j<=parent.marker.numKeys;j++)if(parent.marker.key(j).comment===n)return parent.marker.key(j).time;}catch(e){}return f;}b=Math.min(le,Math.max(a+.001,mt('IN',b)));";
 pre+="var qi="+(mot==='none'?'1':'ease(time,a,Math.max(a+.001,b),0,1)')+",os=Math.max(b,le-"+od+");";
 if(!ind&&out!=='none')pre+="os=Math.max(b,Math.min(le-.001,mt('OUT',os)));";
 pre+="var qo="+(od>0&&out!=='none'?'ease(time,os,le,0,1)':'0')+";var t=Math.max(0,time-b);";
 var opacity=tr.property('ADBE Opacity'),scale=tr.property('ADBE Scale'),position=tr.property('ADBE Position');
 var channels=[opacity,scale,position];
 for(var k=0;k<channels.length;k++){var p=channels[k];while(p.numKeys>0)p.removeKey(1);if(p.expression)p.expression='';}
 opacity.setValue(100);
 var guard=typing?'time<ls+'+Math.max(0,Number(a.startOffset)||0)+'||':'';
 var alpha=!ind&&!bg.alwaysVisible?'*parent.transform.opacity/100':'';
 if(mot!=='none'||out!=='none'||guard||alpha)opacity.expression=pre+'('+guard+'time<ls||time>=le)?0:value*qi*(1-qo)'+alpha+';';
 var sx=100,sy=100,dx=0,dy=0;if(mot==='pop')sx=sy=90;if(mot==='softScale')sx=sy=96;if(mot==='reveal')sx=18;if(mot==='centerReveal')sx=0;if(mot==='slide')dy=22;if(mot==='glide'||mot==='float')dy=14;
 var ox=out==='splitClose'?0:out==='scaleOut'?92:100,oy=out==='scaleOut'?92:100,odx=out==='slideLeftOut'?-24:out==='slideRightOut'?24:0,ody=out==='slideDown'?18:0;
 var wave=mot==='orbPulse'?'1+.025*Math.sin(t*5)*qi':mot==='glassWave'?'1+.012*Math.sin(t*3)*qi':mot==='breathe'?'1+.015*Math.sin(t*2)*qi':'1';
 scale.setValue([100,100]);if(sx!==100||sy!==100||ox!==100||oy!==100||wave!=='1')scale.expression=pre+'var k='+wave+';[('+sx+'*(1-qi)+100*qi)*(1-qo)*k+'+ox+'*qo,('+sy+'*(1-qi)+100*qi)*(1-qo)*k+'+oy+'*qo];';
 var drift=mot==='cosmicFloat'?'[Math.sin(t*1.8)*4*qi,Math.cos(t*1.4)*3*qi]':mot==='float'?'[0,-3*Math.sin(t*2)*qi]':'[0,0]';
 if(dx||dy||odx||ody||drift!=='[0,0]')position.expression=pre+'var v=value,d='+drift+';[v[0]+'+dx+'*(1-qi)+'+odx+'*qo+d[0],v[1]+'+dy+'*(1-qi)+'+ody+'*qo+d[1]];';
};
GHAFHost._bgOwned27=function(l,text){return String(l.comment||'').indexOf('VARNA_BG_OWNER:'+text.name+'\n')>=0||String(l.comment||'')==='VARNA_BG_ANCHOR:'+text.name;};
(function(){var originalNativeBgFor=GHAFHost._nativeBgFor,remove=GHAFHost._removeNativeBg,apply=GHAFHost._applyBg;
 GHAFHost._nativeBgFor=function(text){var found=originalNativeBgFor(text);if(found)return found;var c=text.containingComp;for(var i=1;i<=c.numLayers;i++){var l=c.layer(i);if(l.name===GHAFHost._nativeBgPrefix+text.name&&GHAFHost._bgOwned27(l,text))return l;}return null;};
 GHAFHost._removeNativeBg=function(text){var c=text.containingComp,owned=[];for(var i=1;i<=c.numLayers;i++)if(GHAFHost._bgOwned27(c.layer(i),text))owned.push(c.layer(i));GHAFHost._deleteLayers(owned);return remove(text);};
 GHAFHost._applyBg=function(text,bg){var copy={};for(var k in bg)copy[k]=bg[k];if(copy.roundMode==='capsule')copy.round=10000;if(copy.independentMotion!==false){copy.markerDriven=false;copy.inheritTransform=false;}return apply(text,copy);};
})();
GHAFHost._finalizeBackground27=function(text,bg,g){
 if(!bg||!bg.enabled)return;var c=text.containingComp,shapes=[],surface=GHAFHost._nativeBgFor(text),i;if(!surface)return;
 for(i=1;i<=c.numLayers;i++){var l=c.layer(i);if(l.parent===text&&String(l.name).indexOf(GHAFHost._nativeBgPrefix)===0&&String(l.name).indexOf(GHAFHost._nativeBgPrefix+'AE_TEXT_')!==0)shapes.push(l);}
 // Already detached surfaces have their own anchor; repeating finalization must not duplicate it.
 if(!shapes.length)return;var anchor=text;
 if(bg.independentMotion!==false){
  anchor=text.duplicate();anchor.name='__VARNA_BG_ANCHOR__'+text.name;anchor.comment='VARNA_BG_ANCHOR:'+text.name;anchor.locked=false;anchor.enabled=false;anchor.guideLayer=true;anchor.shy=true;GHAFHost._clearAnimators(anchor);GHAFHost._clearTransformKeys(anchor);var src=anchor.property('ADBE Text Properties').property('ADBE Text Document');src.expression='';var tr=anchor.property('ADBE Transform Group');GHAFHost._clearTransformExpressions46(anchor);var fx=anchor.property('ADBE Effect Parade');while(fx.numProperties)fx.property(1).remove();
  if(g&&g.style){GHAFHost._applyTextStyle(anchor,g.style,g.text);if(g.safeBox)GHAFHost._enforceCaptionSafe(anchor,g,g.safeBox);}var r=anchor.sourceRectAtTime(anchor.inPoint,false);tr.property('ADBE Anchor Point').setValue([r.left+r.width/2,r.top+r.height/2]);tr.property('ADBE Scale').setValue([100,100]);tr.property('ADBE Rotate Z').setValue(0);tr.property('ADBE Opacity').setValue(100);src.expression='thisComp.layer('+GHAFJSON.stringify(text.name)+').text.sourceText';var markers=anchor.property('ADBE Marker');while(markers.numKeys)markers.removeKey(1);anchor.locked=true;
 }
 for(i=0;i<shapes.length;i++){l=shapes[i];l.locked=false;var lt=l.property('ADBE Transform Group');l.parent=anchor;lt.property('ADBE Position').expression='';lt.property('ADBE Position').setValue([Number(bg.offsetX)||0,Number(bg.offsetY)||0]);lt.property('ADBE Anchor Point').expression='';lt.property('ADBE Anchor Point').setValue([0,0]);lt.property('ADBE Rotate Z').setValue(0);l.comment=String(l.comment||'')+'\nVARNA_BG_OWNER:'+text.name+'\n';
  if(l===surface)GHAFHost._backgroundMotion27(l,bg,g);
  else{var link='thisComp.layer('+GHAFJSON.stringify(surface.name)+').transform.';lt.property('ADBE Position').expression=link+'position';lt.property('ADBE Scale').expression=link+'scale';lt.property('ADBE Opacity').expression=link+'opacity'+(String(l.name).indexOf('COSMIC_COLOR_')>=0?'*'+Math.max(0,Math.min(100,Number(bg.vendorBlendOpacity==null?70:bg.vendorBlendOpacity)))+'/100':'');}
  l.locked=true;
 }
};
(function(){var create=GHAFHost._createTextLayer,refresh=GHAFHost.refreshCaptionStyles;
 GHAFHost._createTextLayer=function(c,g,name){if(g.bg&&g.bg.enabled&&g.bg.independentMotion!==false&&g.anim){var copy=GHAFJSON.parse(GHAFJSON.stringify(g));copy.anim.syncMode='separate';g=copy;}var l=create(c,g,name);GHAFHost._finalizeBackground27(l,g.bg,g);return l;};
 GHAFHost.refreshCaptionStyles=function(encoded){
  var result=GHAFJSON.parse(refresh(encoded));if(!result.ok)return GHAFJSON.stringify(result);
  var p=GHAFHost._parse(encoded),c=GHAFHost._activeComp(),groups=p.groups||[],byTag={},i;
  if(!c)return GHAFJSON.stringify(result);
  for(i=0;i<groups.length;i++)byTag['VARNA_CAPTION_ID:'+groups[i].id]=groups[i];
  try{
   var layers=GHAFHost._layerSet(c);
   for(i=0;i<layers.length;i++){
    var caption=layers[i],tag=String(caption.comment||'').split('\n')[0];
    if(Object.prototype.hasOwnProperty.call(byTag,tag)){var g=byTag[tag];GHAFHost._finalizeBackground27(caption,g.bg,g);}
   }
   return GHAFJSON.stringify(result);
  }catch(e){return GHAFHost._err(String(e));}
 };
})();
/* Explicit cleanup only affects owned original-tool output, never an arbitrary selected Shape. */
(function(){var action=GHAFHost.scriptToolAction;
 GHAFHost.scriptToolAction=function(encoded){var p=GHAFHost._parse(encoded),c=GHAFHost._activeComp(),before=c?GHAFHost._layerSet(c):[],r=GHAFJSON.parse(action(encoded));if(r.ok&&c&&p.tool==='glassary'&&p.action==='click'){var layers=GHAFHost._newLayers(c,before),stamp=String(new Date().getTime());for(var i=0;i<layers.length;i++)layers[i].comment=String(layers[i].comment||'')+'\nVARNA_GLASSARY_OBJECT:'+stamp;}return GHAFJSON.stringify(r);};
})();
GHAFHost.listGlassaryObjects=function(){var c=GHAFHost._activeComp();if(!c)return GHAFHost._err('NO_COMP');var list=[];for(var i=1;i<=c.numLayers;i++){var l=c.layer(i),tag=/VARNA_GLASSARY_OBJECT:([^\r\n]+)/.exec(String(l.comment||''));if(tag)list.push({id:tag[1],index:l.index,name:l.name});}return GHAFHost._ok({objects:list});};
GHAFHost.removeGlassaryObject=function(encoded){var p=GHAFHost._parse(encoded),c=GHAFHost._activeComp();if(!c)return GHAFHost._err('NO_COMP');var list=[];for(var i=1;i<=c.numLayers;i++){var l=c.layer(i),tag=/VARNA_GLASSARY_OBJECT:([^\r\n]+)/.exec(String(l.comment||''));if(tag&&tag[1]===String(p.id))list.push(l);}app.beginUndoGroup('Remove Glassary Object');try{GHAFHost._deleteLayers(list);return GHAFHost._ok({removed:list.length});}finally{app.endUndoGroup();}};
/* Import helpers reuse footage and replace only assets carrying this brand's ownership tag. */
GHAFHost.importBrandAssets=function(encoded){var p=GHAFHost._parse(encoded),c=GHAFHost._activeComp();if(!c)return GHAFHost._err('NO_COMP');var assets=p.assets||[],files=[],old=GHAFHost._layerSet(c),createdItems=[],previous=[],imported=0,placed=0,resources=0;
 try{for(var i=0;i<assets.length;i++){var a=assets[i];if(a.enabled===false)continue;var f=new File(String(a.path||''));if(!f.exists)throw Error('فایل برند پیدا نشد: '+a.name);files.push({asset:a,file:f});}}catch(e){return GHAFHost._err(String(e));}
 app.beginUndoGroup('Varna Brand Assets');try{var tag='VARNA_BRAND_ASSET:'+String(p.brandId)+':';for(i=1;i<=c.numLayers;i++)if(String(c.layer(i).comment||'').indexOf(tag)===0)previous.push(c.layer(i));
 for(i=0;i<files.length;i++){a=files[i].asset;f=files[i].file;if(!/\.(png|jpe?g|webp|gif|psd|ai|eps|tiff?|bmp|exr|mp4|mov|m4v|avi|webm|wav|mp3|aif[f]?|m4a|aep)$/i.test(f.name)){resources++;continue;}var item=GHAFHost._findFootageByFile(f.fsName);if(!item){item=app.project.importFile(new ImportOptions(f));createdItems.push(item);}imported++;
 if(a.placement!=='timeline'||!(item instanceof FootageItem))continue;var l=c.layers.add(item);l.name='VARNA_BRAND_'+a.name;l.comment=tag+a.id;var start=Math.max(0,Number(a.start)||0);l.startTime=start;l.inPoint=start;l.outPoint=Math.min(c.duration,item.mainSource&&item.mainSource.isStill?c.duration:start+item.duration);if(l.outPoint<=l.inPoint)throw Error('زمان دارایی برند خارج از کامپ است.');var tr=l.property('ADBE Transform Group');if(item.hasVideo){var pct=Math.max(1,Math.min(100,Number(a.widthPct)||12)),scale=c.width*pct/100/item.width*100;tr.property('ADBE Scale').setValue([scale,scale]);tr.property('ADBE Position').setValue([c.width*(a.x==null?50:Number(a.x))/100,c.height*(a.y==null?12:Number(a.y))/100]);}if(item.hasAudio&&a.role!=='audio')l.audioEnabled=false;placed++;}
 GHAFHost._deleteLayers(previous);return GHAFHost._ok({imported:imported,placed:placed,resources:resources});
 }catch(e){GHAFHost._deleteLayers(GHAFHost._newLayers(c,old));for(i=createdItems.length-1;i>=0;i--)try{if(createdItems[i].usedIn.length===0)createdItems[i].remove();}catch(ignore){}return GHAFHost._err(String(e));}finally{app.endUndoGroup();}
};
GHAFHost.configureVideoComp=function(encoded){var p=GHAFHost._parse(encoded),w=Number(p.width),h=Number(p.height),fps=Number(p.fps),d=Number(p.duration),c=GHAFHost._activeComp();if(!isFinite(w)||!isFinite(h)||w<100||h<100||w>8192||h>8192||!isFinite(fps)||fps<1||fps>120||!isFinite(d)||d<=0||d>10800)return GHAFHost._err('تنظیمات پروژهٔ ویدیو معتبر نیست.');app.beginUndoGroup('Varna Video Project');try{if(p.mode==='new')c=app.project.items.addComp(String(p.name||'Varna Video'),Math.round(w),Math.round(h),1,d,fps);else{if(!c)throw Error('NO_COMP');c.width=Math.round(w);c.height=Math.round(h);c.frameRate=fps;c.duration=d;}c.openInViewer();return GHAFHost._ok({compId:c.id,width:c.width,height:c.height,fps:c.frameRate,duration:c.duration});}catch(e){return GHAFHost._err(String(e));}finally{app.endUndoGroup();}};
GHAFHost._fitVideo27=function(l,c,item,mode){if(mode==='original')return;var ratio=mode==='fill'?Math.max(c.width/(item.width*(item.pixelAspect||1)),c.height/item.height):Math.min(c.width/(item.width*(item.pixelAspect||1)),c.height/item.height),tr=l.property('ADBE Transform Group');tr.property('ADBE Scale').setValue([ratio*100,ratio*100]);tr.property('ADBE Position').setValue([c.width/2,c.height/2]);};
(function(){var place=GHAFHost.placeBroll;GHAFHost.placeBroll=function(encoded){var p=GHAFHost._parse(encoded),r=GHAFJSON.parse(place(encoded));if(!r.ok)return GHAFJSON.stringify(r);var c=GHAFHost._activeComp(),l=null;for(var i=1;i<=c.numLayers;i++)if(c.layer(i).name===r.data.layer&&Math.abs(c.layer(i).inPoint-r.data.start)<.001){l=c.layer(i);break;}try{if(!l)throw Error('لایهٔ ویدیو پیدا نشد.');GHAFHost._fitVideo27(l,c,l.source,p.fit||'fit');l.audioEnabled=p.audio===true;if(p.fade>0){var fade=Math.min((l.outPoint-l.inPoint)/2,Number(p.fade)),op=l.property('ADBE Transform Group').property('ADBE Opacity');op.setValueAtTime(l.inPoint,0);op.setValueAtTime(l.inPoint+fade,100);op.setValueAtTime(l.outPoint-fade,100);op.setValueAtTime(l.outPoint,0);}return GHAFJSON.stringify(r);}catch(e){if(l)l.remove();return GHAFHost._err(String(e));}};})();
GHAFHost.videoInspector=function(){var c=GHAFHost._activeComp();if(!c)return GHAFHost._err('NO_COMP');var selection=c.selectedLayers;if(selection.length!==1||!selection[0].source||!selection[0].source.hasVideo)return GHAFHost._err('یک لایهٔ ویدیو انتخاب کن.');var l=selection[0];return GHAFHost._ok({index:l.index,name:l.name,compId:c.id,start:l.inPoint,end:l.outPoint,speed:10000/l.stretch,scale:l.property('ADBE Transform Group').property('ADBE Scale').value[0],x:l.property('ADBE Transform Group').property('ADBE Position').value[0]/c.width*100,y:l.property('ADBE Transform Group').property('ADBE Position').value[1]/c.height*100,opacity:l.property('ADBE Transform Group').property('ADBE Opacity').value,audio:l.audioEnabled});};
GHAFHost.applyVideoInspector=function(encoded){var p=GHAFHost._parse(encoded),c=GHAFHost._activeComp();if(!c||Number(p.compId)!==c.id)return GHAFHost._err('کامپ تغییر کرده؛ مشخصات ویدیو را دوباره بخوان.');var l=c.layer(Number(p.index));if(!l||l.name!==p.name||!l.source||!l.source.hasVideo)return GHAFHost._err('لایه تغییر کرده؛ مشخصات ویدیو را دوباره بخوان.');var speed=Number(p.speed);if(!isFinite(speed)||speed<10||speed>1000||l.timeRemapEnabled||l.stretch<=0)return GHAFHost._err('سرعت باید ۱۰ تا ۱۰۰۰ درصد باشد؛ Time Remap یا ویدیوی معکوس را جدا تنظیم کن.');for(var key in {scale:1,x:1,y:1,opacity:1})if(!isFinite(Number(p[key])))return GHAFHost._err('مقدار Inspector معتبر نیست.');app.beginUndoGroup('Varna Video Inspector');try{var ip=l.inPoint,srcIn=(ip-l.startTime)/(l.stretch/100),srcOut=(l.outPoint-l.startTime)/(l.stretch/100),tr=l.property('ADBE Transform Group');l.stretch=10000/speed;l.startTime=ip-srcIn*l.stretch/100;l.inPoint=ip;l.outPoint=Math.min(c.duration,l.startTime+srcOut*l.stretch/100);tr.property('ADBE Scale').setValue([Number(p.scale),Number(p.scale)]);tr.property('ADBE Position').setValue([c.width*Number(p.x)/100,c.height*Number(p.y)/100]);tr.property('ADBE Opacity').setValue(Math.max(0,Math.min(100,Number(p.opacity))));l.audioEnabled=!!p.audio;return GHAFHost._ok({updated:true});}catch(e){return GHAFHost._err(String(e));}finally{app.endUndoGroup();}};

(function(){var helper=GHAFHost._glassHelper;GHAFHost._glassHelper=function(text,bg,role,fill){var b={};for(var k in bg)b[k]=bg[k];if(b.roundMode==='capsule')b.round=10000;return helper(text,b,role,fill);};})();
GHAFHost.removeSelectedGlassary=function(){var c=GHAFHost._activeComp();if(!c)return GHAFHost._err('NO_COMP');var selected=c.selectedLayers||[],remove=[],tags=[];for(var i=0;i<selected.length;i++){var l=selected[i],fx=l.property('ADBE Effect Parade'),isGlass=false;if(l.matchName!=='ADBE Vector Layer')continue;for(var j=1;fx&&j<=fx.numProperties;j++)if(/Glassary/i.test(String(fx.property(j).name)+' '+String(fx.property(j).matchName)))isGlass=true;if(isGlass||/VARNA_GLASSARY_OBJECT:/.test(String(l.comment||''))){remove.push(l);tags.push('VARNA_VENDOR_OWNER:'+l.name);}}if(!remove.length)return GHAFHost._err('شیپ Glassary را در تایم‌لاین AE انتخاب کن.');for(i=1;i<=c.numLayers;i++){l=c.layer(i);for(j=0;j<tags.length;j++)if(String(l.comment||'').split(/\r?\n/).join('\n').indexOf(tags[j])>=0){var seen=false;for(var k=0;k<remove.length;k++)if(remove[k]===l)seen=true;if(!seen)remove.push(l);break;}}app.beginUndoGroup('Remove Selected Glassary');try{GHAFHost._deleteLayers(remove);return GHAFHost._ok({removed:remove.length});}finally{app.endUndoGroup();}};
GHAFHost.textOpticsSchema=function(){var c=GHAFHost._activeComp(),l=null;if(!c)return GHAFHost._err('NO_COMP');var found=GHAFHost._aeGlassInfo();if(!found.available)return GHAFHost._err('AE Glass در AE بارگذاری نشده است.');app.beginUndoGroup('Read AE Glass letter controls');try{l=c.layers.addText('VARNA');var fx=l.property('ADBE Effect Parade').addProperty(found.matchName);return GHAFHost._ok({controls:GHAFHost._vendorProps(fx)});}catch(e){return GHAFHost._err(String(e));}finally{if(l)l.remove();app.endUndoGroup();}};
GHAFHost._setOpticsParameters27=function(copy,items){if(!items||!items.length)return;var fx=copy.property('ADBE Effect Parade'),effect=null;for(var i=1;i<=fx.numProperties;i++)if(fx.property(i).name==='VARNA · AE Glass')effect=fx.property(i);if(!effect)throw Error('AE Glass روی حروف پیدا نشد.');for(i=0;i<items.length;i++){var row=items[i],p=effect;for(var j=0;j<row.path.length;j++){var n=Number(row.path[j]);if(n!==Math.floor(n)||n<1||n>p.numProperties)throw Error('مسیر کنترل AE Glass تغییر کرده است.');p=p.property(n);}if(row.path.length){if(p.numKeys)p.setValueAtTime(copy.inPoint,row.value);else p.setValue(row.value);}}};
(function(){var apply=GHAFHost._applyAEGlassText,selection=GHAFHost.applyTextGlassSelection;
 GHAFHost._applyAEGlassText=function(text,bg,style){var copy=apply(text,bg,style);GHAFHost._setOpticsParameters27(copy,(style||{}).textAEParameters);return copy;};
 GHAFHost.applyTextGlassSelection=function(encoded){var p=GHAFHost._parse(encoded),r=GHAFJSON.parse(selection(encoded));if(!r.ok||!p.enabled||!p.parameters)return GHAFJSON.stringify(r);try{var c=GHAFHost._activeComp(),text=GHAFHost._vendorTarget(c,'text');for(var i=1;i<=c.numLayers;i++)if(c.layer(i).name===GHAFHost._nativeBgPrefix+'AE_TEXT_'+text.name)GHAFHost._setOpticsParameters27(c.layer(i),p.parameters);return GHAFJSON.stringify(r);}catch(e){return GHAFHost._err(String(e));}};
})();
