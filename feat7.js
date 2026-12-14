
/* ---------- Этап 7: активность (как в Discord), конфиденциальность, устройства, данные, код-пароль ---------- */
P.joy=P.joy||'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.5 12.5h5M16 11h.01M18.5 14h.01"/>';
P.lock=P.lock||'<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
P.kbd=P.kbd||'<rect x="2" y="6" width="20" height="12" rx="3"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>';
const G={
 rl:'<path d="M3 16l1.4-4.2h8.6l3.2 2.2h3.3l1 2.2v2H3z" fill="#fff" stroke="none"/><circle cx="8" cy="18.6" r="2" fill="#0b1220" stroke="#fff"/><circle cx="17" cy="18.6" r="2" fill="#0b1220" stroke="#fff"/><circle cx="19" cy="6.5" r="2.8" fill="#fff" stroke="none"/><path d="M1 14.5l2 .8M1 17l2-.2" stroke-width="1.6"/>',
 watch:'<rect x="3" y="6" width="18" height="12" rx="4.5"/><path d="M10 9.6v4.8l4.4-2.4z" fill="#fff"/>',
 listen:'<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.3" fill="#fff"/><circle cx="17" cy="16" r="2.3" fill="#fff"/>',
 code:'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
 stream:'<circle cx="12" cy="12" r="2.2" fill="#fff"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.5 4.5a10.6 10.6 0 0 0 0 15M19.5 4.5a10.6 10.6 0 0 1 0 15"/>',
 read:'<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>',
 chess:'<circle cx="12" cy="6.5" r="3"/><path d="M9 21h6M10 21c0-4 1-6 2-8 1 2 2 4 2 8M8.5 13h7"/>',
 cube:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
 star:'<path d="M12 4l2.2 5 5.3.5-4 3.6 1.2 5.2-4.7-2.8-4.7 2.8 1.2-5.2-4-3.6 5.3-.5z"/>'
};
const ACTS={
 rl:{ty:'play',name:'Rocket League',ico:'rl',g:['#1e3a8a','#f97316'],d1:'Соревновательный · 2×2',d2:'Счёт 2 : 1, идёт овертайм',btn:'Присоединиться',el:2820},
 chess:{ty:'play',name:'Шахматы',ico:'chess',g:['#334155','#94a3b8'],d1:'Рапид 10+0',d2:'Ход 23, у белых лучше',btn:'Наблюдать',el:900},
 mine:{ty:'play',name:'Minecraft',ico:'cube',g:['#166534','#84cc16'],d1:'Выживание · день 41',d2:'Строит базу у реки',btn:'Присоединиться',el:5400},
 yt:{ty:'watch',name:'YouTube',ico:'watch',g:['#dc2626','#450a0a'],d1:'Почему кошки мурлычут',d2:'Канал «Наука на пальцах»',dur:752,btn:'Смотреть вместе',el:240},
 music:{ty:'listen',name:'Плеер',ico:'listen',g:['#7c3aed','#ec4899'],d1:'Midnight Drive',d2:'Gradient Waves · альбом «Neon Roads»',dur:243,el:80},
 music2:{ty:'listen',name:'Плеер',ico:'listen',g:['#0ea5e9','#6366f1'],d1:'Тихий океан',d2:'Северный свет · альбом «Штиль»',dur:198,el:30},
 code:{ty:'code',name:'Редактор кода',ico:'code',g:['#0f766e','#22d3ee'],d1:'Редактирует feat5.js',d2:'Рабочая область: orbit',el:3600},
 stream:{ty:'stream',name:'Прямой эфир',ico:'stream',g:['#9333ea','#f43f5e'],d1:'Рисуем портреты вживую',d2:'1 284 зрителя',btn:'Смотреть эфир',el:1500},
 read:{ty:'read',name:'Читалка',ico:'read',g:['#92400e','#fbbf24'],d1:'«Солярис», Станислав Лем',d2:'Глава 4 из 12',el:1200},
 custom:{ty:'custom',name:'Статус',ico:'star',g:['#2563eb','#06b6d4'],d1:'',d2:'',el:0}
};
const AH={play:'Играет в',watch:'Смотрит',listen:'Слушает',code:'Пишет код',stream:'В эфире',read:'Читает',custom:'Статус'};
const myAct=()=>{if(S.showAct&&S.actWho!=='none'&&window.ORB&&ORB.agentAct){const g=ORB.agentAct();if(g)return g}if(!S.showAct||S.actWho==='none'||!ACTS[S.myAct])return null;const a=Object.assign({},ACTS[S.myAct]);if(S.myAct==='custom'){a.d1=S.actT||'Работаю над проектом';a.d2=S.actD||''}if(!S.actSince)S.actSince=Date.now()-a.el*1000;return{a,s:S.actSince}};
const ACTP={};
(()=>{const ons=Object.keys(PEOPLE).filter(k=>PEOPLE[k].on&&k!=='bot'&&!PEOPLE[k].dir),ks=['music','rl','yt','read','chess','stream','code','music2','mine'];ons.forEach((k,i)=>{if(i%3!==2){const a=ks[i%ks.length];ACTP[k]={k:a,s:Date.now()-ACTS[a].el*1000-Math.random()*6e5}}})})();
function actOf(k){if(k==='me')return myAct();const o=ACTP[k];return o&&PEOPLE[k]&&PEOPLE[k].on&&!(S.blocked||[]).includes(k)?{a:ACTS[o.k],s:o.s}:null}
const actArt=(a,sz)=>`<svg class="aart" width="${sz}" height="${sz}" viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px;padding:${Math.round(sz*.17)}px;box-sizing:border-box;background:linear-gradient(135deg,${a.g[0]},${a.g[1]})" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${G[a.ico]}</svg>`;
const actText=(o)=>{const a=o.a;return a.ty==='play'||a.ty==='watch'?`${AH[a.ty]} ${a.name}`:a.ty==='listen'?`Слушает «${a.d1}»`:a.ty==='read'?`Читает ${a.d1.split(',')[0]}`:a.ty==='custom'?a.d1:AH[a.ty]};
const actLine=k=>{const o=actOf(k);return o?`<span class="on act">${actArt(o.a,14).replace('class="aart"','class="aart mini"')}<span>${esc(actText(o))}</span></span>`:''};
const hms=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
function actCard(k,o2){
  const o=o2||actOf(k);if(!o)return'';const a=o.a,el=(Date.now()-o.s)/1000,dur=a.dur;
  const prog=dur?`<div class="apr"><i class="act-pr" data-s="${o.s}" data-dur="${dur}"></i></div><div class="aprt"><span class="act-pt" data-s="${o.s}" data-dur="${dur}">${hms(el%dur)}</span><span>${hms(dur)}</span></div>`:'';
  const tm=!dur&&a.ty!=='custom'?`<div class="aline"><span class="aico">${I('clock')}</span><span class="act-el" data-s="${o.s}">${hms(el)}</span></div>`:'';
  return`<div class="acard"><div class="ah">${esc(AH[a.ty])}${a.ty==='play'||a.ty==='watch'||a.ty==='listen'?' <b>'+esc(a.name)+'</b>':''}${a.ty==='stream'?'<em class="live">LIVE</em>':''}</div>
  <div class="ab">${actArt(a,64)}<div class="at"><b>${esc(a.d1||a.name)}</b><span>${esc(a.d2)}</span>${tm}</div></div>${prog}${a.btn&&k!=='me'?`<button class="btn g awide" data-ajoin>${a.btn}</button>`:''}</div>`;
}
setInterval(()=>{const n=Date.now();$$('.act-el').forEach(e=>e.textContent=hms((n-e.dataset.s)/1000));$$('.act-pr').forEach(e=>e.style.setProperty('--p',((n-e.dataset.s)/1000%e.dataset.dur)/e.dataset.dur));$$('.act-pt').forEach(e=>e.textContent=hms((n-e.dataset.s)/1000%e.dataset.dur))},1000);
const actCardWrap=k=>{const h=actCard(k);return h?`<div class="actwrap">${h}</div>`:''};
function myActLine(){const o=myAct();return o?`<span class="myact">${actArt(o.a,14).replace('class="aart"','class="aart mini"')} ${esc(actText(o))}</span>`:''}
function actRotate(){
  setTimeout(()=>{
    const ons=Object.keys(PEOPLE).filter(k=>PEOPLE[k].on&&k!=='bot'&&!PEOPLE[k].dir);if(ons.length){const k=rnd(ons),r=Math.random();
      if(ACTP[k]&&r<.25)delete ACTP[k];else{const a=rnd(Object.keys(ACTS).filter(x=>x!=='custom'));ACTP[k]={k:a,s:Date.now()}}
      const c=chatById(k);if(c&&S.active===c.id){renderHead(c);if($('.info-open,#info.open'))renderInfo()}}
    actRotate()},100000+Math.random()*80000);
}
actRotate();
function openActHub(){
  const body=()=>{const rows=Object.keys(ACTP).filter(k=>actOf(k)).map(k=>`<div class="arow" data-ac2="${k}">${avP(k,44)}<div><b>${esc(PEOPLE[k].n)}</b>${actCard(k)}</div></div>`).join('');
    return`<h4 class="lh">Вы</h4>${actCard('me')||'<p class="para">Активность скрыта. Включите её в настройках.</p>'}<button class="btn g awide" data-ase>Настроить активность</button><h4 class="lh">Сейчас активны</h4>${rows||'<p class="para">Сейчас никто ничего не делает.</p>'}`};
  sheet('Сейчас активны',body(),(e,close,p)=>{
    if(e.target.closest('[data-ase]')){close();setTimeout(()=>openSettings('activity'),250);return}
    if(e.target.closest('[data-ajoin]')){toast('Приглашение отправлено');Snd.play('pop');return}
    const r=e.target.closest('[data-ac2]');if(r){close();setTimeout(()=>{const c=chatById(r.dataset.ac2)||ensureChat(r.dataset.ac2);c&&openChat(c.id)},250)}});
}
/* --- страницы настроек --- */
const opr=(a,t,d,v='')=>`<div class="opt" data-pa="${a}"><span>${t}${d?`<small>${d}</small>`:''}</span><i class="val">${v}</i></div>`;
const SESS=[{id:1,n:'Орбита для браузера',w:(navigator.platform||'ПК')+' · Минск',t:'Это устройство',cur:1},{id:2,n:'Орбита для Android',w:'Pixel 8 · Минск',t:'был 12 мин назад'},{id:3,n:'Орбита для macOS',w:'MacBook Air · Варшава',t:'вчера в 21:40'}];
function actPage(){
  const chips=Object.entries(ACTS).map(([k,a])=>`<button class="chip ${S.myAct===k?'on':''}" data-ac="${k}">${esc(k==='custom'?'Свой статус':a.name==='Плеер'?(k==='music2'?'Спокойная музыка':'Музыка'):a.name==='Прямой эфир'?'Стрим':a.name==='Читалка'?'Чтение':a.name)}</button>`).join('');
  return`<h4>Активность</h4><p class="para">Покажите друзьям, во что вы играете, что смотрите и слушаете. Карточка видна в профиле, в шапке чата и в списке «Сейчас активны».</p>
  ${tgl('showAct','Показывать мою активность','Если выключить, вас не будет в списке активных')}${seg('actWho','Кто видит',[['all','Все'],['contacts','Контакты'],['none','Никто']])}
  <h4>Чем вы заняты</h4><div class="chips" id="acchips">${chips}</div>
  <div class="fld" id="acf" ${S.myAct==='custom'?'':'hidden'}><label for="act1">Текст статуса</label><input id="act1" maxlength="40" value="${esc(S.actT||'')}" placeholder="Например, делаю презентацию"><label for="act2">Подробности</label><input id="act2" maxlength="50" value="${esc(S.actD||'')}" placeholder="Необязательно"></div>
  <h4>Так это увидят другие</h4><div id="acprev" class="actwrap">${actCard('me')||'<p class="para">Активность скрыта</p>'}</div>`;
}
function privPage(){
  return`<h4>Конфиденциальность</h4>${seg('lastSeen','Время захода',[['all','Все'],['contacts','Контакты'],['none','Никто']])}${seg('callsWho','Кто может мне звонить',[['all','Все'],['contacts','Контакты'],['none','Никто']])}${seg('photoWho','Фото профиля видят',[['all','Все'],['contacts','Контакты'],['none','Никто']])}
  ${tgl('rcpt','Отчёты о прочтении','Если выключить, галочки «прочитано» не появятся и у вас')}${tgl('flameOn','Огоньки (серии общения)','Серии, наряды и задания')}
  <h4>Безопасность</h4>${opr('pin','Код-пароль',S.lockPin?'Приложение просит код при запуске':'Защитите приложение кодом',S.lockPin?'Включён':'Выключен')}${S.lockPin?seg('lockT','Автоблокировка',[[0,'Нет'],[1,'1 мин'],[5,'5 мин'],[15,'15 мин']])+opr('lockNow','Заблокировать сейчас','Или нажмите Ctrl+L'):''}
  ${opr('blocked','Чёрный список','Заблокированные не звонят и не пишут',(S.blocked||[]).length||'Пусто')}${opr('sessions','Активные сеансы','Устройства, где открыта «Орбита»',SESS.length)}`;
}
function devPage(){
  return`<h4>Устройства</h4><p class="para" id="dperm">Камера и микрофон нужны для видеосообщений, голосовых и звонков. Браузер спросит разрешение.</p>
  <div class="fld"><label for="dcam">Камера</label><select id="dcam"><option>Определяю…</option></select></div><div class="fld"><label for="dmic">Микрофон</label><select id="dmic"><option>Определяю…</option></select></div>
  <div class="btnrow"><button class="btn g" data-dx="perm">Разрешить доступ</button><button class="btn g" data-dx="cam">Проверить камеру</button><button class="btn g" data-dx="mic">Проверить микрофон</button></div>
  <div class="devprev" id="dprev" hidden><video muted playsinline></video></div><div class="mlv" id="mlv" hidden><i></i></div>
  ${tgl('mirror','Зеркалить видео','Как в зеркале, для видеосообщений')}${tgl('ns','Шумоподавление')}${tgl('ec','Эхоподавление')}${tgl('agc','Автоусиление микрофона')}
  ${seg('vq','Качество видеосообщений',[[360,'360 px'],[480,'480 px'],[720,'720 px']])}${seg('vmax','Макс. длина видео',[[30,'30 с'],[60,'60 с'],[90,'90 с']])}`;
}
function dataPage(){
  let kb=0;try{for(const k in localStorage)if(k.startsWith('orbit.'))kb+=(localStorage[k].length+k.length)*2}catch(e){}
  return`<h4>Данные</h4>${tgl('vauto','Автовоспроизведение видеосообщений','Беззвучно, пока не нажмёте на квадратик')}
  <div class="opt"><span>Занято настройками<small>Хранится только в вашем браузере</small></span><i class="val">${(kb/1024).toFixed(1)} КБ</i></div>
  <div class="btnrow"><button class="btn g" data-dd="export">Экспорт настроек</button><button class="btn g" data-dd="import">Импорт</button><input type="file" id="dimp" accept="application/json" hidden></div>
  <div class="btnrow"><button class="btn g" data-dd="looks">Сбросить темы чатов</button><button class="btn g" data-dd="flame">Сбросить огоньки</button><button class="btn g" data-dd="all" style="color:#e5484d">Сбросить всё</button></div>`;
}
function keysPage(){
  const r=[['Ctrl + K','Поиск и команды'],['Ctrl + L','Заблокировать приложение'],['Alt + ↑ / ↓','Предыдущий / следующий чат'],['↑ в пустом поле','Изменить своё последнее сообщение'],['Enter','Отправить'],['Shift + Enter','Новая строка'],['Esc','Закрыть окно или отменить запись'],['Удерживать кнопку записи','Записать голосовое или видео'],['← при записи','Отменить запись'],['↑ при записи','Закрепить запись'],['C при записи видео','Сменить камеру']];
  return`<h4>Горячие клавиши</h4>${r.map(([k,d])=>`<div class="opt"><span>${d}</span><i class="val kbd">${k}</i></div>`).join('')}`;
}
function setx(e,m,draw){
  const ac=e.target.closest('[data-ac]');if(ac){const k=ac.dataset.ac;if(S.myAct!==k){S.myAct=k;S.actSince=0;savePrefs()}$$('#acchips .chip',m).forEach(b=>b.classList.toggle('on',b===ac));$('#acf',m).hidden=k!=='custom';Snd.play('tap');actPrev(m);drawerRefresh();return true}
  const pa=e.target.closest('[data-pa]');if(pa){const a=pa.dataset.pa;
    if(a==='pin')pinSheet(()=>draw('privacy'));else if(a==='lockNow'){closeSettings();setTimeout(lockNow,350)}else if(a==='blocked')blockedSheet(()=>draw('privacy'));else if(a==='sessions')sessSheet(()=>draw('privacy'));return true}
  const dx=e.target.closest('[data-dx]');if(dx){devAct(dx.dataset.dx,m);return true}
  const dd=e.target.closest('[data-dd]');if(dd){dataAct(dd.dataset.dd,m,draw);return true}
  return false;
}
function actPrev(m){const p=$('#acprev',m);if(p)p.innerHTML=actCard('me')||'<p class="para">Активность скрыта</p>'}
function drawerRefresh(){const s=$('.drawer .top span');if(s&&!$('.drawer .myact')){}const d=$('.drawer .top');if(d){let a=$('.myact',d);const h=myActLine();if(a)a.remove();if(h)d.insertAdjacentHTML('beforeend',h)}}
let devS=null;
const devStop=()=>{if(devS){devS.getTracks().forEach(t=>t.stop());devS=null}if(devAF){cancelAnimationFrame(devAF);devAF=0}};let devAF=0;
async function devFill(m){
  const cs=$('#dcam',m),ms=$('#dmic',m);if(!cs)return;
  if(!MEDIA_OK){$('#dperm',m).textContent='Этот браузер или окно не даёт доступ к камере и микрофону. Видеосообщения работают в демо-режиме.';cs.innerHTML=ms.innerHTML='<option>Недоступно</option>';return}
  try{const ds=await navigator.mediaDevices.enumerateDevices(),f=(k,sel)=>{const l=ds.filter(d=>d.kind===k);return`<option value="">По умолчанию</option>`+l.map((d,i)=>`<option value="${esc(d.deviceId)}" ${d.deviceId===sel?'selected':''}>${esc(d.label||(k==='videoinput'?'Камера ':'Микрофон ')+(i+1))}</option>`).join('')};
    cs.innerHTML=f('videoinput',S.cam);ms.innerHTML=f('audioinput',S.mic);if(!ds.some(d=>d.label))$('#dperm',m).textContent='Нажмите «Разрешить доступ», чтобы увидеть названия устройств.'}catch(e){cs.innerHTML=ms.innerHTML='<option>Ошибка</option>'}
}
async function devAct(a,m){
  const prev=$('#dprev',m),lv=$('#mlv',m);
  if(a==='perm'){try{const s=await navigator.mediaDevices.getUserMedia({audio:true,video:true});s.getTracks().forEach(t=>t.stop());$('#dperm',m).textContent='Доступ разрешён.';devFill(m)}catch(e){$('#dperm',m).textContent='Доступ не выдан. Разрешите камеру и микрофон в настройках браузера.'}return}
  devStop();prev.hidden=true;lv.hidden=true;
  if(a==='cam'){try{devS=await getMedia('video');const v=$('video',prev);v.srcObject=new MediaStream(devS.getVideoTracks());v.style.transform=S.mirror?'scaleX(-1)':'none';await v.play();prev.hidden=false;devFill(m)}catch(e){toast('Камера недоступна')}}
  if(a==='mic'){try{devS=await getMedia('voice');const ctx=new AudioContext(),an=ctx.createAnalyser();an.fftSize=256;ctx.createMediaStreamSource(devS).connect(an);const b=new Uint8Array(256);lv.hidden=false;const bar=$('i',lv);
    const loop=()=>{if(!devS){ctx.close();return}an.getByteTimeDomainData(b);let s=0;for(const x of b){const d=(x-128)/128;s+=d*d}bar.style.width=Math.min(100,Math.sqrt(s/b.length)*320)+'%';devAF=requestAnimationFrame(loop)};loop();devFill(m)}catch(e){toast('Микрофон недоступен')}}
}
function dataAct(a,m,draw){
  if(a==='export'){const o={};for(const k in localStorage)if(k.startsWith('orbit.'))o[k]=localStorage[k];const b=new Blob([JSON.stringify(o,null,1)],{type:'application/json'}),l=document.createElement('a');l.href=URL.createObjectURL(b);l.download='orbit-settings.json';l.click();toast('Настройки сохранены в файл')}
  else if(a==='import'){const f=$('#dimp',m);f.onchange=()=>{const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);Object.keys(o).forEach(k=>k.startsWith('orbit.')&&localStorage.setItem(k,o[k]));toast('Настройки импортированы. Перезагружаю…');setTimeout(()=>location.reload(),900)}catch(e){toast('Файл не подходит')}};f.files[0]&&r.readAsText(f.files[0])};f.click()}
  else if(a==='looks'){Object.keys(LOOKS).forEach(k=>delete LOOKS[k]);store.set('looks',LOOKS);const c=chatById(S.active);c&&applyChatLook(c);toast('Темы чатов сброшены')}
  else if(a==='flame'){FL.sparks=25;FL.own=['party'];FL.eq={};FL.q={day:0,c:{},cl:{}};saveFl();seedStreaks();renderList();toast('Огоньки сброшены')}
  else if(a==='all'){if(!confirm2){toast('Нажмите ещё раз, чтобы сбросить всё');confirm2=1;setTimeout(()=>confirm2=0,3500);return}try{Object.keys(localStorage).filter(k=>k.startsWith('orbit.')).forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload()}
  Snd.play('pop');
}
let confirm2=0;
function settingsHook(m,draw){
  const pg=$('#pg',m),run=()=>{devStop();const k=S.spage;if(k==='devices')devFill(m);};
  new MutationObserver(run).observe(pg,{childList:true});run();
  m.addEventListener('input',e=>{if(e.target.id==='act1'||e.target.id==='act2'){S.actT=$('#act1',m).value;S.actD=$('#act2',m).value;savePrefs();actPrev(m);drawerRefresh()}});
  m.addEventListener('change',e=>{if(e.target.id==='dcam'){S.cam=e.target.value;savePrefs()}if(e.target.id==='dmic'){S.mic=e.target.value;savePrefs()}});
  m.addEventListener('click',()=>setTimeout(()=>{if(S.spage==='activity'){actPrev(m);drawerRefresh()}},0));
  const t=setInterval(()=>{if(!$('.modal')){devStop();clearInterval(t)}},1000);
}
/* --- код-пароль, чёрный список, сеансы --- */
const pinHash=p=>String(hash('orbit:'+p));
function pinSheet(done){
  const has=!!S.lockPin;
  sheet('Код-пароль',`${has?'<div class="fld"><label for="pn0">Текущий код</label><input id="pn0" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></div>':''}<div class="fld"><label for="pn1">Новый код (4–6 цифр)</label><input id="pn1" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></div><div class="fld"><label for="pn2">Повторите код</label><input id="pn2" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></div><button class="btn wide" data-ps>Сохранить</button>${has?'<button class="btn g wide" data-pd style="color:#e5484d">Отключить код-пароль</button>':''}`,(e,close,p)=>{
    const chk=()=>!has||pinHash($('#pn0',p).value)===S.lockPin;
    if(e.target.closest('[data-pd]')){if(!chk()){toast('Неверный текущий код');return}S.lockPin='';savePrefs();close();done&&done();toast('Код-пароль отключён')}
    if(e.target.closest('[data-ps]')){const a=$('#pn1',p).value,b=$('#pn2',p).value;if(!chk()){toast('Неверный текущий код');return}if(!/^\d{4,6}$/.test(a)){toast('Нужно 4–6 цифр');return}if(a!==b){toast('Коды не совпадают');return}S.lockPin=pinHash(a);S.lockLen=a.length;savePrefs();close();done&&done();Snd.play('pop');toast('Код-пароль включён')}});
}
function blockedSheet(done){
  const keys=Object.keys(PEOPLE).filter(k=>k!=='bot'&&!PEOPLE[k].dir);
  sheet('Чёрный список',`<div class="bdl">${keys.map((k,i)=>`<div class="mem gm ${(S.blocked||[]).includes(k)?'on':''}" data-bk="${k}" style="--k:${i}">${avP(k,44)}<span><b>${esc(PEOPLE[k].n)}</b></span><i class="chk">${I('check')}</i></div>`).join('')}</div>`,(e)=>{
    const g=e.target.closest('[data-bk]');if(!g)return;const k=g.dataset.bk,b=S.blocked=S.blocked||[];const i=b.indexOf(k);i<0?b.push(k):b.splice(i,1);g.classList.toggle('on',i<0);savePrefs();Snd.play('tap');done&&done()});
}
function sessSheet(done){
  const body=()=>SESS.map(s=>`<div class="mem"><span><b>${esc(s.n)}</b><small>${esc(s.w)} · ${esc(s.t)}</small></span>${s.cur?'':`<button class="ib mrm" data-se="${s.id}" aria-label="Завершить сеанс">${I('x')}</button>`}</div>`).join('')+(SESS.length>1?'<button class="btn g wide" data-sa style="color:#e5484d">Завершить все остальные</button>':'');
  sheet('Активные сеансы',body(),(e,close,p)=>{const x=e.target.closest('[data-se]');if(x)SESS.splice(SESS.findIndex(s=>s.id==x.dataset.se),1);else if(e.target.closest('[data-sa]'))SESS.splice(1);else return;Snd.play('del');$('#shb',p).innerHTML=body();done&&done()});
}
/* --- экран блокировки --- */
let LAST=Date.now(),LOCKED=false;
['pointerdown','keydown'].forEach(t=>document.addEventListener(t,()=>{LAST=Date.now()},true));
setInterval(()=>{if(S.lockPin&&+S.lockT&&!LOCKED&&Date.now()-LAST>S.lockT*6e4)lockNow()},5000);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&(e.key==='l'||e.key==='д')){e.preventDefault();lockNow()}});
function lockNow(){
  if(!S.lockPin){toast('Сначала задайте код-пароль: Настройки → Конфиденциальность');return}if(LOCKED)return;LOCKED=true;
  if(S.rec)recEnd(false,true);if(CALL)endCall('hang');
  const el=document.createElement('div');el.className='lockscr';let v='';const n=()=>4;
  el.innerHTML=`<div class="lk-in">${meAv(84)}<h2>Орбита заблокирована</h2><p>Введите код-пароль</p><div class="lk-dots">${'<i></i>'.repeat(6)}</div><div class="lk-pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button data-k="${k}">${k}</button>`).join('')}</div></div>`;
  document.body.appendChild(el);if(S.anim&&!reduce)el.animate([{opacity:0},{opacity:1}],{duration:D(300)});
  if(S.hidOpen){S.hidOpen=false;renderList()}
  const unlock=()=>{LOCKED=false;LAST=Date.now();el.classList.add('out');Snd.play('open');setTimeout(()=>el.remove(),D(320));document.removeEventListener('keydown',kd,true)};
  const bid=store.get('bio','');
  if(bid&&window.PublicKeyCredential){const b=document.createElement('button');b.className='lk-bio';b.textContent='Отпечаток / Face ID';b.style.cssText='margin-top:14px;padding:10px 18px;border:0;border-radius:12px;background:rgba(128,128,128,.25);color:inherit;font:inherit;cursor:pointer';el.querySelector('.lk-in').appendChild(b);
    b.onclick=async()=>{try{await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:Uint8Array.from(atob(bid),c=>c.charCodeAt(0))}],userVerification:'required',timeout:60000}});unlock()}catch(e){toast('Биометрия не подтверждена: введите код')}}}
  const draw=()=>$$('.lk-dots i',el).forEach((d,i)=>d.classList.toggle('on',i<v.length));
  const push=k=>{if(k==='⌫')v=v.slice(0,-1);else if(v.length<6)v+=k;draw();Snd.play('tap');
    if(v.length>=(S.lockLen||4)){if(pinHash(v)===S.lockPin)unlock();else shake()}};
  const shake=()=>{v='';draw();el.querySelector('.lk-in').animate([{transform:'translateX(0)'},{transform:'translateX(-12px)'},{transform:'translateX(12px)'},{transform:'translateX(-8px)'},{transform:'none'}],{duration:380});Snd.play('del')};
  el.addEventListener('click',e=>{const b=e.target.closest('[data-k]');b&&push(b.dataset.k)});
  const kd=e=>{if(/^\d$/.test(e.key)||e.key==='Backspace'){e.preventDefault();e.stopPropagation();push(e.key==='Backspace'?'⌫':e.key)}};
  document.addEventListener('keydown',kd,true);
}
if(S.lockPin)setTimeout(lockNow,50);
document.addEventListener('click',e=>{if(e.target.closest('[data-ajoin]')&&!e.target.closest('.pal.sheet')){toast('Приглашение отправлено');Snd.play('pop')}});
Object.assign(window.__ORBIT||{},{actOf,ACTP,openActHub,lockNow,pinHash,SESS});
