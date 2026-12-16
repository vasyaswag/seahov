"""T10-23: три клиента соединяются по WebRTC и обмениваются всем. Запуск: python build.py && python tests/smoke_p2p.py"""
import pathlib
import tempfile
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
# тестовая копия: __t даёт тесту доступ к функциям внутри замыкания (в сборку не попадает)
MARK = '/* feat10b (1/3)'
SRC = (ROOT / 'index.html').read_text(encoding='utf8')
assert MARK in SRC
TEST = pathlib.Path(tempfile.gettempdir()) / 'orbit_test.html'
TEST.write_text('<meta charset="utf-8">' + SRC.replace(MARK, 'window.__t=s=>eval(s);\n' + MARK, 1), encoding='utf8')
URL = TEST.as_uri()
ERR = []
CHAT = "CHATS.find(c=>c.p2p&&c.t==='user'&&c.p===k)"


def client(b, name, size=(1280, 860)):
    pg = b.new_context(viewport={'width': size[0], 'height': size[1]}).new_page()
    pg.on('pageerror', lambda e: ERR.append(name + ': ' + str(e)))
    pg.goto(URL)
    pg.wait_for_selector('#onb')
    pg.click('[data-next]')
    pg.fill('#oph', '9001234567')
    pg.check('#oag')
    pg.click('[data-next]')
    pg.fill('#ofn', name)
    pg.click('[data-next]')
    pg.fill('#onk', name.lower() + '_nick')
    pg.click('[data-next]')
    pg.click('[data-next]')
    with pg.expect_navigation():
        pg.click('[data-next]')
    pg.wait_for_function('window.ORB&&ORB.m&&ORB.n.key')
    pg.key = pg.evaluate('ORB.n.key')
    return pg


def connect(a, b):
    code = a.evaluate('ORB.n.mkOffer()')
    ans = b.evaluate('c=>ORB.n.mkAnswer(c)', code)
    a.evaluate('c=>ORB.n.acceptAnswer(c)', ans)
    for x, y in ((a, b), (b, a)):
        x.wait_for_function('k=>ORB.n.CONN[k]&&PEOPLE[k]', arg=y.key, timeout=15000)
        x.wait_for_function('k=>ORB.m.canE2E(k)', arg=y.key, timeout=15000)


def got(pg, peer, cond, timeout=10000):
    pg.wait_for_function('k=>{const c=%s;return c&&c.msgs.some(m=>%s)}' % (CHAT, cond), arg=peer.key, timeout=timeout)


def do(pg, peer, js):
    return pg.evaluate('([s,k])=>__t(s)(k)', ['(async k=>{const c=%s;%s})' % (CHAT, js), peer.key])


def ok(name):
    print('OK', name)


with sync_playwright() as p:
    br = p.chromium.launch(args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    a, b, c = client(br, 'Anna'), client(br, 'Boris'), client(br, 'Vera', (390, 844))
    connect(a, b)
    ok('connect+e2e')
    do(a, b, 'openChat(c.id)')
    a.fill('#inp', 'привет из A')
    a.press('#inp', 'Enter')
    got(b, a, "m.x==='привет из A'")
    ok('text')
    do(b, a, "const r=c.msgs.find(m=>m.x==='привет из A');const x={f:'me',out:true,x:'ответ',reU:r.uid,st:'sent'};addMsg(c,x);ORB.send(c,x)")
    got(a, b, "m.x==='ответ'&&m.reU")
    ok('reply')
    do(a, b, "const cv=document.createElement('canvas');cv.width=cv.height=600;const g=cv.getContext('2d');for(let i=0;i<900;i++){g.fillStyle='hsl('+i*7+',80%,50%)';g.fillRect(Math.random()*600,Math.random()*600,30,30)}const bl=await new Promise(r=>cv.toBlob(r,'image/png'));await ORB.m.sendPhoto(c,new File([bl],'a.png',{type:'image/png'}))")
    got(b, a, "m.photo&&m.photo.startsWith('data:image/jpeg')")
    ok('photo')
    do(a, b, "ORB.m.sendFile(c,new File([new Uint8Array(300000).fill(7)],'doc.bin'))")
    got(b, a, 'm.file&&m.fb&&m.fb.size===300000')
    ok('file')
    do(a, b, "const x={f:'me',out:true,x:'',voice:2,wave:[1,2,3],blob:new Blob([new Uint8Array(20000).fill(3)],{type:'audio/webm'}),st:'sent'};addMsg(c,x);ORB.send(c,x)")
    got(b, a, 'm.voice===2&&m.audio')
    ok('voice')
    do(a, b, "const x=c.msgs.find(m=>m.x==='привет из A');react(c,x,'👍');togglePin(c,x.uid);x.x='изменено';ORB.edit(c,x)")
    got(b, a, "m.x==='изменено'&&m.ed&&m.rx['👍']&&m.pn")
    ok('react+pin+edit')
    do(a, b, "const x=c.msgs.find(m=>m.x==='изменено');delMsg(c,x);ORB.del(c,x)")
    b.wait_for_function('k=>!%s.msgs.some(m=>m.x==="изменено")' % CHAT, arg=a.key)
    ok('delete')
    do(a, b, 'ORB.m.setTtl(c,60)')
    b.wait_for_function('k=>%s.ttl===60' % CHAT, arg=a.key)
    do(a, b, 'ORB.m.setTtl(c,0)')
    ok('ttl')
    # очередь: разрыв, отправка, повторное соединение
    for x, y in ((a, b), (b, a)):
        x.evaluate('k=>{const s=ORB.n.CONN[k];if(s){ORB.gone&&ORB.gone(s);delete ORB.n.CONN[k];s.pc.close()}}', y.key)
    a.wait_for_timeout(500)
    do(a, b, "const x={f:'me',out:true,x:'из очереди',st:'sent'};addMsg(c,x);ORB.send(c,x)")
    connect(a, b)
    got(b, a, "m.x==='из очереди'")
    ok('queue')
    # ретрансляция и группа: C связан только с B
    connect(b, c)
    a.evaluate('ORB.n.openNet("f")')
    a.click('[data-o10rl="%s"]' % b.key)
    a.click('[data-o10go="%s"]' % c.key)
    c.click('[data-o10ok]')
    a.wait_for_function('k=>ORB.n.CONN[k]', arg=c.key, timeout=20000)
    c.wait_for_function('k=>ORB.n.CONN[k]&&ORB.m.canE2E(k)', arg=a.key, timeout=20000)
    ok('relay')
    a.wait_for_timeout(1000)
    gid = a.evaluate('k=>ORB.n.mkGroup("Трое",k).gid', [b.key, c.key])
    for x in (b, c):
        x.wait_for_function('g=>CHATS.some(z=>z.gid===g)', arg=gid)
    b.evaluate('g=>__t(\'(g=>{const c=CHATS.find(z=>z.gid===g),x={f:"me",out:true,x:"в группу",st:"sent"};addMsg(c,x);ORB.send(c,x)})\')(g)', gid)
    for x in (a, c):
        x.wait_for_function('g=>CHATS.find(z=>z.gid===g).msgs.some(m=>m.x==="в группу")', arg=gid, timeout=10000)
    ok('group')
    do(a, b, 'openChat(c.id)')
    a.screenshot(path=str(pathlib.Path(tempfile.gettempdir()) / 'orbit_a.png'))
    assert not ERR, ERR
    br.close()
print('ALL OK')
