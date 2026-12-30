"""Offline browser test. No network calls or test-only APIs in the reader."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil, json
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from local import serve

ROOT=Path(__file__).resolve().parents[1]
BUILD=ROOT/'build'
with serve() as url, sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-gpu'])
    for width,height in [(1360,900),(390,844),(320,680)]:
        page=browser.new_page(viewport={'width':width,'height':height})
        page.set_default_timeout(4000)
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
        page.route('**/*',lambda r:r.continue_() if r.request.url==url else r.abort())
        page.goto(url)
        for route in ['signals','labels','decode','cursor','bench']:
            page.locator(f'nav [href="#{route}"]').click()
            page.locator(f'nav .active[href="#{route}"]').wait_for()
            assert not errors,errors
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),route
            page.screenshot(path=BUILD/f'{route}-{width}.png',full_page=True)
            if route=='signals':
                stamp=page.inner_text('#stamp')
                page.click('#next')
                assert page.inner_text('#stamp')!=stamp
                page.click('#prev')
                assert page.inner_text('#stamp')==stamp
                page.click('#raster')
                page.click('#filter')
                assert page.inner_text('#filter')=='Show rejected'
                page.click('#chart',position={'x':100,'y':78})
                page.click('#waves')
            if route=='labels':
                page.click('#reveal')
                page.locator('#matrix button').nth(15).click()
                assert 'Trial 16' in page.inner_text('#trial')
                page.click('#reveal')
                page.select_option('#decision','uncertain')
                with page.expect_download() as pending:
                    page.click('#download')
                export=json.loads(pending.value.path().read_text())
                entry=export['entries'][0]
                assert export['trial_index_base']==0 and len(export['raw_sha256'])==64
                assert entry['truth_ever_shown'] and not entry['truth_visible']
                assert entry['trial_index']==15 and entry['decision']=='uncertain'
                page.select_option('#decision','')
                assert page.is_disabled('#download')
            if route=='decode':
                assert '0.655' in page.inner_text('.models')
                page.click('#chart')
            if route=='cursor':
                page.select_option('#attempt','12')
                assert page.input_value('#scrub')=='0'
            if route=='bench':
                assert 'Valid' in page.inner_text('#crc')
                page.click('#flip')
                assert 'Rejected' in page.inner_text('#crc')
                page.click('#flip')
                assert 'Valid' in page.inner_text('#crc')
                page.select_option('#lanes','8')
                assert '1.6 Mbit/s' in page.inner_text('#facts')
            page.focus('#scrub')
            page.keyboard.press('Home')
            page.click('#play')
            for _ in range(40):
                if int(page.input_value('#scrub'))>0: break
                page.wait_for_timeout(60)
            assert int(page.input_value('#scrub'))>0
            page.click('#play')
            page.wait_for_timeout(80)
            assert page.locator('#play').get_attribute('aria-label')=='Play replay'
            page.click('#speed')
            page.click('#credit')
            assert 'Churchland' in page.inner_text('#notes')
            page.keyboard.press('Escape')
            assert not errors,errors
            print(width,route,'ok',flush=True)
        page.close()
    browser.close()
