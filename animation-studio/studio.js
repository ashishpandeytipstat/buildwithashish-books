const el=id=>document.getElementById(id),cv=el('stage'),ctx=cv.getContext('2d'),names=['Kabir','Lina'],presets=[[29,48,93,6,43,100],[5,38,94,36,42,90],[28,57,72,23,61,65],[10,42,100,10,42,100]]
let f=0,images=[],playing=false,ready=false,recording=false,start,handle
const inputs=[]
names.forEach((name,i)=>{
 const div=document.createElement('div')
 div.className='panel '+name.toLowerCase()
 div.innerHTML='<h3>'+name+'</h3>'
 ;[['Delay',0,52],['Duration',15,68],['Range',35,100]].forEach(([lab,min,max],j)=>{
 const id='knob'+inputs.length
 div.insertAdjacentHTML('beforeend','<label for="'+id+'">'+lab+' <output id="'+id+'v"></output></label><input id="'+id+'" type="range" min="'+min+'" max="'+max+'">')
 const x=div.lastChild;inputs.push(x)
 x.oninput=()=>{el('preset').selectedIndex=4;labels();if(!playing)draw(+inputs[3*i].value+Math.round(inputs[3*i+1].value*.74))}
 })
 el('panels').appendChild(div)
 el('bars').insertAdjacentHTML('beforeend','<div>'+name+['Lid','Cheek','Smile'].map((s,j)=>'<i title="'+s+'"><b id="b'+i+j+'"></b></i>').join('')+'Lid · Cheek · Smile</div>')
})
function labels(){
 for(let i of [0,3]){inputs[i+1].max=Math.min(68,95-Number(inputs[i].value))}
 inputs.forEach((x,j)=>el(x.id+'v').value=x.value+(j%3===2?'%':' f'))
}
function draw(frame){
 f=Math.min(95,Math.max(0,frame));el('timeline').value=f;el('time').value=String(f+1).padStart(2,'0')+' / 96   ·   24 fps'
 if(!ready)return
 names.forEach((name,i)=>{
 const [delay,duration,range]=inputs.slice(3*i,3*i+3).map(x=>+x.value)
 const data=curves[name.toLowerCase()],n=Math.round((data.length-1)*Math.min(1,Math.max(0,(f-delay)/duration))*range/100)
 ctx.drawImage(images[i][n],624*i,0)
 data[n].forEach((v,j)=>el('b'+i+j).style.width=100*v+'%')
 })
 ctx.fillStyle='#101717';ctx.fillRect(622,0,4,522)
}
function pause(){playing=false;cancelAnimationFrame(handle);el('play').textContent='Play'}
function play(){
 pause();if(!ready)return
 playing=true;el('play').textContent='Pause'
 const speed=recording?1:+el('rate').value
 start=performance.now()-((f===95?0:f)*1000/(24*speed))
 function tick(t){
 const n=Math.max(0,Math.floor((t-start)*.024*speed));draw(n)
 if(n>=96){pause();if(recording)recording.stop();return}
 handle=requestAnimationFrame(tick)}
 handle=requestAnimationFrame(tick)
}
function preset(i){pause();inputs.forEach((x,j)=>{if(j%3===1)x.max=68;x.value=presets[i][j]});labels();draw(0);el('preset').selectedIndex=i}
el('preset').onchange=()=>{preset(el('preset').selectedIndex);play()}
el('play').onclick=()=>playing?pause():play()
el('rate').onchange=()=>{if(playing)play()}
el('timeline').oninput=e=>{pause();draw(+e.target.value)}
el('prev').onclick=()=>{pause();draw(f-1)}
el('next').onclick=()=>{pause();draw(f+1)}
el('reset').onclick=()=>preset(0)
function download(blob,suffix){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='My performance.'+suffix;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
el('save').onclick=()=>download(new Blob([JSON.stringify({fps:24,frames:96,actors:names.map((name,i)=>{const [delayFrames,durationFrames,rangePercent]=inputs.slice(i*3,i*3+3).map(x=>+x.value);return {name,delayFrames,durationFrames,rangePercent}})},null,2)],{type:'application/json'}),'json')
const mime=location.protocol!=='file:'&&window.MediaRecorder&&cv.captureStream&&['video/webm;codecs=vp8','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m))
function lock(v){document.querySelectorAll('button,select,input').forEach(x=>x.disabled=v)}
el('record').onclick=()=>{
 pause();draw(0);let stream=cv.captureStream(24),chunks=[]
 try{
 recording=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5000000});lock(true)
 el('status').textContent='Recording at 24 fps. Keep this tab visible.'
 recording.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 recording.onstop=()=>{stream.getTracks().forEach(t=>t.stop());lock(false);recording=false;download(new Blob(chunks,{type:mime}),mime.includes('webm')?'webm':'mp4');el('status').textContent='Take saved.'}
 recording.start();play()
 }catch(e){lock(false);recording=false;stream.getTracks().forEach(t=>t.stop());el('status').textContent='Video export unavailable. Save the timing instead.'}
}
const vid=document.querySelector('video')
vid.onplay=()=>{if(!recording)pause()}
document.querySelectorAll('.jump').forEach(x=>x.onclick=()=>{const seek=()=>vid.currentTime=+x.dataset.t;if(vid.readyState)seek();else vid.addEventListener('loadedmetadata',seek,{once:true});vid.play()})
preset(0)
images=names.map(name=>curves[name.toLowerCase()].map((_,j)=>{let a=new Image();a.src=name.toLowerCase()+j+'.webp';return a}))
Promise.all(images.flat().map(a=>a.decode())).then(()=>{
 ready=true;draw(0);el('play').disabled=false;el('record').disabled=!mime
 el('status').textContent=mime?'Press Play to see the exchange.':'Use Save timing to keep your take.'
}).catch(()=>el('status').textContent='Could not load the portraits. Please reload the page.')
