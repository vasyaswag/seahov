"""Общие помощники браузерных тестов."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
# тестовая копия: __t даёт тесту доступ к функциям внутри замыкания (в сборку не попадает)
MARK = '/* feat10b (1/3)'
ERR = []
CHAT = "CHATS.find(c=>c.p2p&&c.t==='user'&&c.p===k)"


def make_test_page(path):
    src = (ROOT / 'index.html').read_text(encoding='utf8')
    assert MARK in src
    path.write_text('<meta charset="utf-8">' + src.replace(MARK, 'window.__t=s=>eval(s);\n' + MARK, 1), encoding='utf8')
    return path


def client(b, url, name, size=(1280, 860)):
    pg = b.new_context(viewport={'width': size[0], 'height': size[1]}).new_page()
    pg.on('pageerror', lambda e: ERR.append(name + ': ' + str(e)))
    pg.goto(url)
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
