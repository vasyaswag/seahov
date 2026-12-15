/* ---------- Этап 3: Орбитки, Премиум, дни рождения, истории, поиск, каталог ---------- */
Object.assign(P,{
 gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8h14v-8M8 8a2.5 2.5 0 1 1 4-2 2.5 2.5 0 1 1 4 2"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
 map:'<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'});
const norm=t=>String(t||'').toLowerCase().replace(/ё/g,'е');
const CONG={};
const premStar=()=>S.prem?`<span class="prem-star" title="Орбита Премиум"><svg viewBox="0 0 24 24"><path d="${_star(12,12.5,10,4.3)}"/></svg></span>`:'';

/* --- эффекты --- */
function ptFill(n,emoji,px){if(emoji&&emoji[0]===':'&&CE[emoji.slice(1,-1)]){n.innerHTML=ceH(emoji.slice(1,-1));n.classList.add('cept');n.style.setProperty('--w',px+'px');n.style.fontSize='0'}}
function shower(id,n=12){
  if(!S.anim||!S.fxBurst||reduce)return;
  for(let i=0;i<n;i++){const e=document.createElement('span');e.className='shw';e.innerHTML=ceH(id);const w=30+Math.random()*34;
    e.style.cssText=`width:${w}px;height:${w}px;left:${4+Math.random()*90}vw;top:0`;layer.appendChild(e);
    const rise=innerHeight*(.5+Math.random()*.5),dx=(Math.random()-.5)*140;
    e.animate([{transform:`translate(0,${innerHeight+60}px) scale(.4) rotate(0)`,opacity:0},{opacity:1,offset:.12},{transform:`translate(${dx}px,${innerHeight-rise}px) scale(1) rotate(${(Math.random()-.5)*60}deg)`,opacity:1,offset:.78},{transform:`translate(${dx*1.2}px,${innerHeight-rise-40}px) scale(.8)`,opacity:0}],
      {duration:D(2200+Math.random()*1600),delay:D(i*85+Math.random()*200),easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'}).onfinish=()=>e.remove()}
}
function confetti(n=110){
  if(!S.anim||reduce)return;const cols=['#ff4d6d','#ffd23f','#3bd5ff','#7cf29a','#c77dff','#ff9f1c','#ffffff'];
  for(let i=0;i<n;i++){const e=document.createElement('i');e.className='conf';const x0=innerWidth*(.15+Math.random()*.7);
    e.style.cssText=`left:${x0}px;top:-20px;background:${rnd(cols)};width:${6+Math.random()*6}px;height:${10+Math.random()*8}px`;layer.appendChild(e);
    const dx=(Math.random()-.5)*innerWidth*.6;
    e.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${dx}px,${innerHeight*.45}px) rotate(${360*(Math.random()-.3)}deg)`,opacity:1,offset:.5},{transform:`translate(${dx*1.3}px,${innerHeight+40}px) rotate(${700*Math.random()}deg)`,opacity:.9}],
      {duration:D(2400+Math.random()*1800),delay:D(Math.random()*500),easing:'cubic-bezier(.3,.5,.5,1)',fill:'backwards'}).onfinish=()=>e.remove()}
}
function ceFx(id,small){
  if(!CE[id])return;const party=['cake','party','gem','crown','coin','star'].includes(id);
  if(party&&!small)confetti(id==='cake'||id==='party'?120:70);
  shower(id,small?5:id==='cake'?6:14);
}
function ceGrid(){
  let k=0,h='';const cell=(i,x='')=>`<button data-cs="${i}" class="${CE[i].p&&!S.prem?'lk':''}" style="--k:${k++}" title="${CE[i].n}">${ceH(i)}</button>`;
  if(typeof FAVCE!=='undefined'&&FAVCE.length)h+='<h6>★ Избранные</h6>'+FAVCE.map(i=>cell(i)).join('');
  if(typeof RECENT!=='undefined'&&RECENT.length)h+='<h6>Недавние</h6>'+RECENT.map(i=>cell(i)).join('');
  h+='<h6>Орбитки</h6>'+CE_IDS.filter(i=>!CE[i].p).map(i=>cell(i)).join('');
  h+='<h6 class="pr">★ Орбита Премиум</h6>'+CE_IDS.filter(i=>CE[i].p).map(i=>cell(i)).join('');
  return h+'<p class="ceh">Правый клик по Орбитке: добавить в избранное</p>';
}

/* --- общие листы --- */
function sheet(title,html,onclick){
  const s=scrim('pl'),p=document.createElement('div');p.className='pal sheet';Snd.play('open');
  p.innerHTML=`<div class="sh2"><b>${title}</b><button class="ib" data-x aria-label="Закрыть">${I('x')}</button></div><div class="rs scroll" id="shb">${html}</div>`;
  layer.appendChild(p);const close=()=>{closeLayer(s);closeLayer(p)};s.onclick=close;
  p.addEventListener('click',e=>{if(e.target.closest('[data-x]'))return close();onclick&&onclick(e,close,p)});
  return{p,close};
}
function ensureChat(k){
  let c=CHATS.find(x=>x.t==='user'&&x.p===k);
  if(!c){c={id:'u_'+k,t:'user',p:k,unread:0,draft:'',byKey:{},muted:false,msgs:[{uid:++UID,f:k,out:false,x:'Привет! Рад видеть тебя в Орбите 👋',t:new Date(),rx:{},st:'read'}]};CHATS.push(c)}
  c.gone=0;return c;
}

/* --- Премиум --- */
function togglePrem(){
  if(!S.prem){S.prem=true;confetti(130);shower('crown',10);Snd.play('theme');toast('Орбита Премиум активирован ✨')}
  else{S.prem=false;const sk=SKINS.find(k=>k.id===S.skin);if(sk&&sk.prem){S.skin='auto';applySkin('auto')};toast('Премиум отключён')}
  savePrefs();
}
function premHTML(){
  const on=S.prem,ft=[['smile','#ff7a45','7 эксклюзивных Орбиток','Зелье, сундук, кристалл, меч, корона, галактика и НЛО'],['user','#7a5cff','Сияющая рамка аватара','Переливается вокруг вашего фото'],['palette','#e0457b','3 премиум-темы','Аврора, Золото и Орхидея'],['crown','#f5b301','Значок ★ рядом с именем','Виден в профиле и списке участников'],['zap','#12b886','Корона среди быстрых реакций','И эффекты на весь экран для Орбиток']];
  return`<div class="pv-hero">${ceH('crown')}<h3>Орбита Премиум</h3><p>${on?'Подписка активна. Спасибо, что вы с нами!':'Больше эмоций, красоты и анимации'}</p></div>
  <div class="pv-em">${CE_IDS.filter(k=>CE[k].p).map(k=>ceH(k)).join('')}</div>
  ${on?'':`<div class="pv-pl"><button data-plan="m" class="${S.pplan==='m'?'on':''}"><b>7,99 Br</b><small>в месяц</small></button><button data-plan="y" class="${S.pplan!=='m'?'on':''}"><em>−33%</em><b>63,99 Br</b><small>в год</small></button></div>`}
  <div class="pv-ft">${ft.map(([i,c,t,d],k)=>`<div style="--k:${k}"><i style="--c:${c}">${I(i)}</i><span><b>${t}</b><small>${d}</small></span></div>`).join('')}</div>
  <button class="btn ${on?'g':'pr'}" data-prem style="width:100%;margin-top:14px">${on?'Отключить Премиум':'Активировать бесплатно'}</button>
  <p class="pv-demo">Это демонстрация: оплата не требуется, данные карты не запрашиваются.</p>`;
}

/* --- дни рождения --- */
const bdToday=k=>{const p=PEOPLE[k],t=new Date();return!!(p&&p.b&&p.b[0]===t.getMonth()+1&&p.b[1]===t.getDate())};
const bdNext=b=>{const n=new Date(),t0=new Date(n.getFullYear(),n.getMonth(),n.getDate());let d=new Date(n.getFullYear(),b[0]-1,b[1]);if(d<t0)d=new Date(n.getFullYear()+1,b[0]-1,b[1]);return d};
const bdDays=b=>{const n=new Date(),t0=new Date(n.getFullYear(),n.getMonth(),n.getDate());return Math.round((bdNext(b)-t0)/864e5)};
const bdAge=p=>bdNext(p.b).getFullYear()-p.by;
const yrs=n=>n%10===1&&n%100!==11?'год':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'года':'лет';
const dayW=n=>n%10===1&&n%100!==11?'день':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'дня':'дней';
const bdDate=b=>b[1]+' '+MON[b[0]-1];
const bdISO=p=>p.b?`${p.by||2000}-${pad(p.b[0])}-${pad(p.b[1])}`:'';
function bdRow(k,i){
  const p=PEOPLE[k],today=bdToday(k),d=bdDays(p.b);
  const t=today?`Сегодня · исполняется ${bdAge(p)}`:`${bdDate(p.b)} · через ${d} ${dayW(d)}`;
  return`<div style="--k:${i}">${I('gift')}<span><b>${t}</b><small>День рождения</small></span>${today?`<button class="go2" data-cong="${k}">${CONG[k]?'Поздравлено ✓':'Поздравить'}</button>`:''}</div>`;
}
const WISHES=[p=>`С днём рождения, ${first(p.n)}! 🎉 Пусть всё задуманное сбывается.`,p=>`${first(p.n)}, поздравляю! Желаю много света, тёплых людей и вдохновения ✨`,p=>`С днюхой, ${first(p.n)}! Здоровья, ярких путешествий и отличного настроения 🥳`,p=>`${first(p.n)}, с днём рождения! Пусть этот год будет лучшим 💫`];
function bdBar(c,el){
  if(c.t!=='user'||!bdToday(c.p)||CONG[c.p])return false;const p=PEOPLE[c.p];
  el.innerHTML=`<div class="pinbar bdc">${ceH('cake')}<div><b>Сегодня день рождения!</b><span>${esc(first(p.n))} · исполняется ${bdAge(p)}</span></div><button class="go" data-cong="${c.p}">Поздравить</button></div>`;return true;
}
function renderBd(){
  const el=$('#bdbar');if(!el)return;
  const ks=Object.keys(PEOPLE).filter(k=>k!=='bot'&&PEOPLE[k].b&&!PEOPLE[k].dir);let h='';
  const today=ks.filter(bdToday);
  if(today.length){const k=today[0],p=PEOPLE[k],done=CONG[k];
    h=`<div class="bdb ${done?'done':''}">${ceH('cake')}<div><b>${done?'Вы поздравили':'Сегодня день рождения'}</b><span>${esc(p.n)}${today.length>1?` и ещё ${today.length-1}`:''} · ${bdAge(p)}</span></div><button data-cong="${k}">${done?'Открыть чат':'Поздравить'}</button></div>`}
  else{const nx=ks.map(k=>[k,bdDays(PEOPLE[k].b)]).filter(a=>a[1]<=7).sort((a,b)=>a[1]-b[1])[0];
    if(nx)h=`<div class="bdb soon">${ceH('party')}<div><b>Скоро день рождения</b><span>${esc(PEOPLE[nx[0]].n)} · через ${nx[1]} ${dayW(nx[1])}</span></div><button data-bdl>Все</button></div>`}
  if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}
}
function congrats(k){
  const p=PEOPLE[k];if(!p)return;const c=ensureChat(k);
  $$('.pal').forEach(x=>closeLayer(x));$$('.scrim.pl').forEach(x=>closeLayer(x));
  openChat(c.id,{noFocus:1});
  if(CONG[k])return;CONG[k]=1;
  const live=()=>S.active===c.id;
  setTimeout(()=>{if(live())send(rnd(WISHES)(p))},520);
  setTimeout(()=>{if(live())send('',{ce:'cake',x:''})},1700);
  setTimeout(()=>{renderBd();renderPin(c,true);renderList()},900);
}
function openBdays(){
  const ks=Object.keys(PEOPLE).filter(k=>k!=='bot'&&PEOPLE[k].b).sort((a,b)=>bdDays(PEOPLE[a].b)-bdDays(PEOPLE[b].b));
  sheet('Дни рождения',`<div class="bdl">${ks.map((k,i)=>{const p=PEOPLE[k],d=bdDays(p.b),t=d===0;
    return`<div class="mem" style="--k:${i}" data-pp="${k}">${avP(k,44)}<span><b>${esc(p.n)}${t?' 🎂':''}</b><small>${bdDate(p.b)} · исполнится ${bdAge(p)}</small></span>${t?`<button data-cong="${k}">${CONG[k]?'Открыть чат':'Поздравить'}</button>`:`<span class="dl">через ${d} ${dayW(d)}</span>`}</div>`}).join('')}</div>`,
  (e,close)=>{const cg=e.target.closest('[data-cong]');if(cg){congrats(cg.dataset.cong);return}const pp=e.target.closest('[data-pp]');if(pp){close();setTimeout(()=>openChat(ensureChat(pp.dataset.pp).id),200)}});
}
$('#bdbar').addEventListener('click',e=>{const cg=e.target.closest('[data-cong]');if(cg){congrats(cg.dataset.cong);return}if(e.target.closest('[data-bdl]'))openBdays()});
$('#main').addEventListener('click',e=>{const cg=e.target.closest('[data-cong]');if(cg)congrats(cg.dataset.cong)});
setInterval(renderBd,60000);

/* --- истории --- */
const SEEN=new Set(),MYST=[];let SV=null;
const stAgo=h=>h<1?'только что':h<2?'час назад':Math.round(h)+' ч назад';
function renderStories(){
  const el=$('#strs');if(!el)return;
  const keys=Object.keys(STORIES).sort((a,b)=>SEEN.has(a)-SEEN.has(b));
  el.innerHTML=`<div class="st1 me ${MYST.length?'has':''}" data-sv="me" style="--k:0"><div class="rg">${meAv(0)}<i class="plus">${I('plus')}</i></div><span class="nm">Вы</span></div>`+
    keys.map((k,i)=>`<div class="st1 ${SEEN.has(k)?'seen':''}" data-sv="${k}" style="--k:${i+1}"><div class="rg">${avP(k)}</div><span class="nm">${esc(first(PEOPLE[k].n))}</span></div>`).join('');
}
$('#strs').addEventListener('click',e=>{const t=e.target.closest('[data-sv]');if(!t)return;const k=t.dataset.sv;
  if(k==='me'){if(e.target.closest('.plus')||!MYST.length)addStory();else openStory('me')}else openStory(k)});
function openStory(key){
  const arr=key==='me'?MYST:STORIES[key];if(!arr||!arr.length)return;
  if(SV)svClose(true);
  const order=['me',...Object.keys(STORIES)].filter(k=>k==='me'?MYST.length:1);
  const root=document.createElement('div');root.className='sv';
  root.innerHTML='<div class="card"><div class="stage"></div><div class="bars"></div><div class="who"></div><div class="cap"></div><div class="zone l"></div><div class="zone r"></div><div class="rep"></div></div>';
  layer.appendChild(root);Snd.play('open');SV={key,i:0,order,root,anim:null,pd:0};
  root.addEventListener('click',e=>{if(e.target===root||e.target.closest('[data-x]'))svClose()});
  root.addEventListener('pointerdown',e=>{if(!SV||e.target.closest('.rep,.who'))return;SV.pd=Date.now();SV.anim&&SV.anim.pause()});
  root.addEventListener('pointerup',e=>{if(!SV||!SV.pd)return;const dt=Date.now()-SV.pd,z=e.target.closest('.zone');SV.pd=0;
    if(dt<260&&z){z.classList.contains('l')?svPrev():svNext();return}SV.anim&&SV.anim.play()});
  root.addEventListener('focusin',e=>{if(e.target.closest('.rep')&&SV)SV.anim&&SV.anim.pause()});
  root.addEventListener('focusout',e=>{if(e.target.closest('.rep')&&SV&&!SV.pd)SV.anim&&SV.anim.play()});
  root.addEventListener('keydown',e=>{if(e.target.id==='svr'&&e.key==='Enter'&&e.target.value.trim()){svSend(SV.key,e.target.value.trim());e.target.value='';e.target.blur()}});
  root.addEventListener('click',e=>{const q=e.target.closest('[data-sq]');if(q&&SV){const id=q.dataset.sq;shower(id,10);svSend(SV.key,'',id);Snd.play('rx')}});
  svShow();
}
function svShow(){
  const{key,root}=SV,arr=key==='me'?MYST:STORIES[key],st=arr[SV.i],me=key==='me';
  SEEN.add(key);const ring=$(`.st1[data-sv="${key}"]`);if(ring&&!me)ring.classList.add('seen');
  $('.bars',root).innerHTML=arr.map((_,j)=>`<i class="${j<SV.i?'done':''}"><u></u></i>`).join('');
  const w=me?{n:ME.name,a:meAv(38)}:{n:PEOPLE[key].n,a:avP(key,38)};
  $('.who',root).innerHTML=`${w.a}<div><b>${esc(w.n)}</b><small>${stAgo(st.h)}</small></div><button class="ib x" data-x aria-label="Закрыть">${I('x')}</button>`;
  const stage=$('.stage',root),old=$$('img',stage),img=new Image();img.src=imgSrc(st.p);img.alt='';img.draggable=false;stage.appendChild(img);
  img.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover';
  if(S.anim&&!reduce)img.animate([{opacity:0,transform:'scale(1.06)'},{opacity:1,transform:'scale(1)'}],{duration:D(380),easing:EASE});
  old.forEach(o=>setTimeout(()=>o.remove(),D(400)));
  const cap=$('.cap',root);cap.textContent=st.c||'';cap.style.display=st.c?'':'none';
  $('.rep',root).innerHTML=me?'':`<input id="svr" placeholder="Ответить ${esc(first(PEOPLE[key].n))}…" aria-label="Ответ на историю" autocomplete="off"><button data-sq="heart" aria-label="Сердце">${ceH('heart')}</button><button data-sq="fire" aria-label="Огонь">${ceH('fire')}</button><button data-sq="laugh" aria-label="Смех">${ceH('laugh')}</button>`;
  const u=$$('.bars i u',root)[SV.i];SV.anim&&SV.anim.cancel();
  SV.anim=u.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:D(5500),easing:'linear',fill:'forwards'});SV.anim.onfinish=()=>svNext();
}
function svNext(){
  if(!SV)return;const arr=SV.key==='me'?MYST:STORIES[SV.key];
  if(SV.i<arr.length-1){SV.i++;svShow();return}
  const ix=SV.order.indexOf(SV.key);if(ix<SV.order.length-1){SV.key=SV.order[ix+1];SV.i=0;svShow()}else svClose();
}
function svPrev(){
  if(!SV)return;if(SV.i>0){SV.i--;svShow();return}
  const ix=SV.order.indexOf(SV.key);if(ix>0){SV.key=SV.order[ix-1];SV.i=(SV.key==='me'?MYST:STORIES[SV.key]).length-1;svShow()}else svShow();
}
function svClose(imm){
  if(!SV)return;const r=SV.root;SV.anim&&SV.anim.cancel();SV=null;Snd.play('close');
  if(imm||!S.anim)r.remove();else{r.classList.add('out');setTimeout(()=>r.remove(),D(260))}
}
function svSend(k,text,ce){
  const c=ensureChat(k),x={f:'me',out:true,x:text||'',st:'sent'};if(ce)x.ce=ce;
  addMsg(c,x);setTimeout(()=>{x.st=S.rcpt===false?'sent':'read';updTick(c,x);renderList()},1200);respond(c,text||'',x);
  toast(ce?'Реакция отправлена':'Ответ на историю отправлен',c);
}
document.addEventListener('keydown',e=>{if(!SV||e.target.id==='svr')return;if(e.key==='ArrowRight'){svNext()}else if(e.key==='ArrowLeft'){svPrev()}});
function addStory(){
  let pick=null;
  sheet('Новая история',`<div class="sv-pick">${PH_ALL.map(k=>`<button data-pk="${k}" aria-label="Фото ${k}"><img src="${imgSrc(k)}" alt=""></button>`).join('')}</div><div class="fld"><label for="svc">Подпись</label><input id="svc" maxlength="60" placeholder="Что происходит?"></div><button class="btn pr" data-pub disabled style="opacity:.5">Опубликовать</button>`,
  (e,close,p)=>{const b=e.target.closest('[data-pk]');
    if(b){pick=b.dataset.pk;$$('[data-pk]',p).forEach(x=>x.classList.toggle('on',x===b));const pb=$('[data-pub]',p);pb.disabled=false;pb.style.opacity=1;Snd.play('tap');return}
    if(e.target.closest('[data-pub]')&&pick){MYST.unshift({p:pick,c:$('#svc',p).value.trim(),h:0});close();renderStories();toast('История опубликована');setTimeout(()=>openStory('me'),330)}});
}

/* --- подписка и каталог --- */
const chanList=()=>CHATS.filter(c=>c.t==='channel');
function syncSubBtns(){$$('[data-sub]').forEach(b=>{const c=chatById(b.dataset.sub),on=c&&!c.gone;b.classList.toggle('on',on);b.textContent=on?'Вы подписаны':'Подписаться'})}
function subscribe(c){
  if(!c||!c.gone)return;c.gone=0;c.subs++;c.unread=0;Snd.play('pop');toast('Вы подписались на «'+c.n+'»',c);
  renderList();if(S.active===c.id)openChat(c.id,{noFocus:1});syncSubBtns();
}
function unsub(c){if(S.active===c.id){removeChat(c)}else{c.gone=1;c.subs=Math.max(0,c.subs-1);c.pin=0;Snd.play('del');toast('Вы отписались от канала');renderList()}syncSubBtns()}
function chanCard(c,i){const ph=(c.msgs.find(x=>x.photo)||{}).photo||avKey(c),on=!c.gone;
  return`<div class="cc" data-ch="${c.id}" style="--k:${i}"><div class="cv">${avImg(ph)}</div><div class="bd2"><b>${esc(c.n)}</b><small>${short(c.subs)} подписчиков · ${esc(c.cat||'Каналы')}</small><small>${esc(c.desc||'')}</small></div><button class="sub ${on?'on':''}" data-sub="${c.id}">${on?'Вы подписаны':'Подписаться'}</button></div>`}
function openCatalog(){
  let cat='Все';const cats=['Все',...new Set(chanList().map(c=>c.cat).filter(Boolean))];
  const list=()=>chanList().filter(c=>cat==='Все'||c.cat===cat).sort((a,b)=>b.subs-a.subs).map(chanCard).join('');
  const sh=sheet('Каталог каналов',`<div class="chips2">${cats.map(k=>`<button data-cat="${k}" class="${k===cat?'on':''}">${k}</button>`).join('')}</div><div class="cat" id="catl">${list()}</div>`,
  (e,close,p)=>{
    const ct=e.target.closest('[data-cat]');if(ct){cat=ct.dataset.cat;$$('[data-cat]',p).forEach(b=>b.classList.toggle('on',b===ct));$('#catl',p).innerHTML=list();Snd.play('tap');return}
    const sb=e.target.closest('[data-sub]');if(sb){const c=chatById(sb.dataset.sub);c.gone?subscribe(c):unsub(c);return}
    const cc=e.target.closest('[data-ch]');if(cc){close();setTimeout(()=>openChat(cc.dataset.ch),220)}});
}

/* --- глобальный поиск --- */
let sres=null,sbtn=null;
const hlq=(t,q)=>{t=String(t||'');const n=norm(t),i=q?n.indexOf(q):-1;return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length))};
const msgText=x=>[x.title,x.x,x.poll&&x.poll.q,x.file&&x.file[0],x.link&&x.link.t].filter(Boolean).join(' · ');
function openSearch(){
  if(sres)return;sres=document.createElement('div');sres.className='sres scroll';sres.style.top=$('.sh').offsetHeight+'px';
  sres.addEventListener('mousedown',e=>e.preventDefault());sres.addEventListener('click',onSres);$('#side').appendChild(sres);sbtn=document.createElement('button');sbtn.className='sclose';sbtn.setAttribute('aria-label','Закрыть поиск');sbtn.innerHTML=I('x');sbtn.style.cssText='position:absolute;right:12px;top:'+Math.round($('.sh').offsetHeight/2-16)+'px;z-index:6;width:32px;height:32px;border:0;border-radius:50%;background:rgba(128,128,128,.2);color:inherit;display:grid;place-items:center;cursor:pointer;padding:0';sbtn.addEventListener('mousedown',e=>e.preventDefault());sbtn.addEventListener('click',finishSearch);$('#side').appendChild(sbtn);drawSearch();
}
function closeSearch(){if(!sres)return;if(sbtn){sbtn.remove();sbtn=null}const el=sres;sres=null;if(S.anim&&!reduce){el.classList.add('out');setTimeout(()=>el.remove(),D(220))}else el.remove()}
function doSearch(){if(!sres)openSearch();else drawSearch()}
function finishSearch(){const q=$('#q');q.value='';S.q='';closeSearch();q.blur()}
function drawSearch(){
  if(!sres)return;const raw=S.q.trim(),q=norm(raw.replace(/^@/,'')),qd=raw.replace(/\D/g,'');let k=0,h='';
  const row=(att,inner)=>`<div class="sr" ${att} style="--k:${Math.min(k++,14)}">${inner}</div>`;
  const chRow=c=>row(`data-ch="${c.id}"`,`${av(c)}<div class="bd2"><b>${hlq(c.n,q)}</b><span>${short(c.subs)} подписчиков · ${esc(c.cat||'Канал')}${c.u?' · @'+hlq(c.u,q):''}</span></div><button class="sub ${c.gone?'':'on'}" data-sub="${c.id}">${c.gone?'Подписаться':'Вы подписаны'}</button>`);
  const ppRow=kk=>{const p=PEOPLE[kk];return row(`data-pp="${kk}"`,`${avP(kk,46)}<div class="bd2"><b>${hlq(p.n,q)}${bdToday(kk)?' 🎂':''}</b><span>${p.u?'@'+hlq(p.u,q):''}${p.city?' · '+hlq(p.city,q):''}${p.ph?' · '+esc(p.ph):''}</span></div>`)};
  if(!q&&!qd){
    h+=`<div class="hint">${['@alina_g','пирог','горы','Минск','+375 29','канал'].map(t=>`<button data-qs="${t}">${t}</button>`).join('')}<button data-cat>Каталог каналов</button></div>`;
    const top=chanList().filter(c=>c.gone).sort((a,b)=>b.subs-a.subs).slice(0,5);
    h+=`<h6>Каналы для вас<small>${top.length} из ${chanList().length}</small></h6>`+top.map(chRow).join('');
    const ppl=Object.keys(PEOPLE).filter(kk=>PEOPLE[kk].dir&&!CHATS.some(c=>c.t==='user'&&c.p===kk&&!c.gone));
    if(ppl.length)h+=`<h6>Люди в Орбите</h6>`+ppl.slice(0,4).map(ppRow).join('');
    sres.innerHTML=h;return;
  }
  const hit=(...f)=>f.some(v=>v&&norm(v).includes(q))||(qd.length>=3&&f.some(v=>v&&/^\+?[\d\s()-]+$/.test(v)&&v.replace(/\D/g,'').includes(qd)));
  const chats=sorted().filter(c=>c.t!=='channel'&&(hit(nameOfChat(c),c.p&&PEOPLE[c.p].u,c.p&&PEOPLE[c.p].ph,c.p&&PEOPLE[c.p].city,c.desc)));
  if(chats.length)h+=`<h6>Чаты и люди<small>${chats.length}</small></h6>`+chats.slice(0,6).map(c=>{const p=c.p&&PEOPLE[c.p];
    return row(`data-chat="${c.id}"`,`${av(c)}<div class="bd2"><b>${hlq(nameOfChat(c),q)}${p&&bdToday(c.p)?' 🎂':''}</b><span>${p&&p.u&&norm(p.u).includes(q)?'@'+hlq(p.u,q):p&&p.ph&&qd.length>=3&&p.ph.replace(/\D/g,'').includes(qd)?esc(p.ph):esc(previewOf(last(c)))}</span></div>`)}).join('');
  const chs=chanList().filter(c=>hit(c.n,c.u,c.desc,c.cat)).sort((a,b)=>b.subs-a.subs);
  if(chs.length)h+=`<h6>Каналы<small>${chs.length}</small></h6>`+chs.slice(0,6).map(chRow).join('');
  const ppl=Object.keys(PEOPLE).filter(kk=>kk!=='bot'&&!CHATS.some(c=>c.t==='user'&&c.p===kk&&!c.gone)&&hit(PEOPLE[kk].n,PEOPLE[kk].u,PEOPLE[kk].ph,PEOPLE[kk].city,PEOPLE[kk].bio));
  if(ppl.length)h+=`<h6>Люди в Орбите<small>${ppl.length}</small></h6>`+ppl.slice(0,5).map(ppRow).join('');
  if(q.length>=2){const ms=[];CHATS.forEach(c=>{if(c.gone&&c.t!=='channel'||c.hid&&!S.hidOpen)return;c.msgs.forEach(x=>{const t=msgText(x);if(t&&norm(t).includes(q))ms.push([c,x,t])})});
    ms.sort((a,b)=>b[1].t-a[1].t);
    if(ms.length)h+=`<h6>Сообщения<small>${ms.length}</small></h6>`+ms.slice(0,12).map(([c,x,t])=>{const i=norm(t).indexOf(q),s=Math.max(0,i-26),sn=(s?'…':'')+t.slice(s,s+90);
      return row(`data-msg="${c.id}:${x.uid}"`,`${av(c)}<div class="bd2"><b>${esc(nameOfChat(c))}${c.gone?' <small style="color:var(--muted);font-weight:600">· не подписаны</small>':''}</b><span>${hlq(sn,q)}</span></div><small style="color:var(--muted)">${fmtList(x.t)}</small>`)}).join('')}
  sres.innerHTML=h||`<div class="empty">${I('search')}<h4>Ничего не найдено</h4><span>Попробуйте имя, @username, номер телефона или название канала</span></div>`;
}
function onSres(e){
  const qs=e.target.closest('[data-qs]');if(qs){const i=$('#q');i.value=qs.dataset.qs;S.q=i.value;i.focus();drawSearch();Snd.play('tap');return}
  if(e.target.closest('button[data-cat]')){finishSearch();openCatalog();return}
  const sb=e.target.closest('[data-sub]');if(sb){e.stopPropagation();const c=chatById(sb.dataset.sub);c.gone?subscribe(c):unsub(c);return}
  const ch=e.target.closest('[data-ch]');if(ch){const id=ch.dataset.ch;finishSearch();openChat(id,{noFocus:1});return}
  const ct=e.target.closest('[data-chat]');if(ct){const id=ct.dataset.chat;finishSearch();openChat(id,{noFocus:1});return}
  const pp=e.target.closest('[data-pp]');if(pp){const id=ensureChat(pp.dataset.pp).id;finishSearch();openChat(id,{noFocus:1});return}
  const ms=e.target.closest('[data-msg]');if(ms){const[id,u]=ms.dataset.msg.split(':');finishSearch();openChat(id,{noFocus:1});setTimeout(()=>goTo(u),520)}
}
$('#q').addEventListener('focus',openSearch);
$('#q').addEventListener('blur',()=>setTimeout(()=>{if(!S.q.trim())closeSearch()},180));
