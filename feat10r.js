/* ---------- T15: реальные аудио/видеозвонки по P2P (WebRTC; сигналинг через данные dc: cinv/cacc/cdec/cend/cofr/cans/cice) ---------- */
(function(){
if(!window.ORB||!ORB.n)return;
const {CONN,tx,iceList,p2pChat}=ORB.n;
const RT=()=>CALL&&CALL.real?CALL:null;
const isP2P=c=>!!c&&c.t==='user'&&typeof c.p==='string'&&c.p.indexOf('p_')===0;
const conn=c=>{const s=c&&CONN[c.p];return s&&s.dc&&s.dc.readyState==='open'?s:null};
const newId=()=>Math.random().toString(36).slice(2,10);
const sdpOk=s=>typeof s==='string'&&s.length>20&&s.length<30000;
const _sc=startCall,_cc=connectCall,_ec=endCall,_uc=updCall;
function mediaErr(e){const n=e&&e.name;toast((e&&e.message==='ctx')||!window.isSecureContext?'Звонки работают только по HTTPS или на localhost':n==='NotAllowedError'||n==='SecurityError'?'Нет доступа к микрофону или камере. Разрешите доступ в настройках браузера':n==='NotFoundError'||n==='OverconstrainedError'?'Микрофон или камера не найдены':'Не удалось включить микрофон или камеру')}
function media(video){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return Promise.reject(new Error('ctx'));
  const a={echoCancellation:S.ec!==false,noiseSuppression:S.ns!==false,autoGainControl:S.agc!==false};if(S.mic)a.deviceId={ideal:S.mic};
  const size={width:{ideal:960},height:{ideal:540},frameRate:{ideal:24,max:30}},v=video?(S.cam?{deviceId:{ideal:S.cam},...size}:{facingMode:'user',...size}):false;
  return navigator.mediaDevices.getUserMedia({audio:a,video:v});
}
function attachLocal(k){const el=$('.call:not(.out)'),cam=el&&$('.cself .cam',el);if(!cam||!k.ms)return;const vt=k.ms.getVideoTracks();if(!vt.length)return;let v=$('video',cam);if(v&&v.srcObject)return;if(!v){v=document.createElement('video');v.muted=true;v.autoplay=true;v.playsInline=true;cam.appendChild(v)}cam.classList.toggle('mir',S.mirror!==false);v.srcObject=new MediaStream(vt);v.play&&v.play().catch(()=>{})}
function attachRemote(k){const el=$('.call:not(.out)');if(!el||!k.rs)return;let a=$('.cla',el);if(!a){a=document.createElement('audio');a.className='cla';a.autoplay=true;el.appendChild(a)}if(a.srcObject!==k.rs){a.srcObject=k.rs;a.play&&a.play().catch(()=>{})}
  if(k.rs.getVideoTracks().length){let v=$('.crv',el);if(!v){v=document.createElement('video');v.className='crv';v.autoplay=true;v.playsInline=true;v.muted=true;const sh=$('.cshade',el);el.insertBefore(v,sh||null)}if(v.srcObject!==k.rs){v.srcObject=k.rs;v.play&&v.play().catch(()=>{})}el.dataset.rv='1'}}
function tune(pc){pc.getSenders().forEach(s=>{if(!s.track||s.track.kind!=='video'||!s.getParameters)return;const p=s.getParameters();if(!p.encodings||!p.encodings.length)return;p.encodings[0].maxBitrate=900000;p.degradationPreference='maintain-framerate';s.setParameters(p).catch(()=>{})})}
async function restart(k){const s=conn(k.c);if(!s||k.dir!=='out'||k.rst)return;k.rst=1;try{const o=await k.pc.createOffer({iceRestart:true});await k.pc.setLocalDescription(o);tx(s,{t:'cofr',cid:k.cid,sdp:o.sdp})}catch(e){}}
function ensurePc(k){
  if(k.pc)return k.pc;
  const pc=k.pc=new RTCPeerConnection({iceServers:iceList(),bundlePolicy:'max-bundle',iceCandidatePoolSize:2});
  k.ms.getTracks().forEach(t=>pc.addTrack(t,k.ms));
  pc.onicecandidate=e=>{if(e.candidate){const s=conn(k.c);if(s)tx(s,{t:'cice',cid:k.cid,c:e.candidate.toJSON()})}};
  pc.ontrack=e=>{try{if('jitterBufferTarget' in e.receiver)e.receiver.jitterBufferTarget=40}catch(er){}const s=e.streams&&e.streams[0];if(s)k.rs=s;else{k.rs=k.rs||new MediaStream();k.rs.addTrack(e.track)}attachRemote(k)};
  pc.onconnectionstatechange=()=>{if(CALL!==k)return;const s=pc.connectionState;
    if(s==='connected'){clearTimeout(k.dt);k.rst=0;tune(pc);if(k.st!=='live')_cc();attachRemote(k)}
    else if(s==='failed'||s==='disconnected'){clearTimeout(k.dt);
      k.dt=setTimeout(()=>{if(CALL!==k||pc.connectionState==='connected')return;restart(k);
        k.dt=setTimeout(()=>{if(CALL===k&&pc.connectionState!=='connected'){toast('Нет прямого соединения. Укажите TURN-сервер в «Аккаунт»');endCall('hang')}},12000)},s==='failed'?0:3000)}};
  return pc;
}
async function realCall(c,video){
  if(CALL){toast('Вы уже в звонке');return}
  const s=conn(c);if(!s){toast('Друг не в сети: позвонить можно, когда установлено соединение');return}
  let ms;try{ms=await media(video)}catch(e){mediaErr(e);return}
  if(CALL||!conn(c)){ms.getTracks().forEach(t=>t.stop());return}
  const id=newId();
  CALL={c,video:!!video,grp:false,dir:'out',st:'ring',mute:false,spk:false,mini:false,peers:[],tm:[],real:1,cid:id,ms,cq:[]};
  drawCall();ringStart();attachLocal(CALL);ensurePc(CALL);
  tx(conn(c),{t:'cinv',cid:id,v:video?1:0});
  CALL.tm.push(setTimeout(()=>{const k=CALL;if(k&&k.cid===id&&k.st==='ring')endCall('noans')},30000));
}
function onInvite(st,m,k){
  if(typeof m.cid!=='string'||m.cid.length>16)return;
  const c=p2pChat(k);
  if(S.callsWho==='none'||(S.blocked||[]).some(b=>b===k||b===c.id)){tx(st,{t:'cdec',cid:m.cid});return}
  if(CALL){tx(st,{t:'cdec',cid:m.cid,b:1});return}
  CALL={c,video:!!m.v,grp:false,dir:'in',st:'ring',mute:false,spk:false,mini:false,peers:[],tm:[],real:1,cid:m.cid,cq:[]};
  drawCall();ringStart();
  CALL.tm.push(setTimeout(()=>{const q=CALL;if(q&&q.cid===m.cid&&q.st==='ring')endCall('missin')},30000));
}
async function accept(k){
  if(k.acc)return;k.acc=1;
  let ms;try{ms=await media(k.video)}catch(e){mediaErr(e);if(CALL===k)endCall('hang');return}
  if(CALL!==k){ms.getTracks().forEach(t=>t.stop());return}
  k.ms=ms;clearInterval(k.ri);k.tm.forEach(clearTimeout);k.tm=[];k.st='conn';
  attachLocal(k);ensurePc(k);updCall();
  k.tm.push(setTimeout(()=>{if(CALL===k&&k.st!=='live'){toast('Не удалось соединиться');endCall('hang')}},30000));
  const s=conn(k.c);if(s)tx(s,{t:'cacc',cid:k.cid});else endCall('hang');
}
async function onAccepted(k){
  if(k.dir!=='out'||k.offered)return;k.offered=1;
  clearInterval(k.ri);k.tm.forEach(clearTimeout);k.tm=[];k.st='conn';updCall();
  const pc=ensurePc(k),o=await pc.createOffer();await pc.setLocalDescription(o);
  const s=conn(k.c);if(s)tx(s,{t:'cofr',cid:k.cid,sdp:o.sdp});
  k.tm.push(setTimeout(()=>{if(CALL===k&&k.st!=='live'){toast('Не удалось соединиться');endCall('hang')}},30000));
}
async function flushCand(k){const q=k.cq;k.cq=[];for(const c of q){try{await k.pc.addIceCandidate(c)}catch(e){}}}
async function onOffer(k,sdp){
  if(k.dir!=='in'||!k.pc||!sdpOk(sdp)||k.pc.signalingState!=='stable')return;
  await k.pc.setRemoteDescription({type:'offer',sdp});await flushCand(k);
  const a=await k.pc.createAnswer();await k.pc.setLocalDescription(a);
  const s=conn(k.c);if(s)tx(s,{t:'cans',cid:k.cid,sdp:a.sdp});
}
async function onAnswer(k,sdp){
  if(k.dir!=='out'||!k.pc||!sdpOk(sdp)||k.pc.signalingState!=='have-local-offer')return;
  await k.pc.setRemoteDescription({type:'answer',sdp});await flushCand(k);
}
function onCand(k,c){
  if(!c||typeof c!=='object'||typeof c.candidate!=='string'||c.candidate.length>600)return;
  const ci={candidate:c.candidate,sdpMid:typeof c.sdpMid==='string'?c.sdpMid:null,sdpMLineIndex:Number.isInteger(c.sdpMLineIndex)?c.sdpMLineIndex:null};
  if(!k.pc||!k.pc.remoteDescription){if(k.cq.length<60)k.cq.push(ci)}else k.pc.addIceCandidate(ci).catch(()=>{});
}
const TY={cinv:1,cacc:1,cdec:1,cend:1,cofr:1,cans:1,cice:1};
ORB.call=(st,m,k)=>{
  if(!TY[m.t])return false;
  if(m.t==='cinv'){onInvite(st,m,k);return true}
  const q=CALL;if(!q||!q.real||q.cid!==m.cid||!q.c||q.c.p!==k)return true;
  if(m.t==='cacc')onAccepted(q).catch(()=>{if(CALL===q)endCall('hang')});
  else if(m.t==='cofr')onOffer(q,m.sdp).catch(()=>{if(CALL===q)endCall('hang')});
  else if(m.t==='cans')onAnswer(q,m.sdp).catch(()=>{if(CALL===q)endCall('hang')});
  else if(m.t==='cice')onCand(q,m.c);
  else if(m.t==='cdec'){q.rem=1;toast(m.b?'Абонент занят':'Звонок отклонён');endCall('hang')}
  else if(m.t==='cend'){q.rem=1;endCall(q.st==='live'?'hang':q.dir==='in'?'missin':'hang')}
  return true;
};
function cleanup(k,why){
  if(!k.rem){const s=conn(k.c);if(s)tx(s,{t:k.dir==='in'&&k.st==='ring'&&why==='hang'?'cdec':'cend',cid:k.cid})}
  clearTimeout(k.dt);try{k.pc&&k.pc.close()}catch(e){}
  if(k.ms)k.ms.getTracks().forEach(t=>t.stop());k.rs=null;
  $$('.call .cla,.call .crv,.call .cself video').forEach(x=>{try{x.srcObject=null}catch(e){}x.remove()});
}
startCall=function(c,video){
  if(isP2P(c)){if(!conn(c)&&!CALL){toast('Друг не в сети: позвонить можно, когда установлено соединение');return}realCall(c,video);return}
  _sc(c,video);
};
connectCall=function(){const k=CALL;if(k&&k.real){if(k.dir==='in'&&!k.acc)accept(k);return}_cc()};
endCall=function(why){const k=CALL;if(k&&k.real)cleanup(k,why);_ec(why)};
updCall=function(){_uc();const k=RT(),el=$('.call:not(.out)');if(!k||!el)return;const s=$('.cst',el);if(k.st==='conn'&&s)s.textContent='Соединение…';attachRemote(k);attachLocal(k);if(!k.rs||!k.rs.getVideoTracks().length)delete el.dataset.rv};
document.addEventListener('click',e=>{const k=RT();if(!k||!k.ms)return;const t=e.target.closest('[data-cmu],[data-cvd]');if(!t)return;
  if(t.matches('[data-cmu]'))k.ms.getAudioTracks().forEach(x=>{x.enabled=!k.mute});
  else{const vt=k.ms.getVideoTracks();if(!vt.length){k.video=false;toast('Камеру можно включить только в видеозвонке');updCall();return}vt.forEach(x=>{x.enabled=!!k.video});updCall()}});
})();
