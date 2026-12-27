# Ganglion session recorder

[Record a session](https://linked.davidtphung.com/recorder/) · [Compare takes in the case study](https://linked.davidtphung.com/case-study/#session) · [Camera pinch study](https://linked.davidtphung.com/case-study/#pinch)

**Question for the player** — With a calibrated muscle switch, do more of your intended selections register, how much effort does it take, and does the phrase sound like what you meant to play?

This is a voluntary, nonclinical self-test. The switch measures muscle activity (surface EMG). Ask before connecting, recording or keeping results. Avoid collecting names, diagnoses or other identifiers. Agree on a stop signal if someone helps with setup. Give the player time to rest and control over which files to keep.

## First run on macOS

1. Read the [OpenBCI Ganglion setup instructions](https://docs.openbci.com/GettingStarted/Boards/GanglionGS/) and [BrainFlow board notes](https://brainflow.readthedocs.io/en/stable/SupportedBoards.html). Follow the manufacturer’s guidance for your exact revision, leads, electrodes, reference and bias. Use battery power. Disconnect electrodes before charging. Stop for discomfort, uncertain wiring or an unstable signal.
2. Check the four traces in OpenBCI GUI. Identify the channel that responds to a comfortable, voluntary muscle contraction. Quit the GUI so it releases the board.
3. Follow the [Mac connection kit guide](https://linked.davidtphung.com/kit/). Keep the launcher running and use the local recorder it opens. If you already have a source checkout, you can use the commands below instead.
4. Select **Connect Ganglion**. Check the raw traces and measured rate. Select the muscle channel and your local power frequency. Ask the player whether to play notes during recording. The source, channel and filter stay the same across both rounds.

### From a source checkout

Use a current checkout of the `claw` branch. The recorder checks metadata that older bridges omit. Use Python 3.11 or 3.12. The Mac launcher installs the required packages in `.venv`. With a supported serial dongle, compare `ls /dev/cu.*` before and after plugging it in and select the new port. For a compatible native BLE setup, grant Terminal Bluetooth access when prompted.

Choose **one** browser origin and transport from the table. Keep the terminal running. For local development, first run `npm ci && npm run dev` with Node 22.12+ in a separate terminal in the project directory.

| Browser | Serial BLE dongle | Compatible native BLE |
| --- | --- | --- |
| [Local Vite](http://localhost:5173/recorder/) | `bash bridge/mac.sh usb` | `bash bridge/mac.sh native` |
| [Published HTTPS](https://linked.davidtphung.com/recorder/) | `bash bridge/mac.sh usb --studio` | `bash bridge/mac.sh native --studio` |

The bridge binds to loopback. The hosted option replaces the Vite origin list with the exact HTTPS site. Any tab on the allowed origin or a local process with access to the port may be able to read the stream. Only grant local network access on a trusted computer. If you see a certificate warning or your browser blocks the connection, use the local row. Stop the bridge with Control+C when finished.

**To rehearse without the board**, choose **Practice** and use Space or the on-screen switch. Practice runs use generated waveforms. **Preview simulated results** runs a fixed example with one extra rest click after calibration. The separate BrainFlow synthetic board can test the [studio connection](https://linked.davidtphung.com/#openbci) and is rejected by the recorder.

## Optional six-second signal check

[Rehearse each input in Channel lab](https://linked.davidtphung.com/channels/). The labels CH1 through CH4 correspond to EXG Channel 0 through 3 in OpenBCI GUI text exports. The Channel lab link to the recorder sets only the channel number and local mains frequency. It never starts a connection, provides consent or supplies a threshold.

For a quick rehearsal, open the [signal check](https://linked.davidtphung.com/recorder/#signal-check) and choose **Try with Practice**. This generates a simulated signal locally. With a connected board, ask permission first, then choose **Start signal check** in the recorder beside your live traces. Only the selected channel drives the check.

1. **Rest** for two seconds with the switch up.
2. **Hold** for two seconds. In Practice, hold Space or press and hold the on-screen switch. With the board, make one gentle contraction. Stop if uncomfortable.
3. **Release** for two seconds. Let go and relax.

Each value is the median of fifteen filtered 100 ms RMS windows in µV. The first half second of each phase allows time to respond. A clear increase requires a hold above 1.5 times rest plus 1 µV. Release should fall below the midpoint of rest and hold. If the levels stay close together or remain elevated, rest, verify the selected channel and retry without straining. This quick comparison cannot distinguish a voluntary gesture from noise.

**Compare all four channels** shows the same three phases for every input. A raw range under 0.1 µV across the six seconds is marked flat. The selected channel must also remain live throughout the check. Another channel may rise from movement, pickup or a misplaced lead. Inspect the setup first. The recorder never assigns a switch automatically.

**Stop check** discards an attempt. Changing the source, channel or power frequency, hiding the tab, losing signal or starting a session clears the check. These readings stay out of recordings and exports. They never change the fixed 40 µV starting threshold or replace the longer calibration. You can skip the check or continue after a weak result.

## Run both takes

Agree to local recording and select **Start session** or **Start practice**. The five timed segments total 71.2 seconds, including two seconds of unscored lead-in each. Keep this tab visible. Rest as long as needed between segments. Stop and clear at any point.

| Segment | Instructions | Scored time |
| --- | --- | --- |
| Before · cues | Rate fatigue if desired. Gently activate once for each Select, release and stay quiet on Rest. Keep the effort comfortable even if a gesture is missed. | 8 × 1.6 s |
| Before · music | Make a phrase as the scanner cycles C, E, G and high C four times. Skip notes to leave rests. Rate fatigue again. | 16 × 0.8 s |
| Calibration | Relax for five seconds. Hold a gentle activation for the next five seconds, then release. Rest or stop if this is difficult. | 10 s |
| After · cues | Rate fatigue again. Repeat the same cue sequence with the measured threshold. | 8 × 1.6 s |
| After · music | Use the same scan timing. Rate fatigue one last time, then compare and play both takes. | 16 × 0.8 s |

The automatic threshold starts at 40 µV RMS. During calibration the detector skips the first 500 ms of each phase to let the gesture settle. The active mean must exceed 1.5 times the resting mean plus 1 µV. The new threshold sits halfway between these means. A weak attempt earns no score. Its means are kept in the raw export and the player can retry. No failed attempt is merged with a successful calibration.

### Read the report

- **Accuracy** counts the fraction of eight cues with exactly the requested number of clicks. Six select cues require one and two rest cues require zero. A target hit includes a select cue with at least one click. Additional clicks and all rest clicks count as extras. A completely quiet run scores two correct rests out of eight. The change column uses percentage points for accuracy.
- **Median response** is the median of first-click offsets on hit cues. It includes filter delay and uses the 5 ms sample clock. The raw file also includes approximate browser cue timings. Neither clock measures actual display or nerve latency.
- **Fatigue** uses optional ratings from 0 (none) to 10 (extreme). A round’s change equals end minus start. Compare those changes across rounds. A skipped rating stays missing. The app never infers fatigue from EMG.
- **Music** counts occupied steps, distinct pitches, bars with notes and repeat presses. Only the first click per step records a note. Replay is quantized to the scan grid. The two WAV files are synthesized phrases. They contain no microphone audio.

Ask which sounds were intended, where the switch felt tiring, and which version the player wants to use again. The order is fixed. Practice, recovery, expectation and the player’s creative choices can all affect the comparison. One run cannot establish a treatment effect or the quality of someone’s music.

## Inspect, save or clear

During recording, the app consumes the first four BrainFlow EXG channels at 200 Hz. One selected channel goes through the studio’s notch and band-pass filters followed by a 20-sample RMS window. A rising threshold crossing needs a release and a 350 ms minimum interval before the next click. Each segment resets the filters and uses its lead-in to settle them.

Use **Inspect the recorded signal** to step through each segment with the arrow keys, or jump between detected clicks. The dashed line is the switch threshold. In calibration it is the threshold learned at the end.

With a cue or music segment selected, switch between **Recorded** and **Replay**. Replay feeds the exact same input through the other threshold. Both plots share a vertical scale and preserve the selected sample. This isolates the detector’s effect on those recorded movements. The player might make different movements in response to different feedback. Only the original takes contribute to the session report and fatigue results.

- **Summary JSON** contains the source label, protocol, settings, rest and activation means, switch times, optional ratings and derived scores. It omits sample arrays. The case study recomputes the comparison from the saved events. Imported labels are self-reported by the file.
- **Raw recording** also contains five segments, 14,240 samples, including the unscored countdowns, and any rejected calibration means. Times are relative. Each sample includes four channels in µV, selected-channel RMS, the click flag, bridge sample time and arrival time. The real bridge adds the board ID, BLE packet number and relative BrainFlow timestamp. Adjacent samples can legitimately share a packet number and timestamp. Each segment’s `displayCues` records zero-based cue index, task time on the sample clock and approximate elapsed browser time from starting that segment, including the countdown. The file omits the pauses between segments as samples.
- Opening a complete raw file in the recorder recomputes the waveform, calibration and event times. Inconsistent events, gaps, partial recordings and files larger than 12 MiB are rejected. Replay checks consistency. It cannot authenticate a board, file, electrode placement or identity.
- **View in case study** passes a summary within this tab. Save any raw file you want to keep first. The one-use handoff in session storage expires after one minute and is removed when read. The standalone case study returns to the simulated example on clearing. No recording, ratings or video are sent to GitHub.
- If the source changes, a packet gap is detected, the channel goes flat, the page is hidden mid-task, or the stream stalls, the recording stops without a paired result. You can save the incomplete capture for troubleshooting. Restart from the first round. A page reload clears the in-memory recording.

Protect exported files as sensitive data. Keep them out of version control. Print only with permission.

## Check the implementation

Run `npm test` for the detector, gesture and file checks. With Vite running and Playwright Chromium installed, run `npx tsx tests/signal-check-browser.ts` for the optional rehearsal and `npm run test:recorder` for both a mocked WebSocket and a mobile-sized keyboard rehearsal. The tests exercise the real browser UI and signal processing with generated samples only. Run `npm run test:camera` for local MediaPipe model loading, switching and camera shutdown. Set `CAMERA_Y4M` to an absolute path to a compatible local YUV4MPEG2 hand clip for an additional landmark check. These tests do not validate physical-device performance.
