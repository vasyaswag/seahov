
/* ---------- Этап 6: звонки, архив, темы отдельных чатов ---------- */
P.video=P.video||'<rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10 5-3v10l-5-3z"/>';
P.archive=P.archive||'<rect x="3" y="4" width="18" height="4" rx="1.2"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4"/>';
P.palette=P.palette||'<circle cx="12" cy="12" r="9"/>';

/* --- архив --- */
function toggleArch(c){
  c.arch=c.arch?0:1;Snd.play('pin');applyFolders();
  toast(c.arch?'Чат «'+nameOfChat(c)+'» в архиве':'Чат возвращён из архива');
  if(app.classList.contains('info-open')&&S.active===c.id)renderInfo();
}

/* --- темы отдельных чатов --- */
const LOOKS=store.get('looks',{});
const BGS=[['Небо','#d9e6f2','#eef3f8','#0e1621','#101b27'],['Мята','#d3eee0','#eaf7f0','#0d1f1a','#102620'],['Закат','#f7d9c6','#fdeee4','#241613','#2c1a16'],['Лаванда','#e0d9f7','#f1eefc','#17142b','#1c1833'],['Роза','#f6d2dc','#fcebf1','#25131b','#2e1722'],['Лимон','#f3ecbf','#fbf8e4','#1f1c0c','#262210'],['Графит','#d6d9de','#eceef1','#101215','#15181c'],['Океан','#bfe3f2','#e3f3fa','#08202b','#0b2836']];
function applyChatLook(c){
  const m=$('#main');if(!m)return;
  ['--accent','--accent2','--out','--out2','--w1','--w2','--pat','--ps'].forEach(v=>m.style.removeProperty(v));
  const l=c&&LOOKS[c.id];if(!l)return;const dk=isDarkNow(),sp=(k,v)=>m.style.setProperty(k,v);
  if(l.ac){sp('--accent',l.ac);sp('--accent2',`color-mix(in srgb,${l.ac} 70%,#fff)`);sp('--out',dk?`color-mix(in srgb,${l.ac} 55%,#0e1621)`:l.ac);sp('--out2',dk?`color-mix(in srgb,${l.ac} 65%,#0e1621)`:`color-mix(in srgb,${l.ac} 80%,#fff)`)}
  if(l.bg>=0&&BGS[l.bg]){const b=BGS[l.bg];sp('--w1',dk?b[3]:b[1]);sp('--w2',dk?b[4]:b[2])}
  if(l.wall&&WALLS[l.wall]){sp('--pat',WALLS[l.wall][1]||'none');sp('--ps',l.wall==='grid'||l.wall==='dots'?'120px':'260px')}
}
function openChatLook(c){
  const get=()=>LOOKS[c.id]||(LOOKS[c.id]={}),L=()=>LOOKS[c.id]||{};
  const html=`<h4 class="lh">Акцент</h4><div class="chips acc">${ACCENTS.map(a=>`<button class="dot ${L().ac===a?'on':''}" data-la="${a}" style="background:${a}" aria-label="Цвет ${a}"></button>`).join('')}</div>
  <h4 class="lh">Фон</h4><div class="bgs">${BGS.map((b,i)=>`<button class="bgsw ${L().bg===i?'on':''}" data-lb="${i}" style="background:linear-gradient(135deg,${b[1]},${b[2]})"><span>${b[0]}</span></button>`).join('')}</div>
  <h4 class="lh">Узор</h4><div class="chips">${Object.entries(WALLS).map(([k,v])=>`<button class="chip ${L().wall===k?'on':''}" data-lw="${k}">${v[0]}</button>`).join('')}</div>
  <button class="btn g wide" data-lr>Сбросить тему чата</button>`;
  const {p}=sheet('Тема чата',html,(e,close,p)=>{
    const a=e.target.closest('[data-la]'),b=e.target.closest('[data-lb]'),w=e.target.closest('[data-lw]');
    if(a){const l=get();l.ac=l.ac===a.dataset.la?'':a.dataset.la}
    else if(b){const l=get(),v=+b.dataset.lb;l.bg=l.bg===v?-1:v}
    else if(w){const l=get();l.wall=l.wall===w.dataset.lw?'':w.dataset.lw}
    else if(e.target.closest('[data-lr]')){delete LOOKS[c.id];toast('Тема чата сброшена')}
    else return;
    const l=LOOKS[c.id];if(l&&!l.ac&&!(l.bg>=0)&&!l.wall)delete LOOKS[c.id];
    store.set('looks',LOOKS);applyChatLook(c);Snd.play('pop');
    $$('[data-la]',p).forEach(x=>x.classList.toggle('on',L().ac===x.dataset.la));$$('[data-lb]',p).forEach(x=>x.classList.toggle('on',L().bg===+x.dataset.lb));$$('[data-lw]',p).forEach(x=>x.classList.toggle('on',L().wall===x.dataset.lw));
  });
}

/* --- меню и инфо-панель --- */
const callable=c=>!!c&&!c.gone&&(c.t==='user'&&c.p!=='bot'&&!(S.blocked||[]).includes(c.p)||c.t==='group');
const callBtn=c=>callable(c)?`<button class="ib" data-act="call" aria-label="Позвонить">${I('phone')}</button>`:'';
function chatMenuExtra(c){
  const it=[];if(callable(c))it.push({i:'video',t:'Видеозвонок',run:()=>startCall(c,true)});
  it.push({i:'palette',t:'Тема чата',run:()=>openChatLook(c)},{i:'archive',t:c.arch?'Из архива':'В архив',run:()=>toggleArch(c)});return it;
}
function extraRows(c,k){
  const r=(ic,t,sm,act,x='')=>`<div data-act="${act}" ${x} style="--k:${k++}">${I(ic)}<span><b>${t}</b><small>${sm}</small></span></div>`;
  let h='';if(callable(c))h+=r('phone','Позвонить','Голосовой звонок','icall')+r('video','Видеозвонок','С камерой','ivid');
  h+=r('palette','Тема чата',LOOKS[c.id]?'Своя тема включена':'Акцент, фон и узор','clook');
  return h+r('archive',c.arch?'Вернуть из архива':'Переместить в архив',c.arch?'Чат снова в основном списке':'Скрыть из основного списка','carch');
}
function infoAct6(e){
  const a=e.target.closest('[data-act]');if(!a)return false;const c=chatById(S.active);if(!c)return false;
  switch(a.dataset.act){case'icall':startCall(c,false);return true;case'ivid':startCall(c,true);return true;case'clook':openChatLook(c);return true;case'carch':toggleArch(c);return true}
  return false;
}

/* --- звонки --- */
let CALL=null;
const fmtDur=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const peerKey=c=>c.t==='user'?c.p:c.mem[0];
function callLog(c,text,out,quiet){
  const d=S.dnd;if(quiet)S.dnd=true;
  addMsg(c,{f:out?'me':peerKey(c),out,x:text,st:'read'});
  if(quiet){S.dnd=d;c.unread=0;c.mn=0;renderList()}
}
function startCall(c,video){
  if(CALL){toast('Вы уже в звонке');return}if(!callable(c))return;
  const grp=c.t==='group',online=grp||PEOPLE[c.p].on;
  CALL={c,video,grp,dir:'out',st:'ring',mute:false,spk:false,mini:false,peers:[],tm:[]};
  drawCall();ringStart();
  const ok=Math.random()<(online?.92:.3);
  CALL.tm.push(setTimeout(()=>ok?connectCall():endCall('noans'),ok?1800+Math.random()*2200:7000));
}
function incomingCall(c,video){
  if(CALL||!c)return;
  CALL={c,video,grp:false,dir:'in',st:'ring',mute:false,spk:false,mini:false,peers:[],tm:[]};
  drawCall();ringStart();CALL.tm.push(setTimeout(()=>endCall('missin'),25000));
}
function ringStart(){Snd.play('ring',true);CALL.ri=setInterval(()=>Snd.play('ring',true),2600)}
function connectCall(){
  const k=CALL;if(!k||k.st==='live')return;k.st='live';k.t0=Date.now();clearInterval(k.ri);k.tm.forEach(clearTimeout);k.tm=[];
  Snd.play('conn',true);questEvt('call');updCall();
  k.tick=setInterval(()=>{const d=fmtDur(Math.floor((Date.now()-k.t0)/1000));const s=$('.call:not(.out) .cst'),m=$('.cmini .ct');if(s)s.textContent=d;if(m)m.textContent=d},500);
  k.sp=setInterval(()=>{const t=$$('.call .tile,.call .cav');t.forEach(x=>x.classList.remove('sp'));if(t.length&&Math.random()<.8)rnd(t).classList.add('sp')},1300);
  if(k.grp){const pool=k.c.mem.slice(0,4);pool.forEach((m,i)=>k.tm.push(setTimeout(()=>{if(CALL!==k)return;k.peers.push(m);updCall();Snd.play('tap')},900+i*1500)))}
}
function endCall(why){
  const k=CALL;if(!k)return;CALL=null;clearInterval(k.ri);clearInterval(k.tick);clearInterval(k.sp);k.tm.forEach(clearTimeout);
  const c=k.c,dur=k.t0?Math.floor((Date.now()-k.t0)/1000):0,ic=k.video?'📹':'📞',out=k.dir==='out';
  Snd.play('hang',true);
  const ov=$('.call'),mi=$('.cmini');mi&&mi.remove();
  if(ov){ov.classList.add('out');setTimeout(()=>ov.remove(),S.anim?D(380):0)}
  if(why==='noans')callLog(c,ic+' Нет ответа',true,true);
  else if(why==='missin')callLog(c,ic+' Пропущенный звонок',false,false);
  else if(k.st==='live')callLog(c,`${ic} ${out?'Исходящий':'Входящий'} ${k.video?'видеозвонок':'звонок'} · ${fmtDur(dur)}`,out,true);
  else if(out)callLog(c,ic+' Отменённый звонок',true,true);
  else callLog(c,ic+' Отклонённый звонок',false,true);
}
function drawCall(){
  const k=CALL;if(!k)return;let el=$('.call:not(.out)');
  if(!el){el=document.createElement('div');el.className='call';const bk=avKey(k.c);
    el.innerHTML=`<div class="cbg" style="${bk&&isImg(bk)?`background-image:url(${imgSrc(bk)})`:''}"></div><div class="cshade"></div><button class="ib cmin" data-cm aria-label="Свернуть">${I('down')}</button>
    <div class="cmain"><div class="cav">${av(k.c,148)}<i class="rg"></i><i class="rg r2"></i><i class="rg r3"></i></div><h2></h2><p class="cst"></p></div><div class="cgrid"></div>
    <div class="cself"><div class="cam"></div><span>Вы</span></div><div class="cctl"></div>`;
    layer.appendChild(el);if(S.anim&&!reduce)el.animate([{opacity:0,transform:'scale(1.04)'},{opacity:1,transform:'none'}],{duration:D(420),easing:EASE});}
  updCall();
}
function updCall(){
  const k=CALL,el=$('.call:not(.out)');if(!k||!el)return;
  el.className=`call ${k.dir==='in'&&k.st==='ring'?'inc':''} ${k.st==='live'?'live':''} ${k.video?'vid':''} ${k.grp?'grp':''} ${k.mini?'min':''}`;
  $('h2',el).textContent=nameOfChat(k.c);
  $('.cst',el).textContent=k.st==='live'?fmtDur(Math.floor((Date.now()-k.t0)/1000)):k.dir==='in'?(k.video?'Входящий видеозвонок':'Входящий звонок'):'Вызов…';
  const g=$('.cgrid',el);g.innerHTML=k.grp?[...k.peers.map(m=>`<div class="tile">${avP(m,64)}<b>${esc(first(PEOPLE[m].n))}</b></div>`),`<div class="tile me">${meAv(64)}<b>Вы</b></div>`].join(''):'';
  const b=(cls,d,ic,t)=>`<button class="cb ${cls}" ${d}>${I(ic)}<span>${t}</span></button>`;
  $('.cctl',el).innerHTML=k.dir==='in'&&k.st==='ring'?b('dec','data-cend','phone','Отклонить')+b('acc','data-cacc','phone','Принять'):
    b(k.mute?'on':'','data-cmu','mic','Микрофон')+b(k.spk?'on':'','data-csp','vol','Динамик')+b(k.video?'on':'','data-cvd','video','Камера')+b('dec','data-cend','phone','Завершить');
  let mi=$('.cmini');
  if(k.mini&&!mi){mi=document.createElement('button');mi.className='cmini';mi.dataset.cmx='';mi.innerHTML=`${av(k.c,28)}<b>${esc(first(nameOfChat(k.c)))}</b><span class="ct">${k.st==='live'?fmtDur(Math.floor((Date.now()-k.t0)/1000)):'вызов…'}</span>`;layer.appendChild(mi)}
  else if(!k.mini&&mi)mi.remove();
}
document.addEventListener('click',e=>{
  if(!CALL)return;const t=e.target.closest('[data-cend],[data-cacc],[data-cmu],[data-csp],[data-cvd],[data-cm],[data-cmx]');if(!t)return;
  const k=CALL;
  if(t.matches('[data-cend]'))endCall('hang');
  else if(t.matches('[data-cacc]')){clearInterval(k.ri);k.tm.forEach(clearTimeout);k.tm=[];connectCall()}
  else if(t.matches('[data-cmu]')){k.mute=!k.mute;Snd.play('tap');updCall()}
  else if(t.matches('[data-csp]')){k.spk=!k.spk;Snd.play('tap');updCall()}
  else if(t.matches('[data-cvd]')){k.video=!k.video;Snd.play('tap');updCall()}
  else if(t.matches('[data-cm]')){k.mini=true;Snd.play('close');updCall()}
  else if(t.matches('[data-cmx]')){k.mini=false;Snd.play('open');updCall()}
});
function incLoop(){setTimeout(()=>{
  if(S.inc&&S.callsWho!=='none'&&!CALL&&!S.dnd&&!S.rec){const pool=CHATS.filter(c=>c.t==='user'&&c.p!=='bot'&&!c.gone&&!c.arch&&!c.muted&&PEOPLE[c.p].on);if(pool.length)incomingCall(rnd(pool),Math.random()<.25)}
  incLoop()},150000+Math.random()*200000)}
incLoop();
Object.assign(window.__ORBIT||{},{startCall,incomingCall,toggleArch,LOOKS,applyChatLook,CALL:()=>CALL,connectCall});
