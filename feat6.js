
/* ---------- Этап 7: огонёк (серии общения), наряды, задания ---------- */
P.flameI='<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/><path d="M8.5 14.5c1.2 1 2.2 1 3.5 0s2.3-1 3.5 0"/>';
const dayNo=(d=new Date())=>Math.floor(new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()/864e5);
const FL=Object.assign({sparks:25,own:['party'],eq:{},q:{day:0,c:{},cl:{}}},store.get('flame',{}));
const saveFl=()=>store.set('flame',FL);
const TIERS=[[0,'Капля',['#7f95ab','#b9c9d8','#e6eef5']],[1,'Струйка',['#1c9be6','#5cc8ff','#d6f3ff']],[3,'Ручеёк',['#1a74e0','#2fc9ea','#d2fbff']],[7,'Поток',['#2a55e6','#2fb0ff','#dff3ff']],[14,'Река',['#0f8fb8','#36d6d0','#e0fffb']],[30,'Водопад',['#0ea5a0','#5eead4','#f0fffc']],[100,'Океан',['#7c3aed','#22d3ee','#fdf4ff']]];
const tierOf=n=>{let t=0;TIERS.forEach((x,i)=>{if(n>=x[0])t=i});return t};
const OUT={
 party:{n:'Колпак',slot:'head',how:'free',svg:'<path d="M60 -6 L44 30 L76 30Z" fill="#ff5ca8"/><path d="M52 14 L68 14 M48 24 L72 24" stroke="#fff" stroke-width="3"/><circle cx="60" cy="-7" r="5" fill="#ffe14d"/>'},
 crown:{n:'Корона',slot:'head',how:'s30',svg:'<path d="M38 34 L40 8 L50 22 L60 4 L70 22 L80 8 L82 34Z" fill="#ffc933" stroke="#d99a00" stroke-width="2"/><circle cx="60" cy="14" r="3.5" fill="#ff4d6d"/><circle cx="44" cy="22" r="2.5" fill="#4dd2ff"/><circle cx="76" cy="22" r="2.5" fill="#4dd2ff"/>'},
 wizard:{n:'Шляпа мага',slot:'head',how:'p80',svg:'<path d="M60 -14 L38 34 L82 34Z" fill="#6b3fd4"/><ellipse cx="60" cy="34" rx="30" ry="6" fill="#55309f"/><path d="M58 8l2 5 5 .5-4 3.5 1.2 5-4.2-2.8-4.2 2.8 1.2-5-4-3.5 5-.5z" fill="#ffe14d"/>'},
 santa:{n:'Шапка',slot:'head',how:'p60',svg:'<path d="M36 36 C40 6 70 -2 86 22 L90 36Z" fill="#e63946"/><rect x="32" y="30" width="62" height="12" rx="6" fill="#fff"/><circle cx="88" cy="20" r="7" fill="#fff"/>'},
 ears:{n:'Ушки',slot:'head',how:'q',svg:'<path d="M36 40 L34 10 L56 28Z" fill="#ff9a3c"/><path d="M84 40 L86 10 L64 28Z" fill="#ff9a3c"/><path d="M39 32 L38 17 L50 28Z" fill="#ffb3c7"/><path d="M81 32 L82 17 L70 28Z" fill="#ffb3c7"/>'},
 sprout:{n:'Росток',slot:'head',how:'q',svg:'<path d="M60 34 C60 22 60 16 60 12" stroke="#3a9d4f" stroke-width="3" fill="none"/><path d="M60 16 C48 4 36 12 44 22 C52 24 58 20 60 16Z" fill="#59c26b"/><path d="M60 14 C72 0 86 8 76 20 C68 22 62 18 60 14Z" fill="#3fae56"/>'},
 halo:{n:'Нимб',slot:'head',how:'s7',svg:'<ellipse cx="60" cy="8" rx="26" ry="7" fill="none" stroke="#ffe14d" stroke-width="5"/><ellipse cx="60" cy="8" rx="26" ry="7" fill="none" stroke="#fff6b0" stroke-width="1.5"/>'},
 phones:{n:'Наушники',slot:'head',how:'q',svg:'<path d="M34 78 C30 30 90 30 86 78" fill="none" stroke="#2b3544" stroke-width="6"/><rect x="26" y="70" width="14" height="26" rx="7" fill="#394a60"/><rect x="80" y="70" width="14" height="26" rx="7" fill="#394a60"/>'},
 helmet:{n:'Шлем',slot:'head',how:'s100',svg:'<ellipse cx="60" cy="74" rx="50" ry="56" fill="rgba(160,220,255,.22)" stroke="#bfe9ff" stroke-width="3"/><path d="M30 40 C40 26 60 22 74 30" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>'},
 shades:{n:'Очки',slot:'face',how:'q',svg:'<rect x="34" y="76" width="22" height="15" rx="6" fill="#111827"/><rect x="64" y="76" width="22" height="15" rx="6" fill="#111827"/><path d="M56 82h8" stroke="#111827" stroke-width="3"/><path d="M38 80l7 0M68 80l7 0" stroke="#7aa2ff" stroke-width="2" opacity=".7"/>'},
 scarf:{n:'Шарф',slot:'neck',how:'q',svg:'<path d="M32 112 C48 124 72 124 88 112 L90 122 C72 134 48 134 30 122Z" fill="#e63946"/><path d="M74 122 L82 146 L92 142 L86 120Z" fill="#c92a37"/><path d="M40 118l2 8M52 122l1 8M64 123l0 8" stroke="#fff" stroke-width="2" opacity=".7"/>'},
 bow:{n:'Бабочка',slot:'neck',how:'q',svg:'<path d="M60 120 L40 110 L40 130Z" fill="#6b3fd4"/><path d="M60 120 L80 110 L80 130Z" fill="#6b3fd4"/><circle cx="60" cy="120" r="6" fill="#8d63f0"/>'}
};
const dn=n=>n%10===1&&n%100!==11?'день':n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'дня':'дней';
const HOW=o=>{const h=o.how,d=+h.slice(1);return h==='free'?'Подарок':h==='q'?'За задания':h[0]==='s'?'Серия '+d+' '+dn(d):'✨ '+d};
const lockMsg=(o,pr)=>pr?`«${o.n}» стоит ${pr} ✨, у вас ${FL.sparks}. Искры дают задания`:o.how[0]==='s'?`«${o.n}» откроется при серии в ${+o.how.slice(1)} ${dn(+o.how.slice(1))}`:`«${o.n}» можно получить за задания`;
function flameSVG(n,eq,size,mood,only){
  const t=tierOf(n),cl=TIERS[t][2],sc=[.78,.84,.92,1,1.04,1.08,1.12][t],id='fg'+Math.random().toString(36).slice(2,7),worry=mood==='risk',T=14/sc,rich=size>=40&&!only,still=S.anim===false?' still':'';
  const body=`M60 ${T} C62 40 98 58 98 92 C98 118 82 136 60 136 C38 136 22 118 22 92 C22 58 58 40 60 ${T}Z`;
  const outfit=only?[only]:['head','face','neck'].map(s=>eq&&eq[s]).filter(Boolean);
  const W1='M-60 104q15-9 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0V160H-60Z',W2='M-60 116q15 8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0V160H-60Z';
  const nb=rich?Math.min(3+t,9):(size>=18&&t>0?1:0);let bb='';
  for(let i=0;i<nb;i++)bb+=`<circle class='bb' cx='${32+(i*37%58)}' cy='128' r='${(1.6+(i%3)*.9).toFixed(1)}' style='animation-delay:${(i*.53).toFixed(2)}s;animation-duration:${(2.4+(i%4)*.5).toFixed(1)}s'/>`;
  const st=`<path class='st' d='M46 56C40 76 58 86 50 120'/><path class='st s2' d='M72 62C78 82 64 94 72 124'/>`+(t>=3?`<path class='st s3' d='M58 44C54 62 66 76 60 108'/>`:'');
  let fx='';
  if(rich){
    if(t>=1)fx+=`<ellipse class='rp' cx='60' cy='143' rx='26' ry='5'/><ellipse class='rp r2' cx='60' cy='143' rx='26' ry='5'/>`;
    if(t>=3)fx+=[[12,30,0],[110,46,.6],[104,128,1.1],[8,108,1.5]].map(([x,y,d])=>`<g transform='translate(${x} ${y})'><path class='sp' style='animation-delay:${d}s' d='M0-7L1.8-1.8 7 0 1.8 1.8 0 7-1.8 1.8-7 0-1.8-1.8Z' fill='${cl[2]}'/></g>`).join('');
    if(t>=4)fx+=`<g class='orb'>`+[[60,26],[122,90],[60,154],[-2,90]].slice(0,t>=5?4:2).map(([x,y],i)=>`<circle cx='${x}' cy='${y}' r='${(3.4-i*.2).toFixed(1)}' fill='${cl[2]}' opacity='.9'/>`).join('')+`</g>`;
    if(t>=5)fx+=`<ellipse class='aur' cx='60' cy='88' rx='64' ry='78' fill='none' stroke='url(#${id}r)' stroke-width='2.4'/>`;
    if(t>=6)fx+=[[20,8],[100,14],[116,70],[4,64],[30,150],[96,148]].map(([x,y],i)=>`<circle class='tw' style='animation-delay:${(i*.4).toFixed(1)}s' cx='${x}' cy='${y}' r='1.8' fill='#fff'/>`).join('');
  }
  const face=only?'':`<g class='ff'><g class='eyes'><ellipse cx='48' cy='92' rx='5.5' ry='${worry?6.5:7}' fill='#1b1b2b'/><ellipse cx='72' cy='92' rx='5.5' ry='${worry?6.5:7}' fill='#1b1b2b'/><circle cx='49.8' cy='89.5' r='2' fill='#fff'/><circle cx='73.8' cy='89.5' r='2' fill='#fff'/></g>${worry?`<path d='M40 80l12 3M80 80l-12 3' stroke='#1b1b2b' stroke-width='2.6' stroke-linecap='round'/><path d='M52 112c4-4 12-4 16 0' stroke='#1b1b2b' stroke-width='3' fill='none' stroke-linecap='round'/>`:`<path d='M51 105c4 7 14 7 18 0' stroke='#1b1b2b' stroke-width='3' fill='none' stroke-linecap='round'/>`}<circle cx='40' cy='103' r='5' fill='#ff6b81' opacity='.45'/><circle cx='80' cy='103' r='5' fill='#ff6b81' opacity='.45'/></g>`;
  return`<svg class='flame t${t}${worry?' risk':''}${still}' viewBox='-6 -22 132 180' width='${size}' height='${size*1.36}' aria-hidden='true'><defs><linearGradient id='${id}' x1='0' y1='1' x2='0' y2='0'><stop offset='0' stop-color='${cl[0]}'/><stop offset='.6' stop-color='${cl[1]}'/><stop offset='1' stop-color='${cl[2]}'/></linearGradient><radialGradient id='${id}i' cx='.5' cy='.7'><stop offset='0' stop-color='${cl[2]}'/><stop offset='1' stop-color='${cl[1]}' stop-opacity='0'/></radialGradient><linearGradient id='${id}r' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#34d399'/><stop offset='.35' stop-color='#38bdf8'/><stop offset='.7' stop-color='#a78bfa'/><stop offset='1' stop-color='#f472b6'/></linearGradient><clipPath id='${id}c'><path d='${body}'/></clipPath></defs>
  <g class='fb' style='transform-origin:60px 136px'><path d='${body}' fill='url(#${id})'/><path d='M60 62C74 78 84 90 84 106C84 122 72 130 60 130C48 130 36 122 36 106C36 90 50 80 60 62Z' fill='url(#${id}i)' opacity='.7'/><g clip-path='url(#${id}c)'><path class='w w2' d='${W2}' fill='rgba(0,50,140,.22)'/><path class='w w1' d='${W1}' fill='rgba(255,255,255,.30)'/>${st}${bb}</g><path d='M38 70C33 82 33 94 38 104' fill='none' stroke='#fff' stroke-width='4' stroke-linecap='round' opacity='.55'/></g>
  ${fx}${face}${outfit.map(k=>OUT[k]?`<g class='fo'>${OUT[k].svg}</g>`:'').join('')}</svg>`;
}
/* --- серии --- */
const effN=c=>{const s=c.sk;if(!s)return 0;return s.last>=dayNo()-1?s.n:0};
const skRisk=c=>{const s=c.sk;return !!s&&s.n>0&&s.last===dayNo()-1};
function seedStreaks(){
  const t=dayNo(),m={mama:[31,1],alina:[12,0],max:[5,0],sonya:[2,1],yar:[101,1],kat:[8,0]};
  Object.entries(m).forEach(([id,[n,done]])=>{const c=chatById(id);if(c)c.sk={n,last:done?t:t-1,best:n,fl:{d:t,me:!!done,them:!!done}}});
}
seedStreaks();
const streakMini=c=>{const n=effN(c);return c.t==='user'&&S.flameOn&&n>0?`<span class="stk${skRisk(c)?' risk':''}" title="Серия общения: ${n} дн.">${flameSVG(n,null,15,0,null).replace('class="flame','class="flame mini')}<b>${n}</b></span>`:''};
const flameBtn=c=>{const n=effN(c);return c.t==='user'&&c.p!=='bot'&&S.flameOn&&n>0?`<button class="ib fhead t${tierOf(n)}${skRisk(c)?' risk':''}" data-act="flame" aria-label="Ручеёк">${flameSVG(n,null,22,skRisk(c)?'risk':0).replace('class="flame','class="flame mini')}<b>${n}</b></button>`:''};
function streakTouch(c,x){
  if(c.t!=='user'||c.p==='bot'||!S.flameOn)return;const t=dayNo();let s=c.sk;if(!s)s=c.sk={n:0,last:-9,best:0,fl:{d:t,me:false,them:false}};
  if(s.fl.d!==t)s.fl={d:t,me:false,them:false};if(x.out)s.fl.me=true;else s.fl.them=true;
  if(s.fl.me&&s.fl.them&&s.last!==t){s.n=s.last===t-1?s.n+1:1;s.last=t;s.best=Math.max(s.best||0,s.n);streakUp(c)}
}
function streakUp(c){
  const n=c.sk.n;renderList();if(S.active===c.id)renderHead(c);
  if(tierOf(n)>tierOf(n-1))lvlFx();
  setTimeout(()=>{toast(`💧 Серия с ${first(nameOfChat(c))}: ${n} ${n%10===1&&n!==11?'день':'дней'} подряд`);Snd.play('pop');
    const b=$('#hd .fhead');if(b&&S.anim&&!reduce)b.animate([{transform:'scale(1)'},{transform:'scale(1.5) rotate(-8deg)'},{transform:'scale(1)'}],{duration:D(650),easing:'cubic-bezier(.2,1.5,.4,1)'});
    [[7,'halo'],[30,'crown'],[100,'helmet']].forEach(([k,id])=>{if(n>=k&&!FL.own.includes(id)){FL.own.push(id);saveFl();setTimeout(()=>{toast('Новый наряд: '+OUT[id].n+'!');shower&&confetti&&confetti(40)},900)}})},400);
}
/* --- задания --- */
const QUESTS=[['msg','Напишите 5 сообщений','msg',5],['voice','Отправьте голосовое','voice',1],['vid','Запишите видеосообщение-квадратик','vid',1],['react','Поставьте 3 реакции','react',3],['photo','Отправьте фото','photo',1],['ce','Отправьте Орбитку','ce',1],['reply','Ответьте на чьё-то сообщение','reply',2],['call','Позвоните контакту','call',1]];
function qDay(){const t=dayNo();if(FL.q.day!==t){FL.q={day:t,c:{},cl:{}};saveFl()}return FL.q}
function questEvt(k,n=1){const q=qDay();q.c[k]=(q.c[k]||0)+n;saveFl();const d=QUESTS.find(x=>x[2]===k);if(d&&q.c[k]===d[3]&&!q.cl[d[0]]){setTimeout(()=>{toast('Задание выполнено! Награда ждёт в «Ручейках»');Snd.play('pop')},300)}}
function onMsg(c,x){
  streakTouch(c,x);if(!x.out)return;
  if(x.voice)questEvt('voice');else if(x.vid)questEvt('vid');else if(x.photo)questEvt('photo');else if(x.ce)questEvt('ce');else questEvt('msg');
  if(x.reU)questEvt('reply');
}
function claim(id){
  const q=qDay(),d=QUESTS.find(x=>x[0]===id);if(!d||q.cl[id]||(q.c[d[2]]||0)<d[3])return;q.cl[id]=1;FL.sparks+=20;
  const pool=Object.keys(OUT).filter(k=>OUT[k].how==='q'&&!FL.own.includes(k));let msg='+20 ✨';
  if(pool.length){const k=rnd(pool);FL.own.push(k);msg+=' и новый наряд: '+OUT[k].n+'!'}
  saveFl();Snd.play('pop');toast(msg);try{confetti(30)}catch(e){}
}
function qHTML(){
  const q=qDay();return`<div class="fsp">✨ <b>${FL.sparks}</b> искр</div>`+QUESTS.map(([id,t,k,need])=>{const v=Math.min(need,q.c[k]||0),done=v>=need,cl=q.cl[id];
    return`<div class="qst${done?' done':''}"><i class="qic">${cl||done?'✓':'💧'}</i><div><b>${t}</b><div class="qbar"><i style="width:${v/need*100}%"></i></div><small>${v} из ${need}</small><span class="qrw">+20 ✨ · шанс на наряд</span></div>${cl?'<span class="qok">✓</span>':`<button class="btn g" data-qc="${id}" ${done?'':'disabled'}>Забрать</button>`}</div>`}).join('');
}
/* --- окно «Огонёк» --- */
function froad(n,t,nx){const p=nx?Math.min(1,Math.max(0,(n-TIERS[t][0])/(nx[0]-TIERS[t][0]))):1;
  return`<div class="froad"><div class="fpb"><i style="width:${Math.round(p*100)}%"></i></div><div class="fdots">${TIERS.map((x,i)=>`<span class="${i<t?'ok':i===t?'on':''}" title="${x[1]}: с ${x[0]} ${dn(x[0])}"></span>`).join('')}</div></div>`}
function lvlFx(){try{Snd.play('conn');if(S.anim&&navigator.vibrate)navigator.vibrate([40,60,90])}catch(e){}}
function flameHero(c){const n=effN(c),t=tierOf(n),nx=TIERS[t+1],s=c.sk||{fl:{}},ok=s.fl&&s.fl.d===dayNo()?s.fl:{me:false,them:false};
  const eq=FL.eq[c.id]||{};
  return`<div class="fhero t${t}"><div class="fbig">${flameSVG(n,eq,150,skRisk(c)?'risk':0)}</div><h3>${n?n+' '+(n%10===1&&n!==11?'день':'дней')+' подряд':'Серия не начата'}</h3><p>${TIERS[t][1]}${nx?' · до уровня «'+TIERS[nx?t+1:t][1]+'»: '+(nx[0]-n)+' дн.':' · максимальный уровень'}</p>
  ${froad(n,t,nx)}<div class="fday"><span class="${ok.me?'ok':''}">${ok.me?'✓':'○'} Вы</span><span class="${ok.them?'ok':''}">${ok.them?'✓':'○'} ${esc(first(nameOfChat(c)))}</span></div>${skRisk(c)&&!(ok.me&&ok.them)?'<p class="frisk">Напишите друг другу сегодня, иначе серия прервётся</p>':''}</div>`;
}
function wardHTML(c){
  const eq=FL.eq[c.id]||{};return`<div class="fsp">✨ <b>${FL.sparks}</b> искр</div><div class="ward">`+Object.entries(OUT).map(([k,o])=>{const own=FL.own.includes(k),on=eq[o.slot]===k;
    return`<button class="wi${on?' on':''}${own?'':' lock'}" data-wi="${k}">${flameSVG(5,{[o.slot]:k},54)}<b>${o.n}</b><small>${on?'Надето':own?'Надеть':HOW(o)}</small></button>`}).join('')+'</div>';
}
const boostHTML=()=>`<div class="fboost"><small>Тест серии</small><div>${[['1','+1'],['7','+7'],['30','+30'],['100','+100'],['next','Уровень ↑'],['0','Сброс']].map(([v,l])=>`<button class="btn g" data-bs="${v}">${l}</button>`).join('')}</div></div>`;
function boost(c,v){const t=dayNo();let s=c.sk;if(!s)s=c.sk={n:0,last:-9,best:0,fl:{d:t,me:false,them:false}};
  const cur=effN(c),nx=TIERS[tierOf(cur)+1],n=v==='0'?0:v==='next'?(nx?nx[0]:cur):cur+(+v);
  s.n=n;s.last=n>0?t:-9;s.best=Math.max(s.best||0,n);s.fl={d:t,me:n>0,them:n>0};
  [[7,'halo'],[30,'crown'],[100,'helmet']].forEach(([k,id])=>{if(n>=k&&!FL.own.includes(id)){FL.own.push(id);saveFl();setTimeout(()=>toast('Новый наряд: '+OUT[id].n+'!'),700)}});
  renderList();if(S.active===c.id)renderHead(c)}
function openFlame(c,tab='wear'){
  const body=()=>flameHero(c)+boostHTML()+`<div class="itabs ftabs"><button class="${tab==='wear'?'on':''}" data-ft="wear">Наряды</button><button class="${tab==='q'?'on':''}" data-ft="q">Задания</button></div>`+(tab==='q'?qHTML():wardHTML(c));
  sheet('Ручеёк · '+nameOfChat(c),body(),(e,close,p)=>{
    const redraw=()=>{const b=$('#shb',p);b.innerHTML=body()};
    const ft=e.target.closest('[data-ft]');if(ft){tab=ft.dataset.ft;Snd.play('tap');redraw();return}
    const qc=e.target.closest('[data-qc]');if(qc){claim(qc.dataset.qc);redraw();return}
    const bs=e.target.closest('[data-bs]');if(bs){const t0=tierOf(effN(c));boost(c,bs.dataset.bs);redraw();const n1=effN(c),up=tierOf(n1)>t0;Snd.play('pop');
      const fb=$('.fbig',p),fh=$('.fhero',p);if(fb&&S.anim&&!reduce)fb.animate([{transform:'scale(.55) translateY(24px)',opacity:.4},{transform:'scale(1.16) translateY(-6px)',opacity:1,offset:.6},{transform:'scale(1)'}],{duration:D(up?900:600),easing:'cubic-bezier(.2,1.4,.4,1)'});
      if(up&&fh){lvlFx();fh.classList.add('lvl');setTimeout(()=>fh.classList.remove('lvl'),D(1400));try{confetti(45)}catch(er){}toast('Новый уровень: '+TIERS[tierOf(n1)][1]+'!')}return}
    const wi=e.target.closest('[data-wi]');if(wi){const k=wi.dataset.wi,o=OUT[k];
      if(!FL.own.includes(k)){const pr=o.how[0]==='p'?+o.how.slice(1):0;if(pr&&FL.sparks>=pr){FL.sparks-=pr;FL.own.push(k);toast('Куплено: '+o.n)}else{toast(lockMsg(o,pr));return}}
      const eq=FL.eq[c.id]=FL.eq[c.id]||{};eq[o.slot]=eq[o.slot]===k?undefined:k;saveFl();Snd.play('pop');redraw();renderList()}});
}
function openFlameHub(){
  const list=CHATS.filter(c=>effN(c)>0).sort((a,b)=>effN(b)-effN(a));
  const body=()=>`<div class="fsp">✨ <b>${FL.sparks}</b> искр</div><h4 class="lh">Ваши серии</h4>`+(list.map(c=>`<div class="mem" data-fc="${c.id}">${av(c,44)}<span><b>${esc(nameOfChat(c))}</b><small>${skRisk(c)?'Нужно написать сегодня':'Серия продолжается'}</small></span><span class="stk big${skRisk(c)?' risk':''}">${flameSVG(effN(c),null,22).replace('class="flame','class="flame mini')}<b>${effN(c)}</b></span></div>`).join('')||'<p class="para">Серий пока нет. Переписывайтесь с друзьями каждый день.</p>')+`<h4 class="lh">Задания на сегодня</h4>`+qHTML();
  sheet('Ручейки',body(),(e,close,p)=>{const fc=e.target.closest('[data-fc]');if(fc){close();setTimeout(()=>openFlame(chatById(fc.dataset.fc)),300);return}
    const qc=e.target.closest('[data-qc]');if(qc){claim(qc.dataset.qc);$('#shb',p).innerHTML=body()}});
}
Object.assign(window.__ORBIT||{},{FL,effN,questEvt,qDay,claim,openFlame,streakTouch,dayNo});
