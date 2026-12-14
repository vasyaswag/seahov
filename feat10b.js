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
