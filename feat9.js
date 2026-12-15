{
/* ---------- Этап 9: чистый старт, P2P по QR, контакты, группы, фото, активность ПК ---------- */
window.ORB=window.ORB||{};
const NL=String.fromCharCode(10),CR=String.fromCharCode(13),AP=String.fromCharCode(39),DQ=String.fromCharCode(34);
/* демо-люди, чаты и истории убираются, остаётся бот */
Object.keys(PEOPLE).forEach(k=>{if(k!=='bot')delete PEOPLE[k]});
Object.keys(STORIES).forEach(k=>delete STORIES[k]);
CHATS.splice(0,CHATS.length,...CHATS.filter(c=>c.id==='bot'));
if(!store.get('act9',0)){if(S.myAct==='rl')S.myAct='none';store.set('act9',1)}
S.hideNick=store.get('hide',false);
let MYID=store.get('id','');
if(!MYID){MYID=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(36).padStart(2,'0')).join('').slice(0,12);store.set('id',MYID)}
const MYK='p_'+MYID,CONN={},NET={el:null,tab:'f',scr:'home',err:'',msg:'',offer:'',ans:'',cd:'',w:0};
const cleanImg=s=>{if(typeof s!=='string'||s.length>400000)return'';if(!['data:image/jpeg;','data:image/png;','data:image/webp;','data:image/gif;','data:image/svg+xml;'].some(p=>s.startsWith(p)))return'';for(const ch of [DQ,AP,'<','>',' ',NL,CR])if(s.indexOf(ch)>=0)return'';return s};
const b64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))),unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
/* ключ устройства и подпись рукопожатия (ECDSA P-256) */
let SK=null,PUBJ=null;
const ECA={name:'ECDSA',namedCurve:'P-256'},ESG={name:'ECDSA',hash:'SHA-256'};
const keyReady=(async()=>{try{const j=store.get('kp',null);if(j){SK=await crypto.subtle.importKey('jwk',j.priv,ECA,false,['sign']);PUBJ=j.pub}else{const kp=await crypto.subtle.generateKey(ECA,true,['sign','verify']);const pr=await crypto.subtle.exportKey('jwk',kp.privateKey),pu=await crypto.subtle.exportKey('jwk',kp.publicKey);PUBJ={x:pu.x,y:pu.y};store.set('kp',{priv:pr,pub:PUBJ});SK=kp.privateKey}}catch(e){SK=null}})();
async function signStr(s){if(!SK)return'';try{return b64(await crypto.subtle.sign(ESG,SK,new TextEncoder().encode(s)))}catch(e){return''}}
async function verStr(pub,sig,s){try{const k=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:pub.x,y:pub.y,ext:true},ECA,false,['verify']);return await crypto.subtle.verify(ESG,k,unb64(sig),new TextEncoder().encode(s))}catch(e){return false}}
async function helloMsg(){await keyReady;const s=await signStr(MYID+'|'+ME.name);return{t:'hello',id:MYID,n:ME.name,u:S.hideNick?'':ME.user,bio:ME.bio||'',av:ME.av,pub:PUBJ,sig:s}}
/* сохранение контактов и чатов */
let lastSig='';
const saveNet=()=>{lastSig=''};
function saveNow(){const cs={},ch=[];Object.keys(PEOPLE).forEach(k=>{const p=PEOPLE[k];if(p.net||p.grp)cs[k]={n:p.n,u:p.u,bio:p.bio,av:AVA[k],net:p.net?1:0,grp:p.grp?1:0,vk:p.vk?1:0,ls:p.ls||0}});
CHATS.filter(c=>c.p2p).forEach(c=>ch.push({id:c.id,t:c.t,p:c.p,n:c.n,gid:c.gid,own:c.own,mem:c.mem,unread:c.unread,hid:c.hid,ttl:c.ttl,msgs:c.msgs.slice(-150).map(m=>{const big=m.photo&&m.photo.length>120000;return{f:m.f,out:m.out,x:big?'Фото (не сохранено в архиве)':m.x,t:+m.t,photo:big?undefined:m.photo,rid:m.rid,ed:m.ed,st:m.st==='read'?'read':'sent',pend:m.pend,pm:m.pm,voice:m.voice,wave:m.wave,aud:m.aud,file:m.file,fwd:m.fwd,rr:m.rr,exp:m.exp,rx:m.rx,pn:m.pn,stk:m.stk}})}));store.set('net',{cs,ch})}
const sigNow=()=>CHATS.filter(c=>c.p2p).map(c=>c.id+':'+c.msgs.length+':'+(c.msgs[c.msgs.length-1]||{}).uid+':'+c.msgs.filter(m=>m.ed||m.pn).length+':'+c.msgs.reduce((a,m)=>a+Object.keys(m.rx||{}).length,0)).join('|')+'#'+Object.keys(PEOPLE).filter(k=>PEOPLE[k].net||PEOPLE[k].grp).join(',');
setInterval(()=>{const s=sigNow();if(s!==lastSig){lastSig=s;saveNow()}},3000);
addEventListener('pagehide',saveNow);
const lsText=ts=>{if(!ts)return'не в сети';const d=new Date(ts),n=new Date(),t=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),dd=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);return dd<=0?'был(а) в сети в '+t:dd===1?'был(а) в сети вчера в '+t:'был(а) в сети '+d.toLocaleDateString([],{day:'numeric',month:'long'})};
(()=>{const d=store.get('net',null);if(!d)return;for(const k in d.cs){const p=d.cs[k];PEOPLE[k]={n:p.n,s:lsText(p.ls),ls:p.ls||0,vk:p.vk?1:0,on:0,u:p.u||'',bio:p.bio||'',net:p.net?1:0,grp:p.grp?1:0};AVA[k]=p.av||''}
(d.ch||[]).forEach(o=>{if(!o.msgs||!o.msgs.length)return;CHATS.push({hid:o.hid,ttl:o.ttl,id:o.id,t:o.t,p:o.p,n:o.n,gid:o.gid,own:o.own,mem:o.mem,desc:o.t==='group'?'Группа':undefined,p2p:1,unread:o.unread||0,draft:'',byKey:{},muted:false,msgs:o.msgs.map(m=>({uid:++UID,f:m.f,out:m.out,x:m.x||'',t:new Date(m.t),rx:m.rx||{},st:m.st||'sent',photo:m.photo,rid:m.rid,ed:m.ed,pend:m.pend,pm:m.pm,voice:m.voice,wave:m.wave,aud:m.aud,audio:m.aud,file:m.file,fwd:m.fwd,rr:m.rr,exp:m.exp,pn:m.pn,stk:m.stk}))})})})();
function p2pChat(k){let c=CHATS.find(x=>x.p2p&&x.t==='user'&&x.p===k);if(!c){c={id:'n_'+k,t:'user',p:k,unread:0,draft:'',byKey:{},muted:false,p2p:1,msgs:[{uid:++UID,f:k,out:false,x:'Соединение установлено 🔗',t:new Date(),rx:{},st:'read'}]};CHATS.push(c)}c.gone=0;return c}
/* WebRTC: компактный код вместо полного SDP */
const ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'},{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp','turns:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}];
function iceList(){const t=store.get('turn',null);if(!t||typeof t.url!=='string'||!t.url)return ICE;const u=t.url.trim();return ICE.concat([{urls:u,username:String(t.user||''),credential:String(t.pass||'')}])}
const pick=cs=>{const h=cs.filter(s=>s[0]==='h'),s=cs.filter(x=>x[0]==='s'),r=cs.filter(x=>x[0]==='r');return h.slice(0,2).concat(s.slice(0,1),r.slice(0,1),h.slice(2),s.slice(1)).slice(0,4)};
let PENDING=null;
const gathered=pc=>new Promise(res=>{if(pc.iceGatheringState==='complete')return res();let done=0,g=0;const fin=()=>{if(done)return;done=1;clearTimeout(t);clearTimeout(g);res()};const t=setTimeout(fin,7000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete')fin()});pc.addEventListener('icecandidate',e=>{if(!e.candidate)return fin();const c=e.candidate.candidate||'';if(!g&&(c.indexOf(' typ srflx')>0||c.indexOf(' typ relay')>0))g=setTimeout(fin,900)})});
function pack(type,sdp){let u='',p='',f='';const cs=[];sdp.split(NL).forEach(l=>{l=l.split(CR).join('');if(l.startsWith('a=ice-ufrag:'))u=l.slice(12);else if(l.startsWith('a=ice-pwd:'))p=l.slice(10);else if(l.startsWith('a=fingerprint:sha-256 '))f=l.slice(22).split(':').join('');else if(l.startsWith('a=candidate:')){const a=l.slice(12).split(' ');if(a[2]&&a[2].toLowerCase()==='udp'&&a[1]==='1'&&a[4]&&(a[7]==='host'||a[7]==='srflx'||a[7]==='relay')){const s=(a[7]==='host'?'h':a[7]==='relay'?'r':'s')+a[4]+':'+a[5];if(cs.indexOf(s)<0)cs.push(s)}}});return['ORB1',type==='offer'?'o':'a',u,p,f,pick(cs).join(',')].join('|')}
function unpack(code){const a=String(code||'').trim().split('|');if(a[0]!=='ORB1'||a.length<6)throw new Error('code');const t=a[1],u=a[2],p=a[3],f=a[4],cl=a[5];if(!u||!p||f.length!==64)throw new Error('code');const fp=[];for(let i=0;i<64;i+=2)fp.push(f.slice(i,i+2));
const cands=cl.split(',').filter(Boolean).map((c,i)=>{const host=c[0]==='h',r=c.slice(1),ix=r.lastIndexOf(':');return'a=candidate:'+(i+1)+' 1 udp '+((host?2122260223:c[0]==='r'?16777215:1686052607)-i)+' '+r.slice(0,ix)+' '+r.slice(ix+1)+' typ '+(host?'host':(c[0]==='r'?'relay':'srflx')+' raddr 0.0.0.0 rport 0')});
return['v=0','o=- 1 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE 0','a=msid-semantic: WMS','m=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0','a=ice-ufrag:'+u,'a=ice-pwd:'+p,'a=fingerprint:sha-256 '+fp.join(':'),'a=setup:'+(t==='o'?'actpass':'active'),'a=mid:0','a=sctp-port:5000','a=max-message-size:262144'].concat(cands,['a=end-of-candidates']).join(CR+NL)+CR+NL}
const tx=(st,o)=>{try{if(st&&st.dc&&st.dc.readyState==='open'){st.dc.send(JSON.stringify(o));return true}}catch(e){}return false};
async function mkOffer(keep,exp){if(!keep)cancelPending();const pc=new RTCPeerConnection({iceServers:iceList()}),st={pc,rx:{}};if(exp){st.expect=exp;st.auto=1}st.dc=pc.createDataChannel('orbit');if(!keep)PENDING=st;wire(st);await pc.setLocalDescription(await pc.createOffer());await gathered(pc);const code=pack('offer',pc.localDescription.sdp);return keep?{code,st}:code}
async function acceptAnswer(code,st0){const s=st0||PENDING;if(!s)throw new Error('no offer');await s.pc.setRemoteDescription({type:'answer',sdp:unpack(code)})}
async function mkAnswer(code,exp){const pc=new RTCPeerConnection({iceServers:iceList()}),st={pc,rx:{}};if(exp){st.expect=exp;st.auto=1}pc.ondatachannel=e=>{st.dc=e.channel;wire(st)};await pc.setRemoteDescription({type:'offer',sdp:unpack(code)});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);const a=pack('answer',pc.localDescription.sdp);return exp?{code:a,st}:a}
function cancelPending(){if(PENDING){try{PENDING.pc.close()}catch(e){}PENDING=null}}
function wire(st){const dc=st.dc;dc.onopen=async()=>{if(PENDING===st)PENDING=null;tx(st,await helloMsg())};dc.onmessage=e=>{if(typeof e.data==='string')onNet(st,JSON.parse(e.data)).catch(()=>{})};dc.onclose=()=>gone(st);st.pc.onconnectionstatechange=()=>{if(st.pc.connectionState==='failed'){if(!st.auto&&!st.k)toast('Не удалось соединиться: сеть блокирует прямое соединение. Можно указать свой TURN в «Аккаунт»');gone(st)}}}
const RCR={};
function rcStart(k){const p=PEOPLE[k];if(!p||!p.vk||RCR[k]||CONN[k])return;RCR[k]=1;
const pid=String(k).slice(2),mine=MYID<pid,tp=[MYID,pid].sort().join('-').split('').filter(ch=>/[A-Za-z0-9_-]/.test(ch)).join('');
(async()=>{let cur=null,t0=0,lastA='',lastO='';
try{for(let i=0;i<400&&!CONN[k]&&PEOPLE[k];i++){await new Promise(r=>setTimeout(r,i<24?3000:10000));if(CONN[k])break;
if(mine){if(!cur||Date.now()-t0>15000){if(cur&&!cur.k){try{cur.pc.close()}catch(e){}}cur=null;try{const r=await mkOffer(true,k);r.st.rc=1;cur=r.st;t0=Date.now();if(!(await rvPut('rc'+tp+'o',r.code))){try{cur.pc.close()}catch(e){}cur=null}}catch(e){cur=null}}
if(cur){const a=await rvGet('rc'+tp+'a','20s');if(a&&a!==lastA){lastA=a;try{await acceptAnswer(a,cur)}catch(e){}}}}
else{const o=await rvGet('rc'+tp+'o','20s');if(o&&o!==lastO){lastO=o;try{const r=await mkAnswer(o,k);r.st.rc=1;cur=r.st;await rvPut('rc'+tp+'a',r.code)}catch(e){}}}}}
finally{delete RCR[k];if(cur&&!cur.k&&!CONN[k]){try{cur.pc.close()}catch(e){}}}})()}
function gone(st){if(ORB.gone)ORB.gone(st);if(st.k&&CONN[st.k]===st){delete CONN[st.k];const p=PEOPLE[st.k];if(p){p.on=0;p.ls=Date.now();p.s=lsText(p.ls);saveNet()}delete ACTP[st.k];renderList();if(NET.el)netRender(true);const kx=st.k;setTimeout(()=>rcStart(kx),0)}}
const CH=12000;
function sendImg(st,x){const d=x.photo,n=Math.ceil(d.length/CH);if(!tx(st,{t:'img',id:x.uid,n}))return false;for(let i=0;i<n;i++)tx(st,{t:'ic',id:x.uid,i,d:d.slice(i*CH,(i+1)*CH)});return true}
function setAct(k,a){if(a&&typeof a.n==='string'){ACTS['r_'+k]={ty:'custom',name:'Активность',ico:'star',g:['#2563eb','#06b6d4'],d1:a.n.slice(0,60),d2:'',el:0};ACTP[k]={k:'r_'+k,s:Date.now()}}else delete ACTP[k]}
async function onNet(st,m){const now=Date.now();st.w=(st.w||[]).filter(t=>now-t<1000);st.w.push(now);if(st.w.length>200)return;if(m.t==='ping'){tx(st,{t:'pong'});return}if(m.t==='pong'){st.pong=now;return}
if(m.t==='hello'){if(typeof m.id!=='string'||m.id.length<4||m.id.length>24||m.id===MYID)return;
const k='p_'+m.id;let ok=false;if(m.pub&&m.sig)ok=await verStr(m.pub,m.sig,m.id+'|'+m.n);
const kk=store.get('pk',{});if(ok){const old=kk[m.id];if(old&&(old.x!==m.pub.x||old.y!==m.pub.y)){toast('Внимание: ключ контакта '+String(m.n).slice(0,30)+' изменился');ok=false}else if(!old){kk[m.id]={x:m.pub.x,y:m.pub.y};store.set('pk',kk)}}
if(st.expect&&st.expect!==k){try{st.pc.close()}catch(e){}return}if(st.rc&&!ok){try{st.pc.close()}catch(e){}return}{const o=CONN[k];if(o&&o!==st){o.k=null;try{o.pc.close()}catch(e){}}}st.k=k;st.pong=Date.now();CONN[k]=st;const was=!!PEOPLE[k];
PEOPLE[k]=Object.assign(PEOPLE[k]||{},{n:String(m.n||'Без имени').slice(0,40),s:'в сети',on:1,u:String(m.u||'').slice(0,32),bio:String(m.bio||'').slice(0,200),net:1,vk:ok?1:0});AVA[k]=cleanImg(m.av);
const c=p2pChat(k);if(!was)toast('Подключён: '+PEOPLE[k].n);
if(ORB.flush)ORB.flush(st,c);else c.msgs.filter(z=>z.out&&z.pend).forEach(z=>{if(z.photo?sendImg(st,z):tx(st,{t:'msg',id:z.uid,x:z.x}))delete z.pend});
pushAct(st);if(ORB.hi)ORB.hi(st,c,m,ok);renderList();saveNet();if(NET.el&&(NET.scr==='inv'||NET.scr==='join')){closeNet();openChat(c.id)}return}
const k=st.k;if(!k)return;const p=PEOPLE[k];if(!p)return;if(typeof m.t==='string'&&m.t.length===4&&m.t[0]==='c'&&ORB.call&&ORB.call(st,m,k,p))return;if(ORB.x&&await ORB.x(st,m,k,p))return;
if(m.t==='msg'){const c=p2pChat(k);clearTimeout(st.tt);delete S.typing[c.id];addMsg(c,{f:k,out:false,x:String(m.x||'').slice(0,4000),st:'read',rid:m.id});return}
if(m.t==='img'){if(!(m.n>0&&m.n<200))return;st.rx[m.id]={n:m.n,p:[],c:0};return}
if(m.t==='ic'){const r=st.rx[m.id];if(!r||typeof m.d!=='string'||!(m.i>=0&&m.i<r.n)||r.p[m.i]!==undefined)return;r.p[m.i]=m.d;r.c++;if(r.c===r.n){delete st.rx[m.id];const d=cleanImg(r.p.join(''));if(d){const c=p2pChat(k);addMsg(c,{f:k,out:false,x:'',photo:d,st:'read',rid:m.id})}}return}
if(m.t==='edit'){const c=p2pChat(k),x=c.msgs.find(z=>z.rid===m.id&&z.f===k);if(x&&typeof m.x==='string'){x.x=m.x.slice(0,4000);x.ed=1;rerenderMsg(c,x);renderList();saveNet()}return}
if(m.t==='del'){const c=p2pChat(k),x=c.msgs.find(z=>z.rid===m.id&&z.f===k);if(x)delMsg(c,x);saveNet();return}
if(m.t==='typ'){const c=p2pChat(k);S.typing[c.id]=p.n;S.tkey[c.id]=k;typing(c);clearTimeout(st.tt);st.tt=setTimeout(()=>{delete S.typing[c.id];typing(c)},3500);return}
if(m.t==='ack'){const c=p2pChat(k),x=c.msgs.find(z=>z.uid===m.id&&z.out);if(x){x.st='read';updTick(c,x);renderList()}return}
if(m.t==='prof'){p.n=String(m.n||p.n).slice(0,40);p.u=String(m.u||'').slice(0,32);p.bio=String(m.bio||'').slice(0,200);const a=cleanImg(m.av);if(a)AVA[k]=a;renderList();saveNet();return}
if(m.t==='act'){setAct(k,m.a);return}
if(m.t==='gedit'||m.t==='gdel'){const c=CHATS.find(z=>z.gid===m.gid&&z.t==='group');if(!c)return;let from=k;if(c.own==='me'){if(c.mem.indexOf(k)<0)return;c.mem.forEach(o=>{if(o!==k)tx(CONN[o],Object.assign({},m,{from:k}))})}else{if(k!==c.own)return;from=m.from}
const x=c.msgs.find(z=>z.rid===m.id&&z.f===from);if(!x)return;if(m.t==='gdel')delMsg(c,x);else if(typeof m.x==='string'){x.x=m.x.slice(0,4000);x.ed=1;rerenderMsg(c,x);renderList()}saveNet();return}
if(m.t==='ginfo'){if(m.own!==k||typeof m.gid!=='string'||!Array.isArray(m.mem))return;const keys=[];m.mem.slice(0,50).forEach(o=>{if(!o||typeof o.k!=='string'||o.k.indexOf('p_')!==0)return;if(o.k!==MYK)keys.push(o.k);if(o.k!==MYK&&!PEOPLE[o.k]){PEOPLE[o.k]={n:String(o.n||'').slice(0,40),s:'',on:0,u:String(o.u||'').slice(0,32),bio:'',grp:1};AVA[o.k]=cleanImg(o.av)}});
let c=CHATS.find(z=>z.gid===m.gid);if(!c){c={id:'g_'+m.gid,t:'group',n:String(m.n||'Группа').slice(0,40),gid:m.gid,own:k,mem:keys,desc:'Группа',unread:0,draft:'',byKey:{},muted:false,p2p:1,msgs:[{uid:++UID,f:k,out:false,x:'Вас добавили в группу',t:new Date(),rx:{},st:'read'}]};CHATS.push(c)}else{c.mem=keys;c.n=String(m.n||c.n).slice(0,40)}renderList();saveNet();return}
if(m.t==='gmsg'){const c=CHATS.find(z=>z.gid===m.gid&&z.t==='group');if(!c||typeof m.x!=='string')return;let from=k;if(c.own==='me'){if(c.mem.indexOf(k)<0)return;c.mem.forEach(o=>{if(o!==k)tx(CONN[o],{t:'gmsg',gid:m.gid,id:m.id,x:m.x,from:k})})}else{if(k!==c.own)return;from=m.from}
if(from===MYK||!PEOPLE[from])return;addMsg(c,{f:from,out:false,x:m.x.slice(0,4000),st:'read',rid:m.id})}
}
/* отправка из интерфейса (вызывается из app3/feat2 через window.ORB) */
function p2pSend(c,x){if(c.t==='group'){const m={t:'gmsg',gid:c.gid,id:x.uid,x:x.x,from:MYK};let n=0;if(c.own==='me')c.mem.forEach(k=>{if(tx(CONN[k],m))n++});else if(tx(CONN[c.own],m))n=1;if(!n)toast('Нет соединения с участниками: сообщение не доставлено');return}
if(!tx(CONN[c.p],{t:'msg',id:x.uid,x:x.x})){x.pend=1;toast('Друг не в сети: сообщение отправится при подключении')}}
function gsend(c,m){if(c.own==='me')c.mem.forEach(k=>tx(CONN[k],m));else tx(CONN[c.own],m)}
function p2pEdit(c,x){if(c.t==='user')tx(CONN[c.p],{t:'edit',id:x.uid,x:x.x});else if(c.t==='group')gsend(c,{t:'gedit',gid:c.gid,id:x.uid,x:x.x,from:MYK})}
function p2pDel(c,x){if(c.t==='user')tx(CONN[c.p],{t:'del',id:x.uid});else if(c.t==='group')gsend(c,{t:'gdel',gid:c.gid,id:x.uid,from:MYK})}
Object.assign(ORB,{send:p2pSend,edit:p2pEdit,del:p2pDel,agentAct:()=>agentAct()});
function imgJpeg(file,max,q){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{let w=im.naturalWidth,h=im.naturalHeight;if(!w||!h)throw new Error('size');const k=Math.min(1,max/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);URL.revokeObjectURL(u);ok(cv.toDataURL('image/jpeg',q))}catch(e){URL.revokeObjectURL(u);no(e)}};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('fmt'))};im.src=u})}
async function sendPhoto(c,file){if(c.t==='group'){toast('Фото в группах пока не поддерживаются');return}let d;try{d=await imgJpeg(file,1280,.82)}catch(e){toast('Не удалось открыть изображение: формат не поддерживается браузером');return}
const x={f:'me',out:true,x:'',photo:d,st:'sent'};Snd.play('send');addMsg(c,x);if(!sendImg(CONN[c.p],x)){x.pend=1;toast('Друг не в сети: фото отправится при подключении')}}
function pickFile(c){if(ORB.attach)return ORB.attach(c);const i=document.createElement('input');i.type='file';i.accept='image/*,.heic,.heif,.avif,.bmp,.gif,.webp,.jpg,.jpeg,.png,.tif,.tiff';i.onchange=()=>{const f=i.files[0];if(f)sendPhoto(c,f)};i.click()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#attBtn');if(b){const c=chatById(S.active);if(c){e.stopPropagation();e.preventDefault();pickFile(c)}return}
if(e.target.closest&&e.target.closest('#fab')){e.stopPropagation();e.preventDefault();openNet('f')}},true);
let lastTyp=0;document.addEventListener('input',e=>{if(e.target.id!=='inp')return;const c=chatById(S.active);if(!c||!c.p2p||c.t!=='user')return;const n=Date.now();if(e.target.value.trim()&&n-lastTyp>2500){lastTyp=n;tx(CONN[c.p],{t:'typ'})}});
function rmContact(k){const i=CHATS.findIndex(x=>x.p2p&&x.t==='user'&&x.p===k);if(i>=0){if(S.active===CHATS[i].id)S.active=null;CHATS.splice(i,1)}const st=CONN[k];delete CONN[k];if(st){try{st.pc.close()}catch(e){}}delete PEOPLE[k];delete ACTP[k];renderList();saveNet()}
function mkGroup(name,keys){const gid=Math.random().toString(36).slice(2,10),c={id:'g_'+gid,t:'group',n:name,gid,own:'me',mem:keys.slice(),desc:'Группа',unread:0,draft:'',byKey:{},muted:false,p2p:1,msgs:[{uid:++UID,f:'me',out:true,x:'Группа «'+name+'» создана',t:new Date(),rx:{},st:'read'}]};CHATS.push(c);
const mem=[{k:MYK,n:ME.name,u:ME.user,av:ME.av}].concat(keys.map(k=>({k,n:PEOPLE[k].n,u:PEOPLE[k].u,av:AVA[k]})));keys.forEach(k=>tx(CONN[k],{t:'ginfo',gid,n:name,own:MYK,mem}));renderList();saveNet();return c}
/* активность ПК через orbit_agent.py */
const AGN={'code.exe':'Visual Studio Code','chrome.exe':'Chrome','msedge.exe':'Edge','firefox.exe':'Firefox','spotify.exe':'Spotify','discord.exe':'Discord','telegram.exe':'Telegram','steam.exe':'Steam','explorer.exe':'Проводник','winword.exe':'Word','excel.exe':'Excel','powerpnt.exe':'PowerPoint','blender.exe':'Blender','obs64.exe':'OBS Studio'};
let agCur=null,agSince=0,agKey='';
function mkAgAct(j){const e=String(j.exe||'').toLowerCase(),nm=AGN[e]||String(j.exe||'').replace('.exe',''),code=e==='code.exe';return{ty:code?'code':'custom',name:nm,ico:code?'code':'star',g:code?['#0f766e','#22d3ee']:['#2563eb','#06b6d4'],d1:code?'Редактирует код в '+nm:'Использует '+nm,d2:'',el:0}}
function agentAct(){return agCur?{a:agCur,s:agSince}:null}
async function agPoll(){const a=store.get('agent',null);if(!a)return false;try{const r=await fetch('http://127.0.0.1:'+(a.port||47831)+'/activity?token='+encodeURIComponent(a.token)+(ORB.agQ?ORB.agQ():''),{cache:'no-store'});if(!r.ok)throw new Error('http');const j=await r.json(),key=j.exe||'';if(key!==agKey){agKey=key;agSince=Date.now()}agCur=ORB.agMap?ORB.agMap(j):key?mkAgAct(j):null;return true}catch(e){agCur=null;agKey='';return false}}
setInterval(agPoll,5000);agPoll();
let lastAct='';
function curAct(){if(!S.showAct||S.actWho==='none')return null;const g=agentAct();return g?{n:(g.a.d1+(g.a.d2&&g.a.d2[0]==='♪'?' '+g.a.d2:'')).slice(0,60)}:null}
function pushAct(st){tx(st,{t:'act',a:curAct()})}
setInterval(()=>{const j=JSON.stringify(curAct());if(j!==lastAct){lastAct=j;for(const k in CONN)pushAct(CONN[k])}},5000);
/* панель «Друзья / Группа / ПК / Аккаунт» */
const NCSS=`#orbnet{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:12px;animation:onbF .25s both}
.nbox{width:min(460px,100%);max-height:92vh;overflow:auto;background:var(--panel,#fff);color:var(--fg,#17212b);border-radius:22px;padding:18px;box-sizing:border-box}
.ntabs{display:flex;gap:6px;margin-bottom:12px}.ntabs button{flex:1;padding:8px 4px;border:0;border-radius:10px;background:rgba(128,128,128,.14);color:inherit;font:inherit;font-size:14px;cursor:pointer}.ntabs button.on{background:var(--accent,#3390ec);color:#fff}
.nrow{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid rgba(128,128,128,.2)}.nrow span{flex:1;min-width:0}.nrow small{opacity:.6}
.nrow button{padding:6px 10px;border:0;border-radius:9px;background:rgba(128,128,128,.18);color:inherit;font:inherit;cursor:pointer}
.nqr{width:min(280px,100%);margin:8px auto;border-radius:10px;overflow:hidden;background:#fff}.nqr svg{display:block;width:100%;height:auto}
.nin{display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:11px 12px;font:inherit;font-size:15px;color:inherit;background:transparent;border:1.5px solid rgba(128,128,128,.35);border-radius:12px;outline:none}
.nbtn{display:block;width:100%;margin:8px 0 0;padding:12px;font:inherit;font-weight:700;color:#fff;background:linear-gradient(135deg,var(--accent,#3390ec),var(--accent2,#7c5cff));border:0;border-radius:12px;cursor:pointer}
.nbtn.gh{background:transparent;color:var(--accent,#3390ec);border:1.5px solid var(--accent,#3390ec)}
.nbk{display:block;margin:10px auto 0;background:none;border:0;color:inherit;opacity:.6;font:inherit;cursor:pointer}
.nsub{margin:8px 0;opacity:.75;font-size:14px;line-height:1.4}.nerr{color:#e5484d;font-size:13.5px;margin:6px 0}.nok{color:#12b886;font-size:13.5px;margin:6px 0}
.nvid{width:100%;border-radius:12px;margin:8px 0;background:#000}
@keyframes onbF{from{opacity:0}}`;
function openNet(tab){if(NET.el)return;if(!$('#ncss')){const s=document.createElement('style');s.id='ncss';s.textContent=NCSS;document.head.appendChild(s)}NET.tab=tab||'f';NET.scr='home';NET.err='';NET.msg='';NET.w=0;const o=NET.el=document.createElement('div');o.id='orbnet';document.body.appendChild(o);
o.addEventListener('click',ev=>{if(ev.target===o)closeNet();else netClick(ev)});o.addEventListener('input',ev=>{if(ev.target.id==='nfind')netRender(true)});o.addEventListener('change',ev=>{if(ev.target.id==='nhide'){S.hideNick=ev.target.checked;store.set('hide',S.hideNick)}});netRender()}
function closeNet(){stopScan();cancelPending();if(NET.el){NET.el.remove();NET.el=null}}
ORB.openNet=openNet;
function rowsHTML(){const f=(($('#nfind',NET.el)||{}).value||'').toLowerCase(),ks=Object.keys(PEOPLE).filter(k=>PEOPLE[k].net&&(!f||(PEOPLE[k].n+' '+PEOPLE[k].u).toLowerCase().indexOf(f)>=0));return ks.length?ks.map(k=>{const p=PEOPLE[k];return`<div class='nrow'><span>${esc(p.n)} <small>${p.u?'@'+esc(p.u):''} ${CONN[k]?'· в сети':''} ${p.vk?'· 🔒 проверен':''}</small></span><button data-open='${k}'>Чат</button>${CONN[k]?'':`<button data-inv>Связь</button>`}<button data-del='${k}'>${NET.cd===k?'Точно?':'Удалить'}</button></div>`}).join(''):`<p class='nsub'>Контактов нет. Пригласите друга по QR-коду.</p>`}
function netRender(listOnly){const o=NET.el;if(!o)return;if(listOnly){const l=$('#nlist',o);if(l){l.innerHTML=rowsHTML();return}}
const tabs=[['f','Друзья'],['g','Группа'],['p','ПК'],['a','Аккаунт']].map(t=>`<button data-tab='${t[0]}' class='${NET.tab===t[0]?'on':''}'>${t[1]}</button>`).join('');
const back=`<button class='nbk' data-home>Назад</button>`,vid=`<video id='nvid' class='nvid' playsinline muted hidden></video>`;
let b='';
if(NET.tab==='f'){
if(NET.scr==='home')b=`<input class='nin' id='nfind' type='text' placeholder='Поиск контактов'><div id='nlist'>${rowsHTML()}</div><button class='nbtn' data-inv>Пригласить друга</button><button class='nbtn gh' data-join>Ввести код друга</button>`;
else if(NET.scr==='inv')b=`<p class='nsub'>1. Покажите этот QR другу или отправьте ему код.</p>${NET.sc?`<div style='font:700 28px monospace;letter-spacing:4px;text-align:center;margin:8px 0'>${NET.sc.slice(0,4)}-${NET.sc.slice(4)}</div><p class='nsub'>Друг вводит этот код в «Ввести код друга»: соединение установится само.</p>`:''}${NET.offer?`<div class='nqr'>${ORBQR.svg(NET.offer)}</div><button class='nbtn gh' data-copy='o'>Скопировать код</button><button class='nbtn gh' data-copy='ol'>Отправить ссылкой</button><p class='nsub'>2. Отсканируйте QR друга с ответом или вставьте его код.</p>${vid}<button class='nbtn gh' data-scan>Сканировать</button><textarea class='nin' id='nin' rows='3' placeholder='Код ответа'></textarea><button class='nbtn' data-conn>Подключить</button>`:`<p class='nsub'>Готовим код…</p>`}${back}`;
else b=`<p class='nsub'>${NET.ans?'Покажите этот QR другу и подождите подключения.':'Отсканируйте QR друга или вставьте код приглашения.'}</p>${NET.ans?`<div class='nqr'>${ORBQR.svg(NET.ans)}</div><button class='nbtn gh' data-copy='a'>Скопировать код</button><button class='nbtn gh' data-copy='al'>Отправить ссылкой</button>`:`<input class='nin' id='nsc' type='text' maxlength='9' autocomplete='off' autocapitalize='characters' placeholder='Короткий код друга (XXXX-XXXX)'><button class='nbtn' data-sc>Подключиться</button><p class='nsub'>Или по QR / длинному коду:</p>${vid}<button class='nbtn gh' data-scan>Сканировать</button><textarea class='nin' id='nin' rows='3' placeholder='Код приглашения'></textarea><button class='nbtn' data-gen>Продолжить</button>`}${back}`}
else if(NET.tab==='g'){const ks=Object.keys(CONN).filter(k=>PEOPLE[k]);b=ks.length?`<input class='nin' id='ngn' type='text' maxlength='40' placeholder='Название группы'><p class='nsub'>Участники (только те, кто сейчас в сети):</p>${ks.map(k=>`<label class='nrow'><input type='checkbox' data-gm='${k}'><span>${esc(PEOPLE[k].n)}</span></label>`).join('')}<button class='nbtn' data-mkg>Создать группу</button><p class='nsub'>Группа работает через ваше устройство: оно пересылает сообщения участникам.</p>`:`<p class='nsub'>Сначала подключите хотя бы одного друга на вкладке «Друзья».</p>`}
else if(NET.tab==='p'){const a=store.get('agent',null);b=`<p class='nsub'>Чтобы друзья видели, в какой программе вы работаете, запустите на ПК (Windows) orbit_agent.py, разрешите доступ в консоли и введите токен. Друзьям отдаётся только название программы. На телефоне недоступно.</p><input class='nin' id='ntok' type='text' placeholder='Токен из консоли' value='${a?esc(a.token):''}'><input class='nin' id='nport' type='text' placeholder='Порт (47831)' value='${a?esc(a.port||47831):''}'>${ORB.pcX?ORB.pcX():''}<button class='nbtn' data-agon>Подключить</button>${a?`<button class='nbtn gh' data-agoff>Отключить помощника</button>`:''}`}
else b=`<label class='nrow'><input type='checkbox' id='nhide' ${S.hideNick?'checked':''}><span>Скрывать ник от новых контактов</span></label><button class='nbtn gh' data-exp>Экспорт аккаунта (резерв)</button><button class='nbtn gh' data-imp>Импорт из резерва</button><button class='nbtn gh' data-wipe style='color:#e5484d;border-color:#e5484d'>${NET.w?'Точно удалить аккаунт? Нажмите ещё раз':'Удалить аккаунт'}</button><p class='nsub'>Ваш ID: ${esc(MYID)}</p>${ORB.accX?ORB.accX():''}`;
const signal=NET.scr==='inv'?NET.offer:NET.scr==='join'?NET.ans:'';
const warning=signal&&signal.endsWith('|')?"<p class='nerr' role='alert'>Нет сетевых адресов для P2P. Если у друга тоже нет адресов, связь не установится. Проверьте сеть или настройте TURN в аккаунте и создайте код заново.</p>":'';
o.innerHTML=`<div class='nbox'>${warning}<div class='ntabs'>${tabs}</div>${NET.err?`<p class='nerr'>${esc(NET.err)}</p>`:''}${NET.msg?`<p class='nok'>${esc(NET.msg)}</p>`:''}${b}</div>`}
let scanStream=null,scanOn=false;
let scanEl=null;
async function startScan(cb){if(scanOn||scanEl)return;if(!('BarcodeDetector' in window)){NET.err='Сканер QR не поддерживается этим браузером: вставьте код вручную.';return netRender()}
let det;try{det=new BarcodeDetector({formats:['qr_code']})}catch(e){NET.err='Сканер QR не поддерживается этим браузером: вставьте код вручную.';return netRender()}
const w=document.createElement('div');w.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px';
const v=document.createElement('video');v.muted=true;v.setAttribute('playsinline','');v.setAttribute('autoplay','');v.style.cssText='width:100%;max-height:80vh;object-fit:cover';
const x=document.createElement('button');x.textContent='Закрыть';x.style.cssText='padding:12px 28px;border-radius:14px;border:0;font-size:16px';x.onclick=e=>{e.stopPropagation();stopScan()};
w.append(v,x);document.body.appendChild(w);scanEl=w;
try{let s;try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})}catch(e){if(e&&e.name==='NotAllowedError')throw e;s=await navigator.mediaDevices.getUserMedia({video:true,audio:false})}
if(scanEl!==w){s.getTracks().forEach(t=>t.stop());return}
scanStream=s;v.srcObject=s;scanOn=true;try{await v.play()}catch(e){}
const loop=async()=>{if(!scanOn||scanEl!==w)return;try{if(v.readyState>=2){const r=await det.detect(v);if(r.length&&String(r[0].rawValue).startsWith('ORB1|')){stopScan();cb(r[0].rawValue);return}}}catch(e){}setTimeout(loop,200)};loop()}
catch(e){stopScan();NET.err=e&&e.name==='NotAllowedError'?'Доступ к камере запрещён: разрешите его в настройках браузера или вставьте код вручную.':'Не удалось открыть камеру. Вставьте код вручную.';netRender()}}
function stopScan(){scanOn=false;if(scanStream){scanStream.getTracks().forEach(t=>t.stop());scanStream=null}if(scanEl){scanEl.remove();scanEl=null}}
const RV='https://ntfy.sh/',RA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let RW=null;
function rvNew(){const a=crypto.getRandomValues(new Uint8Array(8));return Array.from(a,x=>RA[x%32]).join('')}
const rvNorm=s=>Array.from(String(s||'').toUpperCase()).filter(ch=>RA.indexOf(ch)>=0).join('');
async function rvPut(t,txt){const c=new AbortController(),to=setTimeout(()=>c.abort(),8000);try{const r=await fetch(RV+'orbit-'+t,{method:'POST',body:txt,signal:c.signal});return r.ok}catch(e){return false}finally{clearTimeout(to)}}
async function rvGet(t,sn){const c=new AbortController(),to=setTimeout(()=>c.abort(),8000);try{const r=await fetch(RV+'orbit-'+t+'/json?poll=1&since='+(sn||'all'),{signal:c.signal});if(!r.ok)return'';const L=(await r.text()).split(NL).filter(Boolean);for(let i=L.length-1;i>=0;i--){try{const o=JSON.parse(L[i]);if(o.event==='message'&&typeof o.message==='string'&&o.message.startsWith('ORB1|'))return o.message}catch(e){}}return''}catch(e){return''}finally{clearTimeout(to)}}
function rvStop(){if(RW){try{RW.close()}catch(e){}RW=null}}
function rvWatch(t,cb){rvStop();try{const es=new EventSource(RV+'orbit-'+t+'/sse?since=all');RW=es;es.onmessage=e=>{try{const o=JSON.parse(e.data);if(o.event==='message'&&String(o.message).startsWith('ORB1|')){rvStop();cb(o.message)}}catch(x){}}}catch(e){}}
async function doConn(code){try{await acceptAnswer(code);NET.msg='Подключаемся…'}catch(e){NET.err='Код не подошёл: проверьте, что он введён целиком'}netRender()}
async function doGen(code){try{NET.ans=await mkAnswer(code)}catch(e){NET.err='Код не подошёл: проверьте, что он введён целиком и свежий'}netRender()}
function exportAcc(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('orbit.'))o[k]=localStorage.getItem(k)}const bl=new Blob([JSON.stringify(o)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='orbit-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function importAcc(){const i=document.createElement('input');i.type='file';i.accept='application/json,.json';i.onchange=async()=>{try{const o=JSON.parse(await i.files[0].text());let n=0;for(const k in o){if(k.startsWith('orbit.')&&typeof o[k]==='string'){localStorage.setItem(k,o[k]);n++}}if(!n)throw new Error('empty');location.reload()}catch(e){NET.err='Файл резерва не подошёл';netRender()}};i.click()}
function wipeAcc(){const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('orbit.'))ks.push(k)}ks.forEach(k=>localStorage.removeItem(k));location.reload()}
async function netClick(ev){const t=ev.target.closest('button');if(!t||!NET.el)return;const d=t.dataset,val=id=>((($(id,NET.el)||{}).value)||'');NET.err='';NET.msg='';
if(d.tab){stopScan();NET.tab=d.tab;NET.scr='home';return netRender()}
if(t.hasAttribute('data-home')){stopScan();rvStop();cancelPending();NET.scr='home';NET.offer='';NET.ans='';NET.sc='';return netRender()}
if(t.hasAttribute('data-inv')){NET.scr='inv';NET.offer='';NET.sc='';rvStop();netRender();try{NET.offer=await mkOffer();NET.sc=rvNew();if(await rvPut(NET.sc+'o',NET.offer))rvWatch(NET.sc+'a',doConn);else NET.sc=''}catch(e){NET.err='Не удалось создать код: '+(e.message||e)}return netRender()}
if(t.hasAttribute('data-join')){NET.scr='join';NET.ans='';return netRender()}
if(t.hasAttribute('data-sc')){const sc=rvNorm(val('#nsc'));if(sc.length!==8){NET.err='Введите 8 символов кода друга';return netRender()}NET.msg='Ищем друга…';netRender();const o=await rvGet(sc+'o');if(!o){NET.msg='';NET.err='Код не найден или устарел. Попросите друга создать новый или используйте QR';return netRender()}try{NET.ans=await mkAnswer(o);NET.msg=(await rvPut(sc+'a',NET.ans))?'Готово, ждём подключения…':'Нет связи с сервером: покажите QR другу вручную'}catch(e){NET.ans='';NET.msg='';NET.err='Не удалось подключиться по короткому коду. Используйте QR или код вручную'}return netRender()}
if(t.hasAttribute('data-scan'))return startScan(c=>NET.scr==='inv'?doConn(c):doGen(c));
if(t.hasAttribute('data-conn'))return doConn(val('#nin'));
if(t.hasAttribute('data-gen'))return doGen(val('#nin'));
if(d.copy)return ORB.copyCode?ORB.copyCode(d.copy,d.copy[0]==='o'?NET.offer:NET.ans):copy(d.copy[0]==='o'?NET.offer:NET.ans);
if(d.open){const k=d.open;closeNet();return openChat(p2pChat(k).id)}
if(d.del){if(NET.cd!==d.del){NET.cd=d.del;return netRender(true)}rmContact(d.del);NET.cd='';return netRender(true)}
if(t.hasAttribute('data-mkg')){const nm=val('#ngn').trim(),ks=$$('[data-gm]',NET.el).filter(i=>i.checked).map(i=>i.dataset.gm);if(!nm){NET.err='Введите название группы.';return netRender()}if(!ks.length){NET.err='Выберите хотя бы одного участника.';return netRender()}const c=mkGroup(nm,ks);closeNet();return openChat(c.id)}
if(t.hasAttribute('data-agon')){const token=val('#ntok').trim(),port=parseInt(val('#nport')||'47831',10)||47831;if(!token){NET.err='Введите токен из консоли помощника.';return netRender()}store.set('agent',{token,port});if(await agPoll())NET.msg='Помощник подключён.';else NET.err='Помощник не отвечает: проверьте, что orbit_agent.py запущен, и токен.';return netRender()}
if(t.hasAttribute('data-agoff')){localStorage.removeItem('orbit.agent');agCur=null;agKey='';NET.msg='Помощник отключён.';return netRender()}
if(t.hasAttribute('data-exp'))return exportAcc();
if(t.hasAttribute('data-imp'))return importAcc();
if(t.hasAttribute('data-wipe')){if(!NET.w){NET.w=1;return netRender()}wipeAcc()}}
/* этап 9Б: пульс, синхронизация профиля, честные «прочитано», подсказка */
setTimeout(()=>{for(const k in PEOPLE)if(PEOPLE[k].net&&PEOPLE[k].vk&&!CONN[k])rcStart(k)},2500);addEventListener('online',()=>{for(const k in PEOPLE)if(PEOPLE[k].net&&PEOPLE[k].vk&&!CONN[k])rcStart(k)});
setInterval(()=>{const now=Date.now();for(const k in CONN){const st=CONN[k];if(st.pong&&now-st.pong>(document.hidden?180000:45000)){gone(st);try{st.pc.close()}catch(e){}continue}tx(st,{t:'ping'})}},10000);
let lastProf='';const profSig=()=>[ME.name,ME.user,ME.bio,ME.av&&ME.av.length,S.hideNick].join('|');
setInterval(()=>{const s=profSig();if(s!==lastProf){const first=lastProf==='';lastProf=s;if(!first)for(const k in CONN)tx(CONN[k],{t:'prof',n:ME.name,u:S.hideNick?'':ME.user,bio:ME.bio||'',av:ME.av})}},4000);
setInterval(()=>{const c=chatById(S.active);if(!c||!c.p2p||c.t!=='user'||document.hidden||S.rcpt===false)return;c.msgs.forEach(m=>{if(!m.out&&m.rid!==undefined&&!m.acked&&tx(CONN[c.p],{t:'ack',id:m.rid}))m.acked=1})},1500);
setTimeout(()=>{const pr=store.get('profile',null);if(pr&&pr.ok&&!store.get('hint9',0)&&!Object.keys(PEOPLE).some(k=>PEOPLE[k].net)){store.set('hint9',1);toast('Нажмите кнопку нового чата, чтобы пригласить друга по QR')}},2500);
ORB.n={tx,CONN,NET,helloMsg,p2pChat,saveNet,saveNow,netRender,closeNet,openNet,wire,gone,mkOffer,acceptAnswer,mkAnswer,cleanImg,keyReady,signStr,verStr,b64,unb64,rmContact,mkGroup,iceList,imgJpeg,sendImg,agPoll,get pub(){return PUBJ},get id(){return MYID},get key(){return MYK}};
}
