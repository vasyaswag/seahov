{
/* ---------- Этап 10Б (2): правки, реакции, закрепы, таймер, вложения ---------- */
const M=ORB.m,N=ORB.n;
if(M&&N&&M.refOf&&M.deliver){
const CONN=N.CONN,refOf=M.refOf,findMsg=M.findMsg;
function fan(c,o){const tg=(c.t==='group'?(c.own==='me'?c.mem:[c.own]):[c.p]).filter(k=>CONN[k]);if(!tg.length)return;if(c.t==='group')M.gsend(c,o,tg);else tg.forEach(k=>M.sendTo(k,o))}
M.fan=fan;
ORB.edit=(c,x)=>fan(c,{t:'ed',id:x.uid,x:String(x.x||'').slice(0,4000)});
ORB.del=(c,x)=>{if(!x._exp)fan(c,{t:'dl',id:x.uid})};
M.h.ed=(ctx,from,o)=>{const c=ctx.c,x=c&&c.msgs.find(z=>!z.out&&z.f===from&&z.rid===o.id);if(x&&typeof o.x==='string'){x.x=o.x.slice(0,4000);x.ed=1;rerenderMsg(c,x);renderList();N.saveNet()}};
M.h.dl=(ctx,from,o)=>{const c=ctx.c,x=c&&c.msgs.find(z=>!z.out&&z.f===from&&z.rid===o.id);if(x){delMsg(c,x);N.saveNet()}};
/* реакции */
{const _r=react;react=function(c,x,e,from,auto){const r0=x.rx&&x.rx[e],had=!!(r0&&r0.me);_r(c,x,e,from,auto);if(auto||!c.p2p)return;const r=x.rx&&x.rx[e],now=!!(r&&r.me);if(now!==had){const f=refOf(x);fan(c,{t:'rx',a:f.a,id:f.id,e,on:now})}}}
M.h.rx=(ctx,from,o)=>{const c=ctx.c;if(!c||typeof o.e!=='string'||o.e.length>16)return;const x=findMsg(c,String(o.a),o.id);if(!x)return;x.rx=x.rx||{};x.rxw=x.rxw||{};const w=x.rxw[o.e]=x.rxw[o.e]||[],i=w.indexOf(from);
if(o.on){if(i>=0)return;w.push(from);react(c,x,o.e,from,true)}else{if(i<0)return;w.splice(i,1);const r=x.rx[o.e];if(r){r.n=Math.max(0,r.n-(r.n>0?1:0));rerenderMsg(c,x)}}N.saveNet()};
/* закреплённые */
{const _tp=togglePin;togglePin=function(c,uid){_tp(c,uid);if(!c.p2p)return;const x=c.msgs.find(z=>z.uid===uid);if(!x)return;const on=pinsOf(c).indexOf(uid)>=0,f=refOf(x);x.pn=on?1:0;fan(c,{t:'pn',a:f.a,id:f.id,on});N.saveNet()}}
{const _up=unpinCur;unpinCur=function(c){const u=pinsOf(c)[c.pi];_up(c);if(!c.p2p||u==null)return;const x=c.msgs.find(z=>z.uid===u);if(!x)return;x.pn=0;const f=refOf(x);fan(c,{t:'pn',a:f.a,id:f.id,on:false});N.saveNet()}}
M.h.pn=(ctx,from,o)=>{const c=ctx.c,x=c&&findMsg(c,String(o.a),o.id);if(!x)return;const p=pinsOf(c),i=p.indexOf(x.uid);if(o.on&&i<0){p.push(x.uid);c.pi=p.length-1;x.pn=1}else if(!o.on&&i>=0){p.splice(i,1);c.pi=Math.min(c.pi,Math.max(0,p.length-1));x.pn=0}else return;if(S.active===c.id)renderPin(c,true);N.saveNet()};
/* самоудаляющиеся сообщения */
const TTLS=[[0,'Выключен'],[60,'1 минута'],[3600,'1 час'],[86400,'1 день'],[604800,'1 неделя']];M.TTLS=TTLS;
const ttlName=v=>(TTLS.find(t=>t[0]===v)||TTLS[0])[1];
M.setTtl=(c,v)=>{c.ttl=v;N.saveNet();if(c.t==='user')fan(c,{t:'ttl',v});toast(v?'Самоудаление: '+ttlName(v):'Самоудаление выключено')};
M.h.ttl=(ctx,from,o)=>{if(ctx.grp||!ctx.c)return;const v=TTLS.some(t=>t[0]===o.v)?o.v:0;if(ctx.c.ttl!==v){ctx.c.ttl=v;N.saveNet();toast((PEOPLE[from]?PEOPLE[from].n:'Друг')+': '+(v?'самоудаление '+ttlName(v):'самоудаление выключено'))}};
setInterval(()=>{const now=Date.now();CHATS.forEach(c=>{if(!c.p2p)return;c.msgs.filter(x=>x.exp&&x.exp<=now).forEach(x=>{x._exp=1;delMsg(c,x)})})},1000);
/* восстановление после загрузки: закрепы и ссылки ответов */
CHATS.forEach(c=>{if(!c.p2p)return;c.pins=c.msgs.filter(x=>x.pn).map(x=>x.uid);c.pi=Math.max(0,c.pins.length-1);c.msgs.forEach(x=>{if(x.rr){const r=findMsg(c,x.rr.a,x.rr.id);if(r)x.reU=r.uid}})});
/* пересылка в P2P-чаты реально уходит по сети */
{const _f=forwardTo;forwardTo=function(c,x,t){const n=t.msgs.length;_f(c,x,t);if(!t.p2p||t.msgs.length<=n)return;const y=t.msgs[t.msgs.length-1];if(!y||!y.out)return;y.audio=x.audio;y.fb=x.fb||x.blob;y.wave=x.wave;if(x.stk)y.stk=x.stk;setTimeout(()=>{y.st='sent';updTick(t,y)},1100);ORB.send(t,y)}}
/* вложения: фото и файлы любого типа с прогрессом */
const st0=document.createElement('style');st0.id='o10css';st0.textContent='.o10pop{position:fixed;z-index:8000;background:var(--panel,#fff);color:var(--fg,#17212b);border-radius:14px;padding:6px;box-shadow:0 8px 30px rgba(0,0,0,.28);display:flex;flex-direction:column;min-width:170px}.o10pop button{display:flex;align-items:center;gap:10px;padding:10px 12px;border:0;background:none;color:inherit;font:inherit;font-size:15px;border-radius:9px;cursor:pointer;text-align:left}.o10pop button:hover{background:rgba(128,128,128,.16)}.o10stk{width:160px;height:160px;object-fit:contain;display:block}.fl{cursor:pointer}';document.head.appendChild(st0);
const closePop=()=>{document.querySelectorAll('.o10pop').forEach(e=>e.remove())};
function pick(accept,cb){const i=document.createElement('input');i.type='file';if(accept)i.accept=accept;i.onchange=()=>{const f=i.files&&i.files[0];if(f)cb(f)};i.click()}
async function sendPhoto(c,file){let d;try{d=await N.imgJpeg(file,1280,.82)}catch(e){toast('Не удалось открыть изображение: формат не поддерживается браузером');return}const x={f:'me',out:true,x:'',photo:d,st:'sent'};Snd.play('send');addMsg(c,x);ORB.send(c,x)}
function sendFile(c,file){if(file.size>8e6){toast('Файл больше 8 МБ: отправить нельзя');return}const x={f:'me',out:true,x:'',file:[file.name.slice(0,100),M.fmtSize(file.size)],blob:file,st:'sent',fsz:file.size};Snd.play('send');addMsg(c,x);ORB.send(c,x)}
M.sendPhoto=sendPhoto;M.sendFile=sendFile;M.pick=pick;M.closePop=closePop;
ORB.attach=c=>{if(document.querySelector('.o10pop'))return closePop();const b=document.getElementById('attBtn'),r=b?b.getBoundingClientRect():{left:16,top:innerHeight-60};const d=document.createElement('div');d.className='o10pop';d.style.left=Math.max(8,r.left)+'px';d.style.bottom=(innerHeight-r.top+8)+'px';d.innerHTML="<button data-o10a='ph'>🖼 Фото</button><button data-o10a='fl'>📎 Файл (до 8 МБ)</button>";document.body.appendChild(d)};
document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;const b=t.closest('[data-o10a]');if(b){const a=b.dataset.o10a,c=chatById(S.active);closePop();if(!c)return;if(a==='ph')pick('image/*,.heic,.heif,.avif,.bmp,.gif,.webp,.jpg,.jpeg,.png,.tif,.tiff',f=>sendPhoto(c,f));else if(a==='fl')pick('',f=>sendFile(c,f));return}
if(!t.closest('.o10pop'))closePop();
const f=t.closest('.fl');if(f){const u=f.closest('[data-u]'),c=chatById(S.active),x=u&&c&&c.msgs.find(z=>z.uid===+u.dataset.u),bl=x&&(x.blob||x.fb);if(x&&x.file&&x.p2p!==0&&c.p2p){if(!bl){{toast('Файл недоступен после перезапуска');return}const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=x.file[0];a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}}});
}
}
