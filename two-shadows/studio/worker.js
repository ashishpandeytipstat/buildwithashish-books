// One copy of the C++ engine. The page runs several of these side by side.
let M=null,pre=null,key='',stop=false;
const say=(id,ok,v,tr)=>postMessage({id,ok,v},tr||[]);
const num=(p,n)=>M.HEAPU8.slice(p,p+n);
async function load({engine,module,data}){
  importScripts(engine+'.js');
  M=await Engine({getPreloadedPackage:()=>data,instantiateWasm:(imp,done)=>{WebAssembly.instantiate(module,imp).then(i=>done(i,module));return {};},print:()=>{},printErr:t=>console.warn(t)});
  M._boot();
}
function plan(r){const t=[.92,1,1.1][r.t];return JSON.parse(M.UTF8ToString(M._plan(r.g,r.w[0],r.w[1],r.w[2],r.w[3],r.p,r.m,t,r.s,r.a,r.b)));}
function ready(r,W,H,clean){const k=JSON.stringify([r,W,H,clean]);if(k===key)return;plan(r);M._ready(W,H,clean?1:0);key=k;}
const pic=(p,W,H)=>createImageBitmap(new ImageData(new Uint8ClampedArray(M.HEAPU8.buffer,p,W*H*4).slice(),W,H));
const jobs={
  load,
  paint(){M._paint();const o=[];for(let i=0;i<M._texCount();i++){const p=M._texOut(i);o.push(num(p,M._texLen()).buffer);}return [o,o];},
  tex({list}){list.forEach((b,i)=>{const p=M._room(b.byteLength);M.HEAPU8.set(new Uint8Array(b),p);M._texIn(i);});},
  info({r}){key='';return plan(r);},
  song({r,fps}){key='';plan(r);const p=M._compose(fps),pcm=M.HEAP16.slice(p>>1,(p>>1)+M._pcmLen());const b=M._beatOut(),beat=M.HEAPF32.slice(b>>2,(b>>2)+M._beatLen());M._pcmFree();return [{pcm,beat},[pcm.buffer,beat.buffer]];},
  async still({r,k,W,H,clean}){ready(r,W,H,clean);const p=M._still(k),ms=M._drawTime(),b=await pic(p,W,H);return [{b,ms},[b]];},
  async face({g,W,H}){const p=M._face(g,W,H);key='';const b=await pic(p,W,H);return [{b,name:M.UTF8ToString(M._word())},[b]];},
  async view({r,i,W,H}){plan(r);const p=M._view(i,W,H);key='';const b=await pic(p,W,H);return [{b,name:M.UTF8ToString(M._word())},[b]];},
  async part({r,W,H,clean,fps,f0,f1,beat,enc,show,cold},id){
    stop=false;plan(r);const q=M._beatRoom(beat.length);M.HEAPF32.set(beat,q>>2);M._beatIn(fps);M._ready(W,H,(clean?1:0)|(cold?2:0));key='';M._seek(f0);
    const out=[];let meta=null,err=null;
    const e=new VideoEncoder({output:(c,m)=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);out.push({d,key:c.type==='key',t:c.timestamp});if(m&&m.decoderConfig&&!meta){const k=m.decoderConfig;meta={codec:k.codec,codedWidth:k.codedWidth,codedHeight:k.codedHeight,colorSpace:k.colorSpace&&k.colorSpace.toJSON?k.colorSpace.toJSON():k.colorSpace,description:k.description?new Uint8Array(ArrayBuffer.isView(k.description)?k.description.buffer.slice(k.description.byteOffset,k.description.byteOffset+k.description.byteLength):k.description.slice(0)):undefined};}},error:x=>{err=x;}});
    e.configure(enc);
    for(let f=f0;f<f1;f++){
      if(stop){try{e.close();}catch(_){}return {stopped:true};}
      if(err)throw err;
      const p=M._next(),t=Math.round(f*1e6/fps),v=new VideoFrame(new Uint8Array(M.HEAPU8.buffer,p,W*H*4),{format:'RGBX',codedWidth:W,codedHeight:H,timestamp:t,duration:Math.round(1e6/fps)});
      e.encode(v,{keyFrame:(f-f0)%(fps*4)===0});v.close();
      let b=null;if(show&&(f-f0)%5===0)b=await pic(p,W,H);
      postMessage({id,tick:f,b},b?[b]:[]);
      do{await new Promise(z=>setTimeout(z,0));}while(e.encodeQueueSize>3&&!err);
    }
    await e.flush();e.close();if(err)throw err;
    return [{out,meta},out.map(c=>c.d.buffer)];
  }
};
onmessage=async({data:{id,cmd,a}})=>{
  if(cmd==='stop'){stop=true;return;}
  try{const v=await jobs[cmd](a||{},id);Array.isArray(v)?say(id,true,v[0],v[1]):say(id,true,v);}
  catch(e){key='';say(id,false,String(e&&e.message||e));}
};
