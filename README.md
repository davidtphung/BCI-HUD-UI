# Telepathy Studio

[Explore SpikeStack](https://linked.davidtphung.com/spikestack/) · [Pipeline source](spikestack/)

[Open the web app](https://linked.davidtphung.com/) · [Ganglion Mac connection kit](https://linked.davidtphung.com/kit/) · [Music maker](https://linked.davidtphung.com/#music) · [Figma and design guide](docs/design/README.md)

A playable design study of what happens between intention, feedback and selection. Try the spring cursor, compare four feedback recipes, compose a loop using one switch, or take a 60-second tour of five BCI interface concepts.

[![Telepathy Studio in Spring Lab. A mint target, a spring reticle and the Raw vs Elastic test.](docs/iterations/designer-lab.png)](https://linked.davidtphung.com/)

## Ganglion Live

[Place nine electrodes](https://linked.davidtphung.com/live/#setup) · [Play four channels](https://linked.davidtphung.com/live/) · [Mac kit](https://linked.davidtphung.com/kit/) · [PyTorch training guide](analysis/live/README.md)

Use A, S, D and F to rehearse. For real surface EMG, check the [board setup](bridge/QUICKSTART.md), quit OpenBCI GUI and choose **6 · Ganglion Live** in the Mac launcher. In the local tab, open **Test channels**, connect and run **Test all channels**. Each channel has two seconds each of rest, gentle movement and release. After four responses, choose **Play music** at low volume or **Record for PyTorch**. Independent gestures can play simultaneous notes.

**Free play** captures raw four-channel µV samples at 200 Hz, timing, packet IDs and note decisions. Save JSON, MIDI or a WAV render. Use **Single notes** or **With chords** to collect prompts separately from predictions. Run `bash Train.command "take.json"` in the kit folder with a complete guided recording. The trainer holds out a full round or a separate take. Use `--practice` for generated signals only, or `--prepare-only` for free play. Keep all personal recordings and trained models off GitHub.

Open the private **Cue report.html** in the training output to compare the recorded notes and offline model on the held-out prompts. Load **voice-model.json** under Voice settings to try it. Use the same inputs and line frequency.

To test with generated signals, set `TEST_URL` to your running site and run `npm run test:setup` and `npm run test:live`. Set `LIVE_PYTHON` to a Python 3.11 or 3.12 executable with NumPy and PyTorch for the full 72-second emulated device, training and model reload check. Run `python3 tests/check-live-training.py` with the same dependencies for the dataset and split tests. These checks require no board.

## Interaction films

[Watch ten captioned walkthroughs](https://linked.davidtphung.com/videos/). [Play, record and train](https://linked.davidtphung.com/videos/#live) shows a recorded four-voice Practice session, chord cues and a local model in 48 seconds. [Four channels, four notes](https://linked.davidtphung.com/videos/#channels) uses the simulated routing signals to play four pitches and show how to build a PyTorch batch. [A quiet pulse, a new melody](https://linked.davidtphung.com/videos/#switch) demonstrates generated signals, a missed note, calibration and loop playback in 25 seconds. The films show scripted simulator runs, including an intentional baseline miss, and an accelerated product rotation. Each clip links to its interactive tool. Run `node tests/videos.mjs` with `TEST_URL` pointing to a server supporting range requests to verify playback, seeking and caption tracks.

## Return

[Explore Return in 3D](https://linked.davidtphung.com/return/?view=3d#product) · [Play the prototype](https://linked.davidtphung.com/return/play/) · [Case study, research and Figma](https://linked.davidtphung.com/return/#previews)

Choose C, E or G and press Space to play. Enable **Lose next receipt** to hear how a note can sound without confirmation. Reset never repeats a strike. For single-switch input, turn on scanning and use Space to stage and confirm. The browser simulates impact and contact. It never reads brain signals or controls a physical striker. [Reading guide](docs/return/Reading-guide.md) · [Independent controller checks](docs/return/bench/README.md)

[Return design preview](https://linked.davidtphung.com/preview/?file=return) · [Telepathy Studio design preview](https://linked.davidtphung.com/preview/?file=studio)

The browser viewer uses static renders of the design frames, document pages and blank worksheet. It needs no Figma account or third-party embeds. The site publishes preview images instead of the original project files. Those originals are still available in this public repository. User-generated music and session exports remain local.

Run `npm run test:return` with the site running at the root specified by `TEST_URL`. The browser checks use a simulated vibration API. No participant or hardware outcomes are included.

## Portfolio and usability test

[View the one-page portfolio](https://linked.davidtphung.com/preview/?file=portfolio) · [Run a usability session](https://linked.davidtphung.com/usability/) · [Facilitator guide](docs/study/README.md)

Test yourself or invite a consenting volunteer. Use a mouse, touch or keyboard to play the same six notes before and after a change to damping or target radius. The report shows acquisition times, misses, error rate, return from a break and optional feedback. Practice and fatigue can affect fixed-order comparisons. No participant results are published. The session stays in the current tab. With permission, download JSON or print the report to PDF. Use **Stop & clear** or **Clear session** to discard it.

Run `npm run test:usability` with the development server running. Set `TEST_URL` to the site root to check a production build.

## Designer walkthrough

- [Read the design case study](https://linked.davidtphung.com/case-study/), compare two spring responses, then inspect the [three discarded defaults and bench checks](docs/iterations/bench-checks.md).
- In Spring Lab, choose **Raw vs Elastic**. Select the mint target for 15 seconds per condition. Both rounds use identical target order, direct click or Enter, no magnetic attraction and zero injected latency or noise. Elastic uses k = 180, c = 18, m = 1. A selection can buffer for up to 350 ms. Median time includes retries since the preceding hit. The error rate counts missed clicks divided by all scored clicks. This fixed-order demo cannot control practice or fatigue.
- For a hands-off tour, choose **10-Second Guided Demo**. Eight equal moves use the 200 Hz engine at a simulated 45 ms of latency. Both activities run separately from the free-play data and trial export. Hiding the tab pauses them. Escape discards the activity.
- In simulator free play, choose **Park** or press **P** to clear pending input. Recover returns to center and waits for a fresh aim. In **Under the Hood & Deleted Ideas**, frame time is measured between animation callbacks. The GPU and decoder have separate clocks.
- Run `npm run test:portfolio` against `npm run dev` to exercise the test, feedback export, rest controls, guided demo and phone layout. Set `TEST_URL` to test a production preview.

## Run locally

Use Node 22.12+ and npm on macOS or Linux. Run `npm ci` once, then `npm run dev`. No account, camera, backend or headset is required. Open the local address Vite prints. `npm test`, `npm run test:cpp`, and `npm run build` check the typed simulation, native DSP and production site. Run `npm run preview` to try the production bundle. Vite uses relative paths for project Pages.

Move to the mint circle and click. Arrow keys move, Enter selects, Space teleports, Z undoes a recent selection, and holding N reveals the raw pointer. Keys 1–5 jump to an era. Signal settings offers single-switch scanning, dwell, high contrast and reduced motion. The 1988 concept uses changing row or column highlights. Use reduced motion before entering it if sensitive to flashing. Take breaks and stop at any discomfort.

## Components

- `src/adapters` normalizes simulator, camera, playback and Ganglion into 5 ms frames. Four channels are microvolts for BrainFlow, arbitrary simulations or tracking features elsewhere. The camera starts on request. MediaPipe runs in the browser with locally served Face and Hand Landmarker models.
- `src/engine` separates the 200 Hz spring, selection state, predictor, measurement and WebAudio from React. The fixed clock caps catch-up after a long stall. Hidden tabs pause timed trials. The display redraws with requestAnimationFrame. A 60/120 Hz display and GPU determine actual frame rate.
- `src/shaders` uses Three.js Shading Language for custom vertex displacement and fragment color compiled to WGSL or GLSL. WebGPU falls back to WebGL2, with Canvas 2D for the task if GPU setup fails. The GPU module loads separately.
- `cpp/bci_dsp.cpp` implements a Q=20 mains notch, bilinear 1–45 Hz Butterworth bandpass, 20-sample RMS ring and semi-implicit spring. Run `npm run wasm` with Emscripten or Zig to regenerate the included module. The matching TypeScript kernel works without WASM.
- `macos-native` contains the [SwiftUI/Metal companion](macos-native/README.md). On a Mac with Xcode 15+ run `swift run TelepathyStudio` from the project root.
- `src/eras` holds the five interaction plugins. These are independent design concepts. There is no clinical claim, Neuralink affiliation or device compatibility claim. The OpenBCI Ganglion is a research and education board, not a medical device.

## OpenBCI EXG Experiment Bundle · Ganglion (four channels)

[Mac connection kit & setup guide](https://linked.davidtphung.com/kit/) · [One-page PDF](https://linked.davidtphung.com/kit/Ganglion-Mac-Quick-Start.pdf) · [Launcher instructions](bridge/QUICKSTART.md)

Before downloading, [play one switch](https://linked.davidtphung.com/kit/#switch) with Space or tap a pad. **Quiet** replays a simulated gesture below 40 µV. Choose **Calibrate example** to replay those samples against the midpoint of simulated rest and activation. The guide uses the recorder’s filter and switch detector. Its timings are sample-clock examples. **Edit in studio** passes only one to eight pitch indexes in the URL fragment, clears that fragment’s note data on arrival and lets you edit or save a WAV.

Use **Download Mac kit** on the guide page to get the launcher and a prebuilt studio. Unzip the whole folder in Downloads. With Python 3.11 or 3.12 installed, run these two lines in Terminal. The first run needs internet to install BrainFlow.

```sh
cd "$HOME/Downloads/Telepathy-Ganglion-Mac" &&
bash Start.command check
```

Look for 400 synthetic frames. Run `bash Start.command` for the menu. Choose 2 to rehearse without a board, 3 for a BLED112 or 4 for compatible native Bluetooth. The launcher opens the local studio or recorder at `http://127.0.0.1:4173`. Only that origin can connect to this bridge. Use Control+C to stop before changing modes. Check the [setup and safety guide](bridge/QUICKSTART.md) before connecting a board.

For offline diagnostics, run `bash Start.command doctor` or choose **5**. No installation or board access is needed. Paste only the last line beginning with `Ganglion kit |` into [Setup diagnostics](https://linked.davidtphung.com/kit/#diagnostics). It interprets the report in your browser. USB counts reflect possible serial ports. They do not identify a board.

[Open the setup drawer](https://linked.davidtphung.com/#openbci) · [Record two takes](https://linked.davidtphung.com/recorder/) · [Compare in the case study](https://linked.davidtphung.com/case-study/#session)

The [recorder guide](docs/study/ganglion.md) covers connection, privacy and scoring. Use a current bridge for board recording. The optional [signal check](https://linked.davidtphung.com/recorder/#signal-check) uses two seconds each of rest, activation and release. Its results stay separate from calibration and session exports. Choose **Practice** to try the protocol with Space or touch. The recorder compares eight selection cues, optional fatigue ratings and a 16-step music phrase before and after calibration. Inspect individual samples, replay or save both takes as WAV, print the report, or save a summary and a separate four-channel JSON recording. Opening the raw file replays all five segments through the detector. The recorder stops on disconnection. In free play, the studio shows the source, measured sample rate, two seconds of channel traces and interruption count. A stream fault cancels an active board trial and clears calibration. After reconnecting, verify the source and recalibrate before using the switch again.

### Run from a source checkout on Mac

For the standalone launcher, run `npm ci && npm run build` once from the project root, then `bash Start.command check`. The production build creates the distributable ZIP and SHA-256 file under `dist/kit`. During Vite development the guide links to the published archive.

Use Python 3.11 or 3.12. From a fresh checkout, run `bash bridge/mac.sh synthetic` in one terminal and `npm ci && npm run dev` in another. Visit `http://localhost:5173/#openbci` and choose **Connect bridge**. The launcher sets up the local Python environment automatically. Expect four varying traces and approximately 200 incoming frames per second. This checks the stream only. Stop it with Control+C.

For a supported serial dongle, run `bash bridge/mac.sh usb` and choose the matching port. For a compatible native Bluetooth board, run `bash bridge/mac.sh native`. Confirm **Ganglion · live** before calibration. Use battery power only and follow the board manufacturer's setup guide below.

To use the hosted studio, first verify the browser reports a secure HTTPS connection. Add `--studio` to the launcher command, e.g. `bash bridge/mac.sh synthetic --studio`. This replaces the local Vite origin list with the exact HTTPS origin `https://linked.davidtphung.com`. Only grant local network access to a site you trust. Any tab on an allowed origin can read the stream while the bridge runs. Close the bridge after use. With a security warning or blocked loopback connection, use local Vite instead.

Test the origin rules and 200 samples from the running synthetic bridge with `.venv/bin/python bridge/smoke.py` or `.venv/bin/python bridge/smoke.py --studio`, matching the launcher. Run `npx tsx tests/kit-browser.ts` with Vite for the fully simulated gesture and disconnect tests. No real user results are represented by the test signals.

### Manual install and signal checks

Use the web app locally on the same computer as the board. This is an experimental interface. Read the [OpenBCI Ganglion guide](https://docs.openbci.com/GettingStarted/Boards/GanglionGS/) and the [BrainFlow supported-board notes](https://brainflow.readthedocs.io/en/stable/SupportedBoards.html) for your exact board revision, power, switch positions, reference, bias and lead routing. Use battery power and intact approved surface electrodes. Never attach during charging. This code reads signals only.

1. First confirm the board and four traces in OpenBCI GUI. Quit the GUI before starting BrainFlow. On macOS inspect `ls /dev/cu.*` before and after plugging in the dongle. Match the new serial device. This bridge assumes the BrainFlow Ganglion Board ID 1 and the supported serial BLE dongle. Some dongle revisions use different drivers or require native BLE. Verify the model with OpenBCI.
2. With Python 3.11 or 3.12, run `python3 -m venv .venv` and `.venv/bin/python -m pip install -r bridge/requirements.txt`. Try `.venv/bin/python bridge/stream.py --synthetic` first. In a second terminal run `.venv/bin/python bridge/smoke.py`. Stop the synthetic process before connecting hardware.
3. Run `.venv/bin/python bridge/stream.py --port /dev/cu.YOUR_DONGLE`, substituting the device just identified. Optional `--native` selects Ganglion Native ID 46 instead of serial, subject to OS Bluetooth permission. `--address` is a BrainFlow BLE identifier if needed.
4. Choose **Signal settings → Ganglion**. The bridge listens only on loopback and accepts HTTP origins on `localhost` or `127.0.0.1` at Vite ports 5173 and 4173. If Vite selects another port, pass its exact trusted origin to the bridge, for example `--origin http://localhost:5174`. Every allowed origin can read the signal while the bridge runs. The client retries after disconnects and continues in Simulator. Use the local Vite app for hardware tests. No raw signal is uploaded to GitHub.
5. For a voluntary forearm contraction, follow the manufacturer's bipolar EMG placement diagram with the pair along the forearm muscle belly. For jaw EMG, use the recommended pair over the masseter instead. Choose one for CH1. For vertical blink EOG follow the manufacturer's diagram for CH2 on surrounding skin above and below one eye, away from eyelids. Follow their reference and bias instructions. Leave CH3/4 for additional observation. Do not place electrodes on broken skin. Do not proceed if placement or wiring is unclear.
6. Pick the mains frequency and the EMG channel. Enable the optional CH2 blink input only with EOG connected. Rest for five seconds and gently activate the chosen muscle for five seconds. The detector needs 1,000 valid frames per phase. It rejects weak separation, learns a midpoint threshold and waits for release. Test three distinct gestures and check for stray selections at rest. Select **Scan notes** for eight music pads or **Scan targets** for WebGrid. Switching channels, changing filters or losing the stream clears calibration. These simple EMG and EOG heuristics do not decode thoughts.

**Wire format.** The local bridge sends JSON arrays of `{t_ms,board,board_id,hz,packet,brainflow_ms,ch:[µV,µV,µV,µV]}` at ws://localhost:8765. BrainFlow’s synthetic input is resampled from 250 to 200 Hz. The recorder accepts only the Ganglion board IDs 1 and 46 at 200 Hz with valid sequence information. This project protocol has no authentication. Verify rate, units, channel mapping, firmware, signal quality and reconnection with physical hardware. A flat trace may indicate an occupied dongle, wrong port, weak contacts or the wrong board driver. Restart with synthetic input in the studio to isolate browser problems. No battery measurement is inferred from packet rate.

## Pinch to click

[Open camera settings](https://linked.davidtphung.com/#camera) and choose **Webcam**. Allow video, then choose **Finger + pinch** to aim with the index fingertip or **Head + pinch** to aim with the head. Keep one open hand in view, touch thumb to index briefly, and reopen. Test the counter before closing settings to play. The tracker holds the last open-hand aim while closing. Face clicks and automatic dwell are disabled in pinch modes. Lost tracking requires an open hand again. Overlapping fingers can appear closed from one camera angle. Check your position and lighting. Use **Stop camera** to release the camera.

See the [pinch design study](https://linked.davidtphung.com/case-study/#pinch). Video stays in memory. A saved studio trial can include derived positions, finger closure and click events.

## Data and privacy

Use **Export** for local JSON or PNG. Timed trials include raw four-channel samples. Free play stores selection snapshots. Avoid identifying information and share only with permission. A refresh clears the in-memory session. No patient measurements, performance benchmarks or validation studies are bundled.

Camera, board input and local file selection require a secure browser context such as HTTPS or localhost. Playback checks frame values, keeps only supported fields and accepts session files up to 64 MiB. The production site uses a Content Security Policy for local assets, browser audio and the loopback bridge. It sends no referring URL.

## Try a workflow

- [Make or play music](https://linked.davidtphung.com/#music). Choose **Listen to songs** to open a local playlist. Turn on Single-switch scan and press Enter when the desired action is highlighted. In Create mode, pick Glass, Pluck or Warm chord, press Record, choose eight notes and play the loop. Tap a step to replace it. Save WAV exports one pass and its release tail. Audio and playlists stay local.
- [Take the guided tour](https://linked.davidtphung.com/#atlas). The first five seconds introduce the task. The next five ten-second rounds each prompt A, E, C. The comparison opens at 55 seconds and remains available for reading. A stopped trial is discarded.
- [Compare feedback recipes](https://linked.davidtphung.com/#webgrid). Choose one grid size and keep it constant through all four conditions.
- To try playback without a recording, run `python3 analysis/synthetic.py` and choose the generated synthetic.json in Signal settings → Playback. The built-in playback stream is also synthetic.

## Four-channel simulation datasets

[Browse the complete release](https://github.com/davidtphung/BCI-HUD-UI/releases/tag/ganglion-lab-v1.1.1) for the two-page guide, simulated OpenBCI playback tests, both offline labs and the training data.

[Rehearse CH1–CH4](https://linked.davidtphung.com/channels/) · [Learn PyTorch](analysis/datasets/LEARN.md) · [Run the notebook in Colab](https://colab.research.google.com/github/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/Ganglion.ipynb) · [Turn the four channels into music](https://colab.research.google.com/github/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/Ganglion-Sound.ipynb)

Channel lab routes an isolated hold to each of four 200 Hz inputs. Compare raw µV and filtered RMS, simulate swapped leads or shared interference and inspect an OpenBCI GUI file locally. The 24-second playback test marks the four hold cues at 2, 8, 14 and 20 seconds. The recorder checks all four inputs together and uses one explicitly selected switch. The six-second check is unscored and does not calibrate the board.

The pinned NumPy archive contains five generated sessions and no participant data. With NumPy and PyTorch installed, run `python3 analysis/datasets/lesson.py` on a CPU. The optional `python3 analysis/datasets/openbci_io.py --sample` fetches and verifies OpenBCI’s eight-channel, 250 Hz Cyton example separately. Use `--file` with a private local path for a Ganglion file. Keep personal recordings out of cloud notebooks.

[Open the signal lab](https://linked.davidtphung.com/datasets/) or visit `/datasets/` in Vite. Five seeded sessions span all four switch channels, 50 and 60 Hz hum, weak gestures, unwanted activations and repeat presses. The offline Mac kit includes **Open Signal Lab.html**. No board or installation is required to replay these sessions.

Run `npm run datasets` after `npm ci` for two portable viewers, the offline teaching files, OpenBCI playback TXT, recorder and Spring Lab JSON, labeled CSV, synthetic bridge messages, invalid input fixtures and a Python validator. Find the ZIP and its extracted contents in `datasets-generated/`. Run `python3 analysis/datasets/run.py` to reproduce the detector results from the raw inputs. See the [data dictionary and run instructions](analysis/datasets/README.md) and [JSON Schema](analysis/datasets/schema.json).

Use `npm run test:datasets` with the site running and `TEST_URL` set to its origin. To check the single-file viewer with networking disabled, generate the bundle and run `OFFLINE_LAB="datasets-generated/Telepathy-Simulations/Open Signal Lab.html" npm run test:datasets`.

Run `npm run test:channels` for the channel walkthrough and file preview. Use `OFFLINE_CHANNELS="datasets-generated/Telepathy-Simulations/Open Channel Lab.html" npm run test:channels` for the standalone copy. With NumPy and PyTorch available, `python3 tests/check-lesson.py` checks the generated archive, pinned arrays, OpenBCI reader and exercise results. Edit the percent-format cells in `analysis/datasets/lesson.py` or `analysis/datasets/sound.py`, then run `python3 scripts/notebook.py` to regenerate both notebooks.

## Portfolio and study materials

[Case study](docs/case-study.md) · [Preview the Figma screens](https://linked.davidtphung.com/preview/?file=studio) · [Design, personas and journeys](docs/design/README.md) · [Iterations](docs/iterations/README.md) · [Daily Life briefs](docs/briefs/README.md) · [Study kit](docs/study/README.md) · [Analysis notebook](analysis/session.ipynb) · [60-second script](docs/demo.md) · [Interview notes](docs/interview.md) · [Assumptions](docs/assumptions.md)

## Browser tests and deployment

After `npm run build`, run `python3 tests/check-mac-kit.py` to verify the archive contents, launcher permissions and checksum. Serve the production build with `npm run preview`. In a second terminal run `npm run test:mac-kit` to verify entry points, commands, the PDF and the downloaded ZIP against the build. Use `TEST_URL` if your URL differs from `http://127.0.0.1:4173/`. Stop the preview before running the kit. From an extracted kit, run `bash Start.command practice --no-browser`, then run `LOCAL_KIT=1 npm run test:mac-kit` in the checkout to verify the packaged UI and synthetic bridge.

Run `npm run test:kit-experience` for the switch, simulated calibration, editor, WAV and offline diagnostic checks alone. Use `npm run test:signal-check` and `npm run test:stream-guard` to exercise rehearsal, mocked stream faults and recovery. To regenerate the one-page PDF, use `npm run kit:guide` with Playwright Chromium. `CHROMIUM_PATH` can point to an existing Chromium executable.

With the app running, use `npm run test:recorder` for the full mocked bridge and practice flows and `npm run test:camera` for the local face and hand models. See [recorder checks](docs/study/ganglion.md#check-the-implementation) for options.

With Vite running on port 5173, run `npx playwright install chromium` once or set CHROMIUM_PATH to an existing compatible browser executable. Run `npm run test:browser`. TEST_URL can select a production build. Set TEST_BRIDGE=1 only while the synthetic Python bridge is active. Playwright uses a fake camera for the model initialization check. The suite exercises real browser downloads, a WAV round trip, scanning, navigation and a 20-second trial. It does not measure physical device latency.

Run `./deploy.sh` only when intentionally publishing to the configured origin. It builds the app, stages dist with an isolated Git index and fast-forwards gh-pages without changing the source checkout. The Pages source is the root of gh-pages. Vite copies the project domain from `public/CNAME` into the root of the Pages build. GitHub stores the editable project on claw.

### GitHub Pages and GoDaddy

The project uses `linked.davidtphung.com`. The published `CNAME` file contains this hostname. The DNS record in the `davidtphung.com` zone points to the GitHub Pages account host.

| Type | Name | Value | TTL |
| --- | --- | --- | --- |
| CNAME | `linked` | `davidtphung.github.io` | 1 hour |

Leave the apex, www and sere records alone. Check that `dig +short linked.davidtphung.com CNAME` returns `davidtphung.github.io.` and that GitHub approves the certificate. Enable **Enforce HTTPS** in [GitHub Pages settings](https://github.com/davidtphung/BCI-HUD-UI/settings/pages) once available and verify both the home page and `/#music`.

On the published domain, a CSP-authorized script in the document head immediately upgrades HTTP links to HTTPS, preserving the path, query and fragment. This requires a working certificate. The initial HTTP response remains unprotected until the server redirects it. Enable **Enforce HTTPS** on Pages or **SSL/TLS → Edge Certificates → Always Use HTTPS** if Cloudflare proxies the host. Other insecure preview hosts retain simulator-only mode. Run `npm run build` and `npm run test:pages` for an offline browser test of both paths. Check the deployed certificate separately.
