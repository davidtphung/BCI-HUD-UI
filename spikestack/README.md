# SpikeStack

**David T Phung · NLT143 RESEARCH** · [Live benchmarks](https://linked.davidtphung.com/spikestack/#live) · [Engineering bench](https://linked.davidtphung.com/spikestack/#bench) · [Label audit](https://linked.davidtphung.com/spikestack/#labels) · [Technical report](docs/engineering.md)

Can you explain why a cursor missed its target? Start with the sampled voltage codes. Identify a trough, inspect the bytes that carry it, then see what a reviewer and a decoder can recover. SpikeStack is an independent BCI engineering project. The embedded path runs on a host. No implant, human participant, proprietary data or Neuralink affiliation is involved.

## Try the new benchmarks

Start with [Live](https://linked.davidtphung.com/spikestack/). Select **Event features** and then **Unit counts**. The default simulated link delivers 150 and 363 of 384 frames respectively. It uses a 32 kbit/s FIFO and a 45 ms deadline. Select **Adaptive** to see the cost of switching formats based on the previous window. **Run local benchmark** measures checksum processing in your browser. **Export run** saves packet outcomes, settings and any browser timing locally. No device telemetry is collected.

| Experiment | Evidence and limits |
| --- | --- |
| [Wireless](https://linked.davidtphung.com/spikestack/#live) | [Read the five-seed analysis](wireless/README.md). Simulated delays and erasures, measured browser speed. The comparison holds upstream sorter assignments fixed. |
| [Blind review](https://linked.davidtphung.com/spikestack/#review) | Inspect 80 simulated trials without answer keys or model predictions in the panel. [Score an export offline](studies/README.md). No human reviewer outcomes have been collected. |
| [Adaptation](https://linked.davidtphung.com/spikestack/#stress) | Compare four feedback rules with unit loss, delayed feedback or both. [Ten held-out simulations](studies/results.json) support this comparison. |
| [Recordings](https://linked.davidtphung.com/spikestack/#datasets) | [Second animal session and independent simulator](extension/README.md). Aggregate results only. A [follow-up on weak spikes](calibration/README.md) rejected both replacements. |
| [Run log](https://linked.davidtphung.com/spikestack/#runs) | [Host and board checks](instrument/README.md) and [daily receipt](results/pulse-0001.json). Source and regression receipts are dated snapshots. Board power and target cycles remain unmeasured. |

## A one-minute tour

1. **[Break a packet](https://linked.davidtphung.com/spikestack/#bench).** Switch from 8 to 1,024 channels. Compare packed bandwidth to a hypothetical 1 Mbit/s link. Flip a bit in a simulated 15 ms frame and inspect the checksum rejection. Restore it.
2. **[Inspect a detection](https://linked.davidtphung.com/spikestack/#signals).** Select an event. Compare the six features with the filtered trace. Switch to the raster and hide rejected detections. Channel 8 is deliberately noisy.
3. **[Challenge a label](https://linked.davidtphung.com/spikestack/#labels).** Choose trial 2. Compare the cue and held-out forecast, mark the trial uncertain and export the decision before revealing the simulator's answer. The export preserves the original cue, zero-based trial index, session digest and prior truth exposure in this tab. Decisions live in memory until reload. They never change the benchmark.
4. **[Test a different data source](https://linked.davidtphung.com/spikestack/#decode).** Inspect one macaque reach and compare seven predictors. Recorded counts enter after spike sorting. These data cannot validate raw detection.
5. **[Watch feedback](https://linked.davidtphung.com/spikestack/#cursor).** Compare frozen and adapting controllers on the same simulated target. The plot beside them shows a separate reference trajectory.

## Engineering evidence

| Work | Inspect | What changed the design |
| --- | --- | --- |
| Embedded C11 | [Streaming state](firmware/stream.h) · [Host measurements](firmware/README.md) | A trough needs future samples. Delay emission, bound buffering and test backpressure across bin boundaries. |
| Data structures | [SSK2](docs/transport.md) · [Record proposal](record/README.md) | A receiver counting every archived detection would silently reintroduce rejected events. Send one decision bit per detection. |
| Signal processing | [Generator](sim.py) · [Sorter](sorter.py) · [Controls](control.py) | Scoring only detected events hides misses. Preserve injected truth in a separate scoring path. |
| Interaction design | [Viewer](viewer/app.js) · [Browser tests](viewer/check.py) | An error could belong to either the cue or the model. Support uncertainty and reversible review with explicit exposure to truth. |
| Model evaluation | [CPU comparison](public/README.md) · [Frozen scores](results/maze.json) | Reuse a known split transparently, perturb future samples and include a mismatched-reach control. |
| Operations | [Source review](docs/sources.md) · [Weekly regression](watch/README.md) · [Project memory](PROJECT_MEMORY.md) | Keep source revisions and timing variability separate. A failed deterministic replay halts the next cycle. |

**SIMULATED** · Five seeds, eight channels, 16 synthetic units, zero participants. Screening raised mean precision from 60.85% to 99.97% and reduced recall from 93.51% to 81.64%. Online sorting assigned 99.41% of matched events correctly. Counting all 19,317 held injections across seeds, 15,678 were correctly recovered. Mean per-seed recovery was **81.16%**. This test deliberately uses two distinguishable templates and large cue errors. [Protocol](docs/plan.md) · [Results](results/synthetic.json)

**MEASURED and PREDICTED** · [MC_Maze_Large via CATNIP](public/data/NOTICE.md), one rhesus macaque. The count transformer scored **0.655 R²** on 249 workshop validation reaches, compared with 0.514 for ridge. Its prepared CPU step also took about 203 µs versus 1.38 µs for ridge. These are retrospective validation scores on a known split. No clinical conclusion, human intent inference or official hidden test score follows.

## Run locally

Run from this directory on Linux. The core build uses a C11 compiler, GNU Make, Python 3.12 and NumPy. The source includes the two small, credited workshop packets. The demo can be built offline once dependencies are present.

~~~sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install numpy==2.3.5
make test
make demo
python3 -m http.server 8765 --bind 127.0.0.1 --directory build
~~~

Open [the local bench](http://127.0.0.1:8765/SpikeStack.html#bench). The self-contained HTML embeds a short excerpt. The full simulated session and wire stream stay in `build/`. Reruns write local metrics to `build/synthetic.json`. The page uses reviewed scores in `results/` and checks the regenerated raw and transport hashes before rendering. Never serve your working directory or private recordings publicly.

| Optional command | Requirements and purpose |
| --- | --- |
| `make lab-test` | Node 22+ and the core build tools. Test the instrument, link, blind scorer, stress study, new recording metrics, calibration controls and daily replay. |
| `make sanitize profile` | GCC with AddressSanitizer and UndefinedBehaviorSanitizer. Run the malformed-input stress test and measure a separate 1,024-channel fixture. |
| `make browser video` | Python Playwright 1.62, Chromium and FFmpeg with libx264. Exercise ten views at three widths, then record a captioned walkthrough. Run `make demo` first after editing the viewer. |
| `make record` | Install [export dependencies](record/requirements.txt). Export or check NWB, columnar Zarr and a BIDS-style events pair. Preserve an existing export. The proposed record is outside the approved schema. |
| `make public-test public-benchmark` | PyTorch 2.10 CPU plus NumPy. Fit the public predictors offline and save `build/maze.json`. |
| `python3 -IB watch/review.py` | Inspect the plan without network requests. Scheduled metadata checks need an explicit store and a running machine. |

See [daily replay](watch/PULSE.md), [weekly monitoring](watch/README.md) and [CI recipe](watch/CI.md). A static page shows the most recently published receipts. It cannot guarantee worker uptime.

Use `make PYTHON=/path/to/python …` for an optional environment. The [source ledger](docs/sources.json) and [dataset notices](public/data/NOTICE.md) distinguish software, model and data rights. Preserve the notices when using the public derivative. No trained third-party weights are bundled.
