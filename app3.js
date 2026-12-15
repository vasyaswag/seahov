(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('orbit.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('orbit.'+k,JSON.stringify(v))}catch(e){}}};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const EASE='cubic-bezier(.2,.8,.2,1)';

/* ---------- Icons ---------- */
const P={
menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',back:'<path d="m15 18-6-6 6-6"/>',
more:'<circle cx="12" cy="5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="19" r="1.3"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
pin:'<path d="M12 17v5M9 3h6l-1 6 4 4v2H6v-2l4-4z"/>',send:'<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4z"/>',
mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01"/>',
clip:'<path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/>',check:'<path d="m5 12 5 5 9-10"/>',checks:'<path d="m2 13 4 4 8-9M10 15l2 2 9-10"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 9"/>',
file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',poll:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V5M9 14h.01M15 14h.01M2 13v3M22 13v3"/><circle cx="12" cy="4" r="1"/>',
mega:'<path d="M3 11v3a1 1 0 0 0 1 1h2l7 4V6L6 10H4a1 1 0 0 0-1 1zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
palette:'<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.6-2.2-.4-1.3.3-2.3 1.6-2.3H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',settings:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
play:'<path d="M7 4.5v15l13-7.5z"/>',pause:'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
share:'<path d="M4 12v7h16v-7M12 16V3M7 8l5-5 5 5"/>',reply:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v3"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
bellOff:'<path d="M6 16V11a6 6 0 0 1 9-5.2M18 11v5l2 2H8M10 21h4M3 3l18 18"/>',fwd:'<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0-6 6v3"/>',
down:'<path d="m6 9 6 6 6-6"/>',pencil:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',at:'<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
plus:'<path d="M12 5v14M5 12h14"/>',chat:'<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>',spark:'<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>',
vol:'<path d="M4 10v4h4l5 4V6L8 10zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',volOff:'<path d="M4 10v4h4l5 4V6L8 10zM17 9l5 6M22 9l-5 6"/>',zap:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>'};
const I=(n,c)=>`<svg class="i ${c||''}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;

/* ---------- Settings & themes ---------- */
const SK=(id,name,dark,panel,fg,accent,accent2,inn,out,out2,w1,w2,outfg='#fff')=>({id,name,dark,panel,fg,accent,accent2,in:inn,out,out2,w1,w2,outfg});
const SKINS=[
 {id:'auto',name:'Авто'},
 SK('day','День',0,'#ffffff','#1b2330','#3390ec','#5aa9f5','#ffffff','#3a8ee6','#5aa9f5','#d9e6f2','#eef3f8'),
 SK('midnight','Полночь',1,'#17212b','#e8eef5','#5eb5f7','#3d8fd6','#202b36','#2b5278','#346290','#0e1621','#101b27'),
 SK('amoled','AMOLED',1,'#000000','#f2f2f2','#8ab4ff','#5f8fff','#161616','#1e3a8a','#2547b5','#000000','#05070a'),
 SK('nord','Норд',1,'#2e3440','#eceff4','#88c0d0','#81a1c1','#3b4252','#5e81ac','#6b8fba','#242933','#2b303b'),
 SK('dracula','Дракула',1,'#282a36','#f8f8f2','#bd93f9','#ff79c6','#343746','#6d4fc2','#9b4dca','#1e1f29','#21222c'),
 SK('sunset','Закат',1,'#2a1b2e','#fdeee6','#ff8a5c','#ff5d8f','#3a2640','#d9515f','#f0784f','#1f1323','#2d1730'),
 SK('forest','Лес',1,'#14231c','#e6f2ea','#5fd38d','#3fb27f','#1d3328','#1f7a52','#2a9a68','#0e1a14','#12241b'),
 SK('ocean','Океан',1,'#0b1f2e','#e3f4fb','#3dd5f3','#2f9bff','#12304a','#0f6fa8','#1b8fd0','#07151f','#0a2234'),
 SK('mocha','Мокко',1,'#231b17','#f1e6dc','#d9a066','#c9814a','#31261f','#8a5a36','#a56b3e','#1a1411','#211915'),
 SK('cyber','Неон',1,'#0a0a14','#e6f1ff','#00f0ff','#ff2bd6','#14142a','#5b21ff','#c026d3','#07070f','#0d0b1e'),
 SK('graphite','Графит',1,'#1f2023','#ececec','#b0b8c4','#8c96a3','#2a2b30','#4a5160','#596072','#17181a','#1c1d20'),
 SK('rose','Роза',0,'#fff8fa','#3a1f2b','#e0457b','#f06a9a','#ffffff','#e0457b','#f2708f','#f9dfe8','#fdeef3'),
 SK('lavender','Лаванда',0,'#faf8ff','#2a2340','#7c5cff','#a07bff','#ffffff','#7c5cff','#9a7dff','#e6e0fa','#f3f0ff'),
 SK('mint','Мята',0,'#f6fffb','#12332b','#0fa57c','#38c9a0','#ffffff','#12b886','#38c9a0','#d7f2e8','#eafaf3'),
 {...SK('aurora','Аврора',1,'#0d1b2a','#e6fff5','#4dffc3','#7a8cff','#13273a','#117a6a','#2a58b8','#07121c','#0b1d2c'),prem:1},
 {...SK('gold','Золото',1,'#1c1710','#fbf0d6','#ffc94d','#ff9d3d','#2a2216','#8a6414','#b8841c','#120e08','#18130b'),prem:1},
 {...SK('orchid','Орхидея',0,'#fff7fe','#34173a','#c13fe0','#ff6ea8','#ffffff','#b03bd6','#e65fb0','#f5defa','#fbeefd'),prem:1},
];
const VARS=['--panel','--fg','--accent','--accent2','--in','--infg','--out','--out2','--outfg','--w1','--w2'];
const ACCENTS=['#3390ec','#7c5cff','#e0457b','#ff7a45','#f5b301','#12b886','#00b8d9','#8e9aaf'];
const DEF={showAct:true,actWho:'all',myAct:'rl',actT:'',actD:'',actSince:0,lastSeen:'all',callsWho:'all',photoWho:'all',rcpt:true,flameOn:true,lockPin:'',lockLen:4,lockT:0,blocked:[],cam:'',mic:'',mirror:true,ns:true,ec:true,agc:true,vq:480,vmax:60,vauto:true,inc:true,skin:'auto',wall:'doodle',fs:15,br:16,anim:true,enter:true,spd:1,ma:'smooth',fxBurst:true,fxBg:true,fxTilt:true,blur:true,smooth:true,compact:false,cw:780,h12:false,prev:true,live:true,accent:'',avatars:true,
  snd:true,vol:.6,sset:'soft',sMsg:true,sRx:true,sUi:true,sNote:true,sVoice:true,prem:false,pplan:'y',pop:true,popTxt:true,popT:6,dnd:false};
const S=Object.assign({},DEF,store.get('prefs',{}),{active:null,filter:'all',q:'',itab:'media',reply:null,play:null,typing:{},tkey:{},vsp:1,rec:null,dx:28});
function savePrefs(){store.set('prefs',Object.fromEntries(Object.keys(DEF).map(k=>[k,S[k]])))}
const D=ms=>ms/(S.anim?S.spd:1);
const isDarkNow=()=>{const s=SKINS.find(k=>k.id===S.skin);return s&&s.id!=='auto'?!!s.dark:(document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches)};
function applySkin(id){
  const sk=SKINS.find(k=>k.id===id)||SKINS[0],r=document.documentElement;
  VARS.forEach(v=>r.style.removeProperty(v));r.style.colorScheme='';
  if(sk.id!=='auto'){const m={'--panel':sk.panel,'--fg':sk.fg,'--accent':sk.accent,'--accent2':sk.accent2,'--in':sk.in,'--infg':sk.fg,'--out':sk.out,'--out2':sk.out2,'--outfg':sk.outfg,'--w1':sk.w1,'--w2':sk.w2};
    for(const k in m)r.style.setProperty(k,m[k]);r.style.colorScheme=sk.dark?'dark':'light'}
  if(S.accent){r.style.setProperty('--accent',S.accent);r.style.setProperty('--accent2',`color-mix(in srgb,${S.accent} 72%,#fff)`);r.style.setProperty('--out',`color-mix(in srgb,${S.accent} 88%,#000)`);r.style.setProperty('--out2',S.accent);r.style.setProperty('--outfg','#fff')}
  S.skin=sk.id;
}
function setSkin(id,ev){
  const sk0=SKINS.find(k=>k.id===id);if(sk0&&sk0.prem&&!S.prem){toast('Эта тема доступна в Орбита Премиум');Snd.play('pop');openSettings('prem');return}
  const go=()=>{applySkin(id);savePrefs();$$('.th').forEach(b=>b.classList.toggle('on',b.dataset.sk===id));const t=$('.tg[data-t="night"]');if(t)t.classList.toggle('on',isDarkNow())};
  Snd.play('theme');
  if(document.startViewTransition&&S.anim&&!reduce){
    const x=ev&&ev.clientX!=null?ev.clientX:innerWidth/2,y=ev&&ev.clientY!=null?ev.clientY:innerHeight/2,r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    try{document.documentElement.classList.add('vtrun');if(window.__vt){try{window.__vt.skipTransition()}catch(e){}}const t=window.__vt=document.startViewTransition(go);t.finished.finally(()=>{if(window.__vt===t){window.__vt=null;document.documentElement.classList.remove('vtrun')}});t.ready.then(()=>document.documentElement.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:D(520),easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})}catch(e){go();document.documentElement.classList.remove('vtrun')}
  }else{const hc=document.documentElement.classList;hc.add('vtrun');go();requestAnimationFrame(()=>requestAnimationFrame(()=>hc.remove('vtrun')))}
}
const svgURI=b=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120' width='120' height='120'>${b}</svg>`)}")`;
const WALLS={
 none:['Без узора',''],
 doodle:['Дудлы',svgURI(`<g fill='none' stroke='#000' stroke-width='2.4' stroke-linecap='round'><circle cx='20' cy='22' r='7'/><path d='M60 14l8 14M64 12l-8 14'/><path d='M92 24q6-10 12 0t12 0'/><path d='M18 70l10 10M28 70L18 80'/><rect x='56' y='62' width='16' height='16' rx='5'/><path d='M96 70a8 8 0 1 0 12 0'/><path d='M30 104q8-8 16 0'/><circle cx='80' cy='104' r='3'/><path d='M104 100l8 8'/></g>`)],
 dots:['Точки',svgURI(`<g fill='#000'><circle cx='15' cy='15' r='3'/><circle cx='75' cy='45' r='3'/><circle cx='45' cy='85' r='3'/><circle cx='105' cy='105' r='3'/></g>`)],
 grid:['Сетка',svgURI(`<path d='M0 60h120M60 0v120' stroke='#000' stroke-width='1.4' fill='none'/>`)],
 waves:['Волны',svgURI(`<g fill='none' stroke='#000' stroke-width='2.4' stroke-linecap='round'><path d='M0 30q15-16 30 0t30 0 30 0 30 0'/><path d='M0 80q15-16 30 0t30 0 30 0 30 0'/></g>`)],
 stars:['Звёзды',svgURI(`<g fill='#000'><path d='M20 12l3 8 8 3-8 3-3 8-3-8-8-3 8-3z'/><path d='M80 62l2 6 6 2-6 2-2 6-2-6-6-2 6-2z'/><circle cx='100' cy='20' r='2.5'/><circle cx='40' cy='92' r='2.5'/></g>`)],
};
const layer=$('#layer'),app=$('#app');
let _al=0,_alp=0;
function applyLook(){if(_al){_alp=1;return}_al=1;applyLookNow();requestAnimationFrame(()=>{_al=0;if(_alp){_alp=0;applyLook()}})}
function applyLookNow(){
  const r=document.documentElement.style;
  r.setProperty('--fs',S.fs+'px');r.setProperty('--br',S.br+'px');r.setProperty('--cw',S.cw+'px');
  r.setProperty('--spd',(1/S.spd).toFixed(3));
  const w=WALLS[S.wall]||WALLS.doodle;r.setProperty('--pat',w[1]||'none');
  r.setProperty('--ps',S.wall==='grid'||S.wall==='dots'?'120px':'260px');
  app.classList.toggle('nowall',S.wall==='none');
  app.dataset.ma=S.ma;
  const b=document.body.classList;
  if(S.active&&typeof applyChatLook==='function')applyChatLook(chatById(S.active));
  b.toggle('noanim',!S.anim);b.toggle('nobg',!S.fxBg);b.toggle('noblur',!S.blur);b.toggle('compact',!!S.compact);b.toggle('noav',!S.avatars);b.toggle('notilt',!S.fxTilt);
}

/* ---------- Sound engine (WebAudio, no files) ---------- */
const Snd=(()=>{
  let ctx,master;
  const ensure=()=>{if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination)}catch(e){return false}}
    if(ctx.state==='suspended')ctx.resume();master.gain.value=Math.min(1,S.vol);return true};
  const SETS={soft:{w:['sine'],m:1,g:1,a:.008},crystal:{w:['sine','triangle'],m:1.5,g:.8,a:.004,h:2.01},retro:{w:['square'],m:.8,g:.32,a:.003},wood:{w:['triangle'],m:.55,g:1.2,a:.002,s:.55}};
  const N={
   send:[[620,0,.09],[930,.065,.13]],recv:[[880,0,.1],[1320,.09,.18]],note:[[784,0,.12],[1046,.11,.12],[1318,.22,.24]],
   rx:[[1180,0,.05],[1560,.045,.1]],vote:[[540,0,.05],[720,.04,.08]],play:[[440,0,.06],[660,.055,.1]],stop:[[620,0,.05],[420,.05,.1]],rec:[[880,0,.05],[1180,.05,.1]],
   tap:[[820,0,.035]],open:[[500,0,.05],[760,.04,.08]],close:[[760,0,.04],[500,.04,.07]],del:[[420,0,.08],[260,.07,.14]],pin:[[700,0,.05],[1000,.05,.09]],
   theme:[[392,0,.1],[523,.08,.1],[659,.16,.1],[784,.24,.2]],pop:[[300,0,.07],[900,.03,.08]],ring:[[523,0,.16],[659,.18,.16],[523,.7,.16],[659,.88,.16]],conn:[[660,0,.08],[880,.08,.16]],hang:[[500,0,.1],[330,.11,.22]]};
  const C={send:'sMsg',recv:'sMsg',note:'sNote',rx:'sRx',vote:'sRx',play:'sVoice',stop:'sVoice',rec:'sVoice',tap:'sUi',open:'sUi',close:'sUi',del:'sUi',pin:'sUi',theme:'sUi',pop:'sUi',ring:'sNote',conn:'sNote',hang:'sNote'};
  function play(name,force){
    if(!force&&(!S.snd||!S[C[name]]||(S.dnd&&(name==='note'||name==='recv'))))return;if(!ensure())return;
    const set=SETS[S.sset]||SETS.soft,t0=ctx.currentTime+.01;
    (N[name]||[]).forEach(([f,d,len])=>{
      set.w.forEach((w,k)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=w;o.frequency.value=f*set.m*(k?set.h||2:1);
        const v=.18*set.g*(k?.35:1),st=t0+d;
        g.gain.setValueAtTime(0.0001,st);g.gain.exponentialRampToValueAtTime(v,st+set.a);g.gain.exponentialRampToValueAtTime(0.0001,st+len*(set.s?.7:1.6));
        o.connect(g);g.connect(master);o.start(st);o.stop(st+len*1.7+.05)})});
  }
  return{play};
})();

/* ---------- Data model ---------- */
const NOW=Date.now();let UID=0;
const GR=[['#ff885e','#ff516a'],['#ffcd6a','#ffa85c'],['#82b1ff','#665fff'],['#a0de7e','#54cb68'],['#53edd6','#28c9b7'],['#72d5fd','#2a9ef1'],['#e0a2f3','#d669ed'],['#ff9fb2','#ef5f86']];
const NC=['#e17076','#e8924a','#9a86e6','#5fb84a','#3fb6b8','#4a9bd6','#e0609e'];
const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const UNR={design:3,alina:1,news:2,hike:2,music:1,dev:1,sonya:2,books:1};
const isBig=t=>!!t&&t.length<=12&&/^[\p{Extended_Pictographic}‍️\s]+$/u.test(t);
CHATS.forEach(c=>{
  c.unread=0;c.draft='';c.muted=!!c.muted;c.byKey={};
  c.msgs=c.msgs.map(x=>{const o={...x};o.uid=++UID;o.t=new Date(NOW-x.h*36e5);o.out=x.f==='me';
    o.rx=Object.fromEntries(Object.entries(x.rx||{}).map(([k,v])=>[k,{n:v,me:false}]));
    if(o.poll){o.poll={q:o.poll.q,opts:o.poll.opts.map(a=>[...a]),my:-1}}
    if(o.id)c.byKey[o.id]=o;o.st='read';return o}).sort((a,b)=>a.t-b.t);
  c.msgs.forEach(o=>{if(o.re&&c.byKey[o.re])o.reU=c.byKey[o.re].uid});
  const n=UNR[c.id]||0;if(n){let cnt=0;for(let i=c.msgs.length-1;i>=0&&cnt<n;i--){if(!c.msgs[i].out){c.msgs[i].unr=1;cnt++}}c.unread=cnt}
  if(c.t==='channel')c.msgs.forEach(o=>o.out=false);
});
const chatById=id=>CHATS.find(c=>c.id===id);
const nameOfChat=c=>c.t==='user'||c.t==='bot'?PEOPLE[c.p].n:c.n;
const first=n=>n.split(' ')[0];
const nameOf=(c,x)=>x.out?'Вы':c.t==='group'?PEOPLE[x.f].n:c.t==='channel'?c.n:nameOfChat(c);
const initials=n=>n.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const avImg=k=>isImg(k)?`<img src="${imgSrc(k)}" alt="" draggable="false">`:'';
const avKey=c=>c.t==='user'||c.t==='bot'?AVA[c.p]:(CHAT_AVA[c.id]||c.av);
const meAv=(size,x='')=>`<div class="av hasimg ${S.prem?'premr':''} ${x}" style="${size?`--s:${size}px`:''}">${avImg(ME.av)}</div>`;
function av(c,size){
  const key=c.p||c.id,g=GR[hash(key)%GR.length],st=`--c1:${g[0]};--c2:${g[1]};${size?`--s:${size}px;`:''}`;
  const im=avImg(avKey(c)),hi=im?'hasimg':'';
  const on=(c.t==='user'&&PEOPLE[c.p].on)||c.t==='bot'?'online':'';
  if(c.t==='saved')return`<div class="av" style="--c1:#5eb5f7;--c2:#3d8fd6;${size?`--s:${size}px`:''}">${I('bookmark')}</div>`;
  if(c.t==='bot')return`<div class="av online ${hi}" style="${st}">${im||I('bot')}<i class="on"></i></div>`;
  if(c.t==='channel')return`<div class="av ch ${hi}" style="${st}">${im||esc(initials(c.n))}</div>`;
  return`<div class="av ${on} ${hi}" style="${st}">${im||esc(initials(nameOfChat(c)))}<i class="on"></i></div>`;
}
function avP(k,size){const g=GR[hash(k)%GR.length],im=avImg(AVA[k]);return`<div class="av ${im?'hasimg':''}" style="--c1:${g[0]};--c2:${g[1]};${size?`--s:${size}px`:''}">${im||esc(initials(PEOPLE[k].n))}</div>`}
const phIn=(k,s)=>isImg(k)?`<img src="${imgSrc(k)}" alt="" draggable="false">`:scene(k,+s);
const emH=e=>e[0]===':'&&CE[e.slice(1,-1)]?ceH(e.slice(1,-1)):esc(e);
const rich=t=>esc(t).replace(/(^|\s)@([\p{L}\d_]{2,})/gu,(m,a,u)=>`${a}<span class="mn ${u===ME.user||u==='Алекс'?'me':''}" data-mn="${u}">@${u}</span>`).replace(/:([a-z]+):/g,(m,k)=>CE[k]?ceH(k):m);
const pad=n=>String(n).padStart(2,'0');
const fmtT=d=>{if(S.h12){const h=d.getHours();return(h%12||12)+':'+pad(d.getMinutes())+' '+(h<12?'AM':'PM')}return pad(d.getHours())+':'+pad(d.getMinutes())};
const sameDay=(a,b)=>a.toDateString()===b.toDateString();
const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],WD=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
function fmtList(d){const n=new Date(),df=(new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5;
  if(df<1)return fmtT(d);if(df<7)return WD[d.getDay()];return pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+String(d.getFullYear()).slice(2)}
function dayLabel(d){const n=new Date(),df=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
  if(df===0)return'Сегодня';if(df===1)return'Вчера';return d.getDate()+' '+MON[d.getMonth()]}
const short=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1).replace('.0','')+'K':String(n);
const spaced=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
function previewOf(x){
  if(x.title)return x.title;
  if(x.vid)return'🎥 Видеосообщение';
  if(x.voice)return'🎤 Голосовое сообщение';
  if(x.poll)return'📊 '+x.poll.q;
  if(x.file)return'📎 '+x.file[0];
  if(x.photo)return'🖼 '+(x.x||'Фото');
  if(x.code&&!x.x)return'</> Фрагмент кода';
  if(x.link&&!x.x)return'🔗 '+x.link.t;
  if(x.ce&&CE[x.ce])return CE[x.ce].u+' '+CE[x.ce].n;
  return ceU(x.x||'');
}
const last=c=>c.msgs[c.msgs.length-1];
function toast(t,c){const e=document.createElement('div');e.className='toast';e.innerHTML=(c?av(c,30):'')+`<span>${esc(t)}</span>`;layer.appendChild(e);
  if(S.anim&&!reduce){e.animate([{opacity:0,transform:'translate(-50%,24px) scale(.88)'},{opacity:1,transform:'translate(-50%,0) scale(1)'}],{duration:D(420),easing:EASE});}
  setTimeout(()=>{if(S.anim&&!reduce)e.animate([{opacity:1},{opacity:0,transform:'translate(-50%,12px) scale(.96)'}],{duration:D(260),fill:'forwards'}).onfinish=()=>e.remove();else e.remove()},3200)}
const ripple=(el,e)=>{if(!S.anim)return;const r=el.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');s.className='ripple';
  s.style.cssText=`width:${d}px;height:${d}px;left:${(e.clientX||r.left+r.width/2)-r.left-d/2}px;top:${(e.clientY||r.top+r.height/2)-r.top-d/2}px`;el.appendChild(s);setTimeout(()=>s.remove(),900)};
function burst(src,emoji,n=8){
  if(!S.anim||!S.fxBurst||reduce||!src)return;
  const r=src.getBoundingClientRect?src.getBoundingClientRect():src,cx=r.left+r.width/2,cy=r.top+r.height/2;
  const big=document.createElement('span');big.className='pt';big.textContent=emoji;big.style.cssText=`left:${cx}px;top:${cy}px;font-size:46px`;ptFill(big,emoji,46);layer.appendChild(big);
  big.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:0},{transform:'translate(-50%,-50%) scale(1.5)',opacity:1,offset:.35},{transform:'translate(-50%,-70%) scale(1.15)',opacity:1,offset:.7},{transform:'translate(-50%,-110%) scale(1)',opacity:0}],{duration:D(850),easing:EASE}).onfinish=()=>big.remove();
  for(let i=0;i<n;i++){const s=document.createElement('span');s.className='pt';s.textContent=emoji;s.style.cssText=`left:${cx}px;top:${cy}px;font-size:${12+Math.random()*12}px`;ptFill(s,emoji,16+Math.random()*14);layer.appendChild(s);
    const dx=(Math.random()-.5)*150,dy=-(40+Math.random()*100),rot=(Math.random()-.5)*90;
    s.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:0},{transform:`translate(calc(-50% + ${dx*.45}px),calc(-50% + ${dy*.55}px)) scale(1.1) rotate(${rot*.5}deg)`,opacity:1,offset:.3},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.7) rotate(${rot}deg)`,opacity:0}],{duration:D(800+Math.random()*500),easing:'cubic-bezier(.2,.7,.3,1)',delay:D(Math.random()*120)}).onfinish=()=>s.remove()}
}

/* ---------- Sidebar (diffed, no flicker) ---------- */
let FOLDERS=store.get('folders',null)||[{id:'user',n:'Личные',k:'type',on:true},{id:'work',n:'Работа',k:'custom',ids:['design','dev','max'],on:true},{id:'group',n:'Группы',k:'type',on:true},{id:'channel',n:'Каналы',k:'type',on:true}];
let FILTERS=[];
function syncFilters(){FILTERS=[['all','Все'],...FOLDERS.filter(f=>f.on).map(f=>[f.id,f.n]),...(CHATS.some(c=>c.arch&&!c.gone)?[['arch','Архив']]:[])]}syncFilters();
const match=(c,f)=>{if(f==='arch')return !!c.arch;if(c.arch)return false;if(f==='all')return true;const fo=FOLDERS.find(x=>x.id===f);if(fo&&fo.k==='custom')return fo.ids.includes(c.id);return f==='user'?(c.t==='user'||c.t==='saved'||c.t==='bot'):c.t===f};
const sorted=()=>CHATS.filter(c=>!c.gone&&(!c.hid||S.hidOpen)).slice().sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||last(b).t-last(a).t);
function buildTabs(){$('#tabs').innerHTML=FILTERS.map(([k,n])=>`<button class="tab" data-f="${k}">${n}<b class="cnt" hidden></b></button>`).join('')+'<i class="ink"></i>'}
function updateTabs(){
  FILTERS.forEach(([k])=>{const t=$(`.tab[data-f="${k}"]`);if(!t)return;const u=CHATS.filter(c=>!c.gone&&!c.muted&&c.unread&&match(c,k)).length,b=$('.cnt',t),prev=+b.textContent||0;
    b.hidden=!u;if(u!==prev){b.textContent=u;if(u>prev&&S.anim){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}}t.classList.toggle('on',S.filter===k)});
  moveInk();
}
function moveInk(){const t=$('.tab.on'),i=$('.ink');if(t&&i){i.style.left=t.offsetLeft+'px';i.style.width=t.offsetWidth+'px'}}
const LC=new Map();let listBoot=true;
const slotNm=c=>esc(nameOfChat(c))+(c.t==='user'&&bdToday(c.p)?'<span class="bdm">🎂</span>':'')+streakMini(c)+(c.muted?I('bellOff'):'');
function slotTm(c){const l=last(c);const tick=l.out&&c.t!=='saved'&&c.t!=='group'?`<span class="tick">${I(l.st==='read'?'checks':'check')}</span>`:'';return tick+fmtList(l.t)}
function slotR2(c){
  const l=last(c),ty=S.typing[c.id];let pv;const dr=!ty&&c.draft&&c.draft.trim()&&!(c.id===S.active&&app.classList.contains('in-chat'));
  if(ty)pv=`<span class="pv ty">${c.t==='group'?esc(first(ty))+' ':''}печатает<span class="dots"><i></i><i></i><i></i></span></span>`;
  else if(dr)pv=`<span class="pv dr"><b>Черновик:</b> ${esc(c.draft.trim().slice(0,80))}</span>`;
  else if(!S.prev)pv='<span class="pv">Предпросмотр скрыт</span>';
  else{const who=c.t==='group'?(l.out?'Вы':first(PEOPLE[l.f].n)):'';pv=`<span class="pv">${who?`<b>${esc(who)}:</b> `:(l.out&&c.t!=='saved'?'<b>Вы:</b> ':'')}${esc(previewOf(l))}</span>`}
  const bg=(c.mn?'<span class="bg at" title="Вас упомянули">@</span>':'')+(c.sched&&c.sched.length?`<span class="schi">${I('clock')}</span>`:'')+(c.unread?`<span class="bg ${c.muted?'mu':''}">${c.unread}</span>`:(c.pin?`<span class="pin">${I('pin')}</span>`:''));
  return pv+bg;
}
function mkChat(c,k){const e=document.createElement('div');e.className='chat ent';e.style.setProperty('--k',k);e.dataset.id=c.id;e.tabIndex=0;e.setAttribute('role','button');
  e.innerHTML=`${av(c)}<div class="bd"><div class="r1"><span class="nm"></span><span class="tm"></span></div><div class="r2"></div></div>`;
  e.addEventListener('animationend',ev=>{if(ev.target===e)e.classList.remove('ent')});return e}
function patchChat(c,r){
  const e=r.el,nm=slotNm(c),tm=slotTm(c),r2=slotR2(c);
  if(r.nm!==nm){$('.nm',e).innerHTML=nm;r.nm=nm}
  if(r.tm!==tm){$('.tm',e).innerHTML=tm;r.tm=tm}
  if(r.r2!==r2){const el=$('.r2',e);el.innerHTML=r2;r.r2=r2;if(c.unread>(r.u||0)&&S.anim){const b=$('.bg',el);b&&b.classList.add('bump')}}
  r.u=c.unread;
}
function renderList(){
  const list=$('#list'),q=S.q.trim().toLowerCase();
  const items=sorted().filter(c=>match(c,S.filter));
  const old={};LC.forEach((r,id)=>{if(r.el.isConnected)old[id]=r.el.getBoundingClientRect().top});
  const keep=new Set(items.map(c=>c.id));
  LC.forEach((r,id)=>{if(!keep.has(id)){r.el.remove();LC.delete(id)}});
  let emp=$('.empty',list);
  if(!items.length){if(!emp)list.insertAdjacentHTML('beforeend',(!q&&!CHATS.some(c=>!c.gone&&!c.hid))?`<div class="empty"><h4>Пока нет чатов</h4><span>Пригласите друга по QR-коду или ссылке</span><button class="o10invb" data-o10inv>Пригласить друга</button></div>`:`<div class="empty">${I('search')}<h4>Ничего не найдено</h4><span>Попробуйте другой запрос</span></div>`)}else if(emp)emp.remove();
  items.forEach((c,i)=>{let r=LC.get(c.id);if(!r){r={el:mkChat(c,listBoot?i:0)};LC.set(c.id,r)}
    patchChat(c,r);r.el.classList.toggle('active',S.active===c.id);
    if(list.children[i]!==r.el)list.insertBefore(r.el,list.children[i]||null)});
  const need=!q&&S.filter==='all'&&items.length&&!CHATS.some(c=>c.p2p&&!c.gone);let ie=$('.o10emp',list);
  if(need){if(!ie){ie=document.createElement('div');ie.className='o10emp';ie.style.cssText='text-align:center;padding:26px 16px';ie.innerHTML='<div style="opacity:.65">Пригласите друга по QR-коду или ссылке</div><button class="o10invb" data-o10inv>Пригласить друга</button>'}list.appendChild(ie)}else if(ie)ie.remove();
  if(S.anim&&!reduce)items.forEach(c=>{const r=LC.get(c.id),o=old[c.id];if(o==null)return;const d=o-r.el.getBoundingClientRect().top;if(Math.abs(d)>2)r.el.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:D(520),easing:EASE})});
  updateTabs();
}

/* ---------- Message rendering ---------- */
const KW=/(\/\/[^\n]*)|('[^'\n]*'|"[^"\n]*"|`[^`\n]*`)|\b(const|let|await|async|function|return|new|if|else|for|of|import|from)\b|([a-zA-Z_][\w-]*)(?=\()/g;
function hl(src){let out='',l=0,m;KW.lastIndex=0;while((m=KW.exec(src))){out+=esc(src.slice(l,m.index));const t=esc(m[0]);out+=m[1]?`<span class="c">${t}</span>`:m[2]?`<span class="s">${t}</span>`:m[3]?`<span class="k">${t}</span>`:`<span class="f">${t}</span>`;l=KW.lastIndex}return out+esc(src.slice(l))}
const codeHTML=s=>`<div class="code"><header><span>JavaScript</span><button data-copy>Копировать</button></header><pre>${hl(s)}</pre></div>`;
function wave(uid,w){const r=rng(uid*7+3);return Array.from({length:34},(_,i)=>{const h=22+Math.round(r()*78);return `<i style="height:${w&&w[i]!=null?w[i]:h}%;--i:${i}"></i>`}).join('')}
const mmss=s=>Math.floor(s/60)+':'+pad(Math.round(s%60));
function pollHTML(x){const p=x.poll,tot=p.opts.reduce((a,o)=>a+o[1],0)||1;
  return`<div class="poll"><h5>${esc(p.q)}</h5><small class="pt2">${spaced(tot)} голос${tot%10===1&&tot%100!==11?'':'ов'} · открытое голосование</small>${p.opts.map((o,i)=>`<div class="po ${p.my===i?'sel':''}" data-opt="${i}"><span class="rd">${I('check')}</span><span class="tx">${esc(o[0])}<span class="br" style="--v:${o[1]/tot}"></span></span><span class="pc" data-n="${Math.round(o[1]/tot*100)}">${Math.round(o[1]/tot*100)}%</span></div>`).join('')}</div>`}
const rxBtn=(e,r)=>`<button class="${r.me?'me':''}" data-e="${e}"><span class="em">${emH(e)}</span><span class="n">${r.n}</span></button>`;
const rxHTML=x=>{const k=Object.keys(x.rx).filter(e=>x.rx[e].n>0);return k.length?`<div class="rx">${k.map(e=>rxBtn(e,x.rx[e])).join('')}</div>`:''};
const tickH=(x,c)=>x.out?I(x.st==='read'?'checks':'check',c):'';
function msgHTML(c,x,f){
  if(c.t==='channel')return postHTML(c,x,f);
  const grp=c.t==='group',big=isBig(x.x)&&!x.photo;
  const cls=['msg',x.out?'out':'in',f.first?'first':'',f.last?'last':'',big?'bigm':'',x.ce?'cem':'',x.fresh?'new':'',f.k!=null?'stag':''].join(' ');
  const mediaOnly=x.photo&&!x.x&&!x.reU&&!x.fwd;
  let b='';
  if(grp&&!x.out)b+=`<div class="sender" style="color:${NC[hash(x.f)%NC.length]}">${esc(PEOPLE[x.f].n)}</div>`;
  if(x.fwd)b+=`<div class="fwd">Переслано от<small>${esc(x.fwd)}</small></div>`;
  if(x.reU){const r=c.msgs.find(y=>y.uid===x.reU);if(r)b+=`<div class="rq" data-go="${r.uid}"><i></i><div><b>${esc(nameOf(c,r))}</b><span>${esc(previewOf(r))}</span></div></div>`}
  if(x.photo&&x.stk&&/^data:image\//.test(x.photo))b+=`<img class="o10stk" src="${x.photo}" alt="Стикер">`;
  else if(x.photo)b+=`<div class="ph" data-ph="${x.photo}" data-s="${x.uid}">${phIn(x.photo,x.uid)}</div>`;
  if(x.ce&&CE[x.ce])b+=`<div class="cebig" data-cebig="${x.ce}">${ceH(x.ce)}</div>`;
  if(x.vid)b+=vidHTML(x);
  if(x.voice)b+=`<div class="vc"><button class="pl" aria-label="Воспроизвести"><span class="ic-play">${I('play')}</span><span class="ic-pause">${I('pause')}</span></button><div class="wf">${wave(x.uid,x.wave)}</div><div class="vi"><small>${mmss(x.voice)}</small><button class="vs" data-vs>${S.vsp}×</button></div></div>`;
  if(x.file)b+=`<div class="fl"><span class="ic">${I('file')}</span><div><b>${esc(x.file[0])}</b><small>${esc(x.file[1])}</small></div></div>`;
  if(x.poll)b+=pollHTML(x);
  if(x.code)b+=codeHTML(x.code);
  if(x.link)b+=`<div class="lk" data-link><i></i><div><b>${esc(x.link.s)}</b><strong>${esc(x.link.t)}</strong><span>${esc(x.link.d)}</span></div></div>`;
  if(x.x)b+=big?`<div class="big">${esc(x.x)}</div>`:`<span class="tx">${rich(x.x)}</span>`;
  b+=rxHTML(x);
  b+=`<span class="meta">${x.ed?'<span class="ed">изм.</span>':''}${fmtT(x.t)}<span class="tk">${tickH(x)}</span></span>`;
  b+=`<div class="hov"><button data-hr aria-label="Ответить">${I('reply')}</button><button data-hx aria-label="Реакция">${I('smile')}</button></div>`;
  const left=grp&&!x.out?avP(x.f,36):'';
  return`<div class="${cls}" data-u="${x.uid}" style="--k:${f.k??0}">${left}<div class="bub ${mediaOnly?'mo':''}">${b}</div></div>`;
}
function postHTML(c,x,f){
  let h=`<article class="post ${x.fresh?'new':''} ${f.k!=null?'stag':''}" data-u="${x.uid}" style="--k:${f.k??0}">`;
  if(x.photo)h+=`<div class="ph" data-ph="${x.photo}" data-s="${x.uid}">${phIn(x.photo,x.uid)}</div>`;
  h+=`<div class="pb">${x.title?`<h3>${esc(x.title)}</h3>`:''}${x.x?`<p class="tx">${rich(x.x)}</p>`:''}${x.code?codeHTML(x.code):''}${x.link?`<div class="lk" data-link><i></i><div><b>${esc(x.link.s)}</b><strong>${esc(x.link.t)}</strong><span>${esc(x.link.d)}</span></div></div>`:''}</div>`;
  h+=rxHTML(x)+`<div class="pf"><span>${I('eye')}${short(x.views||0)}</span><span class="sp"></span><span>${fmtT(x.t)}</span><span data-share style="cursor:pointer">${I('share')}</span></div></article>`;
  return h;
}
function flags(c,i){const x=c.msgs[i],p=c.msgs[i-1],n=c.msgs[i+1];
  const near=(a,b)=>a&&b&&a.out===b.out&&a.f===b.f&&sameDay(a.t,b.t)&&Math.abs(a.t-b.t)<5*6e4;
  return{first:!near(p,x),last:!near(x,n),day:!p||!sameDay(p.t,x.t)}}
function updFlags(c,i){const x=c.msgs[i];if(!x||c.t==='channel')return;const el=$(`[data-u="${x.uid}"]`);if(!el)return;const f=flags(c,i);el.classList.toggle('first',f.first);el.classList.toggle('last',f.last)}
function buildMsgs(c,stag){
  let h='',k=0;const start=Math.max(0,c.msgs.length-9);let unrI=-1;
  if(c.unread)c.msgs.forEach((x,i)=>{if(x.unr&&unrI<0)unrI=i});
  c.msgs.forEach((x,i)=>{const f=flags(c,i);if(stag&&i>=start)f.k=k++;
    if(f.day)h+=`${i?'</div>':''}<div class="dg"><div class="day">${dayLabel(x.t)}</div>`;
    if(i===unrI)h+=`<div class="day unrd" id="unrd">Непрочитанные сообщения</div>`;
    h+=msgHTML(c,x,f)});
  return h+(c.msgs.length?'</div>':'');
}

/* ---------- Open chat ---------- */
function status(c){
  const ty=S.typing[c.id];
  if(ty)return`<span class="on">${c.t==='group'?esc(first(ty))+' ':''}печатает<span class="dots"><i></i><i></i><i></i></span></span>`;
  if(c.t==='user'&&actLine(c.p))return actLine(c.p);
  if(c.t==='user')return`<span class="${PEOPLE[c.p].on?'on':''}">${esc(PEOPLE[c.p].s)}${bdToday(c.p)?' · 🎂 день рождения':''}</span>`;
  if(c.t==='bot')return'<span class="on">бот</span>';
  if(c.t==='saved')return'<span>Заметки для себя</span>';
  if(c.t==='channel')return`<span>${spaced(c.subs)} подписчиков</span>`;
  const on=c.mem.filter(k=>PEOPLE[k].on).length+1;return`<span>${c.mem.length+1} участников, ${on} в сети</span>`;
}
function setStat(h){const s=$('#stat');if(!s||s.dataset.h===h)return;s.dataset.h=h;
  if(!S.anim||reduce){s.innerHTML=h;return}
  s.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-7px)'}],{duration:D(130),easing:'ease-in'}).onfinish=()=>{s.innerHTML=h;s.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:D(240),easing:EASE})}}
function renderHead(c,anim){
  const hd=$('#hd'),st=status(c);
  hd.innerHTML=`<button class="ib back" id="back" aria-label="Назад">${I('back')}</button><div class="who" id="who">${av(c,42)}<div class="tt"><b>${esc(nameOfChat(c))}</b><div id="stat" data-h="${esc(st)}">${st}</div></div></div>${flameBtn(c)}${callBtn(c)}<button class="ib" data-act="search" aria-label="Поиск">${I('search')}</button><button class="ib" data-act="info" aria-label="Информация">${I('info')}</button><button class="ib" data-act="more" aria-label="Ещё">${I('more')}</button>`;
  if(anim&&S.anim&&!reduce){$('#who').animate([{opacity:0,transform:`translateX(${S.dx}px)`},{opacity:1,transform:'none'}],{duration:D(480),easing:EASE});$$('.ib',hd).forEach((b,i)=>b.animate([{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'none'}],{duration:D(420),delay:D(60+i*50),easing:EASE,fill:'backwards'}))}
}
function renderPin(c,animate){
  const el=$('#pin'),ps=pinsOf(c);
  if(ps.length){if(c.pi>=ps.length)c.pi=ps.length-1;const p=c.msgs.find(x=>x.uid===ps[c.pi]),n=ps.length;
    el.innerHTML=`<div class="pinbar" data-go="${p.uid}" data-pn="${n}">${n>1?`<span class="pseg">${ps.map((_,i)=>`<i class="${i===c.pi?'on':''}"></i>`).join('')}</span>`:'<i></i>'}<div><b>${n>1?'Закреплённое сообщение #'+(c.pi+1):'Закреплённое сообщение'}</b><span>${esc(previewOf(p))}</span></div>${n>1?`<button class="ib" data-act="pinlist" aria-label="Все закреплённые">${I('list')}</button>`:''}<button class="ib" data-act="unpinmsg" aria-label="Открепить">${I('x')}</button></div>`}
  else if(bdBar(c,el)){}
  else{const b=$('.pinbar',el);if(b&&animate&&S.anim&&!reduce){b.classList.add('out');setTimeout(()=>{if(!pinsOf(c).length)el.innerHTML=''},D(300))}else el.innerHTML=''}
}
const EMO='😀 😂 🤣 😊 😍 🥰 😘 😎 🤩 🥳 😇 🙂 😉 😌 🤔 🤨 😐 😴 😢 😭 😡 🤯 😱 🥶 🔥 ✨ ⭐ 🌟 💫 🎉 🎊 🎁 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 👍 👎 👏 🙌 🙏 🤝 💪 👀 🫶 ☕ 🍕 🍰 🍎 🌿 🌸 🌙 ☀️ 🌈 🚀 🎧 🎬 📸 💡 🎯 ✅ ❌ 💯'.split(' ');
const STICKERS='🔥 🎉 😂 ❤️ 🚀 🥳 😎 🤝 👏 🌈 ☕ 🐱 🦄 🍕 🎸 💫'.split(' ');
function composer(c){
  if(c.t==='channel'&&c.gone)return`<div class="cmp"><button class="chbar" id="subBtn"><span class="mi">${I('plus')}</span><span class="ml">Подписаться</span></button></div>`;
  if(c.t==='channel')return`<div class="cmp"><button class="chbar" id="mute"><span class="mi">${I(c.muted?'bell':'bellOff')}</span><span class="ml">${c.muted?'Включить звук':'Выключить звук'}</span></button></div>`;
  return`<div class="cmp"><div id="rb"></div><div id="sch"></div><div class="row"><div class="box"><button class="ib" id="emoBtn" aria-label="Эмодзи">${I('smile')}</button><textarea id="inp" rows="1" placeholder="Написать сообщение…" aria-label="Сообщение"></textarea><button class="ib" id="attBtn" aria-label="Прикрепить">${I('clip')}</button>
  <div class="recbar"><i class="rd"></i><span class="rtm">0:00</span><div class="rw">${Array.from({length:30},(_,i)=>`<i style="--i:${i};--h:${30+Math.round(Math.abs(Math.sin(i*1.7))*70)}%"></i>`).join('')}</div><button class="rcx" data-act="rcancel">${I('trash')}Отмена</button></div></div>
  <button class="snd" id="snd" aria-label="Отправить"><span class="mic">${I(S.recMode==='video'?'video':'mic')}</span><span class="go">${I('send')}</span></button></div></div>`;
}
function openChat(id,o={}){
  const c=chatById(id);if(!c)return;
  const same=S.active===id,prev=S.active&&chatById(S.active);
  if(S.rec)endRec(false,true);
  closeCS(true);S.edit=null;closeMenus();
  if(prev&&!same&&$('#inp'))prev.draft=$('#inp').value;
  const order=sorted().map(x=>x.id);S.dx=order.indexOf(id)>=order.indexOf(S.active)?28:-28;
  S.active=id;S.reply=null;
  app.classList.add('in-chat');
  const wasUnread=c.unread,pane=$('#pane');
  pane.innerHTML=`<div class="msgs scroll" id="msgs"><div class="col" id="col">${buildMsgs(c,!same||o.stag)}</div></div><button class="toBot" id="toBot" aria-label="Вниз">${I('down')}<b hidden>0</b></button>${composer(c)}`;
  pane.classList.remove('swap');void pane.offsetWidth;
  if(!same&&S.anim&&!reduce){pane.style.setProperty('--dx',S.dx+'px');pane.classList.add('swap')}
  renderHead(c,!same);renderPin(c);renderSched(c);applyChatLook(c);
  const msgs=$('#msgs'),u=$('#unrd');
  if(u&&wasUnread)msgs.scrollTop=Math.max(0,msgs.scrollTop+u.getBoundingClientRect().top-msgs.getBoundingClientRect().top-70);else msgs.scrollTop=msgs.scrollHeight;
  c.unread=0;c.mn=0;
  const inp=$('#inp');if(inp){inp.value=c.draft||'';fit(inp);syncSnd();if(!o.noFocus&&matchMedia('(min-width:821px)').matches)inp.focus()}
  msgs.addEventListener('scroll',onScroll,{passive:true});
  if(S.typing[c.id])showTyping(c,S.tkey[c.id]);
  if(app.classList.contains('info-open'))renderInfo();
  if(!same)Snd.play('tap');
  renderList();
  setTimeout(()=>c.msgs.forEach(x=>delete x.unr),60);
}
function onScroll(){const m=$('#msgs'),b=$('#toBot');if(!m||!b)return;const far=m.scrollHeight-m.scrollTop-m.clientHeight>240;b.classList.toggle('show',far);if(!far){const n=$('b',b);n.hidden=true;n.textContent='0'}}
const atBottom=()=>{const m=$('#msgs');return!m||m.scrollHeight-m.scrollTop-m.clientHeight<170};
function scrollBottom(smooth=true){const m=$('#msgs');if(!m)return;if(smooth&&S.anim&&S.smooth)m.scrollTo({top:m.scrollHeight,behavior:'smooth'});else m.scrollTop=m.scrollHeight}
const fit=t=>{t.style.height='46px';t.style.height=Math.min(160,t.scrollHeight)+'px'};
function syncSnd(){const i=$('#inp'),s=$('#snd');if(i&&s)s.classList.toggle('has',!!i.value.trim()||!!S.rec)}

/* ---------- Typing bubble ---------- */
function showTyping(c,key){
  if($('.trow')||S.active!==c.id)return;const col=$('#col');if(!col)return;const g=col.lastElementChild;if(!g)return;
  const stick=atBottom(),row=document.createElement('div');row.className='msg in first last trow';
  row.innerHTML=(c.t==='group'&&key&&PEOPLE[key]?avP(key,36):'')+`<div class="bub"><span class="tdots"><i></i><i></i><i></i></span></div>`;
  g.appendChild(row);if(stick)scrollBottom();
}
function hideTyping(now){const r=$('.trow');if(!r)return;if(now||!S.anim||reduce){r.remove();return}r.classList.add('out');setTimeout(()=>r.remove(),D(260))}
function typing(c){
  if(S.active===c.id){setStat(status(c));if(S.typing[c.id])showTyping(c,S.tkey[c.id]);else hideTyping()}
  renderList();
}

/* ---------- Mutations ---------- */
function addMsg(c,x){
  x.uid=++UID;x.t=x.t||new Date();x.rx=x.rx||{};x.fresh=1;
  const idx=c.msgs.push(x)-1;onMsg(c,x);
  if(S.active===c.id){
    hideTyping(true);
    const col=$('#col'),f=flags(c,idx),stick=atBottom()||x.out;
    updFlags(c,idx-1);
    const t=document.createElement('div');t.innerHTML=msgHTML(c,x,f);
    let g=col.lastElementChild;
    if(f.day||!g||!g.classList.contains('dg')){g=document.createElement('div');g.className='dg';g.innerHTML=`<div class="day">${dayLabel(x.t)}</div>`;col.appendChild(g)}
    const el=t.firstElementChild;g.appendChild(el);
    el.addEventListener('animationend',e=>{if(e.target===el)el.classList.remove('new')});
    if(stick)scrollBottom();else if(!x.out){const b=$('#toBot'),n=$('b',b);n.hidden=false;n.textContent=+n.textContent+1}
    if(!x.out)Snd.play('recv');
    if(!x.out&&x.ce)setTimeout(()=>ceFx(x.ce),250);
  }else if(!x.out&&!c.muted)Snd.play('note');
  if(!x.out&&(S.active!==c.id||!app.classList.contains('in-chat'))){c.unread++;if(mentionsMe(x))c.mn=(c.mn||0)+1;
    if(!c.muted&&S.active!==c.id)notify(c,x)}
  setTimeout(()=>{delete x.fresh},800);
  renderList();
}
function updTick(c,x){const el=$(`[data-u="${x.uid}"] .tk`);if(el)el.innerHTML=tickH(x,'td')}
function send(text,extra={}){
  const c=chatById(S.active);if(!c||c.t==='channel')return;
  text=(text||'').trim();if(!text&&!Object.keys(extra).length)return;
  const sc=/^:([a-z]+):$/.exec(text);if(sc&&CE[sc[1]]){extra={...extra,ce:sc[1]};text=''}
  if(extra.ce&&CE[extra.ce].p&&!S.prem){toast('Эта Орбитка доступна в Орбита Премиум');openSettings('prem');return}
  const x={f:'me',out:true,x:text,st:'sent',...extra};
  if(S.reply){x.reU=S.reply;clearReply()}
  Snd.play('send');addMsg(c,x);if(x.ce)ceFx(x.ce);
  if(c.p2p){if(window.ORB&&ORB.send)ORB.send(c,x);return}
  setTimeout(()=>{x.st=S.rcpt===false?'sent':'read';updTick(c,x);renderList()},1200);
  respond(c,text,x);
}
function pickReply(c,text,x){
  const tx=(text||'').toLowerCase();
  if(c.t==='bot')return botReply(tx);
  if(x&&x.ce)return{x:'',ce:({heart:'love',love:'heart',laugh:'laugh',cry:'heart',cake:'party',party:'cake',fire:'fire',star:'star'})[x.ce]||rnd(['heart','star','cool','laugh'])};
  if(x&&x.vid)return{x:rnd(['Классный квадратик! 😄','Посмотрела, ты хорошо получился 📹','Ха, видео-сообщение, как в старые добрые!'])};
  if(x&&x.voice)return{x:rnd(['Послушал. Отличная идея 🎧','Голос звучит бодро, мне нравится!','Принял голосовое, отвечу текстом, чтобы не шуметь 😄'])};
  if(x&&x.photo)return{x:rnd(['Вау, красота! 😍','Шикарный кадр!','Это сильно. Сохраню себе.'])};
  if(x&&x.poll)return{x:'Проголосовал! Посмотрим, что выберут остальные 🗳'};
  if(x&&x.file)return{x:'Файл получил, посмотрю в ближайшее время 👌'};
  for(const [re,arr] of REPLY_RULES)if(re.test(tx))return{x:rnd(arr)};
  return{x:rnd(REPLIES.default)};
}
function botReply(tx){
  const cmd=tx.trim().split(/\s+/)[0];
  switch(cmd){
   case'/themes':{const s=rnd(SKINS.filter(k=>k.id!=='auto'&&k.id!==S.skin));return{x:`Применяю тему «${s.name}» ✨`,after:()=>setSkin(s.id)}}
   case'/joke':return{x:rnd(JOKES)};
   case'/quote':return{x:'«'+rnd(QUOTES)+'»'};
   case'/fact':return{x:'Знаете ли вы? '+rnd(FACTS)};
   case'/coin':return{x:Math.random()<.5?'🪙 Орёл!':'🪙 Решка!'};
   case'/dice':return{x:'🎲 Выпало: '+(1+Math.floor(Math.random()*6))};
   case'/weather':return{x:'Сегодня в Минске около −1 °C, небольшой снег. Одевайтесь теплее ❄️'};
   case'/time':{const d=new Date();return{x:`Сейчас ${fmtT(d)}, ${d.getDate()} ${MON[d.getMonth()]}.`}}
   case'/sound':return{x:S.snd?'Выключаю звуки 🔇':'Включаю звуки 🔊',after:()=>{S.snd=!S.snd;savePrefs();if(S.snd)Snd.play('theme')}};
   case'/anim':return{x:S.anim?'Отключаю анимации.':'Включаю анимации ✨',after:()=>{S.anim=!S.anim;applyLook();savePrefs()}};
   case'/ping':return{x:'pong 🏓'};
   case'/help':case'/start':return{x:'Команды:\n/themes — случайная тема\n/joke — шутка\n/quote — цитата\n/fact — факт\n/coin — монетка\n/dice — кубик\n/weather — погода\n/time — время\n/sound — звуки вкл/выкл\n/anim — анимации вкл/выкл\n\nПравый клик по сообщению открывает меню, Ctrl+K — быстрый поиск.'};
  }
  return{x:rnd(['Принято! Напишите /help, если нужна подсказка.','Интересная мысль 🤖','Я всего лишь бот, но слушаю внимательно.','Не знаю такой команды. Попробуйте /help.','Записал. Хотите шутку? Напишите /joke.'])};
}
function respond(c,text,x){
  if(c.t==='saved'||c.p2p)return;
  if(c.t==='group'&&Math.random()<.3)return;
  const who=c.t==='group'?rnd(c.mem):c.p,reply=pickReply(c,text,x);
  const delay=600+Math.random()*800,dur=1000+Math.min(2400,reply.x.length*28);
  setTimeout(()=>{S.typing[c.id]=PEOPLE[who].n;S.tkey[c.id]=who;typing(c);
    setTimeout(()=>{delete S.typing[c.id];typing(c);addMsg(c,{f:who,out:false,x:reply.x,ce:reply.ce,st:'read'});if(reply.after)reply.after();
      if(c.t==='group'&&Math.random()<.5){const mm=c.msgs[c.msgs.length-1];setTimeout(()=>{if(S.active===c.id&&mm.isConnectedCheck!==0)react(c,mm,rnd(['👍','❤️','😂','🔥']),null,true)},1200+Math.random()*1500)}},dur)},delay);
}
function react(c,x,e,from,auto){
  const r=x.rx[e]||(x.rx[e]={n:0,me:false});
  if(auto){r.n++}else if(r.me){r.n--;r.me=false}else{r.n++;r.me=true;questEvt('react')}
  const el=$(`[data-u="${x.uid}"]`);if(!el)return;
  let box=$('.rx',el);
  if(!box){box=document.createElement('div');box.className='rx';const a=$('.meta',el)||$('.pf',el);a.parentNode.insertBefore(box,a)}
  let b=$(`button[data-e="${e}"]`,box);
  if(r.n<=0){if(b){const rm=()=>{b.remove();if(!box.children.length)box.remove()};if(S.anim&&!reduce)b.animate([{transform:'scale(1)',opacity:1},{transform:'scale(.2)',opacity:0}],{duration:D(260),easing:'ease-in'}).onfinish=rm;else rm()}return}
  if(!b){b=document.createElement('button');b.dataset.e=e;b.className='nw';b.innerHTML=`<span class="em">${emH(e)}</span><span class="n">${r.n}</span>`;box.appendChild(b);b.addEventListener('animationend',()=>b.classList.remove('nw'),{once:true})}
  else{const n=$('.n',b);n.textContent=r.n;n.classList.remove('roll');void n.offsetWidth;n.classList.add('roll');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}
  b.classList.toggle('me',r.me);
  if(r.me||auto){Snd.play('rx');burst(b,e,6)}
}
function updatePoll(el,x){
  const p=x.poll,tot=p.opts.reduce((a,o)=>a+o[1],0)||1;
  $$('.po',el).forEach((po,i)=>{po.classList.toggle('sel',p.my===i);$('.br',po).style.setProperty('--v',p.opts[i][1]/tot);const pc=$('.pc',po),to=Math.round(p.opts[i][1]/tot*100),from=+pc.dataset.n;pc.dataset.n=to;countTo(pc,from,to)});
  const t=$('.pt2',el);if(t)t.textContent=`${spaced(tot)} голос${tot%10===1&&tot%100!==11?'':'ов'} · открытое голосование`;
}
function countTo(el,a,b){if(!S.anim||a===b){el.textContent=b+'%';return}const t0=performance.now(),d=D(700);const step=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=Math.round(a+(b-a)*e)+'%';if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function renderReply(){const rb=$('#rb');if(!rb)return;const c=chatById(S.active),x=S.reply&&c.msgs.find(y=>y.uid===S.reply);
  rb.innerHTML=x?`<div class="replybar"><span class="ri">${I('reply')}</span><i></i><div><b>Ответ ${esc(nameOf(c,x))}</b><span>${esc(previewOf(x))}</span></div><button class="ib" data-act="cancelreply" aria-label="Отмена">${I('x')}</button></div>`:''}
function setReply(uid){S.reply=uid;renderReply();Snd.play('tap');const el=$(`[data-u="${uid}"]`);if(el){el.classList.remove('hl');void el.offsetWidth;el.classList.add('hl');setTimeout(()=>el.classList.remove('hl'),1500)}const i=$('#inp');i&&i.focus()}
function clearReply(){S.reply=null;const bar=$('.replybar');if(!bar)return;if(!S.anim||reduce){$('#rb').innerHTML='';return}bar.classList.add('out');setTimeout(()=>{if(!S.reply&&bar.isConnected)$('#rb').innerHTML=''},D(300))}
function goTo(uid){const el=$(`[data-u="${uid}"]`);if(!el)return;const m=$('#msgs');m.classList.add('smooth');el.scrollIntoView({block:'center',behavior:S.anim?'smooth':'auto'});el.classList.remove('hl');void el.offsetWidth;el.classList.add('hl');setTimeout(()=>{m.classList.remove('smooth');el.classList.remove('hl')},1700)}
function delMsg(c,x){
  if(c.p2p&&x.out&&window.ORB&&ORB.del)ORB.del(c,x);
  const el=$(`[data-u="${x.uid}"]`),done=()=>{const i=c.msgs.indexOf(x);c.msgs.splice(i,1);if(el){const g=el.parentNode;el.remove();if(g&&g.classList.contains('dg')&&!$('[data-u]',g))g.remove()}
    if(!c.msgs.length){c.msgs.push({uid:++UID,f:'me',out:true,x:'Чат очищен',t:new Date(),rx:{},st:'read'});openChat(c.id,{noFocus:1});return}
    updFlags(c,i-1);updFlags(c,i);renderList()};
  Snd.play('del');
  if(el&&S.anim&&!reduce){const h=el.offsetHeight;el.style.overflow='hidden';el.animate([{opacity:1,transform:'none',height:h+'px'},{opacity:0,transform:'scale(.8) translateX(40px)',height:0,marginTop:0,offset:.7},{opacity:0,height:0,marginTop:0}],{duration:D(480),easing:'cubic-bezier(.4,0,.2,1)'}).onfinish=done}else done();
}

/* ---------- Voice ---------- */
let playTimer=null;
function togglePlay(el,frac){
  const c=chatById(S.active),x=c.msgs.find(y=>y.uid==el.dataset.u);
  if(S.play&&S.play.uid===x.uid){if(frac==null){stopPlay();Snd.play('stop');return}S.play.t=frac*x.voice;audSeek();return}
  stopPlay();Snd.play('play');S.play={uid:x.uid,t:frac!=null?frac*x.voice:0};audPlay(x);
  const vc=$('.vc',el),bars=$$('.wf i',el),tm=$('small',el);vc.classList.add('on');
  const upd=()=>{const p=S.play.t/x.voice,idx=Math.floor(p*bars.length);bars.forEach((b,i)=>{b.classList.toggle('p',i<=idx);b.classList.toggle('cur',Math.abs(i-idx)<=1)});tm.textContent=mmss(Math.max(0,x.voice-S.play.t))};upd();
  playTimer=setInterval(()=>{S.play.t+=.1*S.vsp;upd();if(S.play.t>=x.voice){stopPlay();Snd.play('stop')}},100);
}
function stopPlay(){clearInterval(playTimer);audStop();if(!S.play)return;const el=$(`[data-u="${S.play.uid}"]`);
  if(el){$('.vc',el).classList.remove('on');$$('.wf i',el).forEach(b=>b.classList.remove('p','cur'));const c=chatById(S.active),x=c&&c.msgs.find(y=>y.uid===S.play.uid);if(x)$('small',el).textContent=mmss(x.voice)}S.play=null}
function startRec(k,o){return recBegin(k,o)}
function endRec(a,b){return recEnd(a,b)}

/* ---------- Menus ---------- */
function closeMenus(){$$('.menu,.popup').forEach(e=>{e.remove()})}
function showMenu(items,x,y,rx){
  closeMenus();const m=document.createElement('div');m.className='menu';
  m.innerHTML=(rx?`<div class="rxr">${['👍','❤️','😂','😮',':fire:',':laugh:',':heart:',':star:',...(S.prem?[':crown:']:[])].map((e,i)=>`<button data-r="${e}" style="--k:${i}">${emH(e)}</button>`).join('')}</div>`:'')+items.map((it,i)=>`<button class="${it.d?'d':''}" data-i="${i}" style="--k:${i}">${I(it.i)}<span>${it.t}</span></button>`).join('');
  document.body.appendChild(m);Snd.play('open');
  const w=m.offsetWidth,h=m.offsetHeight;const ox=x+w>innerWidth-10,oy=y+h>innerHeight-10;
  x=Math.min(x,innerWidth-w-10);y=Math.min(y,innerHeight-h-10);m.style.left=Math.max(8,x)+'px';m.style.top=Math.max(8,y)+'px';m.style.setProperty('--ox',ox?'100%':'0');m.style.setProperty('--oy',oy?'100%':'0');
  m.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
    if(b.dataset.r){rx(b.dataset.r)}else items[+b.dataset.i].run();closeMenus()});
}
function msgMenu(e,el){
  e.preventDefault();const c=chatById(S.active),x=c.msgs.find(y=>y.uid==el.dataset.u);if(!x)return;
  const it=[{i:'reply',t:'Ответить',run:()=>{if(c.t==='channel')return toast('В канале нельзя отвечать');setReply(x.uid)}},
   {i:'copy',t:'Копировать текст',run:()=>copy(x.x||previewOf(x))},
   {i:'pin',t:pinsOf(c).includes(x.uid)?'Открепить':'Закрепить',run:()=>togglePin(c,x.uid)},
   {i:'fwd',t:'Переслать…',run:()=>openForward(c,x)}];
  if(x.out&&canEdit(x))it.splice(1,0,{i:'pencil',t:'Изменить',run:()=>startEdit(c,x)});
  if(x.out)it.push({i:'trash',t:'Удалить',d:1,run:()=>delMsg(c,x)});
  showMenu(it,e.clientX,e.clientY,em=>react(c,x,em));
}
function copy(t){const ok=()=>toast('Скопировано');try{navigator.clipboard.writeText(t).then(ok,()=>{fallbackCopy(t);ok()})}catch(e){fallbackCopy(t);ok()}}
function fallbackCopy(t){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()}

/* ---------- Info panel ---------- */
function mediaOf(c){const arr=c.msgs.filter(x=>x.photo).map(x=>[x.photo,x.uid]);let s=11;while(arr.length<9&&c.t!=='saved'){arr.push([PH_ALL[(hash(c.id)+s*5)%PH_ALL.length],hash(c.id)+s]);s++}return arr}
function renderInfo(){
  const c=chatById(S.active);if(!c)return;const p=c.p&&PEOPLE[c.p];let k=0;
  const sub=c.t==='channel'?`${spaced(c.subs)} подписчиков`:c.t==='group'?`${c.mem.length+1} участников`:p?p.s:'';
  const row=(ic,t,l)=>`<div data-copy-v="${esc(t)}" style="--k:${k++}">${I(ic)}<span><b>${esc(t)}</b><small>${l}</small></span></div>`;
  let kv='';
  if(p){if(p.ph)kv+=row('phone',p.ph,'Телефон');if(p.city)kv+=row('map',p.city,'Город');if(p.b)kv+=bdRow(c.p,k++);if(p.u)kv+=row('at','@'+p.u,'Имя пользователя');if(p.bio)kv+=row('info',p.bio,'О себе')}
  else if(c.t==='saved')kv+=row('info','Ваше личное облако для заметок, ссылок и файлов','Описание');
  else{if(c.desc)kv+=row('info',c.desc,'Описание');if(c.u)kv+=row('link','orbit.app/'+c.u,'Ссылка')}
  kv+=`<div data-act="mutechat" style="--k:${k++}">${I(c.muted?'bellOff':'bell')}<span><b>Уведомления</b><small>${c.muted?'Отключены':'Включены'}</small></span><i class="tg ${c.muted?'':'on'}"></i></div>`;
  kv+=extraRows(c,k);k+=4;
  if(c.t==='group')kv+=groupRows(c,k);
  const tabs=[['media','Медиа']];if(c.t==='group')tabs.unshift(['members','Участники']);tabs.push(['files','Файлы'],['links','Ссылки']);
  if(!tabs.find(t=>t[0]===S.itab))S.itab=tabs[0][0];
  $('#info').innerHTML=`<div class="ih"><button class="ib" data-act="info" aria-label="Закрыть">${I('x')}</button><span>${c.t==='user'||c.t==='bot'?'Профиль':c.t==='channel'?'О канале':c.t==='group'?'О группе':'Избранное'}</span></div>
  <div class="ibody scroll" id="ibody"><div class="hero">${av(c,112)}<h2>${esc(nameOfChat(c))}</h2><span class="${p&&p.on?'on':''}">${esc(sub)}</span>${p&&c.p&&bdToday(c.p)?`<span class="bdtag">${ceH('cake')}Сегодня день рождения</span>`:''}</div>${c.t==='user'?actCardWrap(c.p):''}<div class="kv">${kv}</div><div class="sep"></div><div class="itabs">${tabs.map(([k2,n])=>`<button class="${S.itab===k2?'on':''}" data-it="${k2}">${n}</button>`).join('')}</div><div id="itab"></div></div>`;
  renderItab(c);
}
function renderItab(c){
  const el=$('#itab');if(!el)return;let h='';
  if(S.itab==='media')h=`<div class="mg">${mediaOf(c).map(([k,s],i)=>`<a data-ph="${k}" data-s="${s}" style="--k:${i}">${phIn(k,s)}</a>`).join('')}</div>`;
  else if(S.itab==='members'){const me=`<div class="mem" style="--k:0">${meAv(44)}<span><b>${esc(ME.name)} (вы)${premStar()}</b><small>в сети</small></span><em>${c.own==='me'?'владелец':'админ'}</em></div>`;
    h=gmAdd()+me+c.mem.map((k,i)=>`<div class="mem" style="--k:${i+1}" data-pm="${k}">${avP(k,44)}<span><b>${esc(PEOPLE[k].n)}</b><small>${esc(PEOPLE[k].s)}</small></span>${i===0&&c.own!=='me'?'<em>владелец</em>':`<button class="ib mrm" data-rm="${k}" aria-label="Удалить из группы">${I('x')}</button>`}</div>`).join('')}
  else if(S.itab==='files'){const f=c.msgs.filter(x=>x.file);h=f.length?f.map((x,i)=>`<div class="mem" style="--k:${i}"><div class="av" style="--c1:var(--accent);--c2:var(--accent2);--s:44px;border-radius:12px">${I('file')}</div><span><b>${esc(x.file[0])}</b><small>${esc(x.file[1])} · ${fmtList(x.t)}</small></span></div>`).join(''):`<div class="empty"><h4>Файлов пока нет</h4><span>Отправленные файлы появятся здесь</span></div>`}
  else{const l=c.msgs.filter(x=>x.link);h=l.length?l.map((x,i)=>`<div class="mem" style="--k:${i}"><div class="av" style="--c1:#7a5cff;--c2:#00c2ff;--s:44px;border-radius:12px">${I('link')}</div><span><b>${esc(x.link.t)}</b><small>${esc(x.link.s)}</small></span></div>`).join(''):`<div class="empty"><h4>Ссылок пока нет</h4><span>Здесь соберутся все ссылки из чата</span></div>`}
  el.innerHTML=h;
}
function toggleInfo(force){const open=force!=null?force:!app.classList.contains('info-open');if(open===app.classList.contains('info-open'))return;app.classList.toggle('info-open',open);Snd.play(open?'open':'close');if(open)renderInfo()}

/* ---------- Drawer, settings, palette, lightbox ---------- */
function scrim(cls){const s=document.createElement('div');s.className='scrim '+(cls||'');layer.appendChild(s);return s}
function closeLayer(el,cb){if(!el)return;el.classList.add('out');Snd.play('close');setTimeout(()=>{el.remove();cb&&cb()},S.anim?D(300):0)}
function openDrawer(){
  if($('.drawer'))return;const s=scrim('dr'),d=document.createElement('div');d.className='drawer';Snd.play('open');
  const items=[['user','Мой профиль','profile'],['palette','Оформление','look'],['folder','Папки','folders'],['zap','Анимации','anim'],['vol','Звуки','sound'],['bookmark','Избранное','saved'],['flameI','Огоньки','flames'],['joy','Сейчас активны','acthub'],['users','Создать группу','group'],['lock','Заблокировать','lock'],['crown','Орбита Премиум','prem'],['gift','Дни рождения','bdays'],['mega','Каталог каналов','cat'],['search','Быстрый поиск','pal']];
  d.innerHTML=`<div class="top">${meAv(68)}<b>${esc(ME.name)}${premStar()}</b><span>${esc(ME.phone)} · @${esc(ME.user)}</span>${myActLine()}</div><nav>${items.map(([i,t,a],k)=>`<button data-d="${a}" style="--k:${k}">${I(i)}<span>${t}</span></button>`).join('')}<button data-d="night" style="--k:10">${I('moon')}<span>Ночной режим</span><i class="tg ${isDarkNow()?'on':''}" data-t="night"></i></button><button data-d="snd" style="--k:11">${I('vol')}<span>Звуки</span><i class="tg ${S.snd?'on':''}" data-t="snd"></i></button><button data-d="dnd" style="--k:13">${I('bellOff')}<span>Не беспокоить</span><i class="tg ${S.dnd?'on':''}" data-t="dnd"></i></button><button data-d="animt" style="--k:12">${I('spark')}<span>Анимации</span><i class="tg ${S.anim?'on':''}" data-t="anim"></i></button></nav><footer>Орбита · версия 1.2 для компьютера</footer>`;
  layer.appendChild(d);
  const close=()=>{closeLayer(s);closeLayer(d)};s.onclick=close;
  d.addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;const a=b.dataset.d;
    if(a==='night'){setSkin(isDarkNow()?'day':'midnight',e);return}
    if(a==='snd'){S.snd=!S.snd;savePrefs();$('.tg[data-t="snd"]',d).classList.toggle('on',S.snd);Snd.play('pop');return}
    if(a==='dnd'){S.dnd=!S.dnd;savePrefs();$('.tg[data-t="dnd"]',d).classList.toggle('on',S.dnd);Snd.play('pop');if(S.dnd)$$('.nb').forEach(n=>noteHide(n));return}
    if(a==='animt'){S.anim=!S.anim;applyLook();savePrefs();$('.tg[data-t="anim"]',d).classList.toggle('on',S.anim);return}
    close();setTimeout(()=>{if(['profile','look','anim','sound','prem','folders'].includes(a))openSettings(a);else if(a==='bdays')openBdays();else if(a==='cat')openCatalog();else if(a==='saved')openChat('saved');else if(a==='pal')openPalette();else if(a==='group')openNewGroup();else if(a==='flames')openFlameHub();else if(a==='acthub')openActHub();else if(a==='lock')lockNow();else if(a==='dnd'){}},200)});
}
const FMT={popT:v=>v+' с',fs:v=>v+' px',br:v=>v+' px',spd:v=>'×'+v,vol:v=>Math.round(v*100)+'%',cw:v=>v+' px'};
const tgl=(k,t,d)=>`<div class="opt" data-tg="${k}"><span>${t}${d?`<small>${d}</small>`:''}</span><i class="tg ${S[k]?'on':''}"></i></div>`;
const rg=(k,t,min,max,step)=>`<div class="opt"><span>${t}<small id="v_${k}">${FMT[k](S[k])}</small></span><input class="rng" type="range" data-rg="${k}" min="${min}" max="${max}" step="${step}" value="${S[k]}" aria-label="${t}"></div>`;
const seg=(k,t,opts)=>`<div class="opt stack"><span>${t}</span><div class="seg" data-seg="${k}">${opts.map(([v,n])=>`<button data-v="${v}" class="${String(S[k])===String(v)?'on':''}">${n}</button>`).join('')}</div></div>`;
function settingsPage(k){
  if(k==='profile')return`<h4>Ваш профиль</h4><div class="prof">${meAv(0)}<div class="pi"><b>${esc(ME.name)}${S.prem?'<span class="pbadge">★ Премиум</span>':''}</b><span>${esc(ME.phone)}</span></div></div>
  <div class="fld"><label for="pn">Имя</label><input id="pn" value="${esc(ME.name)}" maxlength="40"></div><div class="fld"><label for="pu">Имя пользователя</label><input id="pu" value="${esc(ME.user)}" maxlength="32"></div><div class="fld"><label for="pph">Телефон</label><input id="pph" value="${esc(ME.phone)}" maxlength="20" inputmode="tel"></div><div class="fld"><label for="pbd">День рождения</label><input id="pbd" type="date" value="${bdISO(ME)}"></div><div class="fld"><label for="pci">Город</label><input id="pci" value="${esc(ME.city||'')}" maxlength="40"></div><div class="fld"><label for="pb">О себе</label><textarea id="pb" rows="3" maxlength="120">${esc(ME.bio)}</textarea></div><button class="btn" data-save>Сохранить</button>`;
  if(k==='look')return`<h4>Тема оформления</h4><div class="themes">${SKINS.map((t,i)=>{const sk=t.id==='auto'?null:t;const bg=sk?sk.w1:'linear-gradient(135deg,#d9e6f2 50%,#0e1621 50%)';
    return`<button class="th ${S.skin===t.id?'on':''}" data-sk="${t.id}" style="--k:${i}"><div class="pv" style="background:${bg}">${sk?`<i style="background:${sk.in}"></i><i style="background:linear-gradient(90deg,${sk.out},${sk.out2})"></i><u style="background:${sk.accent}"></u>`:`<i style="background:#fff"></i><i style="background:#3a8ee6"></i>`}</div>${t.name}${t.prem?'<span class="pbadge" style="margin:0 0 0 4px;padding:0 6px">★</span>':''}</button>`}).join('')}</div>
  <h4>Акцентный цвет</h4><div class="chips acc">${ACCENTS.map(c=>`<button class="dot ${S.accent===c?'on':''}" data-ac="${c}" style="background:${c}" aria-label="Цвет ${c}"></button>`).join('')}<label class="dot pick" title="Свой цвет"><input type="color" id="acc" value="${S.accent||'#3390ec'}" aria-label="Свой цвет"></label><button class="chip" data-ac="">Сбросить</button></div>
  <h4>Обои чата</h4><div class="chips">${Object.entries(WALLS).map(([k2,v])=>`<button class="chip ${S.wall===k2?'on':''}" data-w="${k2}">${v[0]}</button>`).join('')}</div>
  <h4>Эффекты</h4>${tgl('fxBg','Живой фон','Мягкое свечение, плывущее за обоями')}${tgl('blur','Размытие панелей','Стеклянная шапка и меню')}`;
  if(k==='prem')return premHTML();
  if(k==='notif')return notifHTML();
  if(k==='anim')return`<h4>Общие</h4>${tgl('anim','Анимации','Главный переключатель для всех эффектов')}${rg('spd','Скорость анимаций',.5,2,.25)}
  ${seg('ma','Появление сообщений',[['smooth','Плавно'],['spring','Пружина'],['slide','Скольжение'],['pop','Всплытие'],['none','Нет']])}
  <h4>Эффекты</h4>${tgl('fxBurst','Фейерверк реакций','Эмодзи разлетаются при реакции')}${tgl('fxTilt','Пружинящие кнопки','Лёгкое нажатие на кнопки и пункты')}${tgl('smooth','Плавная прокрутка','К новым сообщениям и цитатам')}
  <h4>Предпросмотр</h4><div class="samp" id="samp"><div class="col2"><div class="msg in first last"><div class="bub"><span class="tx">Привет! Так выглядит новое сообщение.</span><span class="meta">12:00</span></div></div><div class="msg out first last"><div class="bub"><span class="tx">А это моё. Нравится анимация?</span><span class="meta">12:01<span class="tk">${I('checks')}</span></span><div class="rx"><button class="me"><span class="em">❤️</span><span class="n">1</span></button></div></div></div></div></div><div class="btnrow"><button class="btn" data-replay>Показать анимацию</button></div>`;
  if(k==='sound')return`<h4>Звуки</h4>${tgl('snd','Звуки приложения','Выключите, если нужна полная тишина')}${rg('vol','Громкость',0,1,.05)}
  ${seg('sset','Набор звуков',[['soft','Мягкий'],['crystal','Кристалл'],['retro','Ретро'],['wood','Дерево']])}
  <h4>Что озвучивать</h4>${tgl('sMsg','Сообщения','Отправка и получение в открытом чате')}${tgl('sNote','Уведомления','Сообщения из других чатов и каналов')}${tgl('sRx','Реакции и опросы','Короткий щелчок при реакции и голосе')}${tgl('sVoice','Голосовые','Воспроизведение и запись')}${tgl('sUi','Интерфейс','Меню, панели, темы и удаление')}
  <h4>Проверить</h4><div class="chips">${[['send','Отправка'],['recv','Приём'],['note','Уведомление'],['rx','Реакция'],['play','Голос'],['theme','Тема']].map(([a,n])=>`<button class="chip" data-test="${a}">${n}</button>`).join('')}</div>`;
  if(k==='folders')return foldersHTML();
  if(k==='activity')return actPage();if(k==='privacy')return privPage();if(k==='devices')return devPage();if(k==='data')return dataPage();if(k==='keys')return keysPage();
  if(k==='chat')return`<h4>Сообщения</h4>${rg('fs','Размер текста',13,19,1)}${rg('br','Скругление пузырей',4,24,1)}${rg('cw','Ширина колонки чата',520,980,20)}
  ${seg('compact','Плотность',[['false','Свободно'],['true','Компактно']])}${seg('h12','Формат времени',[['false','24 часа'],['true','12 часов']])}
  <h4>Поведение</h4>${tgl('enter','Отправка по Enter','Shift+Enter — новая строка')}${tgl('prev','Предпросмотр в списке','Показывать последнее сообщение')}${tgl('avatars','Аватары в группах','Рядом с сообщениями участников')}${tgl('live','Живая активность','Собеседники пишут сами, в каналах появляются посты')}
  <h4>Данные</h4><div class="btnrow"><button class="btn g" data-reset>Сбросить настройки</button></div>`;
  return`<h4>Орбита 1.1</h4><p class="para">Мессенджер для компьютера. Все данные живут только в памяти приложения: ни базы данных, ни сервера. Настройки оформления, анимаций и звуков запоминаются.</p><h4>Горячие клавиши</h4>${[['Ctrl K','Быстрый поиск и команды'],['Alt ↑ / ↓','Предыдущий / следующий чат'],['Esc','Закрыть окно, отменить ответ или запись'],['Enter','Отправить сообщение'],['Двойной клик','Поставить ❤️ на сообщение'],['Правый клик','Меню сообщения'],['Микрофон','Запись голосового']].map(([a,b])=>`<div class="opt"><span>${b}</span><span class="kbd">${a}</span></div>`).join('')}`;
}
function openSettings(page='profile'){
  $$('.modal').forEach(m=>m.remove());let s=$('.scrim.st');if(!s){s=scrim('st');s.onclick=()=>closeSettings();Snd.play('open')}
  const m=document.createElement('div');m.className='modal';
  const pages=[['profile','Профиль','user'],['look','Оформление','palette'],['anim','Анимации','zap'],['sound','Звуки','vol'],['notif','Уведомления','bell'],['chat','Чаты','chat'],['folders','Папки','folder'],['activity','Активность','joy'],['privacy','Приватность','lock'],['devices','Устройства','video'],['data','Данные','file'],['keys','Клавиши','kbd'],['prem','Премиум','crown'],['about','О программе','info']];
  m.innerHTML=`<div class="nav"><h3>Настройки</h3>${pages.map(([k,n,i])=>`<button data-p="${k}" class="${k===page?'on':''}">${I(i)}<span>${n}</span></button>`).join('')}</div><div class="body"><button class="ib x" data-x aria-label="Закрыть">${I('x')}</button><div class="pg scroll" id="pg"></div></div>`;
  layer.appendChild(m);
  const draw=k=>{S.spage=k;$$('.nav button',m).forEach(b=>b.classList.toggle('on',b.dataset.p===k));const pg=$('#pg',m);pg.style.animation='none';void pg.offsetWidth;pg.style.animation='';pg.innerHTML=settingsPage(k);pg.scrollTop=0;Snd.play('tap')};
  draw(page);settingsHook(m,draw);
  const after=k=>{if(k==='h12'){renderList();if(S.active)openChat(S.active,{noFocus:1})}if(k==='prev')renderList()};
  m.addEventListener('click',e=>{
    const t=e.target.closest('button,.opt,.th,.chip,.dot');if(!t)return;
    if(t.dataset.x!==undefined)return closeSettings();
    if(t.dataset.p)return draw(t.dataset.p);
    if(folderClick(e,m,draw)||setx(e,m,draw))return;
    if(t.dataset.sk)return setSkin(t.dataset.sk,e);
    if(t.dataset.w){S.wall=t.dataset.w;applyLook();savePrefs();Snd.play('tap');$$('.chip[data-w]',m).forEach(c=>c.classList.toggle('on',c.dataset.w===S.wall));return}
    if(t.dataset.ac!==undefined){S.accent=t.dataset.ac;applySkin(S.skin);applyLook();savePrefs();Snd.play('pop');$$('.dot[data-ac]',m).forEach(c=>c.classList.toggle('on',c.dataset.ac===S.accent));return}
    if(t.dataset.test){Snd.play(t.dataset.test,true);return}
    if(t.dataset.replay!==undefined){const ms=$$('#samp .msg');ms.forEach((el,i)=>{el.classList.remove('new');void el.offsetWidth;el.style.animationDelay=D(i*160)+'ms';el.classList.add('new')});const b=$('#samp .rx button');if(b){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');burst(b,'❤️',6)}Snd.play('recv');return}
    if(t.dataset.reset!==undefined){Object.assign(S,DEF);applySkin(S.skin);applyLook();savePrefs();draw(S.spage||'chat');toast('Настройки сброшены');return}
    if(t.dataset.save!==undefined){ME.name=$('#pn',m).value.trim()||ME.name;ME.user=$('#pu',m).value.trim()||ME.user;ME.bio=$('#pb',m).value.trim();ME.phone=$('#pph',m).value.trim()||ME.phone;ME.city=$('#pci',m).value.trim();const bv=$('#pbd',m).value;if(bv){const d=bv.split('-').map(Number);ME.by=d[0];ME.b=[d[1],d[2]]}toast('Профиль сохранён');Snd.play('send');draw('profile');return}
    if(t.dataset.testnote!==undefined){noteDemo();return}
    if(t.dataset.testcall!==undefined){closeSettings();setTimeout(()=>incomingCall(rnd(CHATS.filter(c=>c.t==='user'&&!c.gone&&c.p!=='bot'))||chatById('alina'),false),500);return}
    if(t.dataset.plan){S.pplan=t.dataset.plan;savePrefs();$$('.pv-pl button',m).forEach(b=>b.classList.toggle('on',b===t));Snd.play('tap');return}
    if(t.dataset.prem!==undefined){togglePrem();draw('prem');return}
    const sg=t.closest('[data-seg]');if(sg&&t.dataset.v!==undefined){const k=sg.dataset.seg,v=t.dataset.v;S[k]=v==='true'?true:v==='false'?false:(isNaN(+v)?v:+v);applyLook();savePrefs();$$('button',sg).forEach(b=>b.classList.toggle('on',b===t));Snd.play('tap');if(k==='sset')Snd.play('recv');after(k);return}
    const tg=t.closest('[data-tg]');if(tg){const k=tg.dataset.tg;S[k]=!S[k];$('.tg',tg).classList.toggle('on',S[k]);applyLook();savePrefs();Snd.play(S[k]?'pop':'tap',k==='snd'&&S.snd);after(k)}
  });
  m.addEventListener('input',e=>{
    const el=e.target;
    if(el.dataset.rg){const k=el.dataset.rg;S[k]=+el.value;const v=$('#v_'+k,m);if(v)v.textContent=FMT[k](S[k]);applyLook();savePrefs();if(k==='vol'){clearTimeout(S.vt);S.vt=setTimeout(()=>Snd.play('recv',true),120)}}
    if(el.id==='acc'){S.accent=el.value;applySkin(S.skin);applyLook();savePrefs();$$('.dot[data-ac]',m).forEach(c=>c.classList.remove('on'))}
  });
}
function closeSettings(){closeLayer($('.modal'));closeLayer($('.scrim.st'))}
function openPalette(mode='all'){
  if($('.pal'))return;const s=scrim('pl'),p=document.createElement('div');p.className='pal';Snd.play('open');
  p.innerHTML=`<div class="in">${I('search')}<input id="pq" placeholder="${mode==='contacts'?'Кому написать?':'Чат, команда или тема…'}" autocomplete="off" aria-label="Поиск"></div><div class="rs scroll" id="prs"></div>`;
  layer.appendChild(p);let idx=0,items=[];
  const close=()=>{closeLayer(s);closeLayer(p)};s.onclick=close;
  const draw=()=>{const q=$('#pq',p).value.trim().toLowerCase(),res=[];
    if(mode==='contacts'){Object.keys(PEOPLE).filter(k=>k!=='bot'&&(!q||PEOPLE[k].n.toLowerCase().includes(q))).forEach(k=>res.push({h:'Контакты',html:`${avP(k,36)}<span><b>${esc(PEOPLE[k].n)}</b></span><small>${esc(PEOPLE[k].s)}</small>`,run:()=>{let c=CHATS.find(x=>x.t==='user'&&x.p===k);if(!c){c={id:'u_'+k,t:'user',p:k,unread:0,draft:'',byKey:{},muted:false,msgs:[{uid:++UID,f:k,out:false,x:'Привет! Рад видеть тебя в Орбите 👋',t:new Date(),rx:{},st:'read'}]};CHATS.push(c)}openChat(c.id)}}))}
    else{
      sorted().filter(c=>!q||nameOfChat(c).toLowerCase().includes(q)).slice(0,q?8:6).forEach(c=>res.push({h:'Чаты',html:`${av(c,36)}<span><b>${esc(nameOfChat(c))}</b></span><small>${c.unread?c.unread+' нов.':fmtList(last(c).t)}</small>`,run:()=>openChat(c.id)}));
      const acts=[['Настройки','settings',()=>openSettings('profile')],['Анимации','zap',()=>openSettings('anim')],['Звуки','vol',()=>openSettings('sound')],['Информация о чате','info',()=>toggleInfo(true)],['Написать контакту','pencil',()=>setTimeout(()=>openPalette('contacts'),260)],['Каталог каналов','mega',()=>setTimeout(openCatalog,260)],['Дни рождения','gift',()=>setTimeout(openBdays,260)],['Орбита Премиум','crown',()=>openSettings('prem')]];
      acts.filter(a=>!q||a[0].toLowerCase().includes(q)).forEach(a=>res.push({h:'Действия',html:`<div class="av" style="--c1:var(--accent);--c2:var(--accent2);--s:36px">${I(a[1])}</div><span><b>${a[0]}</b></span>`,run:a[2]}));
      SKINS.filter(t=>!q||('тема '+t.name).toLowerCase().includes(q)).slice(0,q?6:5).forEach(t=>res.push({h:'Темы',html:`<span class="sw" style="background:${t.id==='auto'?'linear-gradient(135deg,#d9e6f2 50%,#0e1621 50%)':`linear-gradient(135deg,${t.accent},${t.accent2})`}"></span><span><b>Тема «${t.name}»</b></span>`,run:()=>setSkin(t.id)}))}
    items=res;idx=Math.min(idx,Math.max(0,res.length-1));let hh='',cur='';
    res.forEach((r,i)=>{if(r.h!==cur){cur=r.h;hh+=`<h6>${cur}</h6>`}hh+=`<div class="it ${i===idx?'on':''}" data-i="${i}" style="--k:${i}">${r.html}</div>`});
    $('#prs',p).innerHTML=hh||`<div class="empty"><h4>Ничего не найдено</h4></div>`};
  const run=i=>{const it=items[i];if(!it)return;close();setTimeout(it.run,160)};
  p.addEventListener('input',()=>{idx=0;draw()});
  p.addEventListener('click',e=>{const it=e.target.closest('.it');if(it)run(+it.dataset.i)});
  p.addEventListener('mousemove',e=>{const it=e.target.closest('.it');if(it&&+it.dataset.i!==idx){idx=+it.dataset.i;$$('.it',p).forEach((n,i)=>n.classList.toggle('on',i===idx))}});
  p.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();idx=(idx+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;$$('.it',p).forEach((n,i)=>n.classList.toggle('on',i===idx));const a=$('.it.on',p);a&&a.scrollIntoView({block:'nearest'});Snd.play('tap')}
    else if(e.key==='Enter'){e.preventDefault();run(idx)}else if(e.key==='Escape'){e.stopPropagation();close()}});
  draw();$('#pq',p).focus();
}
function lightbox(k,seed,src){
  const l=document.createElement('div');l.className='lb';l.innerHTML=`<div class="fr">${phIn(k,seed)}</div>`;layer.appendChild(l);Snd.play('open');
  const fr=$('.fr',l);
  if(S.anim&&!reduce&&src){const a=src.getBoundingClientRect(),b=fr.getBoundingClientRect();
    fr.style.animation='none';fr.animate([{transform:`translate(${a.left+a.width/2-(b.left+b.width/2)}px,${a.top+a.height/2-(b.top+b.height/2)}px) scale(${a.width/b.width})`,borderRadius:'6px'},{transform:'none',borderRadius:'18px'}],{duration:D(560),easing:EASE})}
  l.onclick=()=>{if(S.anim&&!reduce&&src&&src.isConnected){const a=src.getBoundingClientRect(),b=fr.getBoundingClientRect();l.animate([{opacity:1},{opacity:0}],{duration:D(320),fill:'forwards'});fr.animate([{transform:'none'},{transform:`translate(${a.left+a.width/2-(b.left+b.width/2)}px,${a.top+a.height/2-(b.top+b.height/2)}px) scale(${a.width/b.width})`}],{duration:D(340),easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'}).onfinish=()=>l.remove()}else closeLayer(l)};
}

/* ---------- Events ---------- */
document.addEventListener('click',e=>{if(!e.target.closest('.menu,.popup,[data-act="more"],#emoBtn,#attBtn,[data-hx]'))closeMenus()});
$('#list').addEventListener('click',e=>{const c=e.target.closest('.chat');if(!c)return;ripple(c,e);openChat(c.dataset.id)});
$('#list').addEventListener('keydown',e=>{if(e.key==='Enter'){const c=e.target.closest('.chat');if(c)openChat(c.dataset.id)}});
$('#list').addEventListener('contextmenu',e=>{const el=e.target.closest('.chat');if(!el)return;e.preventDefault();const c=chatById(el.dataset.id);
  showMenu([{i:'pin',t:c.pin?'Открепить':'Закрепить',run:()=>{c.pin=c.pin?0:1;Snd.play('pin');renderList()}},{i:c.muted?'bell':'bellOff',t:c.muted?'Включить звук':'Выключить звук',run:()=>{c.muted=!c.muted;renderList()}},{i:'folder',t:'В папку…',run:()=>chatFolderSheet(c)},{i:'archive',t:c.arch?'Из архива':'В архив',run:()=>toggleArch(c)},{i:'check',t:'Прочитано',run:()=>{c.unread=0;c.mn=0;renderList()}},{i:'trash',t:c.t==='channel'?'Отписаться':'Удалить чат',d:1,run:()=>removeChat(c)}],e.clientX,e.clientY)});
$('#tabs').addEventListener('click',e=>{const t=e.target.closest('.tab');if(!t||S.filter===t.dataset.f)return;S.filter=t.dataset.f;Snd.play('tap');renderList();if(S.anim&&!reduce)$$('.chat',$('#list')).forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:D(420),delay:D(i*28),easing:EASE,fill:'backwards'}))});
$('#q').addEventListener('input',e=>{S.q=e.target.value;doSearch()});
$('#menuBtn').onclick=openDrawer;$('#themeBtn').onclick=()=>openSettings('look');$('#fab').onclick=()=>openPalette('contacts');
function pickPop(cls,html,right){const b=$('.box');const had=$('.'+cls);closeMenus();if(had)return null;const p=document.createElement('div');p.className='popup '+cls;p.innerHTML=html;if(right){p.style.left='auto';p.style.right='0';p.style.transformOrigin='100% 100%'}b.appendChild(p);Snd.play('open');return p}
$('#main').addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');
  if(a){const c=chatById(S.active),k=a.dataset.act;
    if(k==='info')toggleInfo();
    else if(k==='search')openCS();
    else if(k==='call')startCall(c,false);
    else if(k==='flame')openFlame(c);
    else if(k==='unpinmsg'){e.stopPropagation();unpinCur(c)}
    else if(k==='pinlist'){e.stopPropagation();openPinList(c)}
    else if(k==='cancelreply'){clearReply();Snd.play('tap')}
    else if(k==='rcancel'){endRec(false)}
    else if(k==='more'){const r=a.getBoundingClientRect();showMenu([{i:'info',t:'Информация',run:()=>toggleInfo(true)},...chatMenuExtra(c),{i:'pin',t:c.pin?'Открепить чат':'Закрепить чат',run:()=>{c.pin=c.pin?0:1;Snd.play('pin');renderList()}},{i:c.muted?'bell':'bellOff',t:c.muted?'Включить звук':'Выключить звук',run:()=>{c.muted=!c.muted;renderList()}},{i:'trash',t:'Очистить историю',run:()=>{c.msgs=[{uid:++UID,f:'me',out:true,x:'История очищена',t:new Date(),rx:{},st:'read'}];openChat(c.id,{noFocus:1})}},{i:'x',t:c.t==='channel'?'Отписаться':'Удалить чат',d:1,run:()=>removeChat(c)}],r.right-230,r.bottom+4);e.stopPropagation()}
    return}
  if(e.target.closest('#back')){app.classList.remove('in-chat');Snd.play('tap');return}
  if(e.target.closest('#who')){toggleInfo();return}
  if(e.target.closest('#toBot')){scrollBottom();return}
  if(e.target.closest('#mute')){const c=chatById(S.active);c.muted=!c.muted;const b=$('#mute');b.classList.remove('flip');void b.offsetWidth;b.classList.add('flip');$('.mi',b).innerHTML=I(c.muted?'bell':'bellOff');$('.ml',b).textContent=c.muted?'Включить звук':'Выключить звук';Snd.play('tap');renderList();return}
  const hr=e.target.closest('[data-hr]');if(hr){setReply(+hr.closest('[data-u]').dataset.u);return}
  const hx=e.target.closest('[data-hx]');if(hx){e.stopPropagation();const el=hx.closest('[data-u]'),c=chatById(S.active),x=c.msgs.find(y=>y.uid==el.dataset.u),r=hx.getBoundingClientRect();showMenu([],r.left-70,r.top-58,em=>react(c,x,em));return}
  const go=e.target.closest('[data-go]');if(go&&!e.target.closest('[data-act]')){goTo(go.dataset.go);if(+go.dataset.pn>1)pinNext();return}
  const ph=e.target.closest('[data-ph]');if(ph){lightbox(ph.dataset.ph,ph.dataset.s,ph);return}
  const mn=e.target.closest('.mn');if(mn){mentionOpen(mn.dataset.mn);return}
  const cb=e.target.closest('[data-cebig]');if(cb){cb.classList.remove('hit');void cb.offsetWidth;cb.classList.add('hit');ceFx(cb.dataset.cebig,1);Snd.play('rx');return}
  if(e.target.closest('#subBtn')){const c=chatById(S.active);subscribe(c);return}
  const rx=e.target.closest('.rx button');if(rx){const c=chatById(S.active),x=c.msgs.find(y=>y.uid==rx.closest('[data-u]').dataset.u);react(c,x,rx.dataset.e);return}
  const cp=e.target.closest('[data-copy]');if(cp){copy($('pre',cp.closest('.code')).textContent);return}
  if(e.target.closest('[data-link]')){toast('Ссылка открывается в браузере');return}
  if(e.target.closest('[data-share]')){toast('Ссылка на пост скопирована');return}
  const fl=e.target.closest('.fl');if(fl){toast('Файл сохранён в «Загрузки»');Snd.play('pop');return}
  const po=e.target.closest('.po');if(po){const c=chatById(S.active),el=po.closest('[data-u]'),x=c.msgs.find(y=>y.uid==el.dataset.u),i=+po.dataset.opt,p=x.poll;
    if(p.my===i){p.opts[i][1]--;p.my=-1}else{if(p.my>=0)p.opts[p.my][1]--;p.opts[i][1]++;p.my=i}
    Snd.play('vote');updatePoll(el,x);return}
  const vs=e.target.closest('[data-vs]');if(vs){S.vsp=S.vsp===1?1.5:S.vsp===1.5?2:1;$$('.vs').forEach(b=>b.textContent=S.vsp+'×');Snd.play('tap');return}
  const wf=e.target.closest('.wf');if(wf){const r=wf.getBoundingClientRect();togglePlay(wf.closest('[data-u]'),Math.min(.98,Math.max(0,(e.clientX-r.left)/r.width)));return}
  const pl=e.target.closest('.pl');if(pl){togglePlay(pl.closest('[data-u]'));return}
});
$('#main').addEventListener('contextmenu',e=>{const el=e.target.closest('.msg,.post');if(el&&!el.classList.contains('trow'))msgMenu(e,el)});
$('#main').addEventListener('dblclick',e=>{const el=e.target.closest('.msg .bub,.post');if(!el||e.target.closest('.code,.po,.pl,.wf,.hov,.rx'))return;const row=el.closest('[data-u]'),c=chatById(S.active),x=c.msgs.find(y=>y.uid==row.dataset.u);if(!x||row.classList.contains('trow'))return;
  if(!(x.rx['❤️']&&x.rx['❤️'].me))react(c,x,'❤️');else burst(el,'❤️',6)});
$('#main').addEventListener('input',e=>{if(e.target.id==='inp'){fit(e.target);syncSnd()}});
$('#main').addEventListener('keydown',e=>{if(e.target.id==='inp'&&e.key==='Enter'&&!e.isComposing){const want=S.enter?!e.shiftKey:(e.ctrlKey||e.metaKey);if(want){e.preventDefault();doSend(false)}}});
$('#main').addEventListener('click',e=>{
  if(e.target.closest('#snd')){doSend(true);return}
  if(e.target.closest('#emoBtn')){e.stopPropagation();pickPop('emo',`<div class="et t3"><button class="on" data-et="e">Эмодзи</button><button data-et="s">Стикеры</button><button data-et="c">Орбитки</button><i class="ink2"></i></div><div class="g" id="eg">${EMO.map(x=>`<button data-em="${x}">${x}</button>`).join('')}</div>`);return}
  const et=e.target.closest('[data-et]');if(et){e.stopPropagation();const eg=$('#eg'),t=et.dataset.et,st=t==='s',cc=t==='c';$$('.et button').forEach(b=>b.classList.toggle('on',b===et));$('.ink2').style.transform=`translateX(${['e','s','c'].indexOf(t)*100}%)`;eg.classList.toggle('st',st);eg.classList.toggle('ceg',cc);
    eg.innerHTML=cc?ceGrid():(st?STICKERS:EMO).map((x,i)=>`<button ${st?'data-stk':'data-em'}="${x}" style="--k:${i}">${x}</button>`).join('');Snd.play('tap');return}
  const cs=e.target.closest('[data-cs]');if(cs){e.stopPropagation();const id=cs.dataset.cs;if(CE[id].p&&!S.prem){closeMenus();toast('Эта Орбитка доступна в Орбита Премиум');openSettings('prem');return}closeMenus();useCE(id);send('',{ce:id,x:''});return}
  const em=e.target.closest('[data-em]');if(em){e.stopPropagation();const i=$('#inp');i.setRangeText(em.dataset.em,i.selectionStart,i.selectionEnd,'end');i.focus();fit(i);syncSnd();Snd.play('tap');return}
  const sk=e.target.closest('[data-stk]');if(sk){closeMenus();send(sk.dataset.stk);return}
  if(e.target.closest('#attBtn')){e.stopPropagation();pickPop('attm',[['image','Фото','#7a5cff','photo'],['file','Файл','#2fa86c','file'],['poll','Опрос','#ff8a5c','poll'],['clock','Позже','#e8924a','later']].map(([i,t,c,a],k)=>`<button data-at="${a}" style="--k:${k}"><span class="ci" style="background:${c}">${I(i)}</span>${t}</button>`).join(''),true);return}
  const at=e.target.closest('[data-at]');if(at){closeMenus();const a=at.dataset.at;
    if(a==='photo')send('',{photo:rnd(PH_ALL),x:''});
    else if(a==='file')send('',{file:rnd([['Презентация.pdf','5.2 МБ'],['Отчёт-за-квартал.xlsx','1.1 МБ'],['Макеты-v8.zip','46 МБ']]),x:''});
    else if(a==='later')openLater();
    else send('',{poll:{q:'Где обедаем сегодня?',opts:[['Пицца',0],['Суши',0],['Столовая',0]],my:-1},x:''})}
});
function doSend(btn){
  const i=$('#inp'),c=chatById(S.active);if(!i)return;
  if(S.rec){endRec(true);return}
  const t=i.value.trim();
  if(S.edit&&t){commitEdit(c,t);return}
  if(!t){if(btn)toggleRecMode();return}
  if(S.anim&&!reduce){const g=$('.snd .go');g&&g.animate([{transform:'none',opacity:1},{transform:'translate(30px,-30px) rotate(18deg) scale(.7)',opacity:0,offset:.5},{transform:'translate(-30px,30px) scale(.7)',opacity:0,offset:.51},{transform:'none',opacity:1}],{duration:D(560),easing:EASE});
    const ta=i.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(18px)'}],{duration:D(160)});ta.onfinish=()=>{i.value='';c.draft='';fit(i);syncSnd()}}
  else{i.value='';c.draft='';fit(i);syncSnd()}
  send(t);
}
$('#info').addEventListener('click',e=>{
  if(infoAct6(e)||infoAct5(e))return;
  const cg=e.target.closest('[data-cong]');if(cg){congrats(cg.dataset.cong);return}
  const a=e.target.closest('[data-act]');
  if(a){if(a.dataset.act==='info')toggleInfo(false);else if(a.dataset.act==='mutechat'){const c=chatById(S.active);c.muted=!c.muted;$('.tg',a).classList.toggle('on',!c.muted);$('small',a).textContent=c.muted?'Отключены':'Включены';Snd.play('tap');renderList()}return}
  const it=e.target.closest('[data-it]');if(it){S.itab=it.dataset.it;$$('.itabs button').forEach(b=>b.classList.toggle('on',b===it));renderItab(chatById(S.active));Snd.play('tap');return}
  const ph=e.target.closest('[data-ph]');if(ph){lightbox(ph.dataset.ph,ph.dataset.s,ph);return}
  const cv=e.target.closest('[data-copy-v]');if(cv){copy(cv.dataset.copyV);return}
  const pm=e.target.closest('[data-pm]');if(pm){const c=CHATS.find(x=>x.t==='user'&&x.p===pm.dataset.pm);if(c)openChat(c.id);else toast('Открыть чат можно через кнопку «Написать»')}
});
function removeChat(c){if(c.t==='channel'){c.subs=Math.max(0,c.subs-1);c.pin=0}c.gone=1;const next=sorted()[0];S.active=null;Snd.play('del');if(next)openChat(next.id,{noFocus:1});toast(c.t==='channel'?'Вы отписались от канала':'Чат удалён')}
function backStep(){
  if($('.sv')){svClose();return true}
  if(S.q||$('.sres')){const q=$('#q');if(q){q.value='';q.blur()}S.q='';closeSearch();return true}
  if($('.menu,.popup')){closeMenus();return true}
  const nb=$('#orbnet');if(nb){nb.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true}
  const t=['.lb','.pal','.modal','.drawer'].map(s=>$(s)).find(Boolean);
  if(t){if(t.classList.contains('modal'))closeSettings();else if(t.classList.contains('drawer')){closeLayer($('.scrim.dr'));closeLayer(t)}else{closeLayer(t);if(t.classList.contains('pal'))closeLayer($('.scrim.pl'))}return true}
  if(S.rec){endRec(false);return true}
  if(CS){closeCS();return true}
  if(S.edit){cancelEdit();return true}
  if(S.reply){clearReply();return true}
  if(app.classList.contains('info-open')){toggleInfo(false);return true}
  if(innerWidth<=820&&app.classList.contains('in-chat')){app.classList.remove('in-chat');return true}
  return false}
let exitArm=0;
try{history.replaceState({orb:0},'');history.pushState({orb:1},'')}catch(e){}
addEventListener('popstate',()=>{if(backStep()){try{history.pushState({orb:1},'')}catch(e){}return}
  if(Date.now()-exitArm<2000){history.back();return}
  exitArm=Date.now();toast('Нажмите «Назад» ещё раз для выхода');try{history.pushState({orb:1},'')}catch(e){}});
addEventListener('keydown',e=>{if(e.key==='Tab')document.body.classList.add('kbd')},true);addEventListener('pointerdown',()=>document.body.classList.remove('kbd'),true);
function moveChat(d){const l=sorted().filter(c=>match(c,S.filter)),i=l.findIndex(c=>c.id===S.active),n=l[(i+d+l.length)%l.length];if(n)openChat(n.id,{noFocus:1})}
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if($('.pal')){closeLayer($('.pal'));closeLayer($('.scrim.pl'))}else openPalette();return}
  if(e.altKey&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();moveChat(e.key==='ArrowUp'?-1:1);return}
  if(e.key==='Escape')backStep();
});
addEventListener('resize',moveInk);

/* ---------- Live activity ---------- */
const POSTS=[
 ['news',{title:'Новая остановка у парка Челюскинцев',x:'С понедельника маршрут №42 будет заходить в парк. Остановка уже обозначена.',photo:'p07',views:900,rx:{'👍':12}}],
 ['dev',{title:'TypeScript: когда satisfies лучше as',x:'Оператор satisfies проверяет форму значения, но не затирает точный тип. Используйте его для конфигов и словарей.',views:420,rx:{'🔥':9,'👍':25}}],
 ['run',{title:'Утренняя пробежка: маршрут недели',x:'Пять километров вдоль реки, подсветка по всей трассе и кофейня на финише.',photo:'p17',views:540,rx:{'🔥':21}}],
 ['news',{title:'Вечером ожидается северное сияние',x:'Учёные прогнозируют слабую магнитную бурю. Ищите место подальше от фонарей и смотрите на север после 22:00.',photo:'p08',views:3200,rx:{'😮':44,'🔥':31}}],
 ['music',{title:'Плейлист «Дождь за окном»',x:'Сорок минут мягкого эмбиента. Включайте погромче и закрывайте вкладки.',photo:'p13',views:610,rx:{'❤️':18}}],
 ['dev',{title:'Совет дня: измеряйте, прежде чем оптимизировать',x:'Профайлер почти всегда показывает не то место, которое вы подозревали.',views:380,rx:{'💡':14,'👍':30}}],
 ['news',{title:'В центре открылся каток',x:'Работает ежедневно с 10:00 до 22:00. Прокат коньков и горячий чай на месте.',photo:'p09',views:2100,rx:{'👍':64,'🔥':18}}],
];
POSTS.push(
 ['space',{title:'Сегодня ночью видно метеоры',x:'Пик активности после полуночи. Лучше смотреть в сторону востока, подальше от фонарей.',photo:'p04',views:2400,rx:{'🔥':38,'😮':20}}],
 ['travel',{title:'Тихий уголок у воды',x:'Если успеете к рассвету, получите весь берег для себя.',photo:'p20',views:1900,rx:{'👍':54,'❤️':31}}],
 ['cook',{title:'Чай и пирог к вечеру',x:'Лучшая пара для холодного вечера. Рецепт уже в закрепе.',photo:'p11',views:1600,rx:{'❤️':77,'👍':40}}],
 ['winter',{title:'Снежная прогулка',x:'Город в белом, а фонари светят как гирлянды.',photo:'p21',views:2200,rx:{'❤️':64,'🔥':22}}],
 ['uiux',{title:'Совет дня: проверяйте пустые состояния',x:'Если экран выглядит сломанным без данных, пользователь решит, что сломан продукт.',photo:'p03',views:2800,rx:{'👍':90,'💡':21}}],
 ['nature',{title:'Лесной свет',x:'Утренние лучи сквозь листву. Никакой обработки.',photo:'p22',views:2000,rx:{'❤️':58,'🔥':14}}]
);
let pi=0;
function livePost(){
  if(S.live){const [id,o]=POSTS[pi++%POSTS.length],c=chatById(id);if(c&&!c.gone)addMsg(c,{f:'ch',out:false,x:'',t:new Date(),st:'read',...o,rx:Object.fromEntries(Object.entries(o.rx||{}).map(([k,v])=>[k,{n:v,me:false}]))})}
  setTimeout(livePost,36000+Math.random()*22000)}
function ambient(){
  if(S.live&&!S.rec){const pool=CHATS.filter(c=>AMBIENT[c.id]&&!c.gone&&!S.typing[c.id]&&ambList(c).length);const c=rnd(pool);
    if(c){const [who,text]=rnd(ambList(c));S.typing[c.id]=PEOPLE[who].n;S.tkey[c.id]=who;typing(c);
      setTimeout(()=>{delete S.typing[c.id];typing(c);addMsg(c,mkAmb(who,text))},1500+text.length*32)}}
  setTimeout(ambient,9000+Math.random()*8000)}
setTimeout(livePost,24000);setTimeout(ambient,9000);

/*@@FEAT@@*/
/* ---------- Boot ---------- */
$$('[data-i]').forEach(e=>e.innerHTML=I(e.dataset.i));
buildTabs();applySkin(S.skin);applyLook();renderList();renderStories();renderBd();
setTimeout(()=>{listBoot=false},1200);
{const f0=CHATS[0];if(f0&&matchMedia('(min-width:821px)').matches)openChat(f0.id,{noFocus:1,stag:1})}
requestAnimationFrame(moveInk);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(moveInk);
})();
