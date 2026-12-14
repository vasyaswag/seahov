const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();
for(const [name,vp] of [['d',{width:1440,height:860}],['m',{width:390,height:800}]]){
const p=await b.newPage({viewport:vp});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text()))errs.push('CE '+m.text())});
await p.goto('file:///home/claude/orbit/index.html?debug');await p.waitForTimeout(1500);
const ok=(l,v)=>console.log(name,v?'OK  ':'FAIL',l);
// folders tabs
ok('tabs Работа',await p.$$eval('.tab',t=>t.map(x=>x.textContent).join('|').includes('Работа')));
await p.click('.tab[data-f="work"]');await p.waitForTimeout(500);
ok('work folder 3 chats',await p.$$eval('#list .chat',e=>e.length)===3);
await p.click('.tab[data-f="all"]');
// mention + draft
await p.evaluate(()=>{const o=window.__ORBIT;o.openChat('alina',{noFocus:1});const c=o.chatById('hike');o.addMsg(c,{f:'yar',out:false,x:'@alex_morozov, ты берёшь горелку?',st:'read'});c.draft='Привет, это черновик'});
await p.evaluate(()=>window.__ORBIT.openChat('alina',{noFocus:1}));await p.waitForTimeout(500);
ok('@ badge',await p.$('.chat[data-id="hike"] .bg.at')!==null);
ok('draft shown',(await p.textContent('.chat[data-id="hike"] .r2')).includes('Черновик'));
await p.screenshot({path:`s5_${name}_list.png`});
// banner react+reply
await p.evaluate(()=>{const o=window.__ORBIT;o.addMsg(o.chatById('max'),{f:'max',out:false,x:'Посмотри макет?',st:'read'})});await p.waitForTimeout(700);
await p.click('.nb [data-nz="❤️"]');await p.click('.nb [data-nr]');await p.waitForTimeout(400);
ok('quote shown',await p.isVisible('.nb .nq'));
await p.fill('.nb input','ок, смотрю');await p.press('.nb input','Enter');await p.waitForTimeout(600);
ok('reply linked + reaction',await p.evaluate(()=>{const c=window.__ORBIT.chatById('max');const m=c.msgs[c.msgs.length-2],l=c.msgs[c.msgs.length-1];return !!l.reU&&l.reU===m.uid&&m.rx['❤️']&&m.rx['❤️'].me}));
await p.screenshot({path:`s5_${name}_banner.png`});
// pins
await p.evaluate(()=>window.__ORBIT.openChat('design',{noFocus:1}));await p.waitForTimeout(500);
const us=await p.evaluate(()=>window.__ORBIT.chatById('design').msgs.slice(-3).map(m=>m.uid));
for(const u of us.slice(0,2)){await p.evaluate(u=>{const el=document.querySelector(`[data-u="${u}"] .bub, [data-u="${u}"]`);const r=el.getBoundingClientRect();el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:r.left+20,clientY:r.top+10}))},u);await p.waitForTimeout(250);await p.click('.menu button:has-text("Закрепить")').catch(()=>{});await p.waitForTimeout(250)}
ok('2 pins',await p.evaluate(()=>window.__ORBIT.chatById('design').pins.length)===2);
ok('pin seg',await p.$('.pinbar .pseg')!==null);
await p.screenshot({path:`s5_${name}_pins.png`});
// schedule
await p.evaluate(()=>{const o=window.__ORBIT;o.schedAt(o.chatById('design'),Date.now()+1500,'Отложенное сообщение')});
await p.waitForTimeout(500);ok('sched bar',await p.$('.schbar')!==null);
await p.waitForTimeout(2800);
ok('sched fired',await p.evaluate(()=>window.__ORBIT.chatById('design').msgs.some(m=>m.x==='Отложенное сообщение'))&&await p.$('.schbar')===null);
// later sheet
await p.fill('#inp','Позже');await p.click('#attBtn');await p.waitForTimeout(300);await p.click('[data-at="later"]');await p.waitForTimeout(500);
ok('later sheet',await p.isVisible('.pal.sheet #ldt'));await p.screenshot({path:`s5_${name}_later.png`});
await p.click('[data-lq="60000"]');await p.waitForTimeout(400);
ok('scheduled 1',await p.evaluate(()=>window.__ORBIT.chatById('design').sched.length)===1);
// group edit
await p.evaluate(()=>window.__ORBIT.openChat('design',{noFocus:1}));
await p.click('[data-act="info"]');await p.waitForTimeout(600);
await p.click('[data-it="members"]');await p.waitForTimeout(300);
const n0=await p.$$eval('#itab .mem[data-pm]',e=>e.length);
await p.click('#itab [data-rm]');await p.waitForTimeout(400);
ok('member removed',await p.$$eval('#itab .mem[data-pm]',e=>e.length)===n0-1);
await p.click('[data-gadd]');await p.waitForTimeout(500);await p.click('.pal.sheet [data-gm]');await p.click('[data-ga]');await p.waitForTimeout(500);
ok('member added',await p.$$eval('#itab .mem[data-pm]',e=>e.length)===n0);
await p.click('[data-act="gedit"]');await p.waitForTimeout(500);await p.fill('#gen','Дизайн-клуб');await p.click('.gav button:nth-child(3)');await p.click('[data-gs]');await p.waitForTimeout(600);
ok('renamed',(await p.textContent('#hd .tt b')).includes('Дизайн-клуб'));
await p.screenshot({path:`s5_${name}_group.png`});
await p.click('[data-act="gleave"]');await p.waitForTimeout(500);await p.click('[data-lv]');await p.waitForTimeout(700);
ok('left group',await p.evaluate(()=>window.__ORBIT.chatById('design').gone===1));
// folder settings
if(await p.isVisible('#back')){await p.click('#back');await p.waitForTimeout(600)}
await p.click('#menuBtn');await p.waitForTimeout(500);await p.click('[data-d="folders"]');await p.waitForTimeout(700);
await p.click('[data-fnew]');await p.waitForTimeout(500);await p.fill('#fn','Семья');await p.click('.pal.sheet [data-fc]');await p.click('[data-fs]');await p.waitForTimeout(600);
ok('new folder tab',await p.$$eval('.tab',t=>t.some(x=>x.textContent.includes('Семья'))));
await p.screenshot({path:`s5_${name}_folders.png`});
console.log(name,'errors:',errs.length?errs:'none');await p.close();}
await b.close();})();
