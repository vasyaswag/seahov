/* ---------- Этап 8/9: регистрация как в Telegram, профиль, эмодзи-аватары ---------- */
{
const TR={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',і:'i',ї:'yi',є:'ye',ґ:'g',ў:'u'};
const translit=s=>String(s||'').toLowerCase().replace(/^@/,'').replace(/[а-яёіїєґў]/g,c=>TR[c]??'').replace(/[^a-z0-9_]+/g,'_').replace(/_+/g,'_').replace(/^_+|_+$/g,'');
const nickCheck=raw=>{const v=String(raw||'').trim();if(!v)return{e:'Введите ник: по нему вас смогут найти.'};const t=translit(v);if(t.length<3)return{e:'Ник слишком короткий: нужно минимум 3 буквы или цифры (можно кириллицей, латиницей, цифры и _).'};if(t.length>24)return{e:'Ник длиннее 24 символов.'};if(/^[0-9]/.test(t))return{e:'Ник не может начинаться с цифры.'};return{t}};
const AV_EM=[['🦊','#ff9a44','#ff5e62'],['🐼','#7f7fd5','#86a8e7'],['🐙','#ee0979','#ff6a00'],['🦄','#a18cd1','#fbc2eb'],['🐸','#11998e','#38ef7d'],['🚀','#2193b0','#6dd5ed'],['🌙','#4b6cb7','#182848'],['🔥','#f12711','#f5af19'],['🐱','#ffb347','#ffcc33'],['🪐','#614385','#516395'],['🍀','#56ab2f','#a8e063'],['👾','#8e2de2','#4a00e0']];
const emAv=(e,a,b)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='128' height='128' fill='url(#g)'/><text x='64' y='68' font-size='68' text-anchor='middle' dominant-baseline='central'>${e}</text></svg>`).split(String.fromCharCode(39)).join('%27');
const qa=s=>esc(s).split(String.fromCharCode(39)).join('&#39;');
/* фото любого формата, который умеет открыть браузер: квадратная обрезка 256px, JPEG */
function photoToAv(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{const s=256,c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d'),w=im.naturalWidth,h=im.naturalHeight,m=Math.min(w,h);if(!m)throw new Error('size');x.drawImage(im,(w-m)/2,(h-m)/2,m,m,0,0,s,s);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.85))}catch(e){URL.revokeObjectURL(u);no(e)}};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('fmt'))};im.src=u})}
/* профиль хранится в localStorage и накладывается на ME до первой отрисовки */
const PRK='profile',PR0=store.get(PRK,null),PRF=['name','user','bio','av','phone','city','by','b'];
const saveProfile=()=>{const o={ok:1};PRF.forEach(k=>{if(ME[k]!==undefined)o[k]=ME[k]});store.set(PRK,o)};
if(PR0&&PR0.ok)PRF.forEach(k=>{if(PR0[k]!=null)ME[k]=PR0[k]});
addEventListener('pagehide',()=>{if(store.get(PRK,null)?.ok)saveProfile()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&store.get(PRK,null)?.ok)saveProfile()});
setInterval(()=>{if(store.get(PRK,null)?.ok)saveProfile()},5000);
const ONB_CSS=`#onb{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;background:linear-gradient(135deg,var(--accent,#3390ec),var(--accent2,#7c5cff));animation:onbF .4s ease both}
#onb.out{opacity:0;transition:opacity .3s}
.onc{width:min(420px,100%);box-sizing:border-box;background:var(--panel,#fff);color:var(--fg,#17212b);border-radius:26px;padding:28px 24px 24px;text-align:center;box-shadow:0 30px 90px rgba(0,0,0,.28);animation:onbP .5s cubic-bezier(.2,.8,.2,1) both}
.onc h1{margin:10px 0 6px;font-size:34px;font-weight:800}
.onc h2{margin:6px 0 4px;font-size:22px;font-weight:800}
.osub{margin:0 0 18px;opacity:.7;font-size:14.5px;line-height:1.45}
.oin{display:block;width:100%;box-sizing:border-box;margin:0 0 10px;padding:13px 14px;font:inherit;font-size:16px;color:inherit;background:transparent;border:1.5px solid rgba(128,128,128,.35);border-radius:14px;outline:none;transition:border-color .2s}
.oin:focus{border-color:var(--accent,#3390ec)}
.obtn{display:block;width:100%;margin-top:6px;padding:13px;font:inherit;font-weight:700;font-size:16px;color:#fff;background:linear-gradient(135deg,var(--accent,#3390ec),var(--accent2,#7c5cff));border:0;border-radius:14px;cursor:pointer;transition:transform .15s}
.obtn:active{transform:scale(.97)}
.obtn.ghost{background:transparent;color:var(--accent,#3390ec);border:1.5px solid var(--accent,#3390ec);margin-bottom:8px}
.obk{display:block;margin:12px auto 0;background:none;border:0;color:inherit;opacity:.6;font:inherit;cursor:pointer}
.oerr{margin:0 0 10px;color:#e5484d;font-size:13.5px}
.ohint{min-height:20px;margin:-2px 0 10px;font-size:13.5px;opacity:.75}
.ohint.bad{color:#e5484d;opacity:1}
.odots{display:flex;gap:6px;justify-content:center}
.odots i{width:22px;height:4px;border-radius:2px;background:rgba(128,128,128,.3)}
.odots i.on{background:var(--accent,#3390ec)}
.oorb{position:relative;width:96px;height:96px;margin:0 auto}
.oorb b{position:absolute;inset:30px;border-radius:50%;background:linear-gradient(135deg,var(--accent,#3390ec),var(--accent2,#7c5cff))}
.oorb i{position:absolute;inset:0;border:2px dashed rgba(128,128,128,.4);border-radius:50%;animation:onbR 8s linear infinite}
.oorb i:after{content:'';position:absolute;top:-6px;left:calc(50% - 6px);width:12px;height:12px;border-radius:50%;background:var(--accent2,#7c5cff)}
.opv{width:104px;height:104px;margin:0 auto 14px;border-radius:50%;overflow:hidden;animation:onbFl 3s ease-in-out infinite;box-shadow:0 10px 30px rgba(0,0,0,.2)}
.opv img{width:100%;height:100%;object-fit:cover;display:block}
.oems{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-bottom:12px}
.oem{aspect-ratio:1;border:2px solid transparent;border-radius:50%;font-size:22px;cursor:pointer;padding:0;transition:transform .15s}
.oem:hover{transform:scale(1.12) rotate(-6deg)}
.oem.on{border-color:var(--fg,#17212b)}
@keyframes onbF{from{opacity:0}}
@keyframes onbP{from{opacity:0;transform:translateY(24px) scale(.96)}}
@keyframes onbR{to{transform:rotate(360deg)}}
@keyframes onbFl{50%{transform:translateY(-6px)}}
.ophn{display:flex;align-items:center;gap:8px;margin:0 0 4px}.ophn .oin{margin:0;flex:1;min-width:0}
.opre{flex:none;padding:13px 12px;border:1.5px solid rgba(128,128,128,.35);border-radius:14px;font-weight:700}
.occ{margin-bottom:10px;appearance:auto}
.oagr{display:flex;gap:10px;align-items:flex-start;text-align:left;margin:6px 0 10px;font-size:13px;opacity:.85;line-height:1.4}.oagr input{margin-top:2px;width:18px;height:18px;accent-color:var(--accent,#3390ec);flex:none}
.ofeat{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:0 0 18px}.ofeat span{padding:6px 12px;border-radius:14px;font-size:13px;background:rgba(128,128,128,.14)}
@media (prefers-reduced-motion:reduce){#onb,#onb *{animation:none!important;transition:none!important}}`;
const CCS=[['RU','Россия','7','### ###-##-##',10,10],['KZ','Казахстан','7','### ###-##-##',10,10],['UA','Украина','380','## ### ####',9,9],['BY','Беларусь','375','## ###-##-##',9,9],['UZ','Узбекистан','998','## ###-##-##',9,9],['KG','Кыргызстан','996','### ###-###',9,9],['TJ','Таджикистан','992','## ###-##-##',9,9],['TM','Туркменистан','993','## ######',8,8],['AM','Армения','374','## ######',8,8],['AZ','Азербайджан','994','## ###-##-##',9,9],['GE','Грузия','995','### ## ## ##',9,9],['MD','Молдова','373','#### ####',8,8],['LV','Латвия','371','#### ####',8,8],['LT','Литва','370','### #####',8,8],['EE','Эстония','372','#### ####',7,8],['PL','Польша','48','### ### ###',9,9],['CZ','Чехия','420','### ### ###',9,9],['DE','Германия','49','#### #######',10,11],['FR','Франция','33','# ## ## ## ##',9,9],['GB','Великобритания','44','#### ######',10,10],['ES','Испания','34','### ## ## ##',9,9],['IT','Италия','39','### ### ####',9,10],['TR','Турция','90','### ### ## ##',10,10],['IL','Израиль','972','##-###-####',9,9],['AE','ОАЭ','971','## ### ####',9,9],['US','США','1','### ###-####',10,10],['CA','Канада','1','### ###-####',10,10],['CN','Китай','86','### #### ####',11,11],['IN','Индия','91','##### #####',10,10],['JP','Япония','81','##-####-####',10,10],['KR','Южная Корея','82','##-####-####',9,10],['BR','Бразилия','55','## #####-####',10,11]];
const ccFlag=c=>String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)));
const phMask=(d,m)=>{let o='',i=0;for(const ch of m){if(i>=d.length)break;if(ch==='#')o+=d[i++];else o+=ch}return o+d.slice(i)};
const phOk=(ci,d)=>d.length>=CCS[ci][4]&&d.length<=CCS[ci][5];
const phFull=(ci,d)=>'+'+CCS[ci][2]+' '+phMask(d,CCS[ci][3]);
function phParse(raw,ci){let v=String(raw||'').trim(),d=v.replace(/\D/g,'');
  if(v[0]==='+'){for(const n of [3,2,1]){const c=d.slice(0,n),i=CCS.findIndex(x=>x[2]===c);if(i>=0){if(CCS[ci][2]!==c)ci=i;d=d.slice(n);break}}}
  else if(CCS[ci][2]==='7'&&d.length===11&&(d[0]==='8'||d[0]==='7'))d=d.slice(1);
  else if(d.length>CCS[ci][5]&&d.indexOf(CCS[ci][2])===0)d=d.slice(CCS[ci][2].length);
  return{ci,d:d.slice(0,CCS[ci][5])}}
function onboard(){
if($('#onb'))return;
const sty=document.createElement('style');sty.textContent=ONB_CSS;document.head.appendChild(sty);
const st={s:0,fn:'',ln:'',nick:'',av:emAv(AV_EM[0][0],AV_EM[0][1],AV_EM[0][2]),pick:0,err:'',done:false,cc:0,ph:'',agree:false};
const o=document.createElement('div');o.id='onb';document.body.appendChild(o);
const dots=n=>`<div class='odots'>${[1,2,3,4].map(i=>`<i class='${i<=n?'on':''}'></i>`).join('')}</div>`;
const phHint=()=>{const h=$('#oph-h',o);if(!h)return;const c=CCS[st.cc];h.className='ohint';if(!st.ph){h.textContent='';return}if(phOk(st.cc,st.ph))h.textContent='Ваш номер: '+phFull(st.cc,st.ph);else{const need=c[4]-st.ph.length;h.textContent=need>0?'Ещё '+need+' '+(need===1?'цифра':need<5?'цифры':'цифр'):'Слишком много цифр'}};
const hint=()=>{const i=$('#onk',o),h=$('#onh',o);if(!i||!h)return;const v=i.value.trim();if(!v){h.textContent='';h.className='ohint';return}const r=nickCheck(v);if(r.e){h.textContent=r.e;h.className='ohint bad'}else{h.textContent='Ваш ник: @'+r.t+(r.t!==v.replace(/^@/,'').toLowerCase()?' (приведён к латинице)':'');h.className='ohint'}};
const view=()=>{
const e=st.err?`<p class='oerr' role='alert'>${esc(st.err)}</p>`:'';
const back=`<button class='obk' data-back>Назад</button>`;
let h='';
if(st.s===0)h=`<div class='oorb'><i></i><b></b></div><h1>Орбита</h1><p class='osub'>Мессенджер, где всё под рукой. Регистрация займёт минуту: номер телефона, имя, ник и аватар.</p><div class='ofeat'><span>🔒 Защищённый обмен</span><span>🌐 P2P без сервера</span><span>📞 Звонки</span></div><button class='obtn' data-next>Начать</button>`;
else if(st.s===1){const c=CCS[st.cc];h=`${dots(1)}<h2>Ваш номер телефона</h2><p class='osub'>Номер сохранится в вашем профиле на этом устройстве. SMS не отправляем: Орбита работает без сервера.</p><select class='oin occ' id='occ' aria-label='Страна'>${CCS.map((x,i)=>`<option value='${i}' ${i===st.cc?'selected':''}>${ccFlag(x[0])} ${x[1]} +${x[2]}</option>`).join('')}</select><div class='ophn'><span class='opre'>+${c[2]}</span><input class='oin' id='oph' type='tel' inputmode='tel' autocomplete='tel-national' maxlength='20' placeholder='${c[3].replace(/#/g,'0')}' value='${phMask(st.ph,c[3])}'></div><div class='ohint' id='oph-h'></div><label class='oagr'><input type='checkbox' id='oag' ${st.agree?'checked':''}><span>Принимаю условия использования и политику конфиденциальности</span></label>${e}<button class='obtn' data-next>Далее</button>${back}`}
else if(st.s===2)h=`${dots(2)}<h2>Как вас зовут?</h2><p class='osub'>Так вас увидят друзья.</p><input class='oin' id='ofn' placeholder='Имя' maxlength='32' autocomplete='given-name' value='${qa(st.fn)}'><input class='oin' id='oln' placeholder='Фамилия (необязательно)' maxlength='32' autocomplete='family-name' value='${qa(st.ln)}'>${e}<button class='obtn' data-next>Далее</button>${back}`;
else if(st.s===3)h=`${dots(3)}<h2>Придумайте ник</h2><p class='osub'>По нику вас смогут найти. Можно писать кириллицей, она станет латиницей.</p><input class='oin' id='onk' placeholder='nickname' maxlength='40' autocapitalize='off' autocomplete='off' value='${qa(st.nick)}'><div class='ohint' id='onh'></div><button class='obtn' data-next>Далее</button>${back}`;
else if(st.s===4)h=`${dots(4)}<h2>Выберите аватар</h2><p class='osub'>Эмодзи или своё фото в любом формате.</p><div class='opv'><img id='opi' src='${st.av}' alt=''></div><div class='oems'>${AV_EM.map((a,i)=>`<button class='oem ${i===st.pick?'on':''}' data-em='${i}' style='background:linear-gradient(135deg,${a[1]},${a[2]})' aria-label='Аватар ${i+1}'>${a[0]}</button>`).join('')}</div><button class='obtn ghost' data-photo>Загрузить фото</button><input type='file' id='ofile' accept='image/*,.heic,.heif,.avif,.bmp,.gif,.webp,.jpg,.jpeg,.png,.tif,.tiff,.svg' hidden>${e}<button class='obtn' data-next>Далее</button>${back}`;
else h=`<div class='opv'><img src='${st.av}' alt=''></div><h2>Добро пожаловать, ${esc(st.fn)}!</h2><p class='osub'>Ваш ник: @${esc(st.nick)}<br>Номер: ${esc(phFull(st.cc,st.ph))}<br>Всё готово.</p><button class='obtn' data-next>В Орбиту</button>`;
o.innerHTML=`<div class='onc'>${h}</div>`;
if(innerWidth>700){const f=$('#oph',o)||$('#ofn',o)||$('#onk',o);if(f)f.focus()}
if(st.s===3)hint();if(st.s===1)phHint();
};
const fin=()=>{if(st.done)return;st.done=true;ME.name=(st.fn+' '+st.ln).trim();ME.user=st.nick;ME.av=st.av;ME.phone=phFull(st.cc,st.ph);ME.bio='';ME.city='';saveProfile();o.classList.add('out');setTimeout(()=>location.reload(),350)};
const next=()=>{st.err='';
if(st.s===1){const r=phParse($('#oph',o).value,st.cc);st.cc=r.ci;st.ph=r.d;st.agree=$('#oag',o).checked;const c=CCS[st.cc];if(!phOk(st.cc,st.ph)){st.err='Введите номер полностью: '+(c[4]===c[5]?c[4]:c[4]+'–'+c[5])+' цифр после +'+c[2]+'.';return view()}if(!st.agree){st.err='Чтобы продолжить, примите условия использования.';return view()}}
else if(st.s===2){const fn=$('#ofn',o).value.trim(),ln=$('#oln',o).value.trim();if(!fn){st.err='Введите имя.';return view()}st.fn=fn;st.ln=ln;if(!st.nick){const sg=translit(fn+(ln?'_'+ln:''));st.nick=sg.length>=3?sg:''}}
else if(st.s===3){const r=nickCheck($('#onk',o).value);if(r.e){st.nick=$('#onk',o).value;return view()}st.nick=r.t}
else if(st.s===5)return fin();
st.s++;view()};
o.addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t)return;
if(t.hasAttribute('data-next'))next();
else if(t.hasAttribute('data-back')){if(st.s===1){const r=phParse($('#oph',o).value,st.cc);st.cc=r.ci;st.ph=r.d;st.agree=$('#oag',o).checked}if(st.s===2){st.fn=$('#ofn',o).value;st.ln=$('#oln',o).value}if(st.s===3)st.nick=$('#onk',o).value;st.s--;st.err='';view()}
else if(t.dataset.em!==undefined){const i=+t.dataset.em,a=AV_EM[i];st.pick=i;st.av=emAv(a[0],a[1],a[2]);$('#opi',o).src=st.av;$$('.oem',o).forEach((b,j)=>b.classList.toggle('on',j===i))}
else if(t.hasAttribute('data-photo'))$('#ofile',o).click()});
o.addEventListener('input',ev=>{if(ev.target.id==='onk')hint();else if(ev.target.id==='oph'){const r=phParse(ev.target.value,st.cc);st.ph=r.d;if(r.ci!==st.cc){st.cc=r.ci;st.agree=$('#oag',o).checked;view();const f=$('#oph',o);if(f)f.focus();return}ev.target.value=phMask(st.ph,CCS[st.cc][3]);phHint()}});
o.addEventListener('change',ev=>{if(ev.target.id==='occ'){st.agree=$('#oag',o).checked;st.cc=+ev.target.value;st.ph=st.ph.slice(0,CCS[st.cc][5]);view()}else if(ev.target.id==='oag')st.agree=ev.target.checked});
o.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.tagName==='INPUT'&&ev.target.type!=='file'){ev.preventDefault();next()}});
o.addEventListener('change',async ev=>{if(ev.target.id!=='ofile')return;const f=ev.target.files[0];if(!f)return;try{st.av=await photoToAv(f);st.pick=-1;st.err=''}catch(e){st.err='Не удалось открыть файл: браузер не поддерживает такой формат (например, HEIC). Выберите JPG, PNG, WebP или эмодзи.'}view()});
view();
}
if(!(PR0&&PR0.ok))setTimeout(onboard,0);
window.ORB=window.ORB||{};ORB.saveProfile=saveProfile;
}
