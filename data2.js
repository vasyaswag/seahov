/* ===== Этап 3: картинки, профили, дни рождения, истории, каталог каналов ===== */
const AVA={alina:'a01',max:'a02',mama:'a03',yar:'a04',sonya:'a05',dima:'a06',ira:'a07',tim:'a08',kat:'a09',roma:'a10',lena:'a11',bot:''};
const CHAT_AVA={design:'a14',hike:'a15',family:'a16',cinema:'a17',books:'a18',news:'a19',dev:'a20',music:'a21',run:'a22'};
const PH_ALL=Array.from({length:24},(_,i)=>'p'+String(i+1).padStart(2,'0'));
const isImg=k=>/^[ap]\d\d$/.test(k||'')||/^(data:image|blob:)/.test(k||'');
const imgSrc=k=>/^(data:|blob:)/.test(k)?k:(ORBIT_IMAGES[k]||'assets/'+k+'.webp');
ME.av='';

/* дни рождения считаются от сегодняшней даты, чтобы всегда был «сегодняшний» именинник */
const _bd=off=>{const d=new Date();d.setDate(d.getDate()+off);return[d.getMonth()+1,d.getDate()]};
ME.b=_bd(47);
const STORIES={};
const R=(a,b,c)=>({'👍':a,'🔥':b,'❤️':c});
REPLY_RULES.unshift([/с дн[её]м рожд|поздравл|днюх/,['Спасибо большое!! 🥹','Ой, как приятно! Спасибо ❤️','Ты запомнил(а)! Спасибо 🥳','Спасибо! Устроим праздник 🎂']]);
