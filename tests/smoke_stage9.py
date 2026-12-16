"""Smoke-test stage 9 (Playwright). Run: python build.py && python tests/smoke_stage9.py
Status: never executed (no browser in the dev environment)."""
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
    page.fill('#oph', '9001234567')
    page.check('#oag')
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
    page.click('#fab')
    page.click('[data-inv]')
    page.wait_for_selector('.nqr svg', timeout=8000)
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
