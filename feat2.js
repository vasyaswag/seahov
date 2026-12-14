/* ---------- Этап 4: баннеры-уведомления, группы, поиск в чате, правка, пересылка, @-упоминания, Орбитки ★ ---------- */
if(!P.bell)P.bell='<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>';
if(!P.check)P.check='<path d="m5 12 5 5L20 7"/>';
S.edit=null;let CS=null;

/* --- баннеры сверху экрана --- */
const NOTES=$('#notes');
function noteHide(el,fast){
  if(!el||el.dataset.gone)return;el.dataset.gone=1;if(el._a)el._a.cancel();
  if(fast||!S.anim||reduce){el.remove();return}
  el.animate([{transform:el.style.transform||'none',opacity:1},{transform:'translateY(-130%)',opacity:0}],{duration:D(300),easing:EASE,fill:'forwards'}).onfinish=()=>el.remove();
}
function notify(c,x){
  if(S.dnd||!S.pop||c.muted)return;
  const title=nameOfChat(c),who=c.t==='group'?first(PEOPLE[x.f].n)+': ':'';
  const body=S.popTxt?previewOf(x).slice(0,110):'Новое сообщение';
  let el=$(`.nb[data-c="${c.id}"]`,NOTES),isNew=!el;
  const canRep=c.t!=='channel'&&c.t!=='bot'||c.t==='bot';
  if(isNew){
    el=document.createElement('div');el.className='nb';el.dataset.c=c.id;
    el.innerHTML=`<div class="nr"><div class="nav">${av(c,42)}</div><div class="nt"><b></b><span></span></div><button class="ib nx" data-nx aria-label="Скрыть">${I('x')}</button></div>
    <div class="nz">${['👍','❤️','😂','🔥'].map(e=>`<button data-nz="${e}" aria-label="Реакция ${e}">${e}</button>`).join('')}</div><div class="na">${c.t!=='channel'?`<button data-nr>Ответить</button>`:''}<button data-no>Открыть</button><button data-nm>Отключить чат</button></div>
    <div class="nq"><i></i><span></span><button class="ib" data-nqx aria-label="Убрать ответ на сообщение">${I('x')}</button></div><div class="nrp"><input placeholder="Ответить…" maxlength="400" aria-label="Быстрый ответ"><button class="ib" data-ns aria-label="Отправить">${I('send')}</button></div><i class="npb"></i>`;
    NOTES.prepend(el);
    while(NOTES.children.length>3)noteHide(NOTES.lastElementChild,true);
    if(S.anim&&!reduce)el.animate([{transform:'translateY(-120%) scale(.96)',opacity:0},{transform:'none',opacity:1}],{duration:D(520),easing:'cubic-bezier(.2,1.3,.4,1)'});
  }
  el._x=x;$$('[data-nz]',el).forEach(b=>b.classList.toggle('on',!!(x.rx&&x.rx[b.dataset.nz]&&x.rx[b.dataset.nz].me)));
  $('.nt b',el).textContent=title;$('.nt span',el).innerHTML=`<i>${esc(who)}</i>${rich(body)}`;
  noteTimer(el);
}
function noteTimer(el){
  const bar=$('.npb',el);if(el._a)el._a.cancel();
  el._a=bar.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:Math.max(1500,S.popT*1000),easing:'linear',fill:'forwards'});
  el._a.onfinish=()=>noteHide(el);
}
function quickSend(c,text,reU){
  const x={f:'me',out:true,x:text,st:'sent'};if(reU)x.reU=reU;c.unread=0;c.mn=0;c.msgs.forEach(m=>{delete m.unr});
  addMsg(c,x);setTimeout(()=>{x.st=S.rcpt===false?'sent':'read';updTick(c,x);renderList()},1200);respond(c,text,x);renderList();
}
NOTES.addEventListener('click',e=>{
  const el=e.target.closest('.nb');if(!el||el._drag)return;const c=chatById(el.dataset.c);
  const nz=e.target.closest('[data-nz]');if(nz){const x=el._x;if(x){x.rx=x.rx||{};react(c,x,nz.dataset.nz);nz.classList.toggle('on',!!(x.rx[nz.dataset.nz]&&x.rx[nz.dataset.nz].me))}return}
  if(e.target.closest('[data-nqx]')){el.dataset.re='';el.classList.remove('hasq');return}
  if(e.target.closest('[data-nx]')){Snd.play('tap');noteHide(el);return}
  if(e.target.closest('[data-nm]')){c.muted=true;renderList();Snd.play('tap');toast('Звук чата «'+nameOfChat(c)+'» отключён');noteHide(el);return}
  if(e.target.closest('[data-nr]')){el.classList.add('rep');if(el._x&&el._x.uid){el.dataset.re=el._x.uid;$('.nq span',el).textContent=previewOf(el._x).slice(0,70);el.classList.add('hasq')}const i=$('input',el);setTimeout(()=>i.focus(),60);if(el._a)el._a.pause();Snd.play('tap');return}
  if(e.target.closest('[data-ns]')){const i=$('input',el),t=i.value.trim();if(!t){i.focus();return}quickSend(c,t,+el.dataset.re||0);el.classList.add('sent');$('.nrp',el).innerHTML='<span class="ok">'+I('check')+' Отправлено</span>';setTimeout(()=>noteHide(el),D(900));return}
  if(e.target.closest('[data-no],.nr')&&!e.target.closest('input')){noteHide(el);openChat(c.id,{noFocus:0})}
});
NOTES.addEventListener('keydown',e=>{
  const el=e.target.closest('.nb');if(!el||e.target.tagName!=='INPUT')return;
  if(e.key==='Enter'){e.preventDefault();$('[data-ns]',el).click()}
  if(e.key==='Escape'){e.stopPropagation();noteHide(el)}
});
NOTES.addEventListener('pointerenter',e=>{const el=e.target.closest&&e.target.closest('.nb');if(el&&el._a&&el._a.playState==='running')el._a.pause()},true);
NOTES.addEventListener('pointerleave',e=>{const el=e.target.closest&&e.target.closest('.nb');if(el&&el._a&&!el.classList.contains('rep')&&el._a.playState==='paused')el._a.play()},true);
/* смахнуть вверх */
let ND=null;
NOTES.addEventListener('pointerdown',e=>{const el=e.target.closest('.nb');if(!el||e.target.closest('input,button'))return;ND={el,y:e.clientY,dy:0};el.setPointerCapture&&el.setPointerCapture(e.pointerId)});
NOTES.addEventListener('pointermove',e=>{if(!ND)return;ND.dy=Math.min(0,e.clientY-ND.y);ND.el.style.transform=`translateY(${ND.dy}px)`;ND.el.style.opacity=1+ND.dy/160;if(ND.dy<-6)ND.el._drag=1});
const ndEnd=()=>{if(!ND)return;const el=ND.el;if(ND.dy<-36){noteHide(el)}else{el.style.transform='';el.style.opacity='';}setTimeout(()=>{el._drag=0},50);ND=null};
NOTES.addEventListener('pointerup',ndEnd);NOTES.addEventListener('pointercancel',ndEnd);
function notifHTML(){
  return`<h4>Баннеры сверху</h4>${tgl('pop','Показывать сообщения баннером','Новые сообщения из других чатов появляются сверху экрана')}${tgl('popTxt','Показывать текст сообщения','Если выключить, будет только «Новое сообщение»')}${rg('popT','Время показа',3,15,1)}${tgl('dnd','Не беспокоить','Баннеры и звуки сообщений полностью отключены')}
  <h4>Как это работает</h4><p class="para">Нажмите «Ответить» в баннере, чтобы написать, не открывая чат. Баннер можно смахнуть вверх или скрыть крестиком. «Отключить чат» выключает звук этого чата.</p>
  <h4>Звонки</h4>${tgl('inc','Входящие звонки (демо)','Время от времени кто-то из контактов звонит вам')}<div class="btnrow"><button class="btn g" data-testnote>Показать баннер</button><button class="btn g" data-testcall>Показать входящий звонок</button></div>`;
}
function noteDemo(){const c=chatById('alina'),was=S.dnd;S.dnd=false;const x={f:'alina',out:false,x:'Это пример баннера. Нажми «Ответить» и напиши мне прямо отсюда 👋',st:'read'};addMsg(c,x);if(!$(`.nb[data-c="${c.id}"]`,NOTES))notify(c,x);S.dnd=was}

/* --- новая группа --- */
let GN=0;
function openNewGroup(){
  const sel=new Set();let gav='';const ppl=Object.keys(PEOPLE).filter(k=>k!=='bot');
  const html=`<div class="fld"><label for="gn">Название группы</label><input id="gn" maxlength="40" placeholder="Например, Друзья" autocomplete="off"></div>
  <div class="gav" role="group" aria-label="Аватар группы">${['','a14','a15','a16','a17','a18'].map(k=>`<button data-gav="${k}" class="${k?'':'on'}" aria-label="Аватар ${k||'по умолчанию'}">${k?avImg(k):'Аа'}</button>`).join('')}</div>
  <div class="gcnt" id="gcnt">Выберите участников</div>
  <div class="bdl">${ppl.map((k,i)=>`<div class="mem gm" data-gm="${k}" style="--k:${i}">${avP(k,44)}<span><b>${esc(PEOPLE[k].n)}</b><small>${esc(PEOPLE[k].s)}</small></span><i class="chk">${I('check')}</i></div>`).join('')}</div>
  <button class="btn pr" data-mk disabled style="opacity:.5">Создать группу</button>`;
  sheet('Новая группа',html,(e,close,p)=>{
    const upd=()=>{const ok=sel.size&&$('#gn',p).value.trim();const b=$('[data-mk]',p);b.disabled=!ok;b.style.opacity=ok?1:.5;$('#gcnt',p).textContent=sel.size?`Участников: ${sel.size+1} (с вами)`:'Выберите участников'};
    const gm=e.target.closest('[data-gm]');if(gm){const k=gm.dataset.gm;sel.has(k)?sel.delete(k):sel.add(k);gm.classList.toggle('on',sel.has(k));Snd.play('tap');upd();return}
    const ga=e.target.closest('[data-gav]');if(ga){gav=ga.dataset.gav;$$('[data-gav]',p).forEach(b=>b.classList.toggle('on',b===ga));Snd.play('tap');return}
    if(e.target.closest('[data-mk]')){const name=$('#gn',p).value.trim();if(!name||!sel.size)return;
      const id='g_'+(++GN),now=new Date(),mem=[...sel];
      const c={id,t:'group',n:name,mem,desc:'Группа, созданная вами.',own:'me',av:gav||undefined,unread:0,draft:'',muted:false,byKey:{},
        msgs:[{uid:++UID,f:'me',out:true,x:'Группа «'+name+'» создана',t:new Date(now-1000),rx:{},st:'read'},{uid:++UID,f:mem[0],out:false,x:rnd(['Всем привет! 👋','Ура, у нас теперь своя группа!','Привет! Что обсуждаем первым делом?','О, отличная идея. Я в деле 🙌']),t:now,rx:{},st:'read'}]};
      CHATS.push(c);AMBIENT[id]=mem.slice(0,4).map(k=>[k,rnd(['Кто что думает?','Сегодня было интересно.','Не забудьте про выходные 🙂','Поддерживаю!','Отличная идея.'])]);
      close();renderList();setTimeout(()=>{openChat(id);shower('party',6);Snd.play('theme')},260);toast('Группа «'+name+'» создана');return}
  });
  setTimeout(()=>{const p=$('.pal.sheet');if(p){const i=$('#gn',p);i&&i.addEventListener('input',()=>{const ok=sel.size&&i.value.trim();const b=$('[data-mk]',p);b.disabled=!ok;b.style.opacity=ok?1:.5});i&&i.focus()}},60);
}

/* --- поиск в чате --- */
function csClear(){$$('#msgs [data-o]').forEach(el=>{el.innerHTML=el.dataset.o;delete el.dataset.o});$$('#msgs .csc').forEach(e=>e.classList.remove('csc'))}
function csMark(el,q){
  if(!el.dataset.o)el.dataset.o=el.innerHTML;
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  nodes.forEach(n=>{const t=n.nodeValue,l=norm(t);let i=l.indexOf(q);if(i<0)return;const f=document.createDocumentFragment();let p=0;
    while(i>=0){f.append(t.slice(p,i));const m=document.createElement('mark');m.textContent=t.slice(i,i+q.length);f.append(m);p=i+q.length;i=l.indexOf(q,p)}
    f.append(t.slice(p));n.replaceWith(f)});
}
function csRun(q){
  const c=chatById(S.active);csClear();if(!CS)return;CS.q=q;CS.hits=[];CS.i=-1;
  if(q){c.msgs.forEach(x=>{if(norm(msgText(x)).includes(q))CS.hits.push(x.uid)});
    CS.hits.forEach(u=>{const el=$(`#msgs [data-u="${u}"]`);if(el)$$('.tx',el).forEach(t=>csMark(t,q))});}
  CS.i=CS.hits.length-1;csShow();
}
function csShow(){
  const n=$('#csn');if(!n)return;const h=CS.hits.length;
  n.textContent=!CS.q?'':h?`${CS.i+1} из ${h}`:'Нет совпадений';
  $$('#msgs .csc').forEach(e=>e.classList.remove('csc'));$$('#msgs mark.cur').forEach(e=>e.classList.remove('cur'));
  if(h){const u=CS.hits[CS.i],el=$(`#msgs [data-u="${u}"]`);if(el){el.classList.add('csc');$$('mark',el).forEach(m=>m.classList.add('cur'));goTo(u)}}
  $$('#csb [data-cu],#csb [data-cd]').forEach(b=>b.disabled=!h);
}
function csStep(d){if(!CS||!CS.hits.length)return;CS.i=(CS.i+d+CS.hits.length)%CS.hits.length;Snd.play('tap');csShow()}
function openCS(){
  const c=chatById(S.active);if(!c)return;if(CS){$('#csi').focus();return}
  const bar=$('#csb');CS={q:'',hits:[],i:-1};
  bar.innerHTML=`<div class="csb"><span class="si">${I('search')}</span><input id="csi" placeholder="Поиск в чате" autocomplete="off" aria-label="Поиск в чате"><span class="cn" id="csn"></span><button class="ib up" data-cu aria-label="Предыдущее" disabled>${I('down')}</button><button class="ib" data-cd aria-label="Следующее" disabled>${I('down')}</button><button class="ib" data-cx aria-label="Закрыть поиск">${I('x')}</button></div>`;
  Snd.play('open');setTimeout(()=>$('#csi').focus(),40);
}
function closeCS(imm){
  if(!CS)return;csClear();CS=null;const bar=$('#csb');if(!bar)return;const b=$('.csb',bar);
  if(!b||imm||!S.anim||reduce){bar.innerHTML='';return}b.classList.add('out');setTimeout(()=>{if(!CS)bar.innerHTML=''},D(260));
}
$('#csb').addEventListener('input',e=>{if(e.target.id==='csi')csRun(norm(e.target.value.trim()))});
$('#csb').addEventListener('keydown',e=>{if(e.target.id!=='csi')return;
  if(e.key==='Enter'){e.preventDefault();csStep(e.shiftKey?1:-1)}else if(e.key==='Escape'){e.stopPropagation();closeCS()}else if(e.key==='ArrowUp'){e.preventDefault();csStep(-1)}else if(e.key==='ArrowDown'){e.preventDefault();csStep(1)}});
$('#csb').addEventListener('click',e=>{if(e.target.closest('[data-cu]'))csStep(-1);else if(e.target.closest('[data-cd]'))csStep(1);else if(e.target.closest('[data-cx]'))closeCS()});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'&&S.active&&!$('.pal,.sv')){e.preventDefault();openCS()}});

/* --- правка своих сообщений --- */
const canEdit=x=>x.out&&x.x&&!x.ce&&!x.voice&&!x.poll&&!x.file&&!x.fwd&&!x.photo;
function rerenderMsg(c,x){
  const el=$(`[data-u="${x.uid}"]`);if(!el)return;const i=c.msgs.indexOf(x),t=document.createElement('div');t.innerHTML=msgHTML(c,x,flags(c,i));
  const n=t.firstElementChild;n.classList.remove('stag','new');el.replaceWith(n);
  if(S.anim&&!reduce){const b=$('.bub',n);b&&b.animate([{transform:'scale(.95)'},{transform:'scale(1.02)',offset:.5},{transform:'none'}],{duration:D(420),easing:EASE})}
}
function startEdit(c,x){
  if(!canEdit(x))return;S.reply=null;S.edit=x.uid;const rb=$('#rb'),i=$('#inp');if(!rb||!i)return;
  rb.innerHTML=`<div class="replybar edit"><span class="ri">${I('pencil')}</span><i></i><div><b>Редактирование</b><span>${esc(previewOf(x))}</span></div><button class="ib" data-act="canceledit" aria-label="Отмена">${I('x')}</button></div>`;
  i.value=x.x;i.dispatchEvent(new Event('input'));i.focus();i.setSelectionRange(i.value.length,i.value.length);Snd.play('tap');
}
function cancelEdit(){
  S.edit=null;const i=$('#inp'),bar=$('.replybar');if(i){i.value='';i.dispatchEvent(new Event('input'))}
  if(bar){if(!S.anim||reduce)$('#rb').innerHTML='';else{bar.classList.add('out');setTimeout(()=>{if(!S.edit&&!S.reply&&bar.isConnected)$('#rb').innerHTML=''},D(300))}}
}
function commitEdit(c,t){
  const x=c.msgs.find(m=>m.uid===S.edit);if(!x){cancelEdit();return}
  if(t!==x.x){x.x=t;x.ed=1;rerenderMsg(c,x);renderList();Snd.play('send');if(c.p2p&&window.ORB&&ORB.edit)ORB.edit(c,x)}
  cancelEdit();
}
$('#main').addEventListener('click',e=>{if(e.target.closest('[data-act="canceledit"]'))cancelEdit()});

/* --- пересылка --- */
function openForward(c,x){
  const list=sorted().filter(k=>k.t!=='channel'&&k.t!=='bot'&&k.id!==c.id||k.id==='saved');
  const row=k=>`<div class="sr" data-fw="${k.id}">${av(k)}<div class="bd2"><b>${esc(nameOfChat(k))}</b><span>${esc(previewOf(last(k)))}</span></div></div>`;
  sheet('Переслать',`<div class="fld"><input id="fwq" placeholder="Поиск чата" autocomplete="off" aria-label="Поиск чата"></div><div id="fwl">${list.map(row).join('')}</div>`,
  (e,close,p)=>{const r=e.target.closest('[data-fw]');if(!r)return;const t=chatById(r.dataset.fw);close();forwardTo(c,x,t)});
  setTimeout(()=>{const p=$('.pal.sheet');if(!p)return;const i=$('#fwq',p);i.focus();i.addEventListener('input',()=>{const q=norm(i.value);$('#fwl',p).innerHTML=list.filter(k=>!q||norm(nameOfChat(k)).includes(q)).map(row).join('')})},60);
}
function forwardTo(c,x,t){
  const y={f:'me',out:true,st:'sent',x:x.x||'',fwd:nameOf(c,x)==='Вы'?ME.name:nameOf(c,x)};
  ['photo','ce','voice','file','code','link'].forEach(k=>{if(x[k])y[k]=x[k]});
  if(c.t==='channel'&&x.title)y.x=x.title+(x.x?'\n'+x.x:'');
  if(x.poll)y.poll={q:x.poll.q,opts:x.poll.opts.map(o=>[o[0],0]),my:-1};
  addMsg(t,y);setTimeout(()=>{y.st='read';updTick(t,y);renderList()},1000);
  Snd.play('send');toast('Переслано в «'+nameOfChat(t)+'»',t);renderList();
}

/* --- @-упоминания --- */
let MN=null;
const mnTok=k=>PEOPLE[k].u||first(PEOPLE[k].n);
function mentionOpen(tok){
  const k=Object.keys(PEOPLE).find(k=>PEOPLE[k].u===tok||first(PEOPLE[k].n)===tok);
  if(k&&k!=='bot')openChat(ensureChat(k).id);else if(tok===ME.user||tok==='Алекс'){toast('Это вы')}
}
function mnClose(){if(MN){MN.el.remove();MN=null}}
function mnUpdate(i){
  const c=chatById(S.active);if(!c||c.t!=='group'){mnClose();return}
  const pos=i.selectionStart,m=/(^|\s)@([\p{L}\d_]*)$/u.exec(i.value.slice(0,pos));if(!m){mnClose();return}
  const q=norm(m[2]),list=c.mem.filter(k=>!q||norm(PEOPLE[k].n).includes(q)||norm(mnTok(k)).startsWith(q));
  if(!list.length){mnClose();return}
  if(!MN){const el=document.createElement('div');el.className='popup mnp';$('.box').appendChild(el);MN={el,sel:0,start:pos-m[2].length-1,pos}}
  MN.list=list;MN.sel=Math.min(MN.sel,list.length-1);MN.start=pos-m[2].length-1;MN.pos=pos;
  MN.el.innerHTML=list.map((k,j)=>`<button data-mi="${k}" class="${j===MN.sel?'on':''}">${avP(k,32)}<span><b>${esc(PEOPLE[k].n)}</b><small>@${esc(mnTok(k))}</small></span></button>`).join('');
}
function mnPick(k){
  const i=$('#inp'),t=i.value,ins='@'+mnTok(k)+' ';i.value=t.slice(0,MN.start)+ins+t.slice(MN.pos);const p=MN.start+ins.length;i.setSelectionRange(p,p);mnClose();i.dispatchEvent(new Event('input'));i.focus();Snd.play('tap');
}
$('#main').addEventListener('input',e=>{if(e.target.id==='inp')mnUpdate(e.target)});
$('#main').addEventListener('mousedown',e=>{if(e.target.closest('[data-mi]'))e.preventDefault()});
$('#main').addEventListener('click',e=>{const b=e.target.closest('[data-mi]');if(b&&MN)mnPick(b.dataset.mi)});
$('#main').addEventListener('keydown',e=>{
  if(e.target.id!=='inp')return;
  if(MN){const n=MN.list.length;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();MN.sel=(MN.sel+(e.key==='ArrowDown'?1:-1)+n)%n;$$('.mnp button').forEach((b,j)=>b.classList.toggle('on',j===MN.sel));return}
    if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();e.stopPropagation();mnPick(MN.list[MN.sel]);return}
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();mnClose();return}}
  else if(e.key==='ArrowUp'&&!e.target.value&&!S.edit){const c=chatById(S.active),x=c&&[...c.msgs].reverse().find(canEdit);if(x){e.preventDefault();e.stopPropagation();startEdit(c,x)}}
},true);
AMBIENT.design&&AMBIENT.design.push(['max','@alex_morozov, глянешь мой пулл-реквест?']);
AMBIENT.hike&&AMBIENT.hike.push(['yar','@alex_morozov, ты берёшь горелку?']);

/* --- недавние и избранные Орбитки --- */
const RECENT=store.get('rce',[]),FAVCE=store.get('fce',[]);
function useCE(id){const i=RECENT.indexOf(id);if(i>=0)RECENT.splice(i,1);RECENT.unshift(id);RECENT.length=Math.min(RECENT.length,8);store.set('rce',RECENT)}
function toggleFav(id){const i=FAVCE.indexOf(id);i>=0?FAVCE.splice(i,1):FAVCE.push(id);store.set('fce',FAVCE);return i<0}
$('#layer').addEventListener('contextmenu',e=>{});
document.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-cs]');if(!b)return;e.preventDefault();const id=b.dataset.cs,on=toggleFav(id);Snd.play('pop');toast(on?'«'+CE[id].n+'» добавлена в избранное':'Убрано из избранного');const g=$('#eg');if(g)g.innerHTML=ceGrid()});
