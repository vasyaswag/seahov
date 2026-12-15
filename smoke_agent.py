"""Помощник ПК: настоящий HTTP-обработчик orbit_agent с подменёнными окном/треком, страница и друг видят активность."""
import pathlib
import sys
import tempfile
import threading
from http.server import HTTPServer
from playwright.sync_api import sync_playwright
from smoke_p2p_lib import ROOT, ERR, make_test_page, client, connect, ok

sys.path.insert(0, str(ROOT))
import orbit_agent as ag  # noqa: E402

assert ag.clean_track('spotify.exe', 'Spotify Premium') == ''
assert ag.clean_track('spotify.exe', 'Кино - Пачка сигарет') == 'Кино - Пачка сигарет'
assert ag.clean_track('vlc.exe', 'song.mp3 - VLC media player') == 'song.mp3'
NOW = {'exe': 'cs2.exe', 'music': 'Кино - Пачка сигарет'}
ag.foreground = lambda: (NOW['exe'], '')
ag.music = lambda: NOW['music']
srv = HTTPServer(('127.0.0.1', 0), ag.Handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = make_test_page(pathlib.Path(tempfile.gettempdir()) / 'orbit_test.html').as_uri()


def friend_sees(b, a, text):
    b.wait_for_function('([k,t])=>__t("ACTS")["r_"+k]?.d1.includes(t)', arg=[a.key, text], timeout=15000)


with sync_playwright() as p:
    br = p.chromium.launch(args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    a, b = client(br, URL, 'Anna'), client(br, URL, 'Boris')
    connect(a, b)
    a.evaluate('ORB.n.openNet("p")')
    a.fill('#ntok', ag.TOKEN)
    a.fill('#nport', str(srv.server_port))
    a.click('[data-agon]')
    a.wait_for_function('document.body.innerText.includes("Помощник подключён")')
    friend_sees(b, a, 'Играет в Counter-Strike 2 ♪ Кино')
    ok('game+music')
    a.uncheck('#o10mus')
    b.wait_for_function('k=>!__t("ACTS")["r_"+k]?.d1.includes("Кино")', arg=a.key, timeout=15000)
    ok('music off')
    a.fill('#o10ex', 'cs2')
    b.wait_for_function('k=>!__t("ACTP")[k]', arg=a.key, timeout=15000)
    ok('excluded')
    a.fill('#o10ex', '')
    a.check('#o10priv')
    a.wait_for_timeout(6000)
    assert not b.evaluate('k=>__t("ACTP")[k]', a.key)
    a.uncheck('#o10priv')
    friend_sees(b, a, 'Counter-Strike')
    ok('private mode')
    assert not ERR, ERR
    br.close()
srv.shutdown()
print('ALL OK')
