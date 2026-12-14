const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const e=[];const p=await b.newPage({viewport:{width:390,height:800}});p.on('pageerror',x=>e.push(x.message));
await p.goto('file:///home/claude/orbit/index.html');await p.waitForTimeout(1200);
await p.click('#menuBtn');await p.waitForTimeout(500);await p.click('[data-d="sound"]');await p.waitForTimeout(600);
await p.click('[data-p="notif"]');await p.waitForTimeout(400);await p.click('[data-testnote]');await p.waitForTimeout(800);await p.screenshot({path:'mb1.png'});
await p.click('.nb [data-nx]');await p.waitForTimeout(500);console.log('after close',await p.$$eval('.nb',x=>x.length));
console.log('ERR',JSON.stringify(e));await b.close()})();
