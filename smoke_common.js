/* Общий прогон для smoke_*.js: чистый старт (онбординг) + локальные тестовые контакты вместо удалённых демо. */
const path=require('path'),{chromium}=require('playwright');
const URL_='file://'+path.join(__dirname,'index.html')+'?debug';
async function open(b,size){
  const ctx=await b.newContext({viewport:size,permissions:['camera','microphone']}),p=await ctx.newPage();
  p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.goto(URL_);await p.click('[data-next]');await p.fill('#oph','9001234567');await p.check('#oag');await p.click('[data-next]');await p.fill('#ofn','Тест');await p.click('[data-next]');await p.fill('#onk','tester');
  await p.click('[data-next]');await p.click('[data-next]');await Promise.all([p.waitForNavigation(),p.click('[data-next]')]);
  await p.waitForFunction(()=>window.__ORBIT&&window.ORB&&ORB.n);
  await p.evaluate(()=>{const o=window.__ORBIT;for(const [k,n] of [['alina','Алина'],['max','Макс']]){PEOPLE[k]={n,s:'в сети',on:1,u:k,bio:''};
    const c={id:k,t:'user',p:k,unread:0,draft:'',byKey:{},muted:false,msgs:[]};CHATS.push(c);o.addMsg(c,{f:k,out:false,x:'Привет! Это '+n,st:'read'})}});
  return p}
const chat=async(p,id)=>{await p.evaluate(i=>window.__ORBIT.openChat(i,{noFocus:1}),id);await p.waitForTimeout(600)};
const back=async p=>{if(await p.isVisible('#back')){await p.click('#back');await p.waitForTimeout(600)}};
const T={
 async desktop(p,ok){await chat(p,'alina');await p.click('#emoBtn');await p.click('[data-et="c"]');await p.waitForTimeout(500);await p.click('[data-cs="heart"]');await p.waitForTimeout(600);
  ok('custom emoji sent',await p.evaluate(()=>__ORBIT.chatById('alina').msgs.some(m=>m.ce==='heart')));
  await p.fill('#q','Алин');await p.waitForTimeout(500);ok('search',(await p.textContent('.sres')).includes('Алина'));await p.fill('#q','');await p.press('#q','Escape')},
 async mobile(p,ok){await chat(p,'alina');await p.fill('#inp','с телефона');await p.press('#inp','Enter');await p.waitForTimeout(500);
  ok('message sent',await p.evaluate(()=>__ORBIT.chatById('alina').msgs.some(m=>m.x==='с телефона')));await back(p);ok('back to list',await p.isVisible('#list'))},
 async notify(p,ok){await p.click('#menuBtn');await p.click('[data-d="sound"]');await p.waitForTimeout(600);await p.click('[data-p="notif"]');await p.click('[data-testnote]');await p.waitForTimeout(800);
  const n=await p.$$eval('.nb',e=>e.length);ok('banner',n>0);await p.click('.nb [data-nx] >> nth=0');await p.waitForTimeout(1200);ok('banner closed',await p.$$eval('.nb',e=>e.length)<n)},
 async stage4(p,ok){await p.click('#menuBtn');await p.click('[data-d="group"]');await p.waitForTimeout(700);await p.fill('#gn','Тест-группа');await p.click('[data-gm="alina"]');await p.click('[data-gm="max"]');await p.click('[data-mk]');await p.waitForTimeout(1500);
  ok('group created',await p.evaluate(()=>CHATS.some(c=>c.t==='group'&&c.n==='Тест-группа')));
  await p.fill('#inp','как дела?');await p.press('#inp','Enter');await p.waitForTimeout(600);await p.press('#inp','ArrowUp');await p.keyboard.type(' (ред.)');await p.keyboard.press('Enter');await p.waitForTimeout(600);
  ok('edit',await p.evaluate(()=>CHATS.find(c=>c.n==='Тест-группа').msgs.some(m=>m.x==='как дела? (ред.)')));
  if(await p.isVisible('[data-act="search"]')){await p.click('[data-act="search"]');await p.waitForTimeout(400);await p.keyboard.type('дела');await p.waitForTimeout(500);ok('in-chat search',/1/.test(await p.textContent('#csn')));await p.keyboard.press('Escape')}
  await chat(p,'alina');await p.click('.msg.in .bub',{button:'right'});await p.click('.menu >> text=Переслать');await p.waitForTimeout(500);ok('forward sheet',await p.$('.pal.sheet, .modal')!==null)},
 async stage5(p,ok){await p.evaluate(()=>{__ORBIT.chatById('max').draft='Черновик-тест'});await chat(p,'alina');ok('draft shown',(await p.textContent('.chat[data-id="max"] .r2')).includes('Черновик'));
  await p.click('.msg.in .bub',{button:'right'});await p.click('.menu button:has-text("Закрепить")');await p.waitForTimeout(500);ok('pin',await p.evaluate(()=>__ORBIT.chatById('alina').pins.length===1));
  await p.evaluate(()=>__ORBIT.schedAt(__ORBIT.chatById('alina'),Date.now()+1200,'Отложенное'));await p.waitForTimeout(3000);ok('scheduled fired',await p.evaluate(()=>__ORBIT.chatById('alina').msgs.some(m=>m.x==='Отложенное')))},
 async stage6(p,ok){await p.evaluate(()=>__ORBIT.toggleArch(__ORBIT.chatById('max')));await p.waitForTimeout(600);ok('archived',await p.$('#list .chat[data-id="max"]')===null&&await p.$('.tab[data-f="arch"]')!==null);
  await p.evaluate(()=>__ORBIT.toggleArch(__ORBIT.chatById('max')));await p.waitForTimeout(600);ok('unarchived',await p.$('.tab[data-f="arch"]')===null);
  await chat(p,'alina');await p.click('#hd [data-act="more"]');await p.click('.menu button:has-text("Тема чата")');await p.waitForTimeout(500);await p.click('[data-la="#e0457b"]');await p.waitForTimeout(300);
  ok('chat look',await p.evaluate(()=>document.querySelector('#main').style.getPropertyValue('--accent')==='#e0457b'))},
 async stage7(p,ok){await chat(p,'alina');const bx=await p.locator('#snd').boundingBox();await p.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2);await p.mouse.down();await p.waitForTimeout(1800);await p.mouse.up();await p.waitForTimeout(1200);
  ok('voice recorded',await p.evaluate(()=>__ORBIT.chatById('alina').msgs.some(m=>m.voice&&m.audio)));
  await p.evaluate(()=>{__ORBIT.S.lockPin=__ORBIT.pinHash('1234');__ORBIT.S.lockLen=4;__ORBIT.lockNow()});await p.waitForTimeout(500);for(const k of '9999')await p.click(`[data-k="${k}"]`);await p.waitForTimeout(500);ok('wrong pin stays',await p.isVisible('.lockscr'));
  for(const k of '1234')await p.click(`[data-k="${k}"]`);await p.waitForTimeout(800);ok('unlock',await p.$('.lockscr')===null)},
};
async function run(name){
  const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});let bad=0;
  const sizes=name==='mobile'?[{width:390,height:800}]:name==='desktop'?[{width:1440,height:860}]:[{width:1440,height:860},{width:390,height:800}];
  for(const size of sizes){const ok=(l,v)=>{if(!v)bad++;console.log(name,size.width,v?'OK  ':'FAIL',l)};
    const p=await open(b,size);try{await T[name](p,ok)}catch(e){ok(e.message.split('\n').slice(0,3).join(' '),false)}ok('no page errors '+p.errs.join('; '),!p.errs.length);await p.context().close()}
  await b.close();process.exitCode=bad?1:0}
module.exports={run};
