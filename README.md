# Telepathy Studio

[Open the web app](https://sere.davidtphung.com/BCI-HUD-UI/) · [Music maker](https://sere.davidtphung.com/BCI-HUD-UI/#music) · [Figma and design guide](docs/design/README.md)

A playable design study of what happens between intention, feedback and selection. Try the spring cursor, compare four feedback recipes, compose a loop using one switch, or take a 60-second tour of five BCI interface concepts.

## Run locally

Use Node 22.12+ and npm on macOS or Linux. Run `npm ci` once, then `npm run dev`. No account, camera, backend or headset is required. Open the local address Vite prints. `npm test`, `npm run test:cpp`, and `npm run build` check the typed simulation, native DSP and production site. Run `npm run preview` to try the production bundle. Vite uses relative paths for project Pages.

Move to the mint circle and click. Arrow keys move, Enter selects, Space teleports, Z undoes a recent selection, and holding N reveals the raw pointer. Keys 1–5 jump to an era. Signal settings offers single-switch scanning, dwell, high contrast and reduced motion. The 1988 concept uses changing row or column highlights. Use reduced motion before entering it if sensitive to flashing. Take breaks and stop at any discomfort.

## Components

- `src/adapters` normalizes simulator, camera, playback and Ganglion into 5 ms frames. Four channels are microvolts for BrainFlow, arbitrary simulations or blendshape features elsewhere. Head pose and lip pressure are visual proxies. Camera inference runs in this browser using the bundled MediaPipe runtime and Face Landmarker asset. The camera starts only on request.
- `src/engine` separates the 200 Hz spring, selection state, predictor, measurement and WebAudio from React. The fixed clock caps catch-up after a long stall. Hidden tabs pause timed trials. The display redraws with requestAnimationFrame. A 60/120 Hz display and GPU determine actual frame rate.
- `src/shaders` uses Three.js Shading Language for custom vertex displacement and fragment color compiled to WGSL or GLSL. WebGPU falls back to WebGL2, with Canvas 2D for the task if GPU setup fails. The GPU module loads separately.
- `cpp/bci_dsp.cpp` implements a Q=20 mains notch, bilinear 1–45 Hz Butterworth bandpass, 20-sample RMS ring and semi-implicit spring. Run `npm run wasm` with Emscripten or Zig to regenerate the included module. The matching TypeScript kernel works without WASM.
- `macos-native` contains the [SwiftUI/Metal companion](macos-native/README.md). On a Mac with Xcode 15+ run `swift run TelepathyStudio` from the project root.
- `src/eras` holds the five interaction plugins. These are independent design concepts. There is no clinical claim, Neuralink affiliation or device compatibility claim. The OpenBCI Ganglion is a research and education board, not a medical device.

## OpenBCI EXG Experiment Bundle · Ganglion + USB dongle

Use the web app locally on the same computer as the board. This is an experimental interface. Read the [OpenBCI Ganglion guide](https://docs.openbci.com/GettingStarted/Boards/GanglionGS/) and the [BrainFlow supported-board notes](https://brainflow.readthedocs.io/en/stable/SupportedBoards.html) for your exact board revision, power, switch positions, reference, bias and lead routing. Use battery power and intact approved surface electrodes. Never attach during charging. This code reads signals only.

1. First confirm the board and four traces in OpenBCI GUI. Quit the GUI before starting BrainFlow. On macOS inspect `ls /dev/cu.*` before and after plugging in the dongle. Match the new serial device. This bridge assumes the BrainFlow Ganglion Board ID 1 and the supported serial BLE dongle. Some dongle revisions use different drivers or require native BLE. Verify the model with OpenBCI.
2. With Python 3.11 or 3.12, run `python3 -m venv .venv` and `.venv/bin/python -m pip install -r bridge/requirements.txt`. Try `.venv/bin/python bridge/stream.py --synthetic` first. In a second terminal run `.venv/bin/python bridge/smoke.py`. Stop the synthetic process before connecting hardware.
3. Run `.venv/bin/python bridge/stream.py --port /dev/cu.YOUR_DONGLE`, substituting the device just identified. Optional `--native` selects Ganglion Native ID 46 instead of serial, subject to OS Bluetooth permission. `--address` is a BrainFlow BLE identifier if needed.
4. Choose **Signal settings → Ganglion**. The loopback-only bridge accepts local browser origins. The client retries after disconnects and continues in Simulator. A hosted HTTPS page may block local websockets. Use the local Vite app for the hardware test. No raw signal is uploaded to GitHub.
5. For a voluntary forearm contraction, follow the manufacturer's bipolar EMG placement diagram with the pair along the forearm muscle belly. For jaw EMG, use the recommended pair over the masseter instead. Choose one for CH1. For vertical blink EOG follow the manufacturer's diagram for CH2 on surrounding skin above and below one eye, away from eyelids. Follow their reference and bias instructions. Leave CH3/4 for additional observation. Do not place electrodes on broken skin. Do not proceed if placement or wiring is unclear.
6. Pick local mains frequency, expand the scope, and calibrate. Rest five seconds, then gently activate the chosen muscle for five seconds. A weak separation requires a retry. CH1 RMS crossing the calibrated threshold or a large CH2 excursion can confirm. Verify false activations in free play before any timed run. Aim by pointer or enable single-switch scanning. These are simple EMG/EOG heuristics, not thought decoding.

**Wire format.** Our bridge protocol uses JSON arrays of `{t_ms,board,ch:[µV,µV,µV,µV]}` at ws://localhost:8765. Synthetic BrainFlow input is resampled from 250 to 200 Hz. This is a project protocol, not an OpenBCI standard. Verify rate, units, channel mapping, firmware, signal quality and reconnection with physical hardware. A flat trace may indicate an occupied dongle, wrong port, weak contacts or the wrong board driver. Restart with synthetic input to isolate browser problems. No battery measurement is inferred from packet rate.

## Data and privacy

Use **Export** for local JSON or PNG. Timed trials include raw four-channel samples. Free play stores selection snapshots. Avoid identifying information and share only with permission. A refresh clears the in-memory session. No patient measurements, performance benchmarks or validation studies are bundled.

## Try a workflow

- [Make or play music](https://sere.davidtphung.com/BCI-HUD-UI/#music). Choose **Listen to songs** to open a local playlist. Turn on Single-switch scan and press Enter when the desired action is highlighted. In Create mode, pick Glass, Pluck or Warm chord, press Record, choose eight notes and play the loop. Tap a step to replace it. Save WAV exports one pass and its release tail. Audio and playlists stay local.
- [Take the guided tour](https://sere.davidtphung.com/BCI-HUD-UI/#atlas). The first five seconds introduce the task. The next five ten-second rounds each prompt A, E, C. The comparison opens at 55 seconds and remains available for reading. A stopped trial is discarded.
- [Compare feedback recipes](https://sere.davidtphung.com/BCI-HUD-UI/#webgrid). Choose one grid size and keep it constant through all four conditions.
- To try playback without a recording, run `python3 analysis/synthetic.py` and choose the generated synthetic.json in Signal settings → Playback. The built-in playback stream is also synthetic.

## Portfolio and study materials

[Case study](docs/case-study.md) · [Download the Figma file](https://github.com/davidtphung/BCI-HUD-UI/raw/refs/heads/claw/docs/design/Telepathy-Studio.fig) · [Design, personas and journeys](docs/design/README.md) · [Iterations](docs/iterations/README.md) · [Daily Life briefs](docs/briefs/README.md) · [Study kit](docs/study/README.md) · [Analysis notebook](analysis/session.ipynb) · [60-second script](docs/demo.md) · [Interview notes](docs/interview.md) · [Assumptions](docs/assumptions.md)

## Browser tests and deployment

With Vite running on port 5173, run `npx playwright install chromium` once or set CHROMIUM_PATH to an existing compatible browser executable. Run `npm run test:browser`. TEST_URL can select a production build. Set TEST_BRIDGE=1 only while the synthetic Python bridge is active. Playwright uses a fake camera for the model initialization check. The suite exercises real browser downloads, a WAV round trip, scanning, navigation and a 20-second trial. It does not measure physical device latency.

Run `./deploy.sh` only when intentionally publishing to the configured origin. It builds the app, stages dist with an isolated Git index and fast-forwards gh-pages without changing the source checkout. The Pages source is the root of gh-pages. The website uses the account’s existing custom domain. GitHub stores the editable project on claw.

### Short address on GoDaddy

The proposed project address is `bci.davidtphung.com`. Verify that the host is unused in the authoritative DNS zone before switching. GitHub will redirect the project URL to the custom host.

1. In [GitHub Pages settings](https://github.com/davidtphung/BCI-HUD-UI/settings/pages), save `bci.davidtphung.com` as this project's custom domain. GitHub writes a CNAME file to gh-pages. The deploy script preserves that file on future builds.
2. In GoDaddy DNS for `davidtphung.com`, add a CNAME with name `bci`, value `davidtphung.github.io` and default TTL. Leave the apex, www and sere records alone.
3. Check that `dig +short bci.davidtphung.com CNAME` returns `davidtphung.github.io.` and that GitHub approves the certificate. Enable **Enforce HTTPS** and verify both the home page and `/#music`.
