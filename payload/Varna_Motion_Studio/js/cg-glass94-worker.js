/* MIT CGSudo v0.8.0 engine; Varna's bounded, request-driven worker adapter. */
importScripts('../assets/vendor/cgsudo08/engine-browser.js');
let engine=null;
self.onmessage=function(event){const x=event.data;try{
 if(x.wasm){engine=VarnaCGEngine94.createWasmEngine(new Uint8Array(x.wasm));self.postMessage({ready:true});return;}
 if(!engine)throw Error('Glass renderer is not ready');
 const out=engine.render(new Float32Array(x.params),x.backdrop,x.mask,x.w,x.h),rgba=new Uint8ClampedArray(x.w*x.h*4);
 for(let i=0;i<rgba.length;i+=4){const ua=out.under[i+3]/255,ga=out.glass[i+3]/255;for(let c=0;c<3;c++)rgba[i+c]=(x.backdrop[i+c]*(1-ua)+out.under[i+c]*ua)*(1-ga)+out.glass[i+c]*ga;rgba[i+3]=255;}
 self.postMessage({id:x.id,rgba},[rgba.buffer]);
}catch(e){self.postMessage({id:x.id,error:String(e.message||e)});}};
