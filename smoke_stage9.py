"""Smoke-test stage 9 (Playwright). Run: python build.py && python tests/smoke_stage9.py
Checks desktop and mobile layouts, assets and network warning."""
import pathlib
import sys

from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').as_uri()


def run(page, label):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_selector('#onb')
    page.click('[data-next]')
    page.fill('#ofn', 'Максим')
    page.click('[data-next]')
    page.fill('#onk', 'максим')
    assert '@maksim' in page.inner_text('#onh'), label + ': translit'
    page.click('[data-next]')
    page.click('[data-em="3"]')
    page.click('[data-next]')
    with page.expect_navigation():
        page.click('[data-next]')
    page.wait_for_load_state()
    assert page.query_selector('#onb') is None, label + ': onboarding still open'
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), label + ': overflow'
    assert page.evaluate('''async () => {
        const images=Object.values(ORBIT_IMAGES);
        await Promise.all(images.map(src=>{let i=new Image();i.src=src;return i.decode()}));
        return images.length===46
    }''')
    page.click('#fab')
    page.click('[data-inv]')
    page.wait_for_selector('.nqr svg', timeout=8000)
    if page.evaluate("ORB.n.NET.offer.endsWith('|')"):
        assert 'Нет сетевых адресов' in page.inner_text('.nbox')
    assert not errors, label + ': ' + '; '.join(errors)
    print(label, 'OK')


with sync_playwright() as p:
    b = p.chromium.launch()
    for label, size in (('desktop', (1440, 900)), ('mobile', (390, 844))):
        ctx = b.new_context(viewport={'width': size[0], 'height': size[1]})
        run(ctx.new_page(), label)
        ctx.close()
    b.close()
sys.exit(0)
