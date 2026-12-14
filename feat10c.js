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
/* feat10c (2/2): свои стикеры (T10-16), напоминание о копии (T10-18), биометрия (T10-12) */
{const N=ORB.n,SEC=ORB.sec;if(N&&SEC){
const sty=document.createElement('style');sty.textContent='.emo .g.st button img{width:58px;height:58px;object-fit:contain;pointer-events:none}#o10bk{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:8500;width:min(420px,calc(100% - 24px));box-sizing:border-box;padding:14px;border-radius:14px;background:var(--panel,#1f2430);color:var(--fg,#fff);box-shadow:0 8px 30px rgba(0,0,0,.35);display:flex;flex-wrap:wrap;gap:8px;align-items:center}#o10bk span{flex:1 1 100%}#o10bk button{padding:8px 14px;border:0;border-radius:10px;background:rgba(128,128,128,.25);color:inherit;font:inherit;cursor:pointer}';document.head.appendChild(sty);
const list=()=>store.get('stks',[]).filter(d=>N.cleanImg(d));
function decorate(){const eg=document.getElementById('eg');if(!eg||!eg.classList.contains('st')||eg.querySelector('[data-o10add]'))return;eg.insertAdjacentHTML('afterbegin',`<button data-o10add title="Добавить свой стикер">➕</button>`+list().map((d,i)=>`<button data-o10s="${i}" title="Правый клик: удалить"><img src="${d}" alt="Стикер"></button>`).join(''))}
function redraw(){const eg=document.getElementById('eg');if(!eg)return;eg.querySelectorAll('[data-o10add],[data-o10s]').forEach(e=>e.remove());decorate()}
function addSticker(f){const u=URL.createObjectURL(f),im=new Image();im.onerror=()=>{URL.revokeObjectURL(u);toast('Не удалось открыть картинку')};
im.onload=()=>{URL.revokeObjectURL(u);const k=Math.min(1,256/Math.max(im.naturalWidth,im.naturalHeight,1)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.naturalWidth*k));cv.height=Math.max(1,Math.round(im.naturalHeight*k));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);const d=cv.toDataURL('image/webp',.9),l=list();if(l.indexOf(d)>=0)return toast('Такой стикер уже есть');l.unshift(d);store.set('stks',l.slice(0,24));toast(store.get('stks',[])[0]===d?'Стикер добавлен':'Не хватило места для стикера');redraw()};im.src=u}
function sendSticker(i){const d=list()[i],c=chatById(S.active);closeMenus();if(!d||!c)return;const x={f:'me',out:true,x:'',photo:d,stk:1,st:'sent'};Snd.play('send');addMsg(c,x);if(c.p2p)ORB.send(c,x)}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-et],[data-o10add],[data-o10s]');if(!t)return;if(t.hasAttribute('data-et')){setTimeout(decorate,0);return}e.stopPropagation();e.preventDefault();
if(t.hasAttribute('data-o10s'))return sendSticker(+t.dataset.o10s);const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files&&i.files[0];if(f)addSticker(f)};i.click()},true);
document.addEventListener('contextmenu',e=>{const t=e.target.closest&&e.target.closest('[data-o10s]');if(!t)return;e.preventDefault();e.stopPropagation();const l=list();l.splice(+t.dataset.o10s,1);store.set('stks',l);redraw();toast('Стикер удалён')},true);
/* резервная копия по расписанию */
const DAY=864e5,bk=()=>{let b=store.get('bkp',null);if(!b){b={last:Date.now(),every:7};store.set('bkp',b)}return b};
function remind(){const b=bk();if(!b.every||document.getElementById('o10bk')||document.getElementById('onb')||Date.now()-b.last<b.every*DAY||!Object.keys(PEOPLE).some(k=>PEOPLE[k].net))return;const d=document.createElement('div');d.id='o10bk';d.innerHTML="<span>Давно не было резервной копии аккаунта.</span><button data-o10b='go'>Сделать копию</button><button data-o10b='later'>Завтра</button>";document.body.appendChild(d)}
bk();setTimeout(remind,4000);setInterval(remind,36e5);ORB.remind=remind;
SEC.push(()=>{const b=bk();return`<label class='nrow'><span>Напоминать о копии</span><select id='o10bke'>${[[7,'раз в неделю'],[30,'раз в месяц'],[0,'никогда']].map(o=>`<option value='${o[0]}' ${b.every===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></label>`});
document.addEventListener('change',e=>{if(e.target.id!=='o10bke')return;const b=bk();b.every=+e.target.value;store.set('bkp',b)});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-exp],[data-o10b]');if(!t)return;const b=bk();if(t.hasAttribute('data-exp'))b.last=Date.now();else{const d=document.getElementById('o10bk');if(d)d.remove();if(t.dataset.o10b==='go')N.openNet('a');else b.last=Date.now()-b.every*DAY+DAY}store.set('bkp',b)},true);
/* вход по биометрии: дополняет код-пароль, не заменяет его */
const canBio=()=>!!window.PublicKeyCredential&&window.isSecureContext&&location.protocol!=='file:';
SEC.push(()=>canBio()?`<button class='nbtn gh' data-o10bio>${store.get('bio','')?'Отключить вход по биометрии':'Вход по отпечатку / Face ID'}</button>`:'');
async function bio(){if(store.get('bio','')){store.set('bio','');toast('Биометрия отключена');return N.netRender()}if(!S.lockPin){toast('Сначала задайте код-пароль: Настройки → Конфиденциальность');return}
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));try{const c=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'Орбита'},user:{id:rnd(16),name:ME.user||'orbit',displayName:ME.name||'orbit'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000}});store.set('bio',N.b64(c.rawId));toast('Биометрия включена')}catch(e){toast('Не удалось включить биометрию на этом устройстве')}N.netRender()}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-o10bio]'))bio()});
}}
