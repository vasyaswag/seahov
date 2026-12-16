{
/* ---------- Этап 10Б: сообщения (ответы, пересылка, голос, файлы, очередь) ---------- */
const M=ORB.m,N=ORB.n;
if(M&&N){
const CONN=N.CONN,MYK=N.key,CHS=15000,CHB=11250,MAXF=8e6;
const fmtSize=n=>n<1024?n+' Б':n<1048576?Math.round(n/1024)+' КБ':(n/1048576).toFixed(1)+' МБ';
const refOf=x=>x?{a:x.out?MYK:x.f,id:x.out?x.uid:x.rid}:null;
const findMsg=(c,a,id)=>a===MYK?c.msgs.find(z=>z.out&&z.uid===id):c.msgs.find(z=>!z.out&&z.f===a&&z.rid===id);
const resolveRe=(c,re)=>{if(!re||typeof re.a!=='string')return;const r=findMsg(c,re.a,re.id);return r?r.uid:undefined};
M.refOf=refOf;M.findMsg=findMsg;M.fmtSize=fmtSize;
const kindOf=x=>x.photo?(x.stk?'stk':'photo'):x.voice?'voice':(x.vid?'vid':(x.file?'file':'m'));
const targetsOf=(c,x)=>c.t==='group'?(c.own==='me'?(x.pm||c.mem).filter(k=>c.mem.indexOf(k)>=0):[c.own]):[c.p];
async function emit(c,o,tg){if(c.t==='group')return M.gsend(c,o,tg);const out=[];for(const k of tg)if(await M.sendTo(k,o))out.push(k);return out}
const drain=async tg=>{for(const k of tg){const st=CONN[k];let t=0;while(st&&st.dc&&st.dc.bufferedAmount>1048576&&t<400){await M.sleep(25);t++}}};
function prog(x,p){const el=document.querySelector('[data-u="'+x.uid+'"] .fl small');if(el&&x.file)el.textContent=p>=100?x.file[1]:x.file[1]+' · '+p+'%'}
function head(c,x){const h={id:x.uid,x:String(x.x||'').slice(0,4000)};if(x.reU){const r=refOf(c.msgs.find(z=>z.uid===x.reU));if(r)h.re=r}if(x.fwd)h.fw=String(x.fwd).slice(0,60);if(x.ttl)h.ttl=x.ttl;return h}
/* передача одного сообщения; возвращает список ключей, кому доставлено */
async function transmit(c,x,tg){const h=head(c,x),kd=kindOf(x);
if(kd==='m'){if(!h.x&&!x.ce){delete x.pend;delete x.pm;toast('Этот тип сообщений пока работает только локально');return tg}h.t='m';if(x.ce)h.ce=x.ce;return emit(c,h,tg)}
let blob=null,n=0,str='';
if(kd==='photo'||kd==='stk'){str=x.photo;n=Math.ceil(str.length/CHS)}
else{blob=x.blob||x.fb||null;if(!blob&&(x.audio||x.vid)){try{blob=await (await fetch(x.audio||x.vid.url)).blob()}catch(e){blob=null}}
if(kd==='file'&&!blob){x.fail=1;delete x.pend;delete x.pm;toast('Файл «'+x.file[0]+'» не отправлен: он недоступен после перезапуска');return tg}
n=blob?Math.ceil(blob.size/CHB):0}
h.t='bh';h.k=kd;h.n=n;
if(kd==='vid'){h.dur=x.vid.d;if(blob)h.mime=blob.type}
if(kd==='voice'){h.dur=x.voice;if(x.wave)h.wave=x.wave;if(blob)h.mime=blob.type}
if(kd==='file'){h.name=x.file[0];h.mime=blob.type||'application/octet-stream';h.size=blob.size}
let ok=await emit(c,h,tg);
for(let i=0;i<n&&ok.length;i++){const d=str?str.slice(i*CHS,(i+1)*CHS):N.b64(new Uint8Array(await blob.slice(i*CHB,(i+1)*CHB).arrayBuffer()));ok=await emit(c,{t:'bc',id:x.uid,i,d},ok);if(kd==='file')prog(x,Math.round((i+1)/n*100));await drain(ok)}
if(kd==='file')prog(x,100);return ok}
async function deliver(c,x,only){if(x.sending)return;x.sending=1;let tg=targetsOf(c,x);if(only)tg=tg.filter(k=>only.indexOf(k)>=0);
try{if(!tg.length||!tg.some(k=>CONN[k]))return;const done=await transmit(c,x,tg);
if(c.t==='group'&&c.own==='me'){x.pm=(x.pm||c.mem.slice()).filter(k=>done.indexOf(k)<0);if(!x.pm.length){delete x.pm;delete x.pend}else x.pend=1}
else if(done.length)delete x.pend}catch(e){}finally{x.sending=0;N.saveNet()}}
M.deliver=deliver;
ORB.send=function(c,x){if(c.ttl&&!x.exp){x.ttl=c.ttl;x.exp=Date.now()+c.ttl*1000}
if(c.t==='group'&&c.own==='me')x.pm=c.mem.slice();if(c.p2p)x.pend=1;
deliver(c,x).then(()=>{if(x.pend&&!x.fail)toast(c.t==='group'?'Нет соединения с участниками: сообщение уйдёт при подключении':'Друг не в сети: сообщение отправится при подключении')})};
/* очередь: при подключении контакта досылаем всё недоставленное по порядку */
async function flushFor(k){for(const c of CHATS){if(!c.p2p)continue;if(c.t==='user'?c.p!==k:!(c.own==='me'?c.mem.indexOf(k)>=0:c.own===k))continue;if(c._fl)continue;c._fl=1;try{for(const x of c.msgs.filter(z=>z.out&&z.pend&&!z.sending)){if(!CONN[k])break;await deliver(c,x,[k])}}finally{c._fl=0}}}
ORB.flush=(st,c)=>{if(st.k)flushFor(st.k)};M.ready=(st,k)=>flushFor(k);M.flushFor=flushFor;
/* приём */
const rxs={};setInterval(()=>{const n=Date.now();for(const k in rxs)if(n-rxs[k].t>600000)delete rxs[k]},60000);
function recvMsg(c,from,o,ex){if(!c||!Number.isFinite(o.id)||findMsg(c,from,o.id))return null;const x=Object.assign({f:from,out:false,x:'',st:'read',rid:o.id},ex);
if(o.re){const r=resolveRe(c,o.re);if(r)x.reU=r;x.rr={a:String(o.re.a),id:o.re.id}}
if(typeof o.fw==='string')x.fwd=o.fw.slice(0,60);if(o.ttl>0&&o.ttl<=604800)x.exp=Date.now()+o.ttl*1000;
addMsg(c,x);return x}
M.h.m=(ctx,from,o)=>{const c=ctx.c;if(!c||(typeof o.x!=='string'&&!o.ce))return;const ex={x:String(o.x||'').slice(0,4000)};if(typeof o.ce==='string'&&CE[o.ce])ex.ce=o.ce;if(!ctx.grp&&ctx.st){clearTimeout(ctx.st.tt);delete S.typing[c.id]}recvMsg(c,from,o,ex)};
M.h.bh=(ctx,from,o)=>{const c=ctx.c;if(!c||!(o.n>=0)||!Number.isFinite(o.id)||findMsg(c,from,o.id))return;if((o.k==='photo'||o.k==='stk')?o.n>60:o.n>(o.k==='vid'?2500:1000))return;if(['photo','stk','voice','vid','file'].indexOf(o.k)<0)return;const k=from+':'+o.id;rxs[k]={c,from,o,p:[],cnt:0,t:Date.now()};if(o.n===0)finishRx(k)};
M.h.bc=(ctx,from,o)=>{const k=from+':'+o.id,r=rxs[k];if(!r||typeof o.d!=='string'||!(o.i>=0&&o.i<r.o.n)||r.p[o.i]!==undefined||o.d.length>16000)return;r.p[o.i]=o.d;r.t=Date.now();r.cnt++;if(r.cnt===r.o.n)finishRx(k)};
function finishRx(k){const r=rxs[k];delete rxs[k];const o=r.o,ex={x:String(o.x||'').slice(0,4000)};let blob=null;
if(o.k==='photo'||o.k==='stk'){const d=N.cleanImg(r.p.join(''));if(!d)return;ex.photo=d;if(o.k==='stk')ex.stk=1}
else{try{blob=new Blob(r.p.map(s=>N.unb64(s)),{type:String(o.mime||'application/octet-stream').slice(0,80)})}catch(e){return}
if(o.k==='voice'){ex.voice=Math.max(1,Math.min(3600,Math.round(+o.dur||1)));if(Array.isArray(o.wave))ex.wave=o.wave.slice(0,34).map(v=>Math.max(0,Math.min(100,+v||0)));if(blob.size)ex.audio=URL.createObjectURL(blob)}else if(o.k==='vid'){if(!blob.size)return;ex.vid={url:URL.createObjectURL(blob),d:Math.max(1,Math.min(600,Math.round(+o.dur||1)))}}
else{ex.file=[String(o.name||'файл').slice(0,100),fmtSize(blob.size)];ex.fb=blob;ex.fsz=blob.size}}
const m=recvMsg(r.c,r.from,o,ex);
if(m&&o.k==='voice'&&blob&&blob.size>0&&blob.size<=250000){const fr=new FileReader();fr.onload=()=>{if(typeof fr.result==='string'){m.aud=fr.result;N.saveNet()}};fr.readAsDataURL(blob)}}
}
}
