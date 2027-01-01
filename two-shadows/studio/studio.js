import {Muxer,ArrayBufferTarget} from './mp4-muxer.mjs';
const $=s=>document.querySelector(s),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const V='1';
const E={
 k:{file:'kage',land:'Japan',wait:'Mixing ink',founders:['KARASU','KITSUNE','ONI'],pal:[['Their own','conic-gradient(#e8402a 33%,#f4ead6 0 66%,#2b4a8a 0)'],['Plum','#5f327d'],['Pine','#1c5c4c'],['Crimson','#9e1a28'],['Ivory','#ece7dc'],['Black gold','linear-gradient(135deg,#23202d 60%,#d9a441 0)'],['Teal','#186e82']],
   worlds:['Wall at dawn','Thousand gates','Neon rain','Moon field','Snow village','Great wave','Fire festival','Blossom road','Bamboo']},
 c:{file:'chhaya',land:'India',wait:'Mixing colours',founders:['RAAHI','RAGINI','BAAGH'],pal:[['Their own','conic-gradient(#e5195f 33%,#ffb300 0 66%,#0f6a5a 0)'],['Rani pink','#e5195f'],['Mehndi','#0f6a5a'],['Crimson','#9a1620'],['Ivory','#fbf3e2'],['Kajal','#2a2838'],['Neel','#1d2a73']],
   worlds:['Mumbai wall','Jaipur arches','Monsoon night','Thar moon','Himalaya snow','Ganga at dawn','Diwali night','Holi morning','Kerala backwater'],
   raag:['Any','Yaman','Bhairav','Bhairavi','Malkauns','Bhupali','Durga','Desh','Kafi','Charukeshi','Kirwani','Hamsadhwani','Todi','Chandrakauns','Jog','Bageshri','Shivranjani'],taal:['Any','Keherwa','Teental','Bhajani','Bhangra','Qawwali','Trap Keherwa']}};
const LIGHT=[['As painted','linear-gradient(#96969f,#5a5a64)'],['Golden','linear-gradient(#ffd682,#e68232)'],['Moonlit','linear-gradient(#4660b4,#0e143c)'],['Crimson','linear-gradient(#ff783c,#641022)'],['Mist','linear-gradient(#eef2ee,#aabec3)'],['Violet dusk','linear-gradient(#ff96aa,#321e69)']];
const phone=/iPhone|iPad|Android|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent));
const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n;},pick=a=>a[rnd(a.length)];
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('two-shadows-'+k))??d;}catch{return d;}},set:(k,v)=>{try{localStorage.setItem('two-shadows-'+k,JSON.stringify(v));}catch{}}};

// ---------- the film being planned
let set=Object.assign({wide:false,len:1,big:false,text:true},store.get('set',{}));
function dream(e){const o=[0,1,2,3,4,5,6,7,8].sort(()=>rnd(2)-.5);return {e,g:1+rnd(99999998),w:[0,1,2,3].map(i=>rnd(100)<38?o[i]:10+rnd(9999980)),p:0,m:pick([0,0,0,0,0,0,1,2,4,5]),t:1,s:1+rnd(999998),a:-1,b:-1};}
const code=r=>[r.e,r.g,...r.w,r.p,r.m,r.t,r.s,r.a,r.b].join('.');
function decode(s){const a=(s||'').replace('#','').split('.');if(a.length!==12||!E[a[0]])return null;const n=a.slice(1).map(x=>parseInt(x,10));if(n.some(x=>!Number.isFinite(x)))return null;const c=(x,l,h)=>Math.min(h,Math.max(l,x));return {e:a[0],g:n[0]<0?c(n[0],-3,-1):c(n[0],1,99999999),w:n.slice(1,5).map(x=>c(x,0,99999999)),p:c(n[5],0,6),m:c(n[6],0,5),t:c(n[7],0,2),s:c(n[8],1,999999),a:c(n[9],-1,15),b:c(n[10],-1,5)};}
let R=decode(location.hash)||dream(store.get('land','k')==='c'?'c':'k'),info=null,token=0,busy=false,chapter=0;

// ---------- the engine copies
class Hand{constructor(){this.w=new Worker('worker.js?v='+V);this.n=0;this.m=new Map();this.w.onmessage=({data:d})=>{const q=this.m.get(d.id);if(!q)return;if('tick'in d){q.tick&&q.tick(d);return;}this.m.delete(d.id);d.ok?q.y(d.v):q.x(new Error(d.v));};this.w.onerror=e=>{for(const q of this.m.values())q.x(new Error(e.message||'the engine stopped'));this.m.clear();this.dead=true;};}
  do(cmd,a,tr,tick){const id=++this.n;return new Promise((y,x)=>{this.m.set(id,{y,x,tick});this.w.postMessage({id,cmd,a},tr||[]);});}
  stop(){this.w.postMessage({cmd:'stop'});}end(){this.w.terminate();this.dead=true;}}
const pools={};
const copies=()=>{const c=navigator.hardwareConcurrency||4;return phone?Math.min(3,Math.max(2,c-1)):Math.min(6,Math.max(2,c-1));};
async function grab(url,tick){const r=await fetch(url+'?v='+V);if(!r.ok)throw new Error('download failed');const n=[];let k=0;if(!r.body)return r.arrayBuffer();const q=r.body.getReader();for(;;){const{done,value}=await q.read();if(done)break;n.push(value);k+=value.length;tick(value.length);}const o=new Uint8Array(k);let p=0;for(const b of n){o.set(b,p);p+=b.length;}return o.buffer;}
async function pool(e){
  if(pools[e])return pools[e];
  for(const o of Object.keys(pools)){const p=await pools[o].catch(()=>0);p&&p.hands.forEach(h=>h.end());delete pools[o];}
  return pools[e]=(async()=>{const f=E[e].file;let got=0;note('Fetching the engine, 1.6 MB',0);const t=n=>{got+=n;note('Fetching the engine, 1.6 MB',Math.min(.3,got/5.3e6));};
    const[wasm,data]=await Promise.all([grab(f+'.wasm',t),grab(f+'.data',t)]),module=await WebAssembly.compile(wasm);const P={e,module,data,hands:[]};
    const make=async()=>{const h=new Hand();await h.do('load',{engine:f,module,data});return h;};P.make=make;
    note(E[e].wait+'. This takes a few seconds the first time',.45);const painter=await make(),list=await painter.do('paint');painter.end();note('Waking '+copies()+' copies of the engine',.9);
    P.hands=await Promise.all(Array.from({length:copies()},async()=>{const h=await make();await h.do('tex',{list});return h;}));P.list=list;note('');return P;})().catch(x=>{delete pools[e];throw x;});
}
// share a list of jobs between the copies, in order
async function share(P,jobs,live){let i=0;await Promise.all(P.hands.map(async h=>{while(i<jobs.length&&live()){const j=jobs[i++];await j(h);}}));}

// ---------- looks
const stage=$('#stage'),big=$('#big'),thumbs=$('#thumbs');
function note(t,k){$('#note').hidden=!t;$('#note b').textContent=t||'';$('#note i').style.transform=`scaleX(${k||0})`;}
function oops(t){const e=$('#oops');e.textContent=t;e.hidden=!t;}
const shape=()=>set.wide?[16,9]:[9,16];
const sizeOf=()=>set.big?(set.wide?[1920,1080]:[1080,1920]):(set.wide?[1280,720]:[720,1280]);
const put=(cv,b)=>{cv.width=b.width;cv.height=b.height;cv.getContext('2d').drawImage(b,0,0);};
const thumb=[0,1,2,3].map(k=>{const b=el('button','th');b.append(el('canvas'),el('span'));b.onclick=()=>{chapter=k;show();if(!busy)sharpen(token);};thumbs.append(b);return b;});
const pics=[null,null,null,null];
function show(){thumb.forEach((b,k)=>{b.setAttribute('aria-pressed',k===chapter);b.setAttribute('aria-label','Chapter '+(k+1)+(info?', '+title(info.places[k]):''));});if(pics[chapter])put(big,pics[chapter]);}
const title=s=>s.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());
// the chapter on show is drawn again at film size
async function sharpen(me){const k=chapter,P=await pool(R.e),[W,H]=set.wide?[1280,720]:[720,1280];if(me!==token||busy||pics[k]&&pics[k].width===W)return;try{const{b,ms}=await P.hands[k%P.hands.length].do('still',{r:{...R},k,W,H,clean:!set.text});if(me===token&&!busy){pics[k]=b;if(k===chapter)put(big,b);if(!store.get('rate',0)){const now=ms/1000/(W*H)*1.5/copies();rate=rate?rate*.7+now*.3:now;paintForm();}}}catch{}}
async function refresh(){
  const me=++token;document.body.dataset.e=R.e;store.set('land',R.e);history.replaceState(null,'','#'+code(R));stage.style.aspectRatio=shape().join('/');thumbs.dataset.wide=set.wide;stage.dataset.wide=set.wide;paintForm();stage.classList.add('dim');oops('');
  try{const P=await pool(R.e);if(me!==token)return;const r={...R};info=await P.hands[0].do('info',{r});if(me!==token)return;paintForm();
    const[W,H]=set.wide?[640,360]:[360,640];
    await share(P,[0,1,2,3].map(k=>async h=>{if(me!==token)return;const{b,ms}=await h.do('still',{r,k,W,H,clean:!set.text});if(me!==token)return;pics[k]=b;put(thumb[k].firstChild,b);if(k===chapter){put(big,b);stage.classList.remove('dim');}}),()=>me===token);
    if(me===token){stage.classList.remove('dim');paintForm();sharpen(me);}
  }catch(x){if(me===token){note('');fail(x);}}
}
function fail(x){console.error(x);oops(/memory|allocat|Aborted/i.test(x.message)?'This device ran out of memory. Close other tabs, reload the page and choose HD.':'Something stopped: '+x.message+'. Reload the page to try again.');}
const change=(o,again)=>{if(busy)return;Object.assign(R,o);if(again!==false)chapter=again??chapter;stopSong();refresh();};

// ---------- the form
function chips(box,list,now,go){box.replaceChildren(...list.map(([n,bg],i)=>{const b=el('button','chip'+(bg?' sw':''));if(bg){const s=el('i');s.style.background=bg;b.append(s);}b.append(n);b.setAttribute('aria-pressed',i===now);b.onclick=()=>go(i);return b;}));}
function paintForm(){const X=E[R.e];
  document.querySelectorAll('.land').forEach(b=>b.setAttribute('aria-pressed',b.dataset.to===R.e));
  $('#who').textContent=info&&info.e!==0?title(info.name):'…';$('#whoNo').textContent=R.g<0?'Founder':'No. '+R.g;
  $('#founders').replaceChildren(...X.founders.map((n,i)=>{const b=el('button','chip',title(n));b.setAttribute('aria-pressed',R.g===-1-i);b.onclick=()=>change({g:-1-i});return b;}));
  $('#places').replaceChildren(...R.w.map((w,k)=>{const b=el('button','place');b.innerHTML=`<small>${k+1}</small>`;b.append(info?title(info.places[k]):'…');b.onclick=()=>{chapter=k;wall('w');};return b;}));
  chips($('#pal'),X.pal,R.p,i=>change({p:i}));chips($('#light'),LIGHT,R.m,i=>change({m:i}));
  chips($('#tempo'),[['Slow'],['Natural'],['Fast']],R.t,i=>change({t:i}));
  $('#india').hidden=R.e!=='c';if(X.raag){fill($('#raag'),X.raag,R.a+1);fill($('#taal'),X.taal,R.b+1);}
  chips($('#shape'),[['Vertical'],['Wide']],set.wide?1:0,i=>opt({wide:!!i}));
  const L=info?[1,2,4].map(n=>Math.round(info.dur*n/4)):[16,32,64];
  chips($('#len'),L.map(s=>[s+' seconds']),[1,2,4].indexOf(set.len),i=>opt({len:[1,2,4][i]},true));
  chips($('#qual'),[['HD 720p'],['Full HD 1080p']],set.big?1:0,i=>opt({big:!!i},true));
  chips($('#text'),[['With titles'],['No captions']],set.text?0:1,i=>opt({text:!i}));
  $('#line').textContent=info?[info.bpm+' beats a minute',info.line&&title(info.line).replace(/ {2,}/,', ')].filter(Boolean).join(', '):'';
  $('#guess').textContent=rate&&info?'About '+span(guess())+' to draw here':'';}
const fill=(s,a,v)=>{if(s.options.length!==a.length)s.replaceChildren(...a.map((n,i)=>new Option(n,i-1)));s.value=v-1;};
// how long one frame takes here: measured from the previews, then from real films
let rate=store.get('rate',0);
const guess=()=>{const[W,H]=sizeOf(),f=30*info.dur*set.len/4;return f*W*H*rate+5;};
const span=s=>s<75?Math.max(5,Math.round(s/5)*5)+' seconds':Math.round(s/60)+(Math.round(s/60)===1?' minute':' minutes');
function opt(o,light){if(busy)return;Object.assign(set,o);store.set('set',set);light?paintForm():refresh();}

// ---------- the walls of people and worlds
let wallTok=0;const favs=k=>store.get('fav-'+R.e+k,[]);
async function wall(kind,mine){const me=++wallTok,W=$('#wall'),g=$('#grid'),P=await pool(R.e).catch(()=>null);if(!P)return;token++;
  W.dataset.kind=kind;$('#wallT').textContent=kind==='g'?(mine?'My people':'New people'):(mine?'My worlds':'Worlds for chapter '+(chapter+1));if(!W.open)W.showModal();W.scrollTop=0;
  const ids=mine?favs(kind):kind==='g'?Array.from({length:12},()=>1+rnd(99999998)):[...(wall.seen===R.e+chapter?[]:[0,1,2,3,4,5,6,7,8]),...Array.from({length:wall.seen===R.e+chapter?12:9},()=>10+rnd(9999980))];if(kind==='w')wall.seen=R.e+chapter;
  $('#mine').hidden=mine||!favs(kind).length;$('#more').textContent=mine?'Back to new ones':'More';$('#more').onclick=()=>wall(kind);$('#mine').onclick=()=>wall(kind,true);
  const r={...R},tiles=ids.map(i=>{const d=el('div','tile'),b=el('button'),c=el('canvas'),n=el('span'),s=el('button','star','★');b.append(c,n);b.disabled=true;s.setAttribute('aria-label','Keep');s.setAttribute('aria-pressed',favs(kind).includes(i));s.onclick=()=>{let a=favs(kind);a=a.includes(i)?a.filter(x=>x!==i):[i,...a].slice(0,60);store.set('fav-'+R.e+kind,a);s.setAttribute('aria-pressed',a.includes(i));$('#mine').hidden=mine||!a.length;};
    b.onclick=()=>{W.close();if(kind==='g')change({g:i});else{const w=[...R.w];w[chapter]=i;change({w});}};d.append(b,s);return{i,d,c,n,b};});g.replaceChildren(...tiles.map(t=>t.d));
  try{await share(P,tiles.map(t=>async h=>{if(me!==wallTok||!W.open)return;const v=kind==='g'?await h.do('face',{g:t.i,W:360,H:480}):await h.do('view',{r,i:t.i,W:360,H:480});put(t.c,v.b);t.n.textContent=title(v.name);t.b.disabled=false;t.d.classList.add('on');}),()=>me===wallTok&&W.open);}catch(x){fail(x);}
}
$('#wall').addEventListener('close',()=>{wallTok++;if(stage.classList.contains('dim'))refresh();});

// ---------- the song
let au=null,songKey='',songGot=null;
const songOf=async(r,fps)=>{const k=JSON.stringify([r.e,r.g,r.w,r.t,r.s,r.a,r.b,fps]);if(songKey===k)return songGot;const P=await pool(r.e),h=await P.make();try{const s=await h.do('song',{r,fps});songKey=k;songGot=s;return s;}finally{h.end();}};
function wav(pcm,a,b){const n=b-a,o=new ArrayBuffer(44+n*4),v=new DataView(o),s=(p,t)=>[...t].forEach((c,i)=>v.setUint8(p+i,c.charCodeAt(0)));s(0,'RIFF');v.setUint32(4,36+n*4,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,48000,true);v.setUint32(28,192000,true);v.setUint16(32,4,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,n*4,true);new Int16Array(o,44).set(pcm.subarray(a*2,b*2));return new Blob([o],{type:'audio/wav'});}
function stopSong(){if(au&&au.src){au.pause();}$('#listen').textContent='Listen';$('#listen').dataset.on='';}
$('#listen').onclick=async()=>{const b=$('#listen');if(b.dataset.on){stopSong();return;}b.dataset.on='1';b.textContent='Composing…';try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch{}
  // a silent tap first, so phones let the song start when it is ready
  au=au||new Audio();au.loop=true;au.src=URL.createObjectURL(wav(new Int16Array(9600),0,4800));au.play().catch(()=>{});
  try{const s=await songOf({...R},30);if(!b.dataset.on)return;au.src=URL.createObjectURL(wav(s.pcm,0,s.pcm.length/2));await au.play();b.textContent='Stop';}catch(x){if(x.name==='NotAllowedError'){b.textContent='Tap to play';b.dataset.on='';}else{stopSong();fail(x);}}};

// ---------- making the film
async function videoSetup(W,H,fps){if(!('VideoEncoder'in window))return null;const bit=Math.round(W*H*fps*(set.big?.20:.28));for(const[codec,mux]of[['avc1.42e028','avc'],['avc1.420028','avc'],['avc1.4d0028','avc'],['avc1.640028','avc'],['vp09.00.40.08','vp9']]){const c={codec,width:W,height:H,bitrate:bit,framerate:fps,latencyMode:'quality'};if(mux==='avc')c.avc={format:'avc'};try{if((await VideoEncoder.isConfigSupported(c)).supported)return{c,mux};}catch{}}return null;}
async function soundSetup(){if(!('AudioEncoder'in window))return null;for(const[codec,mux]of[['mp4a.40.2','aac'],['opus','opus']]){const c={codec,sampleRate:48000,numberOfChannels:2,bitrate:192000};try{if((await AudioEncoder.isConfigSupported(c)).supported)return{c,mux};}catch{}}return null;}
async function sound(mx,A,pcm,n){let err=null;const e=new AudioEncoder({output:(c,m)=>mx.addAudioChunk(c,m),error:x=>{err=x;}});e.configure(A.c);const f=new Float32Array(n*2),fade=set.len<4?38400:0;for(let i=0;i<n;i++){const g=Math.min(1,(i+1)/240,fade?(n-i)/fade:1)/32768;f[i*2]=(pcm[i*2]||0)*g;f[i*2+1]=(pcm[i*2+1]||0)*g;}
  for(let i=0;i<n;i+=4800){const k=Math.min(4800,n-i),d=new AudioData({format:'f32',sampleRate:48000,numberOfFrames:k,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data:f.subarray(i*2,(i+k)*2)});e.encode(d);d.close();if(err)throw err;}await e.flush();e.close();if(err)throw err;}
let halt=null,lock=null;const wake=async()=>{try{lock=await navigator.wakeLock.request('screen');}catch{}};
document.addEventListener('visibilitychange',()=>{if(busy&&document.visibilityState==='visible')wake();});
addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue='';}});
async function film(){
  if(busy||!info)return;const fps=30,[W,H]=sizeOf(),r={...R},clean=!set.text,Vv=await videoSetup(W,H,fps),A=await soundSetup();
  if(!Vv){oops('This browser cannot write video files. On an iPhone, update to the latest iOS. On a computer, use Chrome, Edge or Safari.');return;}
  stopSong();busy=true;token++;let face='';try{const c=el('canvas');put(c,pics[0]);face=c.toDataURL('image/jpeg',.8);}catch{}document.body.classList.add('making');oops('');const bar=$('#bar'),said=$('#said');bar.replaceChildren();said.textContent='Composing the song';$('#make').textContent='Stop';let quit=false;const P=await pool(R.e);halt=()=>{quit=true;P.hands.forEach(h=>h.stop());};wake();
  const t0=performance.now();
  try{
    const s=await songOf(r,fps);if(quit)throw 0;const nf=info.dur*set.len/4*fps|0;
    const cuts=info.cuts.map(c=>Math.round(c*fps)).filter(f=>f<nf),seg=[];for(let i=0;i<cuts.length;i++){const a=cuts[i],b=i+1<cuts.length?cuts[i+1]:nf;if(seg.length&&(b-a<75||seg[seg.length-1][1]-seg[seg.length-1][0]<75))seg[seg.length-1][1]=b;else seg.push([a,b]);}
    const parts=new Array(seg.length),cells=seg.map(([a,b])=>{const c=el('i');c.style.flexGrow=b-a;c.append(el('b'));bar.append(c);return c.firstChild;});let done=0,front=-1;const t1=performance.now();said.textContent='Drawing';
    await share(P,seg.map(([f0,f1],i)=>async h=>{for(let go=0;;go++){let had=0;try{const q=await h.do('part',{r,W,H,clean,fps,f0,f1,beat:s.beat,enc:Vv.c,cold:set.len<4,show:h===P.hands[0]},[],d=>{had++;done++;cells[i].style.transform=`scaleX(${had/(f1-f0)})`;if(d.b){put(big,d.b);stage.classList.remove('dim');}const el2=(performance.now()-t1)/1000,left=el2/done*(nf-done);if(done>12)said.textContent=`Drawing ${done} of ${nf} frames. ${span(left)} left`;});if(q.stopped)return;parts[i]=q;return;}catch(x){done-=had;if(quit||h.dead||go>1)throw x;await new Promise(z=>setTimeout(z,600));}}}),()=>!quit);
    if(quit)throw 0;said.textContent='Putting it together';
    const mx=new Muxer({target:new ArrayBufferTarget(),video:{codec:Vv.mux,width:W,height:H,frameRate:fps},...(A?{audio:{codec:A.mux,numberOfChannels:2,sampleRate:48000}}:{}),fastStart:'in-memory',firstTimestampBehavior:'offset'});
    let first=parts[0].meta;for(const p of parts)for(const c of p.out){mx.addVideoChunkRaw(c.d,c.key?'key':'delta',c.t,Math.round(1e6/fps),first?{decoderConfig:first}:undefined);first=null;}
    if(A)await sound(mx,A,s.pcm,Math.round(nf/fps*48000));mx.finalize();
    const name=title(info.name).replace(/\s+/g,'-')+'-'+r.s+'.mp4',file=new File([mx.target.buffer],name,{type:'video/mp4'});
    const secs=Math.round((performance.now()-t0)/1000);rate=(performance.now()-t1)/1000/nf/W/H;store.set('rate',rate);await keep({name,title:title(info.name),line:`${W}×${H}, ${Math.round(nf/fps)} seconds, drawn in ${span(secs)}`,code:code(r),file,poster:face,at:Date.now(),silent:!A});window.__done={size:file.size,secs,frames:nf,mux:Vv.mux,snd:A&&A.mux};
    await films(true);
  }catch(x){if(x!==0)fail(x);}
  busy=false;halt=null;try{lock&&lock.release();}catch{}document.body.classList.remove('making');$('#make').textContent='Make film';refresh();
}
$('#make').onclick=()=>busy?(halt&&halt(),$('#said').textContent='Stopping'):film();

// ---------- finished films stay on this device
const db=()=>new Promise((y,x)=>{const q=indexedDB.open('two-shadows',1);q.onupgradeneeded=()=>q.result.createObjectStore('films',{keyPath:'at'});q.onsuccess=()=>y(q.result);q.onerror=()=>x(q.error);});
const mem=[];
async function keep(f){mem.unshift(f);try{const d=await db(),t=d.transaction('films','readwrite'),s=t.objectStore('films');s.put(f);const k=s.getAllKeys();k.onsuccess=()=>k.result.slice(0,-6).forEach(x=>s.delete(x));await new Promise((y,x)=>{t.oncomplete=y;t.onerror=x;t.onabort=x;});}catch(e){console.warn(e);}}
async function all(){let a=[];try{const d=await db();a=await new Promise((y,x)=>{const q=d.transaction('films').objectStore('films').getAll();q.onsuccess=()=>y(q.result);q.onerror=x;});}catch{}const s=new Set(a.map(f=>f.at));return [...a,...mem.filter(f=>!s.has(f.at))].sort((a,b)=>b.at-a.at);}
async function films(jump){const L=await all(),box=$('#films');$('#mineFilms').hidden=!L.length;box.replaceChildren(...L.map((f,i)=>{const c=el('article','film'),v=el('video');v.src=URL.createObjectURL(f.file);v.controls=true;v.playsInline=true;v.loop=true;v.preload='metadata';if(f.poster)v.poster=f.poster;const t=el('div'),h=el('h3','',''),p=el('p'),row=el('div','row');h.textContent=f.title;p.textContent=f.line+(f.silent?'. This browser could not add the sound':'');
    const save=el('button','go','Save video'),again=el('button','ghost','Use this recipe'),gone=el('button','ghost','Delete');
    save.onclick=async()=>{const a=()=>{const l=el('a');l.href=v.src;l.download=f.name;document.body.append(l);l.click();l.remove();};if(phone&&navigator.canShare&&navigator.canShare({files:[f.file]}))try{await navigator.share({files:[f.file]});}catch(x){if(x.name!=='AbortError')a();}else a();};
    again.onclick=()=>{const r=decode(f.code);if(r&&!busy){R=r;info=null;stopSong();refresh();scrollTo({top:0,behavior:'smooth'});}};
    gone.onclick=async()=>{if(gone.dataset.sure){const d=await db();d.transaction('films','readwrite').objectStore('films').delete(f.at);const k=mem.findIndex(m=>m.at===f.at);k>=0&&mem.splice(k,1);setTimeout(()=>films(),80);}else{gone.dataset.sure=1;gone.textContent='Delete for good?';}};
    row.append(save,again,gone);t.append(h,p,row);c.append(t,v);return c;}));if(jump)$('#mineFilms').scrollIntoView({behavior:'smooth',block:'start'});}

// ---------- buttons
$('#surprise').onclick=()=>{if(busy)return;const e=R.e;R=dream(e);info=null;chapter=0;stopSong();refresh();};
document.querySelectorAll('.land').forEach(b=>b.onclick=()=>{if(busy||b.dataset.to===R.e)return;R=dream(b.dataset.to);info=null;chapter=0;stopSong();refresh();});
$('#newWho').onclick=()=>change({g:1+rnd(99999998)});$('#allWho').onclick=()=>wall('g');
$('#newPlaces').onclick=()=>change({w:dream(R.e).w});$('#newSong').onclick=()=>change({s:1+rnd(999998)});
$('#raag').onchange=e=>change({a:+e.target.value});$('#taal').onchange=e=>change({b:+e.target.value});
$('#close').onclick=()=>$('#wall').close();
$('#link').onclick=async()=>{const u=location.href.split('#')[0]+'#'+code(R),b=$('#link');try{await navigator.clipboard.writeText(u);b.textContent='Link copied';}catch{b.textContent=u;}setTimeout(()=>b.textContent='Copy link to this film',2500);};
addEventListener('hashchange',()=>{const r=decode(location.hash);if(r&&code(r)!==code(R)&&!busy){R=r;info=null;refresh();}});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
films();refresh();
