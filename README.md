# Telepathy Studio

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
