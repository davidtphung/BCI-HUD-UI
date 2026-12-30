"""Capture the actual offline HTML viewer. Chromium + FFmpeg with libx264."""
from pathlib import Path
import sys, shutil, subprocess
from playwright.sync_api import sync_playwright

sys.path.insert(0,str(Path(__file__).resolve().parent))
from local import serve

fps=10
out=Path(__file__).resolve().parents[1]/'build'/'SpikeStack-demo.mp4'
with serve() as url, sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-gpu'])
    p=browser.new_page(viewport={'width':1440,'height':1130},reduced_motion='reduce')
    p.set_default_timeout(5000)
    p.route('**/*',lambda r:r.continue_() if r.request.url==url else r.abort())
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.goto(url)
    p.evaluate("""()=>{
      let note=document.createElement("div");note.id="caption";
      note.style="position:fixed;left:0;right:0;bottom:0;background:#152029;border-top:1px solid #31424e;color:#edfaf9;text-align:center;font:22px/74px Arial";
      document.body.appendChild(note)
    }""")
    enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',str(fps),
        '-vcodec','mjpeg','-i','-','-vf','fps=30,format=yuv420p','-c:v','libx264','-threads','2',
        '-crf','17','-preset','veryfast','-movflags','+faststart',str(out)],stdin=subprocess.PIPE)
    def show(text,duration,lo=None,hi=None):
        p.locator('#caption').evaluate('(n,t)=>n.textContent=t',text)
        assert p.evaluate("()=>document.querySelector('.timeline').getBoundingClientRect().bottom<1054")
        n=round(duration*fps)
        for j in range(n):
            if lo is not None:
                p.locator('#scrub').evaluate("""(s,x)=>{
                  s.value=x;s.dispatchEvent(new Event('input',{bubbles:true}))
                }""",round(1000*(lo+(hi-lo)*j/max(1,n-1))))
            if j==0 or lo is not None:
                frame=p.screenshot(type='jpeg',quality=92)
            enc.stdin.write(frame)
        print(text,flush=True)
    def visit(which):
        p.locator('nav [href="#'+which+'"]').click()
        p.locator(f'nav .active[href="#{which}"]').wait_for()
    try:
        show('Eight simulated channels. Each detected spike becomes three amplitudes and three time offsets.',3)
        show('The inspector follows threshold crossings through 240 milliseconds of synthetic data.',4,.1,.93)
        p.click('#raster')
        show('Channel 08 has high noise. Orange marks events that failed the quality screen.',2.8)
        p.click('#filter')
        show('Filtering improves precision but loses real injected spikes. The benchmark counts both.',2.8,.25,.9)
        visit('bench')
        show('The engineering bench checks each 15 ms packet before decoding it.',2.8)
        p.click('#flip')
        show('Flip one payload bit. A checksum mismatch prevents the frame from reaching the decoder.',3)
        p.click('#flip')
        visit('labels')
        show('The audit compares each cue with a direction estimate from other training folds.',3)
        p.click('#reveal')
        p.locator('#matrix button').nth(21).click()
        p.select_option('#decision','uncertain')
        show('Reveal the injected errors, flag uncertainty and preserve the original cue.',3.4)
        visit('decode')
        show('Separate public recording. One macaque, 122 spike columns, 249 validation reaches.',3,.0,.34)
        show('Orange is predicted velocity. Shaded time points are outside the scoring window.',4,.34,1)
        visit('cursor')
        show('Back in simulation, the user and decoder adapt to the previous steering error.',4.5,0,1)
        show('Both controllers reached this target. Compare arrival times and the paths they took.',3.5)
    finally:
        enc.stdin.close()
        status=enc.wait()
        browser.close()
    assert status==0 and not errors,(status,errors)
    print(out,out.stat().st_size)
