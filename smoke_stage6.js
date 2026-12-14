const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();
for(const [name,vp] of [['d',{width:1440,height:860}],['m',{width:390,height:800}]]){
const p=await b.newPage({viewport:vp});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|Failed to load/.test(m.text()))errs.push('CE '+m.text())});
await p.goto('file:///home/claude/orbit/index.html?debug');await p.waitForTimeout(1500);
const ok=(l,v)=>console.log(name,v?'OK  ':'FAIL',l);
const O=(f,...a)=>p.evaluate(([f,a])=>window.__ORBIT[f](...a),[f,a]);
await p.evaluate(()=>window.__ORBIT.openChat('alina',{noFocus:1}));await p.waitForTimeout(600);
ok('call button in header',await p.$('#hd [data-act="call"]')!==null);
await p.screenshot({path:`s6_${name}_head.png`});
// call
await p.click('#hd [data-act="call"]');await p.waitForTimeout(700);
ok('call overlay',await p.isVisible('.call'));await p.screenshot({path:`s6_${name}_ring.png`});
await p.evaluate(()=>window.__ORBIT.connectCall());await p.waitForTimeout(1600);
ok('live timer',/\d:\d\d/.test(await p.textContent('.call .cst')));
await p.click('[data-cvd]');await p.waitForTimeout(500);await p.screenshot({path:`s6_${name}_video.png`});
await p.click('[data-cm]');await p.waitForTimeout(400);ok('mini pill',await p.isVisible('.cmini'));
await p.click('.cmini');await p.waitForTimeout(300);
await p.click('[data-cend]');await p.waitForTimeout(700);
ok('call ended + logged',await p.$('.call')===null&&await p.evaluate(()=>window.__ORBIT.chatById('alina').msgs.some(m=>/звонок · /.test(m.x||''))));
// incoming
await p.evaluate(()=>window.__ORBIT.incomingCall(window.__ORBIT.chatById('max'),false));await p.waitForTimeout(700);
ok('incoming buttons',await p.isVisible('[data-cacc]'));await p.screenshot({path:`s6_${name}_inc.png`});
await p.click('[data-cend]');await p.waitForTimeout(600);
ok('declined logged',await p.evaluate(()=>window.__ORBIT.chatById('max').msgs.some(m=>/Отклонённый/.test(m.x||''))));
// group call
await p.evaluate(()=>{window.__ORBIT.openChat('design',{noFocus:1});window.__ORBIT.startCall(window.__ORBIT.chatById('design'),false)});await p.waitForTimeout(6500);
ok('group tiles',await p.$$eval('.call .tile',e=>e.length)>=2);await p.screenshot({path:`s6_${name}_group.png`});
await p.click('[data-cend]');await p.waitForTimeout(600);
// archive
if(await p.isVisible('#back')){await p.click('#back');await p.waitForTimeout(600)}
await p.evaluate(()=>window.__ORBIT.toggleArch(window.__ORBIT.chatById('mama')));await p.waitForTimeout(600);
ok('archive tab',await p.$('.tab[data-f="arch"]')!==null);
ok('mama hidden',await p.$('#list .chat[data-id="mama"]')===null);
await p.click('.tab[data-f="arch"]');await p.waitForTimeout(500);
ok('mama in archive',await p.$('#list .chat[data-id="mama"]')!==null);await p.screenshot({path:`s6_${name}_arch.png`});
await p.evaluate(()=>window.__ORBIT.toggleArch(window.__ORBIT.chatById('mama')));await p.waitForTimeout(500);
ok('archive tab gone, filter reset',await p.$('.tab[data-f="arch"]')===null&&await p.$('.tab[data-f="all"].on')!==null);
// chat look
await p.evaluate(()=>window.__ORBIT.openChat('alina',{noFocus:1}));await p.waitForTimeout(500);
if(await p.isVisible('#back')===false||true){}
await p.click('#hd [data-act="more"]');await p.waitForTimeout(300);await p.click('.menu button:has-text("Тема чата")');await p.waitForTimeout(500);
await p.click('[data-la="#e0457b"]');await p.click('[data-lb="4"]');await p.click('[data-lw="stars"]');await p.waitForTimeout(500);
ok('accent applied',await p.evaluate(()=>document.querySelector('#main').style.getPropertyValue('--accent')==='#e0457b'));
await p.screenshot({path:`s6_${name}_look.png`});
await p.keyboard.press('Escape');await p.evaluate(()=>{document.querySelectorAll('.scrim.pl,.pal.sheet').forEach(e=>e.remove())});
await p.evaluate(()=>window.__ORBIT.openChat('mama',{noFocus:1}));await p.waitForTimeout(400);
ok('look is per-chat',await p.evaluate(()=>document.querySelector('#main').style.getPropertyValue('--accent')===''));
await p.evaluate(()=>window.__ORBIT.openChat('alina',{noFocus:1}));await p.waitForTimeout(400);
ok('look restored',await p.evaluate(()=>document.querySelector('#main').style.getPropertyValue('--accent')==='#e0457b'));
console.log(name,'errors:',errs.length?errs:'none');await p.close();}
await b.close();})();
