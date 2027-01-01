# Telepathy Studio · Ganglion on Mac

Use the **four-channel OpenBCI Ganglion** from your EXG Experiment Bundle. This independent research prototype reads surface muscle activity to play four voices or operate a switch. It has no diagnostic or treatment function. The software check uses generated data and does not establish that a physical board, electrodes or Bluetooth work.

## Play four voices and train on Mac

1. Open [Electrode setup](https://linked.davidtphung.com/live/#setup) to preview the map before powering the board. Use battery power only. Disconnect electrodes before charging. For [four-muscle EMG](https://github.com/OpenBCI/Documentation/blob/e168ecdce018c1d2ce7a4fa0c545c8def4776eec/website/docs/GettingStarted/Biosensing-Setups/02-EMG-Setup.md#obtain-emg-data-with-openbci-ganglion-board), set the four switches up and use nine leads and nine electrodes. Each muscle gets a pair on the same numbered +/− inputs. The ninth electrode uses the shared bottom D_G pin. Check all four inputs separately in OpenBCI GUI and quit the GUI.

2. From the extracted kit folder run `bash Start.command check`, then `bash Start.command usb --music` for the BLED112 or `bash Start.command native --music` for compatible built-in Bluetooth. Or choose **6** from the launcher. Keep Terminal open.
3. Use the [local setup tab](http://127.0.0.1:4173/live/?source=ganglion#setup) on the same Mac. Connect the Ganglion there and select the local line frequency (50 or 60 Hz). Keep the tab visible. Run one six-second check for each channel. Rest for two seconds, gently activate only the prompted muscle for two seconds, then release for two seconds. Stop if uncomfortable. If the wrong trace rises or a channel stays flat, recheck the leads before retrying. These checks measure how distinct the signals are. They cannot confirm the physical placement.
4. Continue in the same tab after checking all four channels. The calibration carries over to the instrument. Enable sound at low volume and try a single note before playing chords. Escape stops and mutes. Repeat the checks after changing leads or reconnecting. The instrument also has a separate 15-second calibration option.

Choose **Free play** for music, or **Single notes** or **With chords** to collect training cues. Review missed trials and save the private signal JSON. Use the command under your take in a second Terminal in the kit folder. `bash Train.command "take.json"` trains on a complete guided take. Use `--prepare-only` to prepare unlabeled signals and `--practice` for generated takes. No signal upload is needed. Save before closing the tab and press Control+C in the first Terminal to release the board.

## Try the samples first

Double-click **Open Channel Lab.html** and choose **Play all 4 channels**. Each simulated channel rises and releases in sequence. To hear each one, lower the volume and turn on **Sound** below the traces. CH1 through CH4 play C4, E4, G4 and C5. The sound uses synthetic inputs only. Choose **Save four-channel test** for a 24-second synthetic file that you can select in OpenBCI GUI Playback. Markers 1–4 identify each hold cue. The simulations run offline. Navigation and lesson links in these standalone files open the web.

For the local version, start the launcher in mode 2, 3, 4 or 6 and open the Channel lab address printed in Terminal. It can inspect a four-channel 200 Hz GUI text recording locally. CH1 on the board corresponds to EXG Channel 0 in the GUI text file. CH4 corresponds to EXG Channel 3.

The recorder’s six-second check shows the rest, hold and release levels on all four inputs. Only the selected channel drives the switch. Start with one differential pair and the shared driven ground. For EMG, follow [the board instructions](https://github.com/OpenBCI/Documentation/blob/e168ecdce018c1d2ce7a4fa0c545c8def4776eec/website/docs/GettingStarted/Biosensing-Setups/02-EMG-Setup.md#obtain-emg-data-with-openbci-ganglion-board). Use battery power and disconnect all electrodes before charging.

Double-click **Open Signal Lab.html** in the extracted Mac kit. The five synthetic sessions run entirely in the browser with no installation, Bluetooth or board. Select **Quiet gestures** and **Play**, then jump to **After · music** to hear the detected notes. Use **Data & formats** to inspect individual exports. You can also [open the signal lab online](https://linked.davidtphung.com/datasets/).

## Launch

1. For a session, install Python 3.11 or 3.12 if needed. With Homebrew you can run `brew install python@3.12`. Reopen Terminal afterwards. The menu and basic diagnostic instructions also work without Python.
2. **Mac ZIP** — extract the whole folder in Downloads. It includes a built studio, so you can skip Node and Git. **Source checkout** — from a checkout that includes `Start.command`, use Node 22.12+ and run `npm ci && npm run build` once. Run the launcher from the project root.
3. In Terminal, change to the folder containing `Start.command`. If you unpacked the ZIP in Downloads, these are the two commands.

```sh
cd "$HOME/Downloads/Telepathy-Ganglion-Mac" &&
bash Start.command
```

If the path differs, type `cd ` with a trailing space, drag the extracted folder into Terminal, then press Return. The first run of modes 1–4 and 6 downloads packages from PyPI into an isolated .venv in that folder. Keep the extracted files together. Launch only a copy you trust. No administrator access or firmware update is required.

| Choose | What happens |
| --- | --- |
| **1 · Software check** | Confirms BrainFlow profiles and checks 400 synthetic samples through the local WebSocket. Opens no Bluetooth device. Exits on completion. |
| **2 · Rehearse** | Starts a synthetic bridge. In the studio choose **Connect bridge** to see four traces. In the recorder use **Practice** with Space or touch. It rejects the synthetic bridge for a hardware session. |
| **3 · Ganglion USB** | For the Ganglion BLED112 receiver. Select the matching serial port, then confirm before opening a board. |
| **4 · Ganglion native** | Uses built-in Bluetooth on a compatible Mac. Only grant Bluetooth permission to a trusted terminal. The BLED112 path is OpenBCI’s documented starting point. |
| **5 · Setup diagnostics** | Checks the local setup offline. It opens no board, sends no data and installs nothing. See below for the meaning of each result. |
| **6 · Ganglion Live** | Select a receiver to open the nine-electrode map, test all four inputs, then play music and collect training examples. The equivalent commands use USB or native with `--music`. |

To restart, run `bash Start.command` again. Direct modes are `check`, `practice`, `usb`, `native` and `doctor`, for example `bash Start.command usb`. Add `--no-browser` to leave browser navigation to you. Press Return at the menu for the software check or Q to quit. No hardware session starts without a confirmation.

## Check setup offline

In the extracted folder, run `bash Start.command doctor` or choose **5** in the menu. It does not start the studio or bridge. You can run it before the first installation and again after any setup change.

- **Files** checks the studio, recorder and guide pages and the scripts and styles they reference. Extract the whole ZIP again if any are missing.
- **Python and packages** checks for a supported interpreter and local package files. `install` is expected on a fresh copy. Run `bash Start.command check` with internet to install or update packages and exercise BrainFlow. If a damaged environment persists, extract a fresh copy in a writable folder.
- **Ports** checks whether the studio and bridge could bind locally to 4173 and 8765. A running kit already uses these ports. Stop it with Control+C before starting another copy.
- **Serial** counts candidate serial ports by name without opening them. A count of zero is normal without a USB receiver. Other USB devices may appear in the count. Confirm your BLED112 in OpenBCI GUI before selecting a port.

An `unknown` result means a check could not run. For step-by-step help, paste only the final line into the [setup guide](https://linked.davidtphung.com/kit/#diagnostics). The browser reads it locally. Look for the line beginning with `Ganglion kit |`. It omits device IDs, usernames, paths and signal values. The report does not measure electrode contact or pair the board. Run the software check before a real take.

## First real take

- Read the [Ganglion instructions](https://docs.openbci.com/GettingStarted/Boards/GanglionGS/) and verify your exact board revision and accessories. Use battery power only. Disconnect electrodes before charging. Stop for discomfort or uncertainty about the wiring. Use appropriate consent before connecting or saving data.
- Follow the [Ganglion section of the EMG guide](https://github.com/OpenBCI/Documentation/blob/master/website/docs/GettingStarted/Biosensing-Setups/02-EMG-Setup.md#obtain-emg-data-with-openbci-ganglion-board). Start with one comfortable forearm action. In that example, CH1 uses the channel 1 pair and a separate D_G reference. In the [combined EXG example](https://github.com/OpenBCI/Documentation/blob/master/website/docs/GettingStarted/Biosensing-Setups/04-ExG-Setup.md#exg-measurement-with-ganglion-boards), EMG uses CH4. Follow one setup, including the switch positions for that setup.
- For the BLED112, run `ls /dev/cu.*` before and after plugging it in. Note the new device. In [OpenBCI GUI](https://github.com/OpenBCI/OpenBCI_GUI/releases), choose Ganglion (live), the BLED112 transport and your board ID. Confirm your chosen muscle signal changes with a gentle flex and release. Quit the GUI before using BrainFlow.
- Keep only your intended Ganglion on nearby. BrainFlow can automatically select a discoverable board. Start mode 3 or 4. Four hundred samples are checked in memory. No file is written from those samples. A transport pass does not assess electrode quality. A flat unused channel may be expected. Check the selected channel in the GUI if it is flat.
- Choose **Connect Ganglion** in [the local recorder](http://127.0.0.1:4173/recorder/). Choose the verified muscle channel and the local mains setting. Leave this tab visible. You can first run the six-second signal check. Rest, activate gently and release for two seconds each. It neither records a take nor changes your threshold. Complete eight selection cues, compose a short phrase, calibrate with five seconds of rest and five seconds of gentle activation, then repeat both tasks. Rest as needed between tasks. Fatigue ratings are optional.
- Review the two recordings, play the phrases and inspect the signal at both thresholds. If desired, save the raw recording before opening the summary in the case study. Session JSON can contain sensitive four-channel signals. Keep it private. Reloading the page clears the in-memory recording.
- To play freely, open [the local studio](http://127.0.0.1:4173/#openbci) after ending the recording. Choose **Connect bridge**, confirm **Ganglion · live**, select the same EMG channel and calibrate there. Choose **Scan notes**. The studio and recorder have separate calibrations.
- Press **Control+C** in Terminal to close the bridge and release the board. Closing the browser tab alone leaves the bridge running.

## If something does not connect

- **No serial port** — verify the BLED112 and your USB adapter. Select only the newly added /dev/cu.* port. Do not choose a Bluetooth system entry, an unrelated serial device or /dev/tty.*.
- **Board busy or not found** — quit the GUI and other acquisition programs. Check the battery and receiver. The blue LED normally blinks while disconnected and becomes steady when paired. Keep the receiver close.
- **Port in use** — stop any previously started bridge or preview yourself. The launcher never kills another process. Keep ports 4173 and 8765 free.
- **Page does not open** — wait for the PASS line, then use the exact http://127.0.0.1:4173/ address printed in Terminal on the same Mac. The published site and localhost aliases are intentionally excluded by the standalone launcher. Do not start a second bridge from the in-app setup instructions.
- **Python environment error** — extract a fresh copy of the kit in a writable folder. Start there with a supported Python version. Keep certificate validation enabled. The first installation needs access to PyPI.
- **Stream interruption** — incomplete sessions have no paired result. Recheck the signal and start again. Do not strain to raise a low signal.

## Sources and privacy

[Telepathy Studio source](https://github.com/davidtphung/BCI-HUD-UI) · [Session protocol](https://github.com/davidtphung/BCI-HUD-UI/blob/claw/docs/study/ganglion.md) · [OpenBCI GUI source](https://github.com/OpenBCI/OpenBCI_GUI) · [OpenBCI docs](https://github.com/OpenBCI/Documentation) · [BrainFlow 5.19.0](https://github.com/brainflow-dev/brainflow/tree/5.19.0)

The local launcher serves the packaged studio at 127.0.0.1:4173. Its WebSocket receiver binds to 127.0.0.1:8765 and only accepts that browser origin. Origin filtering cannot authenticate other local programs. Use a trusted Mac. The launcher does not upload signals. External documentation and portfolio links open the web. The included code is readable and the local checks can be repeated with `.venv/bin/python -m unittest discover -s bridge` after installation, with both ports free.
