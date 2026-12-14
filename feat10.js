{
/* ---------- Этап 10А: E2E-шифрование, транспорт, группы с подписью ---------- */
const N=ORB.n;
if(N){
const M=ORB.m={h:{}},CONN=N.CONN,TE=new TextEncoder(),TD=new TextDecoder(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const EDH={name:'ECDH',namedCurve:'P-256'};let EK=null,EPUB=null;const AK={};
const ekReady=(async()=>{await N.keyReady;try{const j=store.get('ek2',null);if(j){EK=await crypto.subtle.importKey('jwk',j.priv,EDH,false,['deriveBits']);EPUB=j.pub}else{const kp=await crypto.subtle.generateKey(EDH,true,['deriveBits']);const pr=await crypto.subtle.exportKey('jwk',kp.privateKey),pu=await crypto.subtle.exportKey('jwk',kp.publicKey);EPUB={x:pu.x,y:pu.y};store.set('ek2',{priv:pr,pub:EPUB});EK=await crypto.subtle.importKey('jwk',pr,EDH,false,['deriveBits'])}}catch(e){EK=null}})();
const pks=()=>store.get('pk',{}),eks=()=>store.get('ek',{});
async function pairKey(id){if(AK[id])return AK[id];await ekReady;const pub=eks()[id];if(!pub||!EK)return null;try{const pk=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:pub.x,y:pub.y,ext:true},EDH,false,[]);const bits=await crypto.subtle.deriveBits({name:'ECDH',public:pk},EK,256);const h=await crypto.subtle.digest('SHA-256',TE.encode([N.id,id].sort().join('|')+'|orbit-e2e|'+N.b64(bits)));return AK[id]=await crypto.subtle.importKey('raw',h,'AES-GCM',false,['encrypt','decrypt'])}catch(e){return null}}
async function seal(id,o){const k=await pairKey(id);if(!k)return null;const iv=crypto.getRandomValues(new Uint8Array(12));const c=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,TE.encode(JSON.stringify(o)));const u=new Uint8Array(12+c.byteLength);u.set(iv);u.set(new Uint8Array(c),12);return N.b64(u)}
async function unseal(id,s){const k=await pairKey(id);if(!k||typeof s!=='string')return null;try{const u=N.unb64(s);return JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12))))}catch(e){return null}}
M.sleep=sleep;M.seal=seal;M.unseal=unseal;M.canE2E=k=>!!eks()[String(k).slice(2)];
/* отправка одному контакту: шифрованный конверт; без ключей у старого клиента открытый p */
M.sendTo=async(k,o)=>{const st=CONN[k];if(!st)return false;if(!st.dc||st.dc.readyState!=='open')return false;const id=k.slice(2);if(eks()[id]){const s=await seal(id,o);return s?N.tx(st,{t:'e',c:s}):false}if(st.pub)return false;return N.tx(st,{t:'p',o})};
/* обмен ключами шифрования, подписанных ключом устройства */
async function hi2(st){await ekReady;if(!EK||!N.pub||!st.pub)return;const s=await N.signStr('E|'+N.id+'|'+EPUB.x+'|'+EPUB.y);N.tx(st,{t:'hi2',e:EPUB,sig:s})}
ORB.hi=(st,c,m,ok)=>{st.pub=m.pub&&m.pub.x?m.pub:null;st.idok=!!ok;hi2(st);[1500,4000,9000].forEach(d=>setTimeout(()=>{if(!st.e2e&&st.pub&&st.k&&CONN[st.k]===st){N.tx(st,{t:'hq'});hi2(st)}},d))};
async function dispatch(from,o,ctx){const h=o&&M.h[o.t];if(!h)return;try{await h(ctx,from,o)}catch(e){}}
M.dispatch=dispatch;
/* группы: сообщение подписано автором, владелец только пересылает */
M.gsend=async(c,i,only)=>{await N.keyReady;const j=JSON.stringify(i),s=await N.signStr(c.gid+'|'+N.key+'|'+j),env={t:'g2',gid:c.gid,from:N.key,pub:N.pub,j,s};const ok=[];(c.own==='me'?(only||c.mem):[c.own]).forEach(k=>{if(N.tx(CONN[k],env))ok.push(k)});return ok};
async function onG2(st,m,k){if(typeof m.gid!=='string'||typeof m.j!=='string'||typeof m.s!=='string'||m.j.length>300000||!m.pub||typeof m.pub.x!=='string')return;const c=CHATS.find(z=>z.gid===m.gid&&z.t==='group');if(!c)return;const from=String(m.from||'');if(from.indexOf('p_')!==0||from===N.key||!PEOPLE[from])return;
if(c.own==='me'){if(c.mem.indexOf(k)<0||from!==k)return}else{if(k!==c.own||c.mem.indexOf(from)<0)return}
const id=from.slice(2),kn=pks()[id];if(kn&&(kn.x!==m.pub.x||kn.y!==m.pub.y))return;if(!kn){const g=store.get('gpk',{});if(g[id]&&(g[id].x!==m.pub.x||g[id].y!==m.pub.y))return;if(!g[id]){g[id]={x:m.pub.x,y:m.pub.y};store.set('gpk',g)}}
if(!(await N.verStr(m.pub,m.s,m.gid+'|'+from+'|'+m.j)))return;
if(c.own==='me')c.mem.forEach(o=>{if(o!==from)N.tx(CONN[o],m)});
let o;try{o=JSON.parse(m.j)}catch(e){return}await dispatch(from,o,{st,c,grp:1})}
ORB.x=async(st,m,k,p)=>{const id=k.slice(2);
if(m.t==='hi2'){const e=m.e;if(!e||typeof e.x!=='string'||typeof e.y!=='string'||typeof m.sig!=='string')return true;for(let i=0;i<40&&!st.pub;i++)await sleep(50);if(!st.pub||!st.idok)return true;if(await N.verStr(st.pub,m.sig,'E|'+id+'|'+e.x+'|'+e.y)){const q=eks(),o=q[id];q[id]={x:e.x,y:e.y};store.set('ek',q);if(o&&(o.x!==e.x||o.y!==e.y))delete AK[id];st.e2e=1;if(M.ready)M.ready(st,k)}return true}
if(m.t==='hq'){hi2(st);return true}
if(m.t==='e'){const o=await unseal(id,m.c);if(!o){if(!st.hqd){st.hqd=1;N.tx(st,{t:'hq'})}return true}await dispatch(k,o,{st,c:N.p2pChat(k)});return true}
if(m.t==='p'){if(!eks()[id])await dispatch(k,m.o,{st,c:N.p2pChat(k)});return true}
if(m.t==='g2'){await onG2(st,m,k);return true}
if(M.xx&&await M.xx(st,m,k,p))return true;return false};
/* код безопасности: одинаковый у обоих собеседников при совпадении ключей */
M.safety=async k=>{const id=String(k).slice(2),a=N.pub,b=pks()[id];if(!a||!b)return'';const s=[a.x+a.y,b.x+b.y].sort().join('|'),h=new Uint8Array(await crypto.subtle.digest('SHA-256',TE.encode('orbit-safety|'+s)));const out=[];for(let i=0;i<6;i++){const v=((h[i*4]<<24|h[i*4+1]<<16|h[i*4+2]<<8|h[i*4+3])>>>0)%100000;out.push(String(v).padStart(5,'0'))}return out.join(' ')};
}
}
