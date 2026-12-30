# SpikeStack · What must survive compression?

**Dropping unreliable detections raised precision to 99.97% while recall fell to 81.64%.** In the screened stream the online sorter identified 99.41% of matched spikes correctly. Include the missed spikes and that figure falls to 81.16%. Which denominator matters depends on the failure a researcher needs to catch.

This report separates three experiments. **SIMULATED** sessions supply known spikes, deliberately corrupted cues and a cursor task with zero participants. **MEASURED** host timings describe software on a computer. A separate **MEASURED, processed** dataset supplies spike counts and hand velocity for one rhesus macaque. Decoder outputs are **PREDICTED** in each setting. SpikeStack is an independent engineering exercise. No clinical data, proprietary implant signals, device endorsement or inference of private intent is involved.

[Protocol](plan.md) · [Source review](sources.md) · [Synthetic runs](../results/synthetic.json) · [Public comparison](../public/README.md) · [Firmware profile](../firmware/README.md)

## 1. Start with a link budget

At the design point of 1,024 channels × 20,000 samples/s × 10 bits, a raw stream requires **204.8 Mbit/s**. Every 15 ms yields 307,200 channel-samples. A hypothetical 1 Mbit/s application link carries 1,875 bytes per interval, requiring at least 204.8× compression before any additional overhead. Actual Bluetooth throughput is unmeasured.

| Representation | Bytes per 15 ms at the design point | What survives |
| --- | ---: | --- |
| Raw packed samples | 384,000 | Quantized waveform and timing. Clipping is irreversible. |
| Host int16 samples | 614,400 | Same ten useful bits, easier arithmetic. |
| SSK2, example of 512 events | 4,174–5,198 | Sample, channel, three amplitudes, three relative times, one screening bit per event. |
| Unsigned 8-bit channel counts | 1,024 before framing | Per-channel rate. Unit identity and within-bin timing disappear. |
| Unsigned 8-bit counts for two units per channel | 2,048 before framing | Estimated unit identity survives. Clustering errors are baked in. |
| Example 24-component float32 state | 96 before framing | A task-dependent summary. This transport option remains untested. |

The [packet codec](../packets.py) charges 14 bytes once per stream and 14 bytes for every frame, including empty ones. Events use 1–3 bytes for a positive delta of the within-bin sample/channel index, six bytes for amplitudes and one byte for both flank times. The trough offset is always zero. SSK2 adds the keep bits rounded up to whole bytes per frame. At 512 events even the lower bound exceeds the example link capacity. Frame sequence, length and CRC checks expose truncation, corruption and reordering. CRC does not authenticate a sender.

**Observed on the eight-channel simulation**, the full screened event transport averaged 158,665 bytes over 32.64 s, **41.14 ± 0.20×** compression relative to packed input and 38.89 kbit/s. The keep bits cost an average 2,593 bytes per session. The benchmark checks exact recovery of features and screening decisions. Reconstructing discarded waveform samples is impossible. The rate depends on event load and channel count. It cannot establish link feasibility at 1,024 channels.

## 2. Follow a trough through the system

The [C11 front end](../firmware/stream.h) updates a Q8 baseline with gain 1/16. A negative excursion at least 35 ADC counts deep must be the earliest local minimum within ±8 samples, with 24 samples of blanking after the previous detection. A 32-sample circular history supplies the pre-peak, trough and rebound. The event timestamp is the trough. Its final feature arrives 12 scans later. Eight-scan DMA-style blocks yield **0.60–0.95 ms** of data dependency. Closing each bin at precisely 15 ms would discard some still-pending troughs. Hold the frame until their full windows are observable.

The fixed state and two input buffers occupy **139,288 bytes** on the profiled ABI, excluding code, stack and host I/O. On the separate 1,024-lane fixture, 32 timed bins yielded 1.65 ms median, 4.40 ms p95 and 9.61 ms maximum for fused validation, filtering, detection and draining. This excludes screening, transport and decoding. [Stage measurements](../firmware/host.json) include host scheduling variability. The maximum observed time supplies no hard deadline guarantee.

**SIMULATED power envelope.** At 200 MHz one engine has 3 million cycles per bin, or 9.77 cycles per channel-sample. At an assumed 20 pJ per busy cycle that consumes 4 mW at full utilization. Allocating 10%, 35%, 40% and 15% to validation, filtering, detection and draining gives 0.4, 1.4, 1.6 and 0.6 mW with no remaining slack. Converter, storage, idle and radio power are unknown. Assess heat with measured power and thermal boundary conditions before drawing a temperature conclusion.

**Storage and replay.** The [record proposal](../record/README.md) preserves raw scans, injected truth, estimated events, original cues, predicted flags and split membership. Half-open bin ranges index the corresponding event rows. The exported NWB file stores ADC counts without inventing voltage calibration. Zarr stores columns and trial-sized raw chunks. The BIDS-style events pair carries onset, duration and exact sample. Read-back checks compare the export against a regenerated session. Schema adoption requires human review.

## 3. Where the synthetic pipeline loses information

The [generator](../sim.py) draws Poisson counts per 240 ms trial and places events uniformly inside the 32-sample end margins. Two templates per channel can overlap. Five seeds (11, 22, 33, 44, 55) each produce 136 trials. The adverse version adds one noisy channel, declining waveform amplitude and 38 shared clipping transients. The matched control reuses the same injected events without these degradations. Results below are means ± sample SD across seeds.

| Trials, zero-based | Purpose |
| --- | --- |
| 0–79 | Training. The first 32 also establish noise scales, initial clusters and the scorer's separate cluster-to-truth mapping. |
| 80–103 | Same-session direction test. |
| 104–111 | Eight labeled examples for a simulated tuning shift of 0.70 rad. |
| 112–135 | Shifted direction test. The cursor simulator separately resamples these bins by requested direction. |

The cleaner estimates noise from median absolute first differences during calibration. It excludes the noisy channel and events touching clipping in their bin or feature support. A detected peak divided by this noise estimate is threshold-biased. The [sorter](../sorter.py) matches detections chronologically to the nearest unused injection on the same channel within ±4 samples. The sorting denominator includes all 56 post-training trials and every injected channel, including the disabled one. Across runs **19,317** injections yielded **15,771** matches and **15,678** correct online assignments. Four retained detections were false alarms.

| SIMULATED outcome | Mean ± SD |
| --- | ---: |
| Detection recall on matched clean fixture | 95.41 ± 0.40% |
| Adverse precision before screening | 60.85 ± 0.49% |
| Adverse recall before screening | 93.51 ± 0.46% |
| Screened precision | 99.97 ± 0.03% |
| Screened recall | 81.64 ± 0.36% |
| Static clusters, correct / all injected | 81.04 ± 0.51% |
| Online clusters, correct / all injected | 81.16 ± 0.47% |
| Retrospective clusters, correct / all injected | 81.17 ± 0.50% |

Online clustering updates the chosen centroid by 2.5% of its residual after assignment. Its paired advantage over static clustering was **0.12 ± 0.05 percentage points**. The retrospective comparator fits all observations and cannot guide a live decision. Host time includes initialization. The online Python loop took about 12 µs per retained event, versus under 2 µs for the vectorized alternatives in the saved run. Keep static clustering as the cost baseline. A fair embedded comparison needs equivalent native implementations.

## 4. Why labels and unit identity matter here

Each pair of synthetic units prefers opposite directions. If the angle relative to one preference is θ, their combined nominal firing rate is **12 + 38 |cos θ|**. Opposite movements therefore have identical expected channel totals. This construction deliberately makes unit identity useful. It prevents a general conclusion about the benefits of spike sorting in biological recordings.

The [cue audit](../control.py) withholds one fifth of the training cues at a time. It flags a prediction with vector norm above 0.28 and more than 90° of disagreement with the recorded cue. Across seeds 57 of 60 injected errors were flagged among 60 proposed reviews. The experiment deliberately injects large errors of 135°, 180° or 225°. Subtle errors remain untested. Flagging preserves the original cue. The screened fit omits flagged training rows without substituting the generator's answer.

| PREDICTED direction · pooled R² | Mean ± SD |
| --- | ---: |
| Unscreened channel totals | −0.082 ± 0.086 |
| Cleaned channel totals | −0.065 ± 0.077 |
| Sorted unit totals | 0.763 ± 0.048 |
| Same cue exclusions, channel totals | −0.076 ± 0.080 |
| Sorted unit totals with cue exclusions | 0.929 ± 0.022 |
| Reversed prediction order control | −0.827 ± 0.566 |
| Frozen direction model after shift | 0.507 ± 0.059 |
| Paired rotation after eight labeled examples | 0.899 ± 0.024 |

Each direction fit uses a 240 ms count sum. R² compares pooled squared error to deviations about held axis means. Negative values indicate worse error than that reference. Screening improved the sorted fit by **0.165 ± 0.035** on matched seeds. A proper two-dimensional Procrustes rotation recovered much of the synthetic shift. The perturbation itself is a rotation. Unit turnover, behavior changes and actual recording days remain open tests.

**Checks that changed the implementation.** Screening now precedes transmission and SSK2 carries its decisions. The label audit's recall denominator excludes held cues. Unmatched detections no longer index the last truth row. Rejected cluster IDs and negative indices are refused before binning. In seed 11, binning every archived event without the mask would have counted 14,398 events instead of 7,600. See [regression tests](../test_pipeline.py).

## 5. Feedback and a separate public test

**SIMULATED cursor.** Every 15 ms a simulated user requests a direction toward a visible goal. The simulator draws a direction-conditioned count vector with replacement, smooths it, and updates position from the fixed ridge decoder. In the adaptive arm, early angular errors adjust both user and decoder rotations after each reach. The arms share goal sequences and random quantiles. With unit distance, target width 0.32 and a 120-bin timeout, throughput is hits × log₂(1 + 1/0.32) divided by total simulated seconds including failures.

The frozen arm achieved **159/160 hits** and **2.96 ± 0.36 bits/s**. Adaptation achieved **160/160** and **5.25 ± 0.28 bits/s**. The improvement mostly reflects shorter paths in time. This task assumes immediate goal feedback and reuses bins. It excludes reaction, acquisition, radio and dwell delays. It cannot separate the effects of the two adaptation rules, establish human performance or measure communications bandwidth.

**Public check.** The [MC_Maze_Large derivative](../public/data/NOTICE.md) enters at the sorted-count stage. One macaque, 250 training reaches and 249 workshop validation reaches. A 16-bin history ends 80 ms before the target velocity under the source convention. The causal transformer achieved R² **0.655**, versus **0.514** for ridge. The paired difference was +0.141 with a whole-reach 95% bootstrap interval of +0.126 to +0.156. Timing alone scored 0.038. Shifting transformer forecasts one reach scored −0.662. The transformer has longer context and learned relative position. Its median prepared-input decision took about 203 µs versus 1.38 µs for ridge. [All seven comparisons](../public/README.md) are retrospective. A previous analysis used this same split. The recorded counts cannot validate raw detection or cross-day transfer.

## 6. Operating the system

**Mechanics, dynamics and aesthetics.** The inspectable objects are a waveform, a timed event, a bin, an estimated cluster and a cue. Thresholds, exclusion masks and decoder updates change what a later stage sees. Raising precision by excluding a channel can erase valid events. Pair each improvement with a visible cost and keep the original trace accessible. A useful interface should let someone explain one rejected event, one disputed cue and one failed reach.

| Lifecycle and supply chain | Decision and check |
| --- | --- |
| Discovery · access and consent | Review study-specific reuse rights, provenance and subject scope. Retain [source pins](sources.json). Exclude unauthorized or clinical inputs. |
| Prototype · sensor and compute | Simulate clipping, collisions and drift. Bound the event queue and count emitted bytes. Missing converter calibration limits interpretation. |
| Validation · data and models | Hold out whole trials, compare simpler controls, preserve adverse seeds and measure tail latency. Seek an independent session before expanding a claim. |
| Release · software and distribution | Pin dependencies, verify checksums and round-trip exported records. Label synthetic and measured inputs separately. |
| Maintenance · feedback | The [weekly review](../watch/README.md) checks public repository revisions. A changed revision creates a lead. Inspect permissions, replay the frozen protocol, compare failures, log the decision and retain rollback evidence. |
| Renewal or retirement | Version changed clocks, schema or access rules through explicit human review. Keep earlier results tied to their source revision. Retire any derivative lacking verifiable permission. |

The highest-value next experiment is to weaken the simulator's built-in advantages. Vary paired tuning, include near-neighbor cue errors and compare decoder-only, user-only and joint adaptation under measured delays. Repeat on a separately licensed session before transferring conclusions beyond this fixture.
