const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:860}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text()))errs.push('CE '+m.text())});
await p.goto('file:///home/claude/orbit/index.html');await p.waitForTimeout(1500);
// notifications demo
await p.click('#menuBtn');await p.waitForTimeout(500);await p.click('[data-d="sound"]').catch(()=>{});
await p.waitForTimeout(600);
await p.click('.nav [data-p="notif"]');await p.waitForTimeout(500);await p.screenshot({path:'n0.png'});
await p.click('[data-testnote]');await p.waitForTimeout(900);await p.screenshot({path:'n1.png'});
await p.click('.nb [data-nr]');await p.waitForTimeout(600);await p.fill('.nb input','Привет! Отвечаю из баннера');await p.screenshot({path:'n2.png'});
await p.press('.nb input','Enter');await p.waitForTimeout(700);await p.screenshot({path:'n3.png'});
await p.waitForTimeout(1200);console.log('banners left',await p.$$eval('.nb',e=>e.length));
await p.keyboard.press('Escape');await p.waitForTimeout(500);
// group
await p.click('#menuBtn');await p.waitForTimeout(500);await p.click('[data-d="group"]');await p.waitForTimeout(700);
await p.fill('#gn','Тест-группа');await p.click('[data-gm="alina"]');await p.click('[data-gm="max"]');await p.waitForTimeout(300);await p.screenshot({path:'g1.png'});
await p.click('[data-mk]');await p.waitForTimeout(1800);await p.screenshot({path:'g2.png'});
// mention
await p.click('#inp');await p.keyboard.type('Привет @al');await p.waitForTimeout(400);await p.screenshot({path:'g3.png'});
await p.keyboard.press('Enter');await p.keyboard.type('как дела?');await p.keyboard.press('Enter');await p.waitForTimeout(900);
// edit via ArrowUp
await p.keyboard.press('ArrowUp');await p.waitForTimeout(400);await p.keyboard.type(' (ред.)');await p.screenshot({path:'e1.png'});await p.keyboard.press('Enter');await p.waitForTimeout(800);await p.screenshot({path:'e2.png'});
// in-chat search
await p.click('[data-act="search"]');await p.waitForTimeout(500);await p.keyboard.type('дела');await p.waitForTimeout(700);await p.screenshot({path:'s1.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(400);
// forward
await p.click('.chat[data-id="alina"]');await p.waitForTimeout(700);
await p.click('.msg.in .bub',{button:'right'});await p.waitForTimeout(500);await p.screenshot({path:'f1.png'});
await p.click('.menu >> text=Переслать');await p.waitForTimeout(600);await p.screenshot({path:'f2.png'});
console.log('ERRS',JSON.stringify(errs));await b.close()})();
