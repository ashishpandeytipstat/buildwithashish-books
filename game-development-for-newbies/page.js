(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* price and checkout */
const inr=n=>'₹'+n.toLocaleString('en-IN');
$$('[data-price],[data-base]').forEach(e=>e.textContent=inr(PRICE_INR));
$$('[data-buy]').forEach(b=>b.addEventListener('click',()=>{
  if(CHECKOUT_URL){const a=document.createElement('a');a.href=CHECKOUT_URL;a.target='_blank';a.rel='noopener';a.click();return}
  const n=b.parentElement.parentElement.querySelector('[data-notice]')||$('[data-notice]');n.textContent='Checkout opens here once payments are set up.';
}));
/* the game: same rules as Mango Catch in the starter kit */
const S={round:45,w:112,acc:5200,max:780,fr:9,v0:260,v1:820,g0:.95,g1:.32,stone:.2,pen:3,combo:5};
const c=$('#game'),g=c.getContext('2d'),hg=$('#hg');let G,run=0,raf=0,last=0,keys={},touch=null,bits=[],shake=0,pop=0,sq=0,look=1,ac=null,best=0;
const reset=()=>{G={t:0,x:360,vx:0,score:0,combo:0,next:.3,items:[],over:false};bits=[];look=0};
const beep=(f,d,type='sine',v=.1)=>{if(!ac||look<3)return;const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f*(type==='sine'?1.6:.5),n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(a).connect(ac.destination);o.start();o.stop(n+d)};
function step(dt){if(G.over)return;const k=Math.min(1,G.t/S.round);G.t+=dt;
  let dir=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);if(!dir&&touch!==null){const d=touch-(G.x+G.vx*.05);dir=Math.abs(d)<14?0:Math.sign(d)}
  G.vx+=dir*S.acc*dt;if(!dir)G.vx-=G.vx*Math.min(1,S.fr*dt);G.vx=Math.max(-S.max,Math.min(S.max,G.vx));G.x+=G.vx*dt;const h=S.w/2;if(G.x<h){G.x=h;G.vx=0}if(G.x>720-h){G.x=720-h;G.vx=0}
  if((G.next-=dt)<=0){G.next=S.g0+(S.g1-S.g0)*k;G.items.push({x:60+Math.random()*600,y:150,st:G.t>3&&Math.random()<S.stone,v:S.v0+(S.v1-S.v0)*k,s:Math.random()*6})}
  for(const i of G.items){i.y+=i.v*dt;if(i.y>820&&i.y<868&&Math.abs(i.x-G.x)<h+8){i.gone=1;
      if(i.st){G.score=Math.max(0,G.score-S.pen);G.combo=0;if(look>2){shake=1;bits.push({x:i.x,y:800,vx:0,vy:-90,l:.9,t:'-'+S.pen});beep(150,.3,'square')}}
      else{G.combo++;const a=1+Math.floor(G.combo/S.combo);G.score+=a;if(look>2){sq=pop=1;beep(520+Math.min(G.combo,20)*24,.12);for(let k=0;k<12;k++)bits.push({x:i.x,y:830,vx:(Math.random()-.5)*420,vy:-Math.random()*420,l:.6,f:['#ffb020','#ffe27a','#5c9a45'][k%3]});bits.push({x:i.x,y:800,vx:0,vy:-110,l:.8,t:'+'+a})}}}
    else if(i.y>940){i.gone=1;if(!i.st){G.combo=0;beep(220,.15,'triangle',.05)}}}
  G.items=G.items.filter(i=>!i.gone);if(G.t>=S.round){G.over=true;best=Math.max(best,G.score);$('#again').hidden=$('#stagebuy').hidden=false}}
const R=(x,y,w,h,f,r=0)=>{g.fillStyle=f;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()},B=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()},T=(s,x,y,z,f='#fff')=>{g.fillStyle=f;g.textAlign='center';g.font=`800 ${z}px "Bricolage Grotesque",sans-serif`;g.fillText(s,x,y)};
function mango(x,y,a){g.save();g.translate(x,y);g.rotate(a);const f=g.createRadialGradient(-8,-10,3,0,0,34);f.addColorStop(0,'#ffe27a');f.addColorStop(.55,'#ffb020');f.addColorStop(1,'#e8662a');g.fillStyle=f;g.beginPath();g.moveTo(-4,-26);g.bezierCurveTo(26,-30,32,8,12,26);g.bezierCurveTo(0,36,-26,24,-26,0);g.bezierCurveTo(-26,-16,-18,-24,-4,-26);g.fill();g.fillStyle='#3f8f3a';g.beginPath();g.ellipse(8,-31,14,6,.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(-10,-10,5,9,.5,0,7);g.fill();g.restore()}
function stone(x,y,a){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#5b6472';g.beginPath();[[-24,-6],[-12,-24],[12,-22],[25,-2],[16,20],[-12,22]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();g.fillStyle='#808b9b';g.beginPath();g.moveTo(-12,-24);g.lineTo(12,-22);g.lineTo(2,-4);g.lineTo(-24,-6);g.fill();g.restore()}
function grey(){R(0,0,720,960,'#b9bec6');R(0,880,720,80,'#8e949e');for(const i of G.items)i.st?R(i.x-22,i.y-22,44,44,'#555b66'):B(i.x,i.y,22,'#f4f5f7');R(G.x-S.w/2,835,S.w,44,'#30343c')}
function art(t){const s=g.createLinearGradient(0,0,0,960);s.addColorStop(0,'#ff9f5a');s.addColorStop(.5,'#ffd58a');s.addColorStop(1,'#ffeec4');g.fillStyle=s;g.fillRect(-20,-20,760,1000);B(560,420,74,'rgba(255,255,255,.35)');B(560,420,56,'#fff3c9');g.fillStyle='#e7a25c';g.beginPath();g.moveTo(0,690);g.quadraticCurveTo(180,560,380,680);g.quadraticCurveTo(560,600,720,690);g.lineTo(720,900);g.lineTo(0,900);g.fill();g.fillStyle='#c67f45';g.beginPath();g.moveTo(0,770);g.quadraticCurveTo(260,680,720,780);g.lineTo(720,900);g.lineTo(0,900);g.fill();R(-20,878,760,110,'#7c4a2b');R(-20,872,760,16,'#5c9a45');R(30,60,44,820,'#6b4428');R(646,60,44,820,'#6b4428');const w0=Math.sin(t*1.1)*5;for(const [x,y,r,f] of [[90,60,120,'#2f6f3a'],[260,40,130,'#38803f'],[450,34,130,'#2f6f3a'],[630,60,120,'#38803f'],[170,96,70,'#4b9a4c'],[360,92,78,'#4b9a4c'],[550,98,70,'#4b9a4c']])B(x+w0*(r/130),y,r,f);
  for(const i of G.items)i.st?stone(i.x,i.y,i.s+t*2):mango(i.x,i.y,Math.sin(i.s+t*3)*.35);const w=S.w,q=look>2?sq:0;g.save();g.translate(G.x,880);g.rotate(look>2?G.vx/780*.12:0);g.scale(1+q*.16,1-q*.2);g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(0,4,w*.56,10,0,0,7);g.fill();g.fillStyle='#b8743a';g.beginPath();g.moveTo(-w/2,-58);g.lineTo(w/2,-58);g.lineTo(w*.38,0);g.lineTo(-w*.38,0);g.fill();g.strokeStyle='#8d5426';g.lineWidth=4;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(k*w*.19,-56);g.lineTo(k*w*.15,-2);g.stroke()}for(const y of [-40,-22]){g.beginPath();g.moveTo(-w*.46,y);g.lineTo(w*.46,y);g.stroke()}R(-w/2-6,-68,w+12,16,'#d6924f',8);g.restore()}
const SAY=['','Grey boxes first.','Then art.','Then juice.'];
function frame(ms){raf=requestAnimationFrame(frame);const dt=Math.min(.033,(ms-last)/1000||0);last=ms;for(let k=0;k<2;k++)step(dt/2);
  const L=G.t<4?1:G.t<8?2:3;if(L!==look){look=L;$('#look').textContent=SAY[L];if(L>1)pop=1;G.wipe=0}G.wipe=Math.min(1,(G.wipe||0)+dt/.45);
  sq*=.86;pop*=.9;shake*=.88;g.save();if(shake>.02&&!calm)g.translate((Math.random()-.5)*26*shake,(Math.random()-.5)*26*shake);
  if(look===1)grey();else if(look===2&&G.wipe<1){grey();g.save();g.beginPath();g.arc(G.x,850,G.wipe*1050,0,7);g.clip();art(ms/1000);g.restore()}else art(ms/1000);
  for(const b of bits){b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(!b.t)b.vy+=900*dt;g.globalAlpha=Math.max(0,Math.min(1,b.l*2));b.t?T(b.t,b.x,b.y,42):B(b.x,b.y,6,b.f);g.globalAlpha=1}bits=bits.filter(b=>b.l>0);g.restore();
  R(24,24,150,64,'rgba(20,33,58,.75)',18);R(546,24,150,64,'rgba(20,33,58,.75)',18);T(G.score,99,70,40+pop*14);T(Math.ceil(S.round-G.t)+' s',621,68,34);
  if(G.combo>=S.combo)T('combo x'+(1+Math.floor(G.combo/S.combo)),360,72,34,'#ffe27a');
  if(G.over){R(70,300,580,330,'rgba(13,21,38,.92)',30);T('Score '+G.score,360,410,76,'#FFC83D');T('Best '+best,360,462,30);T('You build this game',360,535,32);T('in Chapter 4.',360,578,32);if(!bits.length&&G.done){cancelAnimationFrame(raf);raf=0}G.done=1}}
function go(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}reset();$('#again').hidden=$('#stagebuy').hidden=true;hg.classList.add('playing');last=performance.now();if(!raf)raf=requestAnimationFrame(frame);c.focus({preventScroll:true});run=1;const r=hg.getBoundingClientRect();if(r.top<0||innerWidth<821)hg.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}
$('#play').addEventListener('click',()=>{const L=$$('.sent i');if(calm||!L[0].animate)return go();
  L.forEach((e,i)=>{const m=e.parentElement.classList.contains('m');e.animate([{transform:'none',offset:0},{transform:`translate(${(i*37%60)-30}px,${innerHeight*1.1}px) rotate(${(i%2?1:-1)*(m?40:150+i*11%120)}deg)`}],{duration:620+(i*53%7)*38+(m?120:0),easing:'cubic-bezier(.5,-.12,.9,.6)',fill:'forwards'})});
  setTimeout(()=>{go();$$('.sent i').forEach(e=>e.getAnimations().forEach(a=>a.cancel()))},820)});
$('#again').addEventListener('click',go);$('#back').addEventListener('click',()=>{cancelAnimationFrame(raf);raf=0;run=0;keys={};hg.classList.remove('playing');$('#play').focus()});
addEventListener('keydown',e=>{if(!run||e.target.closest&&e.target.closest('dialog'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){keys[e.key]=1;e.preventDefault()}else if(e.key==='a'||e.key==='d')keys[e.key]=1;else if((e.key===' '||e.key==='Enter')&&G.over&&document.activeElement===c){e.preventDefault();go()}});
addEventListener('keyup',e=>keys[e.key]=0);
const at=e=>{const r=c.getBoundingClientRect();touch=(e.clientX-r.left)*720/r.width};
c.addEventListener('pointerdown',e=>{if(G.over)return go();c.setPointerCapture(e.pointerId);at(e)});c.addEventListener('pointermove',e=>{if(touch!==null)at(e)});['pointerup','pointercancel'].forEach(n=>c.addEventListener(n,()=>touch=null));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else if(!document.hidden&&run&&!raf&&!G.over){last=performance.now();raf=requestAnimationFrame(frame)}});
if(matchMedia('(pointer:coarse)').matches)$('#keys').textContent='Drag anywhere on the game.';
/* pages */
const dlg=$('#dlg');$$('[data-page]').forEach(b=>b.addEventListener('click',()=>{const i=b.querySelector('img'),d=dlg.querySelector('img');d.src=i.src;d.alt=i.alt;dlg.showModal()}));$('#dx').addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
/* videos play only while they are on screen */
const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting&&!calm){if(v.dataset.src&&!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}),{threshold:.35});$$('video').forEach(v=>io.observe(v));
const v=$('#reel'),snd=$('#sound');snd.addEventListener('click',()=>{v.muted=!v.muted;if(!v.muted){v.currentTime=0;v.play().catch(()=>{})}snd.setAttribute('aria-pressed',String(!v.muted));snd.textContent=v.muted?'Sound on':'Mute'});
$$('[data-lang]').forEach(b=>b.addEventListener('click',()=>{const l=b.dataset.lang;$$('[data-lang]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));v.poster='media/poster_'+l+'.jpg';v.querySelector('source').src='media/reel_'+l+'.mp4';const m=v.muted;v.load();v.muted=m;v.play().catch(()=>{})}));
const oh=()=>{const d=document.getElementById(location.hash.slice(1));if(d&&d.tagName==='DETAILS')d.open=true};addEventListener('hashchange',oh);oh();
})();
