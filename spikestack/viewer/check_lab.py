"""Cold starts and real controls. Browser exports must pass the offline scorer."""
import json
import shutil
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(ROOT/'studies'))
from local import serve
from score import score


def exported(p, action):
    with p.expect_download() as wait:
        p.click(action)
    return json.loads(wait.value.path().read_text())


def interact(p, key):
    if key == 'live':
        # Default landing and link control math.
        assert '333/384' in p.inner_text('#facts')
        p.click('button[data-mode="events"]')
        assert '150/384' in p.inner_text('#facts')
        p.click('#stressRadio')
        assert p.input_value('#rate') == '12'
        p.focus('#slots')
        p.keyboard.press('ArrowUp')
        assert p.input_value('#slots') == '3'
        p.click('#resetRadio')
        assert p.input_value('#rate') == '32'
        p.click('#runCrc')
        p.locator('#runCrc:enabled').wait_for()
        packet = exported(p, '#saveRadio')
        assert packet['measured_browser']['frames_s'] > 0
        assert len(packet['measured_browser']['batch_rates']) == 15
        assert packet['scores']['auto']['ok'] == 333
        assert len(packet['frames']) == 384
        p.focus('#scrub')
        p.keyboard.press('End')
        assert '5.76 s' in p.inner_text('#clock')
        p.click('#play')
        p.wait_for_timeout(230)
        p.click('#play')
        assert 0 < int(p.input_value('#scrub')) < 1000
    elif key == 'review':
        blind=p.evaluate('JSON.parse(document.querySelector("#packet").textContent).lab.blind')
        assert all(set(x)=={'cue','id'} for x in blind)
        assert not p.is_visible('#play')
        p.select_option('#blindChoice','uncertain')
        p.click('#afterCue')
        p.select_option('#refAngle','2')
        p.select_option('#blindChoice','keep')
        p.click('#beforeCue')
        assert p.input_value('#blindChoice') == 'uncertain'
        report = score(exported(p, '#blindExport'))
        assert (report['decided'],report['abstentions'],report['unreviewed']) == (1,1,78)
        p.click('a[href="#stress"]')
        p.locator('#condition').wait_for()
        p.go_back()
        p.locator('#blindExport:enabled').wait_for()
    elif key == 'stress':
        assert '294/320' in p.inner_text('#facts')
        for name in ('dropout','baseline','delay'):
            p.select_option('#condition',name)
        assert '8 / 320 hits' in p.inner_text('#armRows')
    elif key == 'datasets':
        assert '10.61°' in p.inner_text('#facts') and '0 / 61' in p.inner_text('#view')
    elif key == 'runs':
        assert '15/48' in p.inner_text('#facts')
        assert 'unmeasured' in p.inner_text('#view')


if __name__=='__main__':
    with serve() as url, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-gpu'])
        for width,height in [(1360,900),(390,844),(320,680)]:
            for key in ['live','review','stress','datasets','runs']:
                p=browser.new_page(viewport={'width':width,'height':height})
                p.set_default_timeout(7000)
                problems=[]
                p.on('pageerror',lambda err:problems.append(str(err)))
                p.on('console',lambda msg:problems.append(msg.text) if msg.type=='error' else None)
                p.route('**/*',lambda r:r.continue_() if r.request.url==url else r.abort())
                p.goto(url if key=='live' else url+'#'+key)
                assert not problems,problems
                assert p.locator('#subnav [aria-current]').get_attribute('href')=='#'+key
                p.screenshot(path=ROOT/'build'/f'{key}-{width}.png',full_page=True)
                assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(key,width)
                interact(p,key)
                assert not problems,problems
                print(width,key,'ok',flush=True)
                p.close()
        browser.close()
