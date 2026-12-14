
/* ---------- Этап 5: группы, закрепы, черновики, отложенная отправка, папки, @ ---------- */
P.folder=P.folder||'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
P.clock=P.clock||'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
P.list=P.list||'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>';
P.logout=P.logout||'<path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M16 8l4 4-4 4M20 12H9"/>';
const saveFolders=()=>store.set('folders',FOLDERS);
const mentionsMe=x=>{const t=x&&x.x||'';return new RegExp('(^|\\s)@('+String(ME.user).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'|Алекс)(?![\\p{L}\\d_])','iu').test(t)};
const ambList=c=>c.t==='user'&&(S.blocked||[]).includes(c.p)?[]:(AMBIENT[c.id]||[]).filter(a=>c.t!=='group'||c.mem.includes(a[0]));
const hm=d=>{const t=new Date(d),n=new Date(),tm=fmtList(t);return t.toDateString()===n.toDateString()?tm:(new Date(+n+864e5).toDateString()===t.toDateString()?'завтра ':t.toLocaleDateString('ru',{day:'numeric',month:'short'})+' ')+(t.toDateString()===n.toDateString()?'':tm)};
const eRed='style="color:#e5484d"';

/* --- несколько закреплённых --- */
CHATS.forEach(c=>{c.pins=c.pins||(c.pinMsg?[c.pinMsg]:[]);c.pi=0});
function pinsOf(c){c.pins=(c.pins||[]).filter(u=>c.msgs.some(x=>x.uid===u));return c.pins}
function togglePin(c,uid){const p=pinsOf(c),i=p.indexOf(uid);if(i<0){p.push(uid);c.pi=p.length-1}else{p.splice(i,1);c.pi=Math.min(c.pi,Math.max(0,p.length-1))}Snd.play('pin');renderPin(c,true);if(i<0)toast('Закреплено · всего '+p.length)}
function unpinCur(c){const p=pinsOf(c);p.splice(c.pi,1);c.pi=Math.min(c.pi,Math.max(0,p.length-1));Snd.play('pin');renderPin(c,true)}
function pinNext(){const c=chatById(S.active),n=pinsOf(c).length;if(n<2)return;c.pi=(c.pi+1)%n;renderPin(c);const b=$('#pin .pinbar');b&&b.classList.add('sw')}
function openPinList(c){
  const draw=()=>pinsOf(c).map((u,i)=>{const x=c.msgs.find(m=>m.uid===u);return`<div class="mem" data-pg="${u}" style="--k:${i}"><span><b>${esc(nameOf(c,x))}</b><small>${esc(previewOf(x).slice(0,80))}</small></span><button class="ib mrm" data-pu="${u}" aria-label="Открепить">${I('x')}</button></div>`}).join('')||'<div class="empty"><h4>Закреплённых нет</h4></div>';
  const {p}=sheet('Закреплённые сообщения',draw(),(e,close,p)=>{
    const u=e.target.closest('[data-pu]');if(u){togglePin(c,+u.dataset.pu);$('#shb',p).innerHTML=draw();return}
    const g=e.target.closest('[data-pg]');if(g){close();setTimeout(()=>goTo(g.dataset.pg),300)}});
}

/* --- черновики --- */
let draftT;
$('#main').addEventListener('input',e=>{if(e.target.id!=='inp'||S.edit)return;const c=chatById(S.active);if(!c)return;c.draft=e.target.value;clearTimeout(draftT);draftT=setTimeout(renderList,350)});

/* --- отправить позже --- */
function renderSched(c){
  const el=$('#sch');if(!el)return;const l=c.sched||[];
  el.innerHTML=l.length?`<button class="schbar" data-sched>${I('clock')}<span>Запланировано: ${l.length} · ближайшее ${hm(l[0].t)}</span></button>`:'';
}
function schedAt(c,when,text,reU){(c.sched=c.sched||[]).push({id:++UID,t:+when,x:text,reU});c.sched.sort((a,b)=>a.t-b.t);renderSched(c);renderList()}
function fireSched(c,s){
  const x={f:'me',out:true,x:s.x,st:'sent'};if(s.reU&&c.msgs.some(m=>m.uid===s.reU))x.reU=s.reU;
  Snd.play('send');addMsg(c,x);setTimeout(()=>{x.st=S.rcpt===false?'sent':'read';updTick(c,x);renderList()},1200);respond(c,s.x,x);
  toast('Отправлено по расписанию: '+s.x.slice(0,30));
}
function schedTick(){const now=Date.now();CHATS.forEach(c=>{if(!c.sched||!c.sched.length)return;const due=c.sched.filter(s=>s.t<=now);if(!due.length)return;c.sched=c.sched.filter(s=>s.t>now);due.forEach((s,i)=>setTimeout(()=>fireSched(c,s),i*400));renderSched(c);renderList()})}
setInterval(schedTick,1000);
function openLater(){
  const c=chatById(S.active);if(!c||c.t==='channel')return;const i0=$('#inp'),txt=i0?i0.value.trim():'';
  const pad=n=>String(n).padStart(2,'0'),loc=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const html=`<div class="fld"><label for="lt">Сообщение</label><textarea id="lt" rows="3" maxlength="1000" placeholder="Что отправить?">${esc(txt)}</textarea></div>
  <div class="chips" id="lq">${[['Через 1 минуту',60e3],['Через 10 минут',6e5],['Через час',36e5],['Завтра в 9:00',-1]].map(([n,v])=>`<button class="chip" data-lq="${v}">${n}</button>`).join('')}</div>
  <div class="fld"><label for="ldt">Или выберите время</label><input id="ldt" type="datetime-local" value="${loc(new Date(Date.now()+3e5))}"></div>
  <button class="btn wide" data-ls>Запланировать</button>`;
  sheet('Отправить позже',html,(e,close,p)=>{
    const go=(when)=>{const t=$('#lt',p).value.trim();if(!t){toast('Введите текст сообщения');return}if(when<=Date.now()){toast('Выберите время в будущем');return}
      schedAt(c,when,t,S.reply||0);if(S.reply)clearReply();const i=$('#inp');if(i&&i.value.trim()===txt){i.value='';c.draft='';fit(i);syncSnd()}
      close();Snd.play('pop');toast('Запланировано на '+hm(when))};
    const q=e.target.closest('[data-lq]');if(q){let v=+q.dataset.lq,w;if(v<0){w=new Date();w.setDate(w.getDate()+1);w.setHours(9,0,0,0)}else w=new Date(Date.now()+v);go(+w);return}
    if(e.target.closest('[data-ls]')){const v=$('#ldt',p).value;go(v?+new Date(v):0)}
  });
}
function openSchedList(c){
  const draw=()=>(c.sched||[]).map((s,i)=>`<div class="mem" style="--k:${i}"><span><b>${hm(s.t)}</b><small>${esc(s.x.slice(0,90))}</small></span><button class="ib" data-sn="${s.id}" aria-label="Отправить сейчас">${I('send')}</button><button class="ib mrm" data-sc="${s.id}" aria-label="Отменить">${I('x')}</button></div>`).join('')||'<div class="empty"><h4>Ничего не запланировано</h4></div>';
  sheet('Запланированные',draw(),(e,close,p)=>{
    const n=e.target.closest('[data-sn]'),x=e.target.closest('[data-sc]');
    if(n){const s=c.sched.find(y=>y.id==n.dataset.sn);c.sched=c.sched.filter(y=>y!==s);fireSched(c,s)}
    else if(x){c.sched=c.sched.filter(y=>y.id!=x.dataset.sc);Snd.play('tap')}else return;
    renderSched(c);renderList();$('#shb',p).innerHTML=draw();if(!c.sched.length)setTimeout(close,500)});
}
$('#main').addEventListener('click',e=>{const b=e.target.closest('[data-sched]');if(b){const c=chatById(S.active);c&&openSchedList(c)}});
$('#main').addEventListener('contextmenu',e=>{if(e.target.closest('#snd')){e.preventDefault();const i=$('#inp');if(i&&i.value.trim())openLater()}});
let lpT,lpOn=false;
$('#main').addEventListener('pointerdown',e=>{if(!e.target.closest('#snd')||e.pointerType==='mouse')return;const i=$('#inp');if(!i||!i.value.trim())return;lpT=setTimeout(()=>{lpOn=true;openLater()},550)});
['pointerup','pointercancel','pointerleave'].forEach(t=>$('#main').addEventListener(t,()=>clearTimeout(lpT)));
document.addEventListener('click',e=>{if(lpOn&&e.target.closest('#snd')){lpOn=false;e.stopImmediatePropagation();e.preventDefault()}},true);

/* --- редактирование группы --- */
function groupRows(c,k){
  return`<div data-act="gedit" style="--k:${k}">${I('pencil')}<span><b>Изменить группу</b><small>Название, аватар, описание</small></span></div><div data-act="gleave" class="dng" style="--k:${k+1}">${I('logout')}<span><b>Покинуть группу</b><small>Чат исчезнет из списка</small></span></div>`;
}
const gmAdd=()=>`<div class="mem" data-gadd style="--k:0"><div class="av" style="--c1:var(--accent);--c2:var(--accent2);--s:44px">${I('plus')}</div><span><b>Добавить участника</b></span></div>`;
function refreshGroup(c){renderHead(c);renderInfo();renderList()}
function editGroup(c){
  let gav=avKey(c)||'';const opts=['','a14','a15','a16','a17','a18'];if(gav&&!opts.includes(gav))opts.push(gav);
  const html=`<div class="fld"><label for="gen">Название группы</label><input id="gen" maxlength="40" value="${esc(c.n)}" autocomplete="off"></div>
  <div class="gav">${opts.map(k=>`<button data-gav="${k}" class="${k===gav?'on':''}" aria-label="Аватар">${k?avImg(k):'Аа'}</button>`).join('')}</div>
  <div class="fld"><label for="ged">Описание</label><input id="ged" maxlength="120" value="${esc(c.desc||'')}" autocomplete="off"></div><button class="btn wide" data-gs>Сохранить</button>`;
  sheet('Изменить группу',html,(e,close,p)=>{
    const ga=e.target.closest('[data-gav]');if(ga){gav=ga.dataset.gav;$$('[data-gav]',p).forEach(b=>b.classList.toggle('on',b===ga));Snd.play('tap');return}
    if(e.target.closest('[data-gs]')){const n=$('#gen',p).value.trim();if(!n){toast('Введите название');return}
      c.n=n;c.desc=$('#ged',p).value.trim();delete CHAT_AVA[c.id];c.av=gav||undefined;
      const r=LC.get(c.id);if(r){r.el.remove();LC.delete(c.id)}
      close();refreshGroup(c);Snd.play('pop');toast('Группа обновлена')}});
}
function addMembers(c){
  const ppl=Object.keys(PEOPLE).filter(k=>k!=='bot'&&!c.mem.includes(k));if(!ppl.length){toast('Все контакты уже в группе');return}
  const sel=new Set();
  const html=`<div class="gcnt" id="gcn">Выберите участников</div><div class="bdl">${ppl.map((k,i)=>`<div class="mem gm" data-gm="${k}" style="--k:${i}">${avP(k,44)}<span><b>${esc(PEOPLE[k].n)}</b><small>${esc(PEOPLE[k].s)}</small></span><i class="chk">${I('check')}</i></div>`).join('')}</div><button class="btn wide" data-ga disabled style="opacity:.5">Добавить</button>`;
  sheet('Добавить участников',html,(e,close,p)=>{
    const g=e.target.closest('[data-gm]');if(g){const k=g.dataset.gm;sel.has(k)?sel.delete(k):sel.add(k);g.classList.toggle('on',sel.has(k));Snd.play('tap');const b=$('[data-ga]',p);b.disabled=!sel.size;b.style.opacity=sel.size?1:.5;$('#gcn',p).textContent=sel.size?'Выбрано: '+sel.size:'Выберите участников';return}
    if(e.target.closest('[data-ga]')&&sel.size){const add=[...sel];c.mem.push(...add);AMBIENT[c.id]=(AMBIENT[c.id]||[]).concat(add.map(k=>[k,rnd(['Согласен.','Интересно, расскажите подробнее.','Всем хорошего дня 🙂'])]));
      close();refreshGroup(c);Snd.play('pop');toast('Добавлено: '+add.map(k=>first(PEOPLE[k].n)).join(', '));
      setTimeout(()=>{if(!c.gone)addMsg(c,{f:add[0],out:false,x:rnd(['Привет всем! Спасибо, что добавили 🙌','Всем привет! Рад быть здесь 👋']),st:'read'})},1400)}});
}
function leaveGroup(c){
  const {p,close}=sheet('Покинуть группу?',`<p class="para">Вы выйдете из группы «${esc(c.n)}». Чат исчезнет из списка.</p><button class="btn wide" data-lv ${eRed}>Покинуть</button><button class="btn g" data-lc style="margin-top:8px">Отмена</button>`,(e,close)=>{
    if(e.target.closest('[data-lc]'))close();
    if(e.target.closest('[data-lv]')){close();toggleInfo(false);c.gone=1;const next=sorted()[0];S.active=null;Snd.play('del');if(next)openChat(next.id,{noFocus:1});else renderList();toast('Вы покинули группу «'+c.n+'»')}});
}
function infoAct5(e){
  const c=chatById(S.active);if(!c||c.t!=='group')return false;
  const a=e.target.closest('[data-act]');
  if(a&&a.dataset.act==='gedit'){editGroup(c);return true}
  if(a&&a.dataset.act==='gleave'){leaveGroup(c);return true}
  if(e.target.closest('[data-gadd]')){addMembers(c);return true}
  const r=e.target.closest('[data-rm]');if(r){const k=r.dataset.rm;c.mem=c.mem.filter(x=>x!==k);Snd.play('del');refreshGroup(c);toast(first(PEOPLE[k].n)+' удалён из группы');return true}
  return false;
}

/* --- папки --- */
const FTYPE={user:'личные переписки',group:'группы',channel:'каналы'};
function foldersHTML(){
  return`<h4>Папки чатов</h4><p class="para">Папки показываются вкладками над списком чатов. Включайте нужные, переименовывайте и собирайте свои.</p>
  ${FOLDERS.map(f=>`<div class="opt fo" data-fv="${f.id}"><span>${esc(f.n)}<small>${f.k==='custom'?'Чатов: '+f.ids.length:'Автоматически: '+FTYPE[f.id]}</small></span><button class="ib" data-fe="${f.id}" aria-label="Изменить папку">${I('pencil')}</button><i class="tg ${f.on?'on':''}"></i></div>`).join('')}
  <div class="btnrow"><button class="btn wide" data-fnew>Новая папка</button><button class="btn g" data-freset>По умолчанию</button></div>`;
}
function applyFolders(){syncFilters();if(S.filter!=='all'&&!FILTERS.some(f=>f[0]===S.filter))S.filter='all';saveFolders();buildTabs();updateTabs();renderList()}
function folderClick(e,m,draw){
  const ed=e.target.closest('[data-fe]');if(ed){folderSheet(ed.dataset.fe,()=>draw('folders'));return true}
  if(e.target.closest('[data-fnew]')){folderSheet(null,()=>draw('folders'));return true}
  if(e.target.closest('[data-freset]')){FOLDERS=[{id:'user',n:'Личные',k:'type',on:true},{id:'work',n:'Работа',k:'custom',ids:['design','dev','max'],on:true},{id:'group',n:'Группы',k:'type',on:true},{id:'channel',n:'Каналы',k:'type',on:true}];S.filter='all';applyFolders();draw('folders');return true}
  const fv=e.target.closest('[data-fv]');if(fv){const f=FOLDERS.find(x=>x.id===fv.dataset.fv);f.on=!f.on;$('.tg',fv).classList.toggle('on',f.on);Snd.play(f.on?'pop':'tap');applyFolders();return true}
  return false;
}
function folderSheet(id,done){
  const f=id&&FOLDERS.find(x=>x.id===id),custom=!f||f.k==='custom',sel=new Set(f&&f.ids||[]);
  const chats=CHATS.filter(c=>!c.gone&&c.t!=='bot'||c.t==='bot'&&!c.gone);
  const html=`<div class="fld"><label for="fn">Название папки</label><input id="fn" maxlength="20" value="${esc(f?f.n:'')}" placeholder="Например, Семья" autocomplete="off"></div>`+
  (custom?`<div class="gcnt">Чаты в папке</div><div class="bdl">${chats.map((c,i)=>`<div class="mem gm ${sel.has(c.id)?'on':''}" data-fc="${c.id}" style="--k:${i}">${av(c,44)}<span><b>${esc(nameOfChat(c))}</b></span><i class="chk">${I('check')}</i></div>`).join('')}</div>`:'')+
  `<button class="btn wide" data-fs>Сохранить</button>`+(f&&custom?`<button class="btn g" data-fd ${eRed} style="margin-top:8px;color:#e5484d">Удалить папку</button>`:'');
  sheet(f?'Папка':'Новая папка',html,(e,close,p)=>{
    const g=e.target.closest('[data-fc]');if(g){const k=g.dataset.fc;sel.has(k)?sel.delete(k):sel.add(k);g.classList.toggle('on',sel.has(k));Snd.play('tap');return}
    if(e.target.closest('[data-fd]')){FOLDERS=FOLDERS.filter(x=>x!==f);close();applyFolders();done&&done();toast('Папка удалена');return}
    if(e.target.closest('[data-fs]')){const n=$('#fn',p).value.trim();if(!n){toast('Введите название');return}
      if(f){f.n=n;if(custom)f.ids=[...sel]}else FOLDERS.push({id:'f'+Date.now().toString(36),n,k:'custom',ids:[...sel],on:true});
      close();applyFolders();done&&done();Snd.play('pop');toast('Папка сохранена')}});
}
function chatFolderSheet(c){
  const cf=FOLDERS.filter(f=>f.k==='custom');if(!cf.length){toast('Сначала создайте папку в настройках');openSettings('folders');return}
  sheet('В папку',`<div class="bdl">${cf.map((f,i)=>`<div class="mem gm ${f.ids.includes(c.id)?'on':''}" data-ff="${f.id}" style="--k:${i}"><span><b>${esc(f.n)}</b></span><i class="chk">${I('check')}</i></div>`).join('')}</div>`,(e)=>{
    const g=e.target.closest('[data-ff]');if(!g)return;const f=FOLDERS.find(x=>x.id===g.dataset.ff);f.ids=f.ids.includes(c.id)?f.ids.filter(x=>x!==c.id):[...f.ids,c.id];g.classList.toggle('on',f.ids.includes(c.id));Snd.play('tap');applyFolders()});
}
if(/[?&]debug/.test(location.search))window.__ORBIT={CHATS,S,addMsg,chatById,notify,openChat,FOLDERS:()=>FOLDERS,schedAt,schedTick,mentionsMe};
