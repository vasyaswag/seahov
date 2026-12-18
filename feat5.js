
/* ---------- Этап 7: настоящий голос, видеосообщения-квадратики ---------- */
P.video=P.video||'<rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10 5-3v10l-5-3z"/>';
P.flip=P.flip||'<path d="M4 8h13l-3-3M20 16H7l3 3"/>';
P.sq=P.sq||'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3"/>';
const MEDIA_OK=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)&&typeof MediaRecorder!=='undefined';
S.recMode=store.get('rmode','voice');
let AUD=null,recWarned=false,supClick=false;
function audPlay(x){audStop();if(!x.audio)return;const a=AUD=new Audio(x.audio);a.playbackRate=S.vsp;a.addEventListener('loadedmetadata',()=>{if(S.play&&AUD===a)try{a.currentTime=S.play.t}catch(e){}});a.play().catch(()=>{})}
function audSeek(){if(AUD&&S.play)try{AUD.currentTime=S.play.t}catch(e){}}
function audStop(){if(AUD){AUD.pause();AUD=null}}
const clean=o=>{Object.keys(o).forEach(k=>o[k]===undefined&&delete o[k]);return o};
const audC=()=>clean({deviceId:S.mic?{exact:S.mic}:undefined,noiseSuppression:S.ns,echoCancellation:S.ec,autoGainControl:S.agc});
const vidC=()=>clean({deviceId:S.cam?{exact:S.cam}:undefined,facingMode:S.cam?undefined:'user',width:{ideal:Math.round(S.vq*1.4)},height:{ideal:Math.round(S.vq*1.1)}});
const pickMime=l=>l.find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(e){return false}})||'';
async function getMedia(kind){
  const want=kind==='video'?{audio:audC(),video:vidC()}:{audio:audC()};
  try{return await navigator.mediaDevices.getUserMedia(want)}
  catch(e){if(e&&e.name==='OverconstrainedError'){S.cam='';S.mic='';return await navigator.mediaDevices.getUserMedia(kind==='video'?{audio:true,video:true}:{audio:true})}throw e}
}
function toggleRecMode(){
  S.recMode=S.recMode==='video'?'voice':'video';store.set('rmode',S.recMode);Snd.play('tap');
  const m=$('#snd .mic');if(m){m.innerHTML=I(S.recMode==='video'?'video':'mic');if(S.anim&&!reduce)m.animate([{transform:'rotateY(90deg) scale(.6)'},{transform:'none'}],{duration:D(380),easing:EASE})}
  toast(S.recMode==='video'?'Видеосообщение: выберите камеру и нажмите «Записать» или удерживайте кнопку':'Голосовое: удерживайте кнопку для записи');if(S.recMode==='video')preOpen();else preHide(true);
}
function recBegin(kind,o){
  if(S.rec||!$('.box'))return;kind=kind||S.recMode;o=o||{};
  const r=S.rec={t0:Date.now(),kind,hold:!!o.hold,locked:!o.hold,peaks:[],lv:0};Snd.play('rec');
  const box=$('.box');box.classList.add('rec');box.classList.toggle('lock',r.locked);syncSnd();
  const tm=$('.rtm');tm.textContent='0:00';
  const rb=$('.recbar');let h=$('.rhint',rb);if(!h){h=document.createElement('span');h.className='rhint';rb.insertBefore(h,$('.rcx',rb))}
  h.textContent=r.hold?'‹ отмена · ↑ закрепить':'запись закреплена';
  r.iv=setInterval(()=>{const s=(Date.now()-r.t0)/1000;tm.textContent=mmss(s);const vt=$('.vrec .vt');if(vt)vt.textContent=mmss(s);if(s>=(kind==='video'?S.vmax:300)){recEnd(true)}},250);
  if(kind==='video')vrecShow(r);
  recMedia(r);
}
async function recMedia(r){
  try{if(!MEDIA_OK)throw new Error('nomedia');if(r.kind==='video'&&PRE&&PRE.stream){r.stream=PRE.stream;PRE=null;try{const as=await navigator.mediaDevices.getUserMedia({audio:audC()});as.getAudioTracks().forEach(t=>r.stream.addTrack(t))}catch(e){}}else r.stream=await getMedia(r.kind)}
  catch(e){r.demo=true;if(!recWarned){recWarned=true;toast(e&&e.name==='NotAllowedError'?'Нет доступа к '+(r.kind==='video'?'камере и микрофону':'микрофону')+'. Работает демо-режим.':(window.isSecureContext===false?'Запись работает только при открытии по HTTPS или localhost. Работает демо-режим.':'Камера или микрофон недоступны. Работает демо-режим.'))}}
  if(S.rec!==r){recCleanup(r);return}
  const rw=$$('.recbar .rw i');
  if(r.stream&&r.stream.getAudioTracks().length){
    try{r.ctx=new(window.AudioContext||window.webkitAudioContext)();const src=r.ctx.createMediaStreamSource(new MediaStream(r.stream.getAudioTracks()));r.an=r.ctx.createAnalyser();r.an.fftSize=512;src.connect(r.an)}catch(e){}
  }
  const buf=new Uint8Array(512);
  r.lvIv=setInterval(()=>{
    let v;if(r.an){r.an.getByteTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i++){const d=(buf[i]-128)/128;s+=d*d}v=Math.min(1,Math.sqrt(s/buf.length)*3.2)}else v=.25+.5*Math.abs(Math.sin(Date.now()/280))*Math.random();
    r.lv=v;r.peaks.push(v);rw.forEach((el,i)=>{const nv=rw[i+1]?rw[i+1].style.getPropertyValue('--h'):Math.round(14+v*86)+'%';el.style.setProperty('--h',nv||'20%')});
  },100);
  if(r.kind==='video')camStart(r);else audioRec(r);
}
function audioRec(r){
  if(!r.stream)return;
  const mime=pickMime(['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg']);
  try{r.mr=new MediaRecorder(new MediaStream(r.stream.getAudioTracks()),mime?{mimeType:mime}:undefined)}catch(e){return}
  r.chunks=[];r.mr.ondataavailable=e=>e.data&&e.data.size&&r.chunks.push(e.data);r.mr.start(250);
}
/* --- видео: кадр вырезается в квадрат на canvas, так камеру можно менять прямо во время записи --- */
function vrecShow(r){
  const cmp=$('.cmp');if(!cmp)return;$('.vrec',cmp)&&$('.vrec',cmp).remove();
  const el=document.createElement('div');el.className='vrec'+(r.locked?' lock':'');
  el.innerHTML=`<div class="vq"><video muted playsinline></video><i class="rd"></i><span class="vt">0:00</span><button class="vfl" data-vflip aria-label="Сменить камеру">${I('flip')}</button><div class="vsh"></div></div>
  <button class="vcam" data-vdev><span>Камера</span></button><div class="vhint">Нажмите на кадр или клавишу C — сменить ракурс</div>`;
  cmp.appendChild(el);r.vel=el;
  if(S.anim&&!reduce)el.animate([{opacity:0,transform:'translateY(16px) scale(.9)'},{opacity:1,transform:'none'}],{duration:D(380),easing:'cubic-bezier(.2,1.3,.4,1)'});
}
const hideVrec=()=>{const v=$('.cmp .vrec');if(v){if(S.anim&&!reduce){v.classList.add('out');setTimeout(()=>v.remove(),D(260))}else v.remove()}};
async function camLabel(r){
  const b=$('.vrec .vcam span');if(!b)return;
  if(r.demo){b.textContent='Демо-камера';return}
  try{const ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');r.devs=ds;const i=ds.findIndex(d=>d.deviceId===r.vdev);b.textContent=(ds.length>1?`${Math.max(0,i)+1}/${ds.length} · `:'')+(ds[Math.max(0,i)]&&ds[Math.max(0,i)].label||'Камера').replace(/\(.*?\)/g,'').trim().slice(0,26)}catch(e){b.textContent='Камера'}
}
function camStart(r){
  const size=S.vq,cv=document.createElement('canvas');cv.width=cv.height=size;const g=cv.getContext('2d');r.cv=cv;
  const vid=$('.vrec video');r.vid=vid;
  if(r.stream){const vt=r.stream.getVideoTracks()[0];if(vt){r.vdev=vt.getSettings().deviceId;vid.srcObject=new MediaStream([vt]);vid.play().catch(()=>{})}}
  const t0=Date.now();
  const mirrored=()=>S.mirror&&!/back|rear|environment|задн/i.test((r.vlabel||''));
  vid&&(vid.style.transform=r.demo?'none':'scaleX(-1)');
  r.draw=setInterval(()=>{
    if(r.demo||!r.stream){const t=(Date.now()-t0)/1000,gr=g.createLinearGradient(0,0,size,size);gr.addColorStop(0,`hsl(${(t*30)%360},70%,55%)`);gr.addColorStop(1,`hsl(${(t*30+80)%360},70%,45%)`);g.fillStyle=gr;g.fillRect(0,0,size,size);
      g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(size/2+Math.sin(t*2)*size*.12,size/2.2,size*.2,0,7);g.fill();g.fillRect(size*.25,size*.62,size*.5,size*.4);g.fillStyle='rgba(0,0,0,.35)';g.font=`bold ${size*.07}px sans-serif`;g.textAlign='center';g.fillText('демо-камера · '+mmss(t),size/2,size*.94);return}
    if(vid.readyState<2)return;const w=vid.videoWidth,h=vid.videoHeight,s=Math.min(w,h);g.save();if(S.mirror){g.translate(size,0);g.scale(-1,1)}g.drawImage(vid,(w-s)/2,(h-s)/2,s,s,0,0,size,size);g.restore();
  },33);
  const out=cv.captureStream(30);if(r.stream)r.stream.getAudioTracks().forEach(t=>out.addTrack(t));
  const mime=pickMime(['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4']);
  try{r.mr=new MediaRecorder(out,mime?{mimeType:mime,videoBitsPerSecond:S.vq>=720?2.5e6:1.2e6}:undefined);r.chunks=[];r.mr.ondataavailable=e=>e.data&&e.data.size&&r.chunks.push(e.data);r.mr.start(250)}catch(e){r.mr=null}
  if(r.demo){const v=$('.vrec .vq');if(v){const pv=document.createElement('canvas');pv.width=pv.height=240;pv.className='demo';v.insertBefore(pv,v.firstChild);const pg=pv.getContext('2d');r.pv=setInterval(()=>pg.drawImage(cv,0,0,240,240),66);vid&&(vid.style.display='none')}}
  camLabel(r);
}
async function camSwitch(id){
  const r=S.rec;if(!r||r.kind!=='video'||r.demo||!r.stream){toast('В демо-режиме камера одна');return}
  try{
    const ns=await navigator.mediaDevices.getUserMedia({video:{deviceId:{exact:id},width:{ideal:S.vq*1.4},height:{ideal:S.vq*1.1}}});
    if(S.rec!==r){ns.getTracks().forEach(t=>t.stop());return}
    r.stream.getVideoTracks().forEach(t=>{t.stop();r.stream.removeTrack(t)});const t=ns.getVideoTracks()[0];r.stream.addTrack(t);r.vdev=t.getSettings().deviceId||id;r.vlabel=t.label;
    r.vid.srcObject=new MediaStream([t]);r.vid.style.transform=S.mirror?'scaleX(-1)':'none';r.vid.play().catch(()=>{});
    const q=$('.vrec .vq');if(q&&S.anim&&!reduce)q.animate([{transform:'rotateY(90deg)'},{transform:'none'}],{duration:D(420),easing:EASE});
    Snd.play('pop');camLabel(r);
  }catch(e){toast('Не удалось переключить камеру')}
}
async function camFlip(){
  const r=S.rec;if(!r||r.kind!=='video')return;
  if(r.demo){toast('В демо-режиме камера одна');return}
  const ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');
  if(ds.length>1){const i=ds.findIndex(d=>d.deviceId===r.vdev);camSwitch(ds[(i+1)%ds.length].deviceId);return}
  try{const cur=r.stream.getVideoTracks()[0].getSettings().facingMode||'user';const ns=await navigator.mediaDevices.getUserMedia({video:{facingMode:cur==='user'?'environment':'user'}});
    r.stream.getVideoTracks().forEach(t=>{t.stop();r.stream.removeTrack(t)});const t=ns.getVideoTracks()[0];r.stream.addTrack(t);r.vid.srcObject=new MediaStream([t]);Snd.play('pop');camLabel(r)}
  catch(e){toast('Другой камеры нет')}
}
async function camMenu(e){
  const r=S.rec;if(!r||r.demo)return;const ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');if(!ds.length)return;
  const b=e.target.closest('[data-vdev]').getBoundingClientRect();
  showMenu(ds.map((d,i)=>({i:'sq',t:(d.label||'Камера '+(i+1)).replace(/\(.*?\)/g,'').trim(),run:()=>camSwitch(d.deviceId)})),b.left,b.top-ds.length*44-14);
}
function recCleanup(r){
  clearInterval(r.iv);clearInterval(r.lvIv);clearInterval(r.draw);clearInterval(r.pv);
  try{r.stream&&r.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{r.ctx&&r.ctx.close()}catch(e){}
}
function recEnd(sendIt,silent){
  const r=S.rec;if(!r)return;clearInterval(r.iv);S.rec=null;const d=Math.max(1,Math.round((Date.now()-r.t0)/1000));
  const box=$('.box');box&&box.classList.remove('rec','lock');syncSnd();hideVrec();
  const done=()=>{
    const peaks=r.peaks||[];recCleanup(r);
    if(!sendIt){if(!silent)Snd.play('del');return}
    const type=r.mr&&r.mr.mimeType||(r.kind==='video'?'video/webm':'audio/webm'),blob=r.chunks&&r.chunks.length?new Blob(r.chunks,{type}):null;
    if(r.kind==='video'){if(blob)send('',{vid:{url:URL.createObjectURL(blob),d},x:''});else toast('Не удалось записать видео');return}
    if(blob){const n=34,w=Array.from({length:n},(_,i)=>{const a=Math.floor(i*peaks.length/n),b=Math.max(a+1,Math.floor((i+1)*peaks.length/n));let m=0;for(let k=a;k<b&&k<peaks.length;k++)m=Math.max(m,peaks[k]);return Math.round(20+Math.min(1,m*1.2)*80)});send('',{voice:d,x:'',audio:URL.createObjectURL(blob),wave:w})}
    else send('',{voice:d,x:''});
  };
  if(r.mr&&r.mr.state!=='inactive'){r.mr.onstop=done;try{r.mr.stop()}catch(e){done()}}else done();
}
/* --- жесты: удерживать — писать, влево — отмена, вверх — закрепить --- */
let H=null;
$('#main').addEventListener('pointerdown',e=>{
  const b=e.target.closest('#snd');if(!b||e.button||S.rec)return;const i=$('#inp');if(i&&i.value.trim())return;
  try{b.setPointerCapture(e.pointerId)}catch(er){}H={x:e.clientX,y:e.clientY,id:e.pointerId,on:false,t:setTimeout(()=>{if(!H)return;H.on=true;recBegin(S.recMode,{hold:true});try{b.setPointerCapture(H.id)}catch(er){}},230)};
});
$('#main').addEventListener('pointermove',e=>{
  if(!H||!H.on||!S.rec||S.rec.locked)return;const dx=e.clientX-H.x,dy=e.clientY-H.y;
  const box=$('.box');box&&box.style.setProperty('--dx',Math.min(0,dx)+'px');
  if(dx<-90){recEnd(false);H.on=false;H.done=true;toast('Запись отменена')}
  else if(dy<-70){S.rec.locked=true;box&&box.classList.add('lock');const h=$('.rhint');h&&(h.textContent='запись закреплена');const v=$('.vrec');v&&v.classList.add('lock');Snd.play('pop')}
});
const upH=()=>{
  if(!H)return;clearTimeout(H.t);const h=H;H=null;if(!h.on&&!h.done)return;
  supClick=true;setTimeout(()=>{supClick=false},120);
  const box=$('.box');box&&box.style.removeProperty('--dx');
  if(h.done||!S.rec||S.rec.locked)return;
  if(Date.now()-S.rec.t0<700){recEnd(false,true);toast('Слишком коротко. Удерживайте кнопку')}else recEnd(true);
};
$('#main').addEventListener('pointerup',upH);$('#main').addEventListener('pointercancel',()=>{if(H&&H.on&&S.rec&&!S.rec.locked){S.rec.locked=true;const bx=$('.box');bx&&bx.classList.add('lock');const hh=$('.rhint');hh&&(hh.textContent='запись закреплена');const vv=$('.vrec');vv&&vv.classList.add('lock')}else if(H&&!H.on){clearTimeout(H.t);H=null}});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#snd'))e.preventDefault()});
document.addEventListener('click',e=>{if(supClick&&e.target.closest('#snd')){supClick=false;e.stopImmediatePropagation();e.preventDefault()}},true);
document.addEventListener('keydown',e=>{if(S.rec&&S.rec.kind==='video'&&(e.key==='c'||e.key==='с'||e.key==='C')&&!e.ctrlKey&&!e.metaKey&&document.activeElement!==$('#inp')){camFlip()}});
$('#main').addEventListener('click',e=>{
  if(e.target.closest('[data-vflip]')||e.target.closest('.vrec .vq')&&!e.target.closest('button')){camFlip();return}
  if(e.target.closest('[data-vdev]')){camMenu(e);return}
  const sq=e.target.closest('.vsq');if(sq)vidPlay(sq);
});

/* --- пузыри с видео-квадратиками --- */
function vidHTML(x){
  const v=x.vid,k=v.k&&isImg(v.k)?imgSrc(v.k):'';
  return`<div class="vsq" data-vid="${x.uid}" style="--p:0">${v.url?`<video src="${v.url}#t=0.1" muted loop playsinline preload="auto" ${S.vauto?'autoplay':''}></video>`:`<div class="vfake" style="background-image:url(${k})"></div>`}<span class="vtm">${mmss(v.d)}</span><button class="vpl" tabindex="-1" aria-label="Воспроизвести">${I('play')}</button><i class="vpr"></i></div>`;
}
let VPL=null;
function vidStop(){
  if(!VPL)return;const {el,v,iv}=VPL;VPL=null;clearInterval(iv);el.classList.remove('on');el.style.setProperty('--p',0);
  const c=chatById(S.active),x=c&&c.msgs.find(m=>m.uid==el.dataset.vid);
  if(v){v.muted=true;v.loop=true;v.currentTime=0;if(S.vauto)v.play().catch(()=>{});else v.pause()}
  const t=$('.vtm',el);if(t&&x)t.textContent=mmss(x.vid.d);
}
function vidPlay(el){
  const c=chatById(S.active),x=c&&c.msgs.find(m=>m.uid==el.dataset.vid);if(!x)return;
  if(VPL&&VPL.el===el){vidStop();Snd.play('stop');return}vidStop();Snd.play('play');
  const v=$('video',el),tm=$('.vtm',el);el.classList.add('on');
  if(v){v.muted=false;v.loop=false;v.currentTime=0;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})});
    v.ontimeupdate=()=>{el.style.setProperty('--p',v.duration&&isFinite(v.duration)?v.currentTime/v.duration:v.currentTime/x.vid.d);tm.textContent=mmss(Math.max(0,x.vid.d-v.currentTime))};
    v.onended=()=>{if(VPL&&VPL.el===el)vidStop()};VPL={el,v}}
  else{const t0=Date.now();VPL={el,iv:setInterval(()=>{const t=(Date.now()-t0)/1000;el.style.setProperty('--p',t/x.vid.d);tm.textContent=mmss(Math.max(0,x.vid.d-t));if(t>=x.vid.d)vidStop()},100)}}
}
/* входящие видеосообщения от контактов (демо-запись: аватар с движением) */
const mkAmb=(who,text)=>text==='@@vid'?{f:who,out:false,x:'',st:'read',vid:{d:6+Math.floor(Math.random()*20),k:AVA[who]}}:{f:who,out:false,x:text,st:'read'};
['alina','mama','yar'].forEach(id=>{AMBIENT[id]&&AMBIENT[id].push([id==='mama'||id==='alina'||id==='yar'?id:'alina','@@vid'])});
/* --- предпросмотр кружка до записи --- */
let PRE=null;
const preDev=async()=>{try{return(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput')}catch(e){return[]}};
const preName=(d,i)=>String((d&&d.label)||'Камера '+(i+1)).split('(')[0].trim().slice(0,26);
function preHide(stop){const el=$('.cmp .vrec.pre');if(el){if(S.anim&&!reduce&&!stop){el.classList.add('out');setTimeout(()=>el.remove(),D(220))}else el.remove()}if(stop&&PRE){try{PRE.stream&&PRE.stream.getTracks().forEach(t=>t.stop())}catch(e){}PRE=null}}
async function preLabel(){const b=$('.vrec.pre .vcam span');if(!b||!PRE||!PRE.stream)return;const ds=await preDev(),t=PRE.stream.getVideoTracks()[0],id=t&&t.getSettings().deviceId,i=Math.max(0,ds.findIndex(d=>d.deviceId===id));b.textContent=(ds.length>1?(i+1)+'/'+ds.length+' · ':'')+preName(ds[i],i)}
async function preOpen(){
  if(!MEDIA_OK||S.rec||PRE||S.recMode!=='video'||!$('.cmp'))return;
  const p=PRE={stream:null},el=document.createElement('div');el.className='vrec pre';
  el.innerHTML=`<div class="vq"><video muted playsinline></video><button class="vfl" data-pflip aria-label="Сменить камеру">${I('flip')}</button><div class="vsh"></div></div><button class="vcam" data-pdev><span>Камера…</span></button><div class="vhint">Выберите камеру, затем нажмите «Записать» или удерживайте кнопку</div><div style="display:flex;gap:10px;justify-content:center;margin-top:8px"><button class="btn" data-pgo>Записать</button><button class="btn" style="background:rgba(128,128,128,.25);color:inherit" data-pclose>Закрыть</button></div>`;
  $('.cmp').appendChild(el);if(S.anim&&!reduce)el.animate([{opacity:0,transform:'translateY(16px) scale(.9)'},{opacity:1,transform:'none'}],{duration:D(320),easing:'cubic-bezier(.2,1.3,.4,1)'});
  try{let s;try{s=await navigator.mediaDevices.getUserMedia({video:vidC(),audio:false})}catch(e){if(e&&e.name==='NotAllowedError')throw e;s=await navigator.mediaDevices.getUserMedia({video:true,audio:false})}
    if(PRE!==p){s.getTracks().forEach(t=>t.stop());return}p.stream=s;const v=$('video',el);v.srcObject=s;const tr=s.getVideoTracks()[0];v.style.transform=S.mirror&&!/back|rear|environment|задн/i.test(tr&&tr.label||'')?'scaleX(-1)':'none';v.play().catch(()=>{});preLabel()}
  catch(e){preHide(true);toast(e&&e.name==='NotAllowedError'?'Нет доступа к камере':'Камера недоступна')}
}
async function preSwitch(c){const p=PRE;if(!p||!p.stream)return;try{p.stream.getTracks().forEach(t=>t.stop());p.stream=null;let ns;try{ns=await navigator.mediaDevices.getUserMedia({video:c,audio:false})}catch(e1){let bk=null;try{bk=await navigator.mediaDevices.getUserMedia({video:vidC(),audio:false})}catch(e2){}if(PRE===p&&bk){p.stream=bk;const vv=$('.vrec.pre video');if(vv){vv.srcObject=bk;vv.play().catch(()=>{})}}else if(bk)bk.getTracks().forEach(t=>t.stop());throw e1}if(PRE!==p){ns.getTracks().forEach(t=>t.stop());return}p.stream=ns;const t=ns.getVideoTracks()[0],v=$('.vrec.pre video');if(v){v.srcObject=ns;v.style.transform=S.mirror&&!/back|rear|environment|задн/i.test(t.label||'')?'scaleX(-1)':'none';v.play().catch(()=>{})}const id=t.getSettings().deviceId;if(id){S.cam=id;savePrefs()}Snd.play('pop');const q=$('.vrec.pre .vq');if(q&&S.anim&&!reduce)q.animate([{transform:'rotateY(90deg)'},{transform:'none'}],{duration:D(380),easing:EASE});preLabel()}catch(e){toast('Не удалось переключить камеру')}}
async function preCams(t){const ds=await preDev();
  if(t.hasAttribute('data-pflip')){if(ds.length>1){const cur=PRE&&PRE.stream&&PRE.stream.getVideoTracks()[0],id=cur&&cur.getSettings().deviceId,i=ds.findIndex(d=>d.deviceId===id);preSwitch({deviceId:{exact:ds[(i+1)%ds.length].deviceId}})}else{const cur=PRE&&PRE.stream&&PRE.stream.getVideoTracks()[0],f=cur&&cur.getSettings().facingMode;preSwitch({facingMode:f==='environment'?'user':'environment'})}return}
  if(!ds.length)return;const b=t.getBoundingClientRect();showMenu(ds.map((d,i)=>({i:'sq',t:preName(d,i),run:()=>preSwitch({deviceId:{exact:d.deviceId}})})),b.left,b.top-ds.length*44-14)}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pflip],[data-pdev],[data-pgo],[data-pclose]');if(!t)return;e.stopPropagation();
  if(t.hasAttribute('data-pclose'))preHide(true);else if(t.hasAttribute('data-pgo')){if(PRE&&PRE.stream)recBegin('video',{hold:false});else toast('Камера ещё запускается')}else preCams(t)},true);
setInterval(()=>{if(PRE&&!$('.cmp .vrec.pre'))preHide(true)},1000);
Object.assign(window.__ORBIT||{},{recBegin,recEnd,toggleRecMode,mkAmb});
