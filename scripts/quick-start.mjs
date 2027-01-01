// Regenerate the checked-in, tagged single-page guide with npm run kit:guide.
// Builds use that PDF verbatim so the archive hash is independent of print time.
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
const face = (family) =>
  'data:font/woff2;base64,' +
  readFileSync(
    'node_modules/@fontsource-variable/' + family + '/files/' + family + '-latin-wght-normal.woff2',
  ).toString('base64')
const docs =
  'https://github.com/OpenBCI/Documentation/blob/master/website/docs/GettingStarted/Biosensing-Setups/'
let trace = ''
for (let i = 0; i < 305; i++) {
  let envelope =
    0.07 + 0.89 * Math.exp(-Math.pow((i - 110) / 19, 2)) + 0.4 * Math.exp(-Math.pow((i - 195) / 16, 2))
  let y =
    24 +
    22 * envelope * (0.64 * Math.sin(i * 1.6) + 0.33 * Math.sin(i * 2.34) + 0.17 * Math.cos(i * 0.04))
  trace += i + ',' + y.toFixed(2) + ' '
}
const doc = `<!DOCTYPE html>
<html lang="en"><meta charset="utf-8"><title>Ganglion on Mac · Telepathy Studio</title>
<style>
@font-face{font-family:Inter;font-weight:100 900;src:url(${face('inter')})}
@font-face{font-family:Mono;font-weight:100 800;src:url(${face('jetbrains-mono')})}
@page{size:Letter;margin:0}
*{box-sizing:border-box}
body{font:14px/1.49 Inter;color:#20233b;width:816px;margin:0 auto;padding:29px 49px 22px;background:#fff;print-color-adjust:exact}
header,footer,.bar{display:flex;align-items:center;justify-content:space-between}
header{padding-bottom:14px;border-bottom:1px solid #dddfea}
header>div{display:flex;align-items:center;gap:8px; font-size:18px;font-weight:720;letter-spacing:-.8px}
header svg{width:31px;height:31px}
.label,header small,footer b{font:650 11.5px/1.35 Mono;letter-spacing:1px;text-transform:uppercase}
header small{color:#676880}
h1{font-size:47px;letter-spacing:-2.4px;line-height:1.1;margin:16px 0 7px;font-weight:690}
p{margin:0;color:#484d65;line-height:1.55}
b{font-weight:660;color:#191d35}
.deck{font-size:16px;letter-spacing:-.31px}
.bar{margin-top:16px;background:#17192f;color:#fff;border-radius:14px;padding:10px 19px;gap:11px}
.bar svg{width:136px;fill:none;stroke:#7af2ce;stroke-width:2.6}
.bar>span{font-size:13px;font-weight:610}
.bar>span small{font:500 10px Mono;display:block;color:#c3c5df;margin-top:4px;letter-spacing:.2px}
.bar>i{font-style:normal;color:#ab99fc;font-size:21px}
section{display:grid;grid-template-columns:45px 1fr;gap:0;padding:12px 0;border-bottom:1px solid #e0e3eb}
section>i{width:29px;height:29px;border-radius:50%;background:#efebfe;color:#5b38d4;display:grid;place-items:center;font:650 12px Mono}
h2{font-size:20px;letter-spacing:-.62px;line-height:1.4;font-weight:670;margin:0 0 5px}
pre{margin:10px 0 9px;background:#f3f4fa;border-radius:8px;color:#2c2f4e;padding:10px 16px;font:540 13px/1.55 Mono}
code{font:570 .93em Mono;color:#252848}
a{color:#5635c4;font-weight:580;text-decoration:underline;text-underline-offset:2px}
.ports{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0 9px}
.ports p{padding:10px 14px;font-size:13px;border-radius:9px;background:#f2f4f9}
.ports b{display:block;margin-bottom:1px}
.ports p:first-child{background:#edf8f4}.ports p:first-child b{color:#096750}
.footnote{font-size:12.8px;margin-top:7px}
footer{font-size:12px;padding-top:13px;color:#655f80}
footer b{font-weight:800;color:#151932}footer span{display:flex;gap:17px}
</style>
<header><div>${readFileSync('public/mark.svg', 'utf8')}Telepathy Studio</div><small>Quick start &nbsp; / &nbsp; OpenBCI EXG Experiment Bundle</small></header>
<h1>Ganglion on Mac</h1>
<p class="deck">Play four voices with muscle signals and record cues for PyTorch.</p>
<div class="bar">
 <span>Ganglion<small>4 EXG channels</small></span><i>→</i>
 <span>BrainFlow<small>200 samples/s</small></span><i>→</i>
 <span>Local studio<small>127.0.0.1 · port 4173</small></span>
 <svg viewBox="0 0 305 48" aria-hidden="true"><polyline points="${trace}"/></svg>
</div>
<section><i>01</i><div>
 <h2>Check the software first</h2>
 <p>Unzip the kit in Downloads. Run both lines in Terminal. Use Python 3.11 or 3.12 and internet on first use to install BrainFlow inside the kit.</p>
 <pre>cd "$HOME/Downloads/Telepathy-Ganglion-Mac" &amp;&amp;
bash Start.command</pre>
 <p>Choose <b>1</b> and look for <b>PASS</b> with 400 generated frames. Run the last line again and choose <b>2</b> to rehearse. Press Control+C before switching modes.</p>
 <p class="footnote">Stuck? Choose <b>5</b> for offline diagnostics. Paste just the final line into the <a href="https://linked.davidtphung.com/kit/#diagnostics">setup guide</a>.</p>
</div></section>
<section><i>02</i><div>
 <h2>Verify the muscle signal in OpenBCI GUI</h2>
 <p>Use battery power only. Disconnect electrodes before charging. Check your <a href="https://docs.openbci.com/GettingStarted/Boards/GanglionGS/">board revision</a> and preview the <a href="https://linked.davidtphung.com/live/#setup">nine-electrode map</a> before powering on.</p>
 <div class="ports"><p><b>CH1 · One muscle</b>For a first test, follow the <a href="${docs}02-EMG-Setup.md#obtain-emg-data-with-openbci-ganglion-board">forearm EMG guide</a> for the channel 1 pair and D_G.</p>
 <p><b>CH1–4 · Four muscles</b>Switches up. Use one +/− pair per muscle and one shared bottom D_G. Nine electrodes in all.</p></div>
 <p>In <a href="https://github.com/OpenBCI/OpenBCI_GUI/releases">OpenBCI GUI</a>, select <b>Ganglion (live)</b>, your receiver and board ID. Check each input with a gentle flex and release. <b>Quit the GUI.</b> Stop if uncomfortable.</p>
</div></section>
<section><i>03</i><div>
 <h2>Check all four channels in Ganglion Live</h2>
 <p>Run <code>bash Start.command</code> and choose <b>6</b>. Pick the BLED112 and its new <code>/dev/cu.*</code> port or compatible native Bluetooth. Confirm with <b>y</b>. Keep Terminal open.</p>
 <p style="margin-top:7px">In the local guide, connect and set 50 or 60 Hz. Give each channel six seconds. Rest for two, gently activate for two, then release for two. Continue in the same tab to play at low volume. For PyTorch, record <b>Single notes</b> for 48 seconds, save JSON and copy the <a href="https://linked.davidtphung.com/live/#train">training command</a> under the take.</p>
 <p class="footnote"><b>Finish safely.</b> Raw JSON contains private signals. Save only what you need. Press Control+C in Terminal to release the board. For nonclinical use.</p>
</div></section>
<footer><b>NLT143 RESEARCH</b><span><a href="https://github.com/davidtphung/BCI-HUD-UI">GitHub</a><a href="https://linked.davidtphung.com/recorder/#signal-check">Try with Practice</a><a href="https://github.com/brainflow-dev/brainflow/tree/5.19.0">BrainFlow</a><a href="https://linked.davidtphung.com/case-study/#session">Case study</a></span></footer>
</html>`
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const p = await browser.newPage({ viewport: { width: 816, height: 1056 } })
  await p.setContent(doc)
  await p.emulateMedia({ media: 'print' })
  await p.evaluate(() => document.fonts.ready)
  const [h, w] = await p.evaluate(() => [document.body.offsetHeight, document.body.scrollWidth])
  if (h > 1056 || w > 816) throw Error('Guide exceeds a Letter page at ' + w + ' × ' + h)
  const path = 'public/kit/Ganglion-Mac-Quick-Start.pdf'
  await p.pdf({ path, preferCSSPageSize: true, printBackground: true, tagged: true })
  console.log('Wrote ' + path + ' (' + w + ' × ' + h + ' CSS px)')
} finally {
  await browser.close()
}
