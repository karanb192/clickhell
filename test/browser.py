"""Run against a local preview or pass the hosted arcade URL as the first argument."""
from pathlib import Path
from tempfile import TemporaryDirectory
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://127.0.0.1:8754'
courses = {
    'cancel': [1,2,1,0,2,1,1],
    'popups': [1,2,0,2,1,0,1],
    'checkout': [1,0,2,3,2,1,2],
}

def fit(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), page.url

def check_lobby(page):
    player = page.locator('#player')
    assert player.input_value() == 'Other AI'
    player.select_option(label='Skydive')
    assert player.evaluate("el => parseFloat(getComputedStyle(el).paddingRight) >= 28")
    assert player.evaluate("""el => {
        const r = el.getBoundingClientRect()
        return document.elementFromPoint(r.right - 18, r.top + r.height / 2) === el
    }""")
    player.select_option(label='Human')
    art = page.locator('.lobby .art').bounding_box()
    goal = page.locator('.poster p').bounding_box()
    assert art['x'] >= goal['x'] + goal['width'] or art['y'] + art['height'] <= goal['y'], page.url

def play(page, path):
    page.click('#start')
    choices = page.locator('.choices button')
    choices.first.click()
    assert page.inner_text('#feedback')
    for index in path:
        fit(page)
        if page.locator('.recipe').count():
            assert page.locator('.recipe').evaluate("el => el.scrollWidth <= el.clientWidth")
            if page.locator('.jump').count():
                page.click('.jump')
                assert page.locator('.times').evaluate("""el =>
                    el.getBoundingClientRect().bottom <= el.parentNode.getBoundingClientRect().bottom + 1""")
                assert '7 min' in page.inner_text('.times')
            else:
                assert page.locator('.blog[inert]').count() == 1
        choices.nth(index).click()
    page.wait_for_selector('#copy')
    assert '1 wrong turn ·' in page.inner_text('main')
    fit(page)

def check_records(page):
    for label in ['Other AI', 'Human', 'Skydive', 'Claude']:
        page.goto(base+'/cancel/')
        assert page.input_value('#player') == 'Other AI'
        if label != 'Other AI':
            page.select_option('#player', label=label)
        play(page, courses['cancel'])
        assert label+' · 1 wrong turn' in page.inner_text('main')
    page.goto(base+'/cancel/')
    def entries():
        return set(page.locator('#history .row > span').all_text_contents())
    assert entries() == {'Human', 'Other AI', 'Skydive', 'Claude'}
    human = page.get_by_role('button', name='Remove Human time')
    page.once('dialog', lambda dialog: dialog.dismiss())
    human.click()
    assert 'Human' in entries()
    page.once('dialog', lambda dialog: dialog.accept())
    human.click()
    page.reload()
    assert entries() == {'Other AI', 'Skydive', 'Claude'}
    fit(page)

with sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser = pw.chromium.launch(channel='chrome')
    for width in [320, 390, 710, 711, 768, 1440]:
        page = browser.new_page(viewport=dict(width=width, height=800),
                                color_scheme='dark' if width in [320, 768] else 'light',
                                permissions=['clipboard-read', 'clipboard-write'])
        page.set_default_timeout(10000 if base.startswith('https://') else 3200)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(base)
        fit(page)
        page.click('#about')
        page.click('dialog button')
        assert page.locator('.tile').count() == 3
        page.goto(base+'/cookies/#r1.cookies.1.0.211')
        page.click('a[href="../popups/"]')
        assert page.url == base+'/popups/'
        for slug, path in courses.items():
            page.goto(base+'/'+slug+'/')
            fit(page)
            check_lobby(page)
            page.click('#record')
            assert page.locator('textarea').input_value()
            page.click('dialog button')
            play(page, path)
            assert page.locator('.bookmark').count() == int(slug == 'popups')
            if slug == 'popups':
                assert page.locator('.bookmark a').get_attribute('href') == page.locator('#source').get_attribute('href')
                page.click('.bookmark button')
                assert not page.locator('.bookmark').count()
            with page.expect_download() as download:
                page.click('#card')
            dest = Path(tmp)/'result.png'
            download.value.save_as(dest)
            assert dest.read_bytes()[:8] == b'\x89PNG\r\n\x1a\n'
            page.click('#copy')
            page.wait_for_function("document.getElementById('message').textContent.toLowerCase().includes('copied')")
            link = page.evaluate('navigator.clipboard.readText()')
            assert link.startswith(base+'/'+slug+'/#r1.'+slug+'.1.0.')
            page.goto(link)
            page.wait_for_selector('#watch')
            assert 'Human' in page.inner_text('#opponent')
            assert page.input_value('#player') == 'Other AI'
            page.click('#watch')
            page.wait_for_selector('#again')
            assert 'Replay finished' in page.inner_text('main')
            assert not page.locator('.bookmark').count()
            page.click('#again')
            page.wait_for_selector('#watch')
            page.select_option('#player', label='Human')
            play(page, path)
            assert 'Gap' in page.inner_text('main')
            assert not page.locator('.bookmark').count()
            page.goto(base+'/'+slug+'/#broken')
            page.wait_for_function("document.body.innerText.includes('invalid')")
            page.once('dialog', lambda dialog: dialog.accept())
            page.click('#forget')
            assert not page.locator('#forget').count()
        if width in [320, 1440]:
            check_records(page)
        assert not errors, errors
        print('pass',width,flush=True)
        page.close()
    browser.close()
