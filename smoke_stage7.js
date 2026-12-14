const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
for(const [name,vp] of [['d',{width:1440,height:860}],['m',{width:390,height:800}]]){
const ctx=await b.newContext({viewport:vp,permissions:['camera','microphone']});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text()))errs.push('CE '+m.text())});
await p.goto('file:///home/claude/orbit/index.html?debug');await p.waitForTimeout(1500);
const ok=(l,v)=>console.log(name,v?'OK  ':'FAIL',l);
await p.evaluate(()=>window.__ORBIT.openChat('alina',{noFocus:1}));await p.waitForTimeout(600);
// mode toggle
await p.click('#snd');await p.waitForTimeout(300);ok('mode video',await p.evaluate(()=>window.__ORBIT.S.recMode)==='video');
// hold record video
const bx=await p.locator('#snd').boundingBox();await p.mouse.move(bx.x+25,bx.y+25);await p.mouse.down();await p.waitForTimeout(1800);
ok('vrec preview',await p.isVisible('.vrec .vq'));await p.screenshot({path:`s7_${name}_vrec.png`});
await p.mouse.up();await p.waitForTimeout(1500);
ok('video message sent',await p.evaluate(()=>{const c=window.__ORBIT.chatById('alina');const m=c.msgs[c.msgs.length-1];return !!(m.vid&&m.vid.url)}));
ok('video bubble',await p.$('.vsq video')!==null);
await p.screenshot({path:`s7_${name}_vmsg.png`});
await p.click('.vsq:last-of-type, .vsq');await p.waitForTimeout(500);ok('video plays',await p.$('.vsq.on')!==null);await p.click('.vsq.on');
// voice real
await p.click('#snd');await p.waitForTimeout(300);ok('mode voice',await p.evaluate(()=>window.__ORBIT.S.recMode)==='voice');
await p.mouse.move(bx.x+25,bx.y+25);await p.mouse.down();await p.waitForTimeout(1600);await p.mouse.up();await p.waitForTimeout(1200);
ok('voice has audio',await p.evaluate(()=>{const c=window.__ORBIT.chatById('alina');const m=c.msgs[c.msgs.length-1];return !!(m.voice&&m.audio&&m.wave)}));
// cancel by slide left
await p.mouse.move(bx.x+25,bx.y+25);await p.mouse.down();await p.waitForTimeout(600);await p.mouse.move(bx.x-120,bx.y+25,{steps:6});await p.mouse.up();await p.waitForTimeout(500);
ok('slide-left cancels',await p.evaluate(()=>!window.__ORBIT.S.rec));
// streaks
ok('flame in list',await p.$('.chat[data-id="alina"] .stk')!==null);
await p.evaluate(()=>{const o=window.__ORBIT;o.addMsg(o.chatById('alina'),{f:'me',out:true,x:'Привет! Продолжаем серию',st:'sent'});o.addMsg(o.chatById('alina'),{f:'alina',out:false,x:'Конечно!',st:'read'})});await p.waitForTimeout(1200);
ok('streak 13',await p.evaluate(()=>window.__ORBIT.effN(window.__ORBIT.chatById('alina')))===13);
await p.click('#hd [data-act="flame"]');await p.waitForTimeout(700);ok('flame sheet',await p.isVisible('.fhero'));
await p.click('[data-wi="party"]');await p.waitForTimeout(300);await p.screenshot({path:`s7_${name}_flame.png`});
await p.click('[data-ft="q"]');await p.waitForTimeout(300);await p.screenshot({path:`s7_${name}_quests.png`});
ok('quest progress',await p.evaluate(()=>window.__ORBIT.qDay().c.msg>=1&&window.__ORBIT.qDay().c.vid>=1&&window.__ORBIT.qDay().c.voice>=1));
await p.evaluate(()=>document.querySelectorAll('.scrim.pl,.pal.sheet').forEach(e=>e.remove()));
// activity
ok('activity in header',await p.evaluate(()=>/Слушает|Играет|Смотрит|Читает|Пишет|эфире/.test(document.querySelector('#hd').textContent)));
await p.click('#hd [data-act="info"]');await p.waitForTimeout(700);ok('act card in info',await p.$('#ibody .acard')!==null);await p.screenshot({path:`s7_${name}_info.png`});
await p.evaluate(()=>{document.querySelector('#hd [data-act="info"]')&&document.querySelector('#hd [data-act="info"]').click()});
await p.evaluate(()=>window.__ORBIT.openActHub());await p.waitForTimeout(700);ok('act hub cards',await p.$$eval('.pal.sheet .acard',e=>e.length)>=3);await p.screenshot({path:`s7_${name}_hub.png`});
await p.evaluate(()=>document.querySelectorAll('.scrim.pl,.pal.sheet').forEach(e=>e.remove()));
// settings pages
await p.evaluate(()=>document.querySelectorAll('#notes .nb').forEach(n=>n.remove()));await p.evaluate(()=>{document.querySelector('#menuBtn').click()});await p.waitForTimeout(600);
await p.evaluate(()=>document.querySelector('.drawer [data-d="profile"]').click());await p.waitForTimeout(900);
for(const pg of ['activity','privacy','devices','data','keys']){
  await p.evaluate(()=>document.querySelectorAll('#notes .nb').forEach(n=>n.remove()));await p.click(`.nav [data-p="${pg}"]`);await p.waitForTimeout(700);
  ok('page '+pg,(await p.textContent('.modal .pg')).length>40);await p.screenshot({path:`s7_${name}_set_${pg}.png`});
}
await p.click('.nav [data-p="devices"]');await p.waitForTimeout(500);await p.click('[data-dx="cam"]');await p.waitForTimeout(1500);ok('device cam preview',await p.isVisible('#dprev'));
await p.click('[data-dx="mic"]');await p.waitForTimeout(800);ok('mic meter',await p.isVisible('#mlv'));
await p.evaluate(()=>document.querySelector('.modal [data-x]').click());await p.waitForTimeout(600);
// pin lock
await p.evaluate(()=>{window.__ORBIT.S.lockPin=window.__ORBIT.pinHash('1234');window.__ORBIT.lockNow()});await p.waitForTimeout(500);
ok('lock shown',await p.isVisible('.lockscr'));for(const k of '9999')await p.click(`[data-k="${k}"]`);await p.waitForTimeout(500);ok('wrong pin stays',await p.isVisible('.lockscr'));
for(const k of '1234')await p.click(`[data-k="${k}"]`);await p.waitForTimeout(700);ok('unlock',await p.$('.lockscr')===null);
console.log(name,'errors:',errs.length?errs:'none');await ctx.close();}
await b.close();})();
