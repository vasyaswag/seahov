/* feat10b (1/3): свой TURN (T10-1), диагностика соединений (T10-25), секции вкладки «Аккаунт» через ORB.sec */
{const N=ORB.n,NET=N.NET,SEC=ORB.sec=ORB.sec||[];
const q=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const val=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
SEC.push(()=>{const t=store.get('turn',null)||{};return`<p class='nsub'><b>Свой TURN-сервер</b><br>Нужен, если сеть блокирует прямое соединение. Действует для новых соединений.</p><input class='nin' id='o10tu' placeholder="turn:host:3478" value="${q(t.url)}"><input class='nin' id='o10tl' placeholder="Логин" value="${q(t.user)}"><input class='nin' id='o10tp' type='password' placeholder="Пароль" value="${q(t.pass)}"><button class='nbtn gh' data-o10='turn'>Сохранить TURN</button><button class='nbtn gh' data-o10='diag'>Диагностика соединений</button><div id='o10diag' class='nsub'></div>`});
ORB.accX=()=>SEC.map(f=>{try{return f()}catch(e){return''}}).join('');
function saveTurn(){const url=val('o10tu');if(!url){store.set('turn',{url:''});toast('TURN отключён');return}
if(!/^(turns?|stuns?):\S+$/i.test(url)){toast('Адрес должен начинаться с turn: или turns:');return}
const p=document.getElementById('o10tp');store.set('turn',{url,user:val('o10tl'),pass:p?p.value:''});toast('TURN сохранён')}
async function connInfo(k,st){let typ='—',rtt='';try{const r=await st.pc.getStats();let sel=null;r.forEach(v=>{if(v.type==='transport'&&v.selectedCandidatePairId)sel=r.get(v.selectedCandidatePairId)});
if(!sel)r.forEach(v=>{if(v.type==='candidate-pair'&&(v.selected||(v.nominated&&v.state==='succeeded')))sel=v});
if(sel){const L=r.get(sel.localCandidateId),R=r.get(sel.remoteCandidateId),ty=[L&&L.candidateType,R&&R.candidateType];typ=ty.indexOf('relay')>=0?'TURN':(ty.indexOf('srflx')>=0||ty.indexOf('prflx')>=0)?'STUN':'прямое';if(typeof sel.currentRoundTripTime==='number')rtt=Math.round(sel.currentRoundTripTime*1000)+' мс'}}catch(e){}
const p=PEOPLE[k];return`<div>${q(p?p.n:k)}: ${typ}${rtt?', '+rtt:''} · ICE ${q(st.pc.iceConnectionState)} · канал ${q(st.dc?st.dc.readyState:'—')}</div>`}
async function runDiag(){const box=document.getElementById('o10diag');if(!box)return;const ks=Object.keys(N.CONN).filter(k=>N.CONN[k]&&N.CONN[k].pc);if(!ks.length){box.textContent='Активных соединений нет.';return}
box.textContent='Проверяю…';const rows=await Promise.all(ks.map(k=>connInfo(k,N.CONN[k])));const b2=document.getElementById('o10diag');if(b2)b2.innerHTML=rows.join('')}
ORB.diag=runDiag;
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('[data-o10]');if(!t||!NET.el)return;const a=t.dataset.o10;if(a==='turn')saveTurn();else if(a==='diag')runDiag()});
}
/* feat10b (2/3): приглашение ссылкой #o=/#a= (T10-15), кнопка «Пригласить друга» в пустом списке (T10-14) */
{const N=ORB.n,NET=N.NET;
const sty=document.createElement('style');sty.textContent='.o10invb{margin-top:14px;padding:12px 22px;border:0;border-radius:12px;font-weight:700;font-size:15px;font-family:inherit;background:linear-gradient(135deg,#ffb020,#ff5ea8);color:#fff;cursor:pointer}.o10invb:active{transform:scale(.97)}';document.head.appendChild(sty);
const base=()=>(location.origin&&location.origin!=='null'?location.origin:'')+location.pathname;
ORB.copyCode=(k,code)=>{if(!code)return;if(k.length>1){const u=base()+'#'+(k[0]==='o'?'o':'a')+'='+encodeURIComponent(code);if(navigator.share)navigator.share({title:'Орбита',url:u}).catch(e=>{if(!e||e.name!=='AbortError')copy(u)});else copy(u)}else copy(code)};
async function hashLink(){const m=/^#([oa])=(.+)$/.exec(location.hash);if(!m||document.getElementById('onb'))return;let code;try{code=decodeURIComponent(m[2])}catch(e){return}
history.replaceState(null,'',location.pathname+location.search);
if(m[1]==='o'){N.openNet('f');NET.tab='f';NET.scr='join';NET.ans='';NET.err='';NET.msg='';try{NET.ans=await N.mkAnswer(code)}catch(e){NET.err='Ссылка не подошла: возможно, она устарела'}N.netRender()}
else{copy(code);toast('Код ответа скопирован: вставьте его в приложении, где создавали приглашение')}}
setTimeout(hashLink,800);addEventListener('hashchange',hashLink);
document.addEventListener('click',async ev=>{const t=ev.target.closest&&ev.target.closest('[data-o10inv]');if(!t)return;N.openNet('f');NET.scr='inv';NET.offer='';N.netRender();try{NET.offer=await N.mkOffer()}catch(e){NET.err='Не удалось создать код: '+(e.message||e)}N.netRender()});
}
/* feat10b (3a): «Связь» с контактом с expect-ключом (T10-2), окно-диалог и запрос списка друзей друга (T10-4) */
{const M=ORB.m,N=ORB.n;if(M&&N&&M.h&&M.sendTo){const NET=N.NET,CONN=N.CONN,RLQ={};
const q=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const okKey=k=>typeof k==='string'&&/^p_[A-Za-z0-9_-]{3,80}$/.test(k);
const sty=document.createElement('style');sty.textContent='#o10rl button{padding:8px 12px;border:0;border-radius:10px;cursor:pointer;background:rgba(128,128,128,.25);color:inherit;font:inherit}#o10rl .o10r{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 0}';document.head.appendChild(sty);
function theme(){const n=NET.el&&NET.el.querySelector('.nbox'),cs=getComputedStyle(n||document.body);let bg=cs.backgroundColor,fb=0;if(!bg||bg==='transparent'||/,\s*0\)$/.test(bg)){bg='#1f2430';fb=1}return{bg,fg:fb?'#fff':cs.color}}
function closeBox(){const o=document.getElementById('o10rl');if(o)o.remove()}
function box(html){let o=document.getElementById('o10rl');if(!o){o=document.createElement('div');o.id='o10rl';o.style.cssText='position:fixed;inset:0;z-index:9200;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:12px';o.addEventListener('click',ev=>{if(ev.target===o)o.remove()});document.body.appendChild(o)}const t=theme();o.innerHTML=`<div style="background:${t.bg};color:${t.fg};border-radius:16px;padding:16px;max-width:360px;width:100%;max-height:80vh;overflow:auto;font-size:14px;line-height:1.4">${html}<button data-o10x style="margin-top:10px;width:100%">Закрыть</button></div>`}
ORB.o10={q,okKey,box,closeBox};
/* T10-2: «Связь» в строке контакта создаёт код, принимаемый только от этого контакта */
document.addEventListener('click',async ev=>{const b=ev.target.closest&&ev.target.closest('.nrow [data-inv]');if(!b||!NET.el)return;const o=b.parentElement.querySelector('[data-open]'),k=o&&o.dataset.open;if(!k)return;ev.stopPropagation();ev.preventDefault();NET.err='';NET.msg='';NET.scr='inv';NET.offer='';N.netRender();try{NET.offer=await N.mkOffer(0,k)}catch(e){NET.err='Не удалось создать код: '+(e.message||e)}N.netRender()},true);
/* T10-4: кнопка «Друзья» у контактов в сети */
setInterval(()=>{if(!NET.el)return;NET.el.querySelectorAll('.nrow [data-open]').forEach(b=>{const k=b.dataset.open;if(!CONN[k]||b.parentElement.querySelector('[data-o10rl]'))return;const x=document.createElement('button');x.dataset.o10rl=k;x.textContent='Друзья';b.parentElement.insertBefore(x,b.nextSibling)})},800);
document.addEventListener('click',async ev=>{const t=ev.target.closest&&ev.target.closest('[data-o10rl],[data-o10x]');if(!t)return;if(t.hasAttribute('data-o10x'))return closeBox();const k=t.dataset.o10rl;RLQ[k]=Date.now();box('<p>Запрашиваю список…</p>');let ok=false;try{ok=await M.sendTo(k,{t:'fq'})}catch(e){}if(!ok){delete RLQ[k];box('<p>Друг сейчас не отвечает.</p>')}});
M.h.fq=async(ctx,from)=>{if(!PEOPLE[from]||!CONN[from])return;const l=Object.keys(CONN).filter(k=>k!==from&&PEOPLE[k]&&CONN[k]&&CONN[k].dc&&CONN[k].dc.readyState==='open').slice(0,30).map(k=>({k,n:String(PEOPLE[k].n).slice(0,40)}));M.sendTo(from,{t:'fl',l})};
M.h.fl=(ctx,from,o)=>{if(!RLQ[from]||Date.now()-RLQ[from]>60000||!Array.isArray(o.l))return;delete RLQ[from];const l=o.l.filter(z=>z&&okKey(z.k)&&z.k!==N.key&&!CONN[z.k]).slice(0,30);box(l.length?`<b>Друзья «${q(PEOPLE[from]?PEOPLE[from].n:'')}» в сети</b>`+l.map(z=>`<div class="o10r"><span>${q(String(z.n||'').slice(0,40))}</span><button data-o10go="${q(z.k)}" data-via="${q(from)}">Соединить</button></div>`).join(''):'<p>Нет доступных друзей: все уже подключены или не в сети.</p>')};
}}
/* feat10b (3b): ретрансляция rl — A→B→C: оффер и ответ идут через общего друга, само соединение A↔C прямое и принимается только при совпадении ключа (expect) */
{const M=ORB.m,N=ORB.n,O=ORB.o10;if(M&&N&&O&&M.h&&M.sendTo){const CONN=N.CONN,RLP={},q=O.q,okKey=O.okKey,box=O.box,closeBox=O.closeBox;let ASK=null;
const okCode=c=>typeof c==='string'&&c.length<3000&&c.indexOf('ORB1|')===0;
async function relayTo(via,to){if(!CONN[via]||RLP[to]||CONN[to])return;let r;try{r=await N.mkOffer(true,to);RLP[to]={st:r.st,via};setTimeout(()=>{const p=RLP[to];if(p&&p.st===r.st){delete RLP[to];if(!r.st.k){try{r.st.pc.close()}catch(e){}}}},90000);if(!(await M.sendTo(via,{t:'rl',to,k:'o',code:r.code})))throw 0;toast('Запрос отправлен через друга: ждём ответа')}catch(e){delete RLP[to];if(r&&r.st&&!r.st.k){try{r.st.pc.close()}catch(x){}}toast('Не удалось отправить запрос')}}
M.h.rl=async(ctx,from,o)=>{if(!PEOPLE[from]||!o||!okCode(o.code)||(o.k!=='o'&&o.k!=='a'))return;
if(o.to){if(!okKey(o.to)||o.to===from||o.to===N.key||!PEOPLE[o.to]||!CONN[o.to])return;M.sendTo(o.to,{t:'rl',src:from,k:o.k,code:o.code,n:String(PEOPLE[from].n).slice(0,40)});return}
if(!okKey(o.src)||o.src===N.key)return;
if(o.k==='a'){const p=RLP[o.src];if(!p||p.via!==from)return;delete RLP[o.src];try{await N.acceptAnswer(o.code,p.st)}catch(e){}return}
if(CONN[o.src]||(ASK&&Date.now()-ASK.t<60000))return;
ASK={via:from,o,t:Date.now()};box(`<p><b>${q(PEOPLE[from].n)}</b> предлагает соединиться с <b>${q(String(o.n||'друг').slice(0,40))}</b>.</p><div class="o10r"><button data-o10ok>Принять</button><button data-o10no>Отклонить</button></div>`)};
async function accept(){const a=ASK;ASK=null;if(!a||!CONN[a.via])return box('<p>Друг уже не на связи.</p>');box('<p>Соединяюсь…</p>');let r;try{r=await N.mkAnswer(a.o.code,a.o.src);if(!(await M.sendTo(a.via,{t:'rl',to:a.o.src,k:'a',code:r.code})))throw 0;closeBox();toast('Ответ отправлен: ждём подключения');setTimeout(()=>{if(r.st&&!r.st.k){try{r.st.pc.close()}catch(e){}}},90000)}catch(e){if(r&&r.st){try{r.st.pc.close()}catch(x){}}box('<p>Не удалось соединиться: приглашение устарело.</p>')}}
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('[data-o10go],[data-o10ok],[data-o10no]');if(!t)return;if(t.hasAttribute('data-o10ok'))return accept();if(t.hasAttribute('data-o10no')){ASK=null;return closeBox()}const to=t.dataset.o10go,via=t.dataset.via;closeBox();if(okKey(to)&&okKey(via))relayTo(via,to)});
}}
