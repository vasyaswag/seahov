const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:860}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text()))errs.push('CE '+m.text())});
await p.goto('file:///home/claude/orbit/index.html');await p.waitForTimeout(1800);
await p.screenshot({path:'s1.png'});
// open alina chat photo
await p.click('.chat[data-id="alina"]');await p.waitForTimeout(900);await p.screenshot({path:'s2.png'});
// emoji picker tab c
await p.click('#emoBtn');await p.waitForTimeout(300);await p.click('[data-et="c"]');await p.waitForTimeout(700);await p.screenshot({path:'s3.png'});
await p.click('[data-cs="heart"]');await p.waitForTimeout(900);await p.screenshot({path:'s4.png'});
await p.waitForTimeout(3500);await p.screenshot({path:'s4b.png'});
// locked premium
await p.click('#emoBtn');await p.waitForTimeout(250);await p.click('[data-et="c"]');await p.waitForTimeout(300);await p.click('[data-cs="crown"]');await p.waitForTimeout(900);await p.screenshot({path:'s5.png'});
await p.click('[data-prem]');await p.waitForTimeout(1200);await p.screenshot({path:'s6.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(500);
// search
await p.click('#q');await p.waitForTimeout(600);await p.screenshot({path:'s7.png'});
await p.fill('#q','гор');await p.waitForTimeout(600);await p.screenshot({path:'s8.png'});
await p.fill('#q','+375 29 4');await p.waitForTimeout(500);await p.screenshot({path:'s9.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(400);
// stories
await p.click('.st1[data-sv="alina"]');await p.waitForTimeout(1200);await p.screenshot({path:'s10.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(500);
// birthday
await p.click('.bdb button');await p.waitForTimeout(2600);await p.screenshot({path:'s11.png'});
await p.waitForTimeout(3500);await p.screenshot({path:'s12.png'});
// catalog
await p.click('#menuBtn');await p.waitForTimeout(600);await p.click('[data-d="cat"]');await p.waitForTimeout(1000);await p.screenshot({path:'s13.png'});
await p.click('.cc .sub');await p.waitForTimeout(700);
console.log('chats in list:',await p.$$eval('#list .chat',e=>e.length));
await p.keyboard.press('Escape');await p.waitForTimeout(400);
// info panel
await p.click('.chat[data-id="lena"]').catch(()=>{});await p.waitForTimeout(600);await p.click('#who');await p.waitForTimeout(900);await p.screenshot({path:'s14.png'});
console.log('ERRS',JSON.stringify(errs));
await b.close()})();
