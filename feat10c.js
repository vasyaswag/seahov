/* feat10c (1/2): скрытые чаты (T10-13), самоудаление (T10-9), код безопасности (T10-11), профиль друга (T10-17) */
{const M=ORB.m,N=ORB.n,O=ORB.o10;if(M&&N&&O){const q=O.q,box=O.box,closeBox=O.closeBox,TE=new TextEncoder(),SEC=ORB.sec;
const sty=document.createElement('style');sty.textContent='#o10rl input,#o10note{width:100%;box-sizing:border-box;padding:10px;margin:4px 0;border-radius:10px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit}#o10note{min-height:60px;resize:vertical}';document.head.appendChild(sty);
const btn=(a,t)=>`<div class="o10r"><button data-o10c="${a}">${t}</button></div>`;
const hp=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',TE.encode('orbit-hid|'+s))),b=>b.toString(16).padStart(2,'0')).join('');
let PW=null,CUR=null;
function askPw(title,set,cb){PW={set,cb};box(`<b>${title}</b><input id="o10pw" type="password" placeholder="Пароль" autocomplete="off">${set?'<input id="o10pw2" type="password" placeholder="Повторите пароль" autocomplete="off">':''}${btn('pwok','Готово')}`);const i=document.getElementById('o10pw');if(i)i.focus()}
async function pwDone(){const a=document.getElementById('o10pw'),b=document.getElementById('o10pw2');if(!a||!PW)return;const v=a.value,{set,cb}=PW;
if(set){if(v.length<4){toast('Пароль: минимум 4 символа');return}if(!b||b.value!==v){toast('Пароли не совпадают');return}store.set('hidpw',await hp(v))}else if(await hp(v)!==store.get('hidpw','')){toast('Неверный пароль');return}
PW=null;closeBox();cb()}
function leave(){toggleInfo(false);if(S.active&&chatById(S.active)&&chatById(S.active).hid){openChat('bot',{noFocus:1});app.classList.remove('in-chat')}}
function showHid(v){S.hidOpen=v;if(!v)leave();renderList()}
function setHid(c,v){const go=()=>{c.hid=v?1:0;N.saveNet();if(v&&!S.hidOpen)leave();renderList();toast(v?'Чат скрыт. Открыть: «Аккаунт» → «Скрытые чаты»':'Чат снова виден')};if(v&&!store.get('hidpw',''))askPw('Задайте пароль скрытых чатов',1,go);else go()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.hidOpen)showHid(false)});
{const _a=addMsg;addMsg=function(c,x){if(!c.hid||S.hidOpen)return _a(c,x);const m=c.muted;c.muted=true;try{return _a(c,x)}finally{c.muted=m}}}
SEC.push(()=>store.get('hidpw','')?`<button class='nbtn gh' data-o10c='hidden'>${S.hidOpen?'Спрятать скрытые чаты':'Скрытые чаты'}</button>`:'');
async function safety(k){const code=await M.safety(k),v=store.get('verif',{}),ok=code&&v[k]===code;CUR={k,code};box(`<b>Код безопасности</b>`+(code?`<p>Сравните цифры с другом лично или по видеосвязи. Если совпадают, переписку никто не подменил.</p><p style="font:600 18px 'JetBrains Mono',monospace;text-align:center">${code}</p>`+btn('verif',ok?'✓ Проверено (снять отметку)':'Отметить как проверенный'):'<p>Ключ друга ещё не получен: соединитесь хотя бы один раз.</p>'))}
function ttlBox(c){CUR={c};box('<b>Самоудаление сообщений</b><p>Действует на новые сообщения.</p>'+M.TTLS.map(t=>btn('ttl:'+t[0],((c.ttl||0)===t[0]?'✓ ':'')+t[1])).join(''))}
{const _m=chatMenuExtra;chatMenuExtra=function(c){const it=_m(c);if(!c.p2p)return it;it.push({i:'clock',t:'Самоудаление',run:()=>ttlBox(c)},{i:'lock',t:c.hid?'Убрать из скрытых':'Скрыть чат',run:()=>setHid(c,!c.hid)});if(c.t==='user')it.push({i:'lock',t:'Код безопасности',run:()=>safety(c.p)});return it}}
{const _e=extraRows;extraRows=function(c,k){let h=_e(c,k);if(!c.p2p)return h;const row=(a,ic,t,s)=>`<div data-o10c="${a}" style="--k:${k++}">${I(ic)}<span><b>${t}</b><small>${s}</small></span></div>`;
h+=row('ttlm','clock','Самоудаление',((M.TTLS.find(t=>t[0]===(c.ttl||0))||M.TTLS[0])[1]));
if(c.t==='user'){const v=store.get('verif',{})[c.p];h+=row('safe','lock','Код безопасности',v?'Проверен ✓':'Сравнить отпечатки ключей');
CHATS.filter(g=>g.p2p&&g.t==='group'&&g.mem.indexOf(c.p)>=0&&(!g.hid||S.hidOpen)).forEach(g=>{h+=row('grp:'+q(g.id),'users',q(g.n),'Общая группа')});
h+=`<textarea id="o10note" data-k="${q(c.p)}" maxlength="500" placeholder="Заметка о контакте (видна только вам)">${q(store.get('notes',{})[c.p]||'')}</textarea>`}
return h}}
document.addEventListener('input',e=>{const t=e.target;if(t.id!=='o10note')return;const n=store.get('notes',{});if(t.value)n[t.dataset.k]=t.value.slice(0,500);else delete n[t.dataset.k];store.set('notes',n)});
/* только настоящие медиа и ссылки из переписки, без демо-картинок */
{const _md=mediaOf;mediaOf=function(c){return c.p2p?c.msgs.filter(x=>x.photo&&!x.stk).map(x=>[x.photo,x.uid]):_md(c)}}
{const _r=renderItab;renderItab=function(c){if(c.p2p)c.msgs.forEach(x=>{if(!x.link){const m=/https?:\/\/[^\s<>"']+/.exec(x.x||'');if(m){let h=m[0];try{h=new URL(m[0]).hostname}catch(e){}Object.defineProperty(x,'link',{value:{t:h,s:m[0].slice(0,120)},configurable:true,writable:true,enumerable:false})}}});_r(c)}}
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('[data-o10c]');if(!t)return;const a=t.dataset.o10c,c=chatById(S.active);
if(a==='pwok')return pwDone();
if(a==='hidden'){if(S.hidOpen){showHid(false);toast('Скрытые чаты спрятаны')}else askPw('Пароль скрытых чатов',0,()=>{if(ORB.n.NET.el)ORB.n.closeNet();showHid(true)});return}
if(a==='verif'&&CUR&&CUR.code){const v=store.get('verif',{});if(v[CUR.k]===CUR.code)delete v[CUR.k];else v[CUR.k]=CUR.code;store.set('verif',v);safety(CUR.k);if(app.classList.contains('info-open'))renderInfo();return}
if(a.indexOf('ttl:')===0&&CUR&&CUR.c){M.setTtl(CUR.c,+a.slice(4));closeBox();if(app.classList.contains('info-open'))renderInfo();return}
if(!c)return;if(a==='ttlm')ttlBox(c);else if(a==='safe')safety(c.p);else if(a.indexOf('grp:')===0)openChat(a.slice(4))},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&PW&&e.target.closest&&e.target.closest('#o10rl')){e.preventDefault();pwDone()}},true);
}}
