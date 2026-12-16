"""Аудио- и видеозвонок между двумя клиентами. Запуск: python build.py && python tests/smoke_call.py"""
import pathlib
import tempfile
from playwright.sync_api import sync_playwright
from smoke_p2p_lib import ERR, client, connect, do, make_test_page, ok

url = make_test_page(pathlib.Path(tempfile.gettempdir()) / 'orbit_call.html').as_uri()
with sync_playwright() as p:
    br = p.chromium.launch(args=['--disable-features=WebRtcHideLocalIpsWithMdns', '--use-fake-ui-for-media-stream',
                                 '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'])
    a, b = client(br, url, 'Anna'), client(br, url, 'Boris', (390, 844))
    for x in (a, b):
        x.context.grant_permissions(['camera', 'microphone'])
    connect(a, b)
    for video in ('false', 'true'):
        do(a, b, 'openChat(c.id);startCall(c,%s)' % video)
        b.wait_for_function("__t('CALL&&CALL.dir===\"in\"')", timeout=8000)
        b.evaluate("__t('connectCall()')")
        for x in (a, b):
            x.wait_for_function("__t('CALL&&CALL.st===\"live\"&&!!CALL.rs')", timeout=15000)
            x.wait_for_selector('.call:not(.out).live')
        ok('video call' if video == 'true' else 'audio call')
        a.evaluate("__t('endCall(\"hang\")')")
        for x in (a, b):
            x.wait_for_function("__t('!CALL')", timeout=8000)
    assert not ERR, ERR
    br.close()
print('ALL OK')
