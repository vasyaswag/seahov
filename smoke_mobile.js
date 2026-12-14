const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();const errs=[];
let p=await b.newPage({viewport:{width:390,height:800},deviceScaleFactor:1});
p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file:///home/claude/orbit/index.html');await p.waitForTimeout(1500);await p.screenshot({path:'m1.png'});
await p.click('#q');await p.waitForTimeout(600);await p.screenshot({path:'m2.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.click('.chat[data-id="alina"]');await p.waitForTimeout(900);await p.screenshot({path:'m3.png'});
await p.click('#emoBtn');await p.waitForTimeout(300);await p.click('[data-et="c"]');await p.waitForTimeout(600);await p.screenshot({path:'m4.png'});
// desktop premium ring + drawer
p=await b.newPage({viewport:{width:1200,height:800}});p.on('pageerror',e=>errs.push('PE2 '+e.message));
await p.goto('file:///home/claude/orbit/index.html');await p.waitForTimeout(1200);
await p.evaluate(()=>{});
await p.click('#menuBtn');await p.waitForTimeout(500);await p.click('[data-d="prem"]');await p.waitForTimeout(900);
await p.click('[data-prem]');await p.waitForTimeout(800);await p.click('.nav [data-p="look"]');await p.waitForTimeout(500);await p.click('[data-sk="gold"]');await p.waitForTimeout(1200);await p.screenshot({path:'d1.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(400);await p.click('#menuBtn');await p.waitForTimeout(700);await p.screenshot({path:'d2.png'});
console.log('ERRS',JSON.stringify(errs));await b.close()})();
