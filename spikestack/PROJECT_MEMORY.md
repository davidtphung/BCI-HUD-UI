# SpikeStack · research and engineering memory

**30 December 2026 UTC · cycle 1** · [Tour](README.md) · [Technical report](docs/engineering.md) · [Review controller](watch/README.md)

## Goal and decisions

Make one BCI signal path inspectable from ADC code through packet, screening, label review and feedback. Success requires exact transport of features and quality decisions, reproducible held-out scores, visible denominators, failure tests and a viewer that works without third-party requests.

- SIMULATED data supply spike identities and task cues. MEASURED public counts and velocities come from one macaque in a separate experiment. A prediction estimates a task variable. No human signals, affiliation, medical use or decoding of private intent.
- The C extractor is host-tested. The 1,024-channel fixture measures software capacity. The end-to-end fixture uses eight channels. Link, power and cycle allocations are design budgets. Actual electronics, energy, thermal behavior and radio latency remain open.
- Preserve frozen results. Any schema, safety, permission or access change needs human review. Keep downloaded data subject to their own notices. The original code is published for inspection under existing project terms. No new project-wide reuse license was selected.
- SSK2 carries all detections and a quality bit. The record 0.1 [schema proposal](record/proposal.schema.json) is isolated. Export to NWB, Zarr v3 and a BIDS-style events pair. Keep the original label, a proposed replacement and the simulated answer separate. The browser records prior reveal in the current tab only. Reloading resets it. A blinded study would require independent controls.

## Evidence and limitations

[Source registry](docs/sources.json) · [Reading notes](docs/sources.md) · [Count packet hashes](public/data/sources.json) · [Credit and redistribution](public/data/NOTICE.md). The initial ledger has 17 inspected documents, one hash-checked file and 14 blocked pages. The original DANDI NWB revision behind the workshop conversion is unknown.

Additional source leads from the supplied reading notes, 30 December. The proxy returned HTTP 403 at CONNECT for the [official episode transcript](https://lexfridman.com/elon-musk-and-neuralink-team-transcript), [Lex #438 video](https://www.youtube.com/watch?v=Kbk9BiPhm7o) and [Sequoia interview](https://youtu.be/by7Y9KoErTw). No content checksums, independent timestamps or reproduction rights were established for these links. The notes direct readers to [Lex Clips](https://youtu.be/0QijTRkE5xY) at 03:25 for raw throughput, 14:44 for robotics, 19:14–20:40 for feature extraction and 20:57 for batching. They attribute discussion of human I/O at 03:48–04:15 and recruiting and labeling at 19:36–20:54 to Sequoia. Treat these as navigation hints. This project makes no claim to reproduce BOSS, a commercial protocol, a safety limit or a hiring requirement.

## Experiment and change log

| Check | Findings and action |
| --- | --- |
| [Original trial plan](docs/plan.md) and [five seeds](results/synthetic.json) | Correctly assigned 15,678 of 19,317 held injections. Mean recovery 81.16%. Tracking gained only 0.12 percentage points over static. Retain the simpler comparator. |
| Quality and transport | Fixed a mask omission, unmatched-event indexing and a label denominator. SSK2 averaged 41.14× against packed samples. A naive 1,024-channel extrapolation exceeds the assumed link budget. |
| [Firmware](firmware/host.json) | 65,536 deterministic randomized inputs, 11,424 rejected malformed frames, 1,024-channel burst and sanitizer checks. Separate 32-bin host timing sample. |
| Training cue audit | Five-fold direction heuristic flagged 57 of 60 injected large errors. Screening improved mean held direction R² from 0.763 to 0.929 after sorting. This is an out-of-fold heuristic, without calibrated label probabilities. |
| [Public evaluation](results/maze.json) | Seven CPU predictors, known 250/249 split, reach bootstrap, time-only and shifted-trial controls. A clean rebuild reproduced the scores, bootstrap and viewer excerpt exactly. CPU timings varied. |
| [Source receipt](results/2026-W53.json) | 08:27 UTC. All six GitHub repository revisions matched. A matching revision says nothing about assets hosted elsewhere. |
| [Weekly cycle 1](results/cycle-0001.json) | 08:35:01 UTC. Reused this week's receipt. All five deterministic per-seed digests matched. Zero changes promoted. The controller proposed testing fewer calibration examples after a 0.4219 R² drop. |
| [Follow-up](experiments/README.md) | Seeds 201–210. Frozen 0.464, first four cues 0.901, eight cues 0.909. The shift was a pure rotation. Fewer labels do not establish faster adaptation or equivalence. Hold for review. |
| Verification | 46 Python tests including the host CLI, core pipeline, weekly controller, record and decoder tests. C assertions, fuzzing and sanitizer replay counted separately. Browser checks exercise five views at 1,360, 390 and 320 pixels, including checksum failure, review export and playback. |

The weekly process started with a four-cycle budget on the original workspace. A running Linux host and retained private store are required. A revision change triggers inspection. The controller can propose experiments and halt on failed replay. It has no publication, code editing or data admission privileges. The public files here are snapshots.

## Cycle 1 task queue

1. Measure cycle counters, working memory and power rails on a nonclinical development board using the same digital fixtures.
2. Stress burst queues and packet loss under a rate limit. Compare counts, event features and latent packets at equal budgets.
3. Test subtle cue errors and confidence calibration against independent ground truth. Compare suggested labels with a blinded manual review.
4. Repeat the alignment study with unit dropout, noisy calibration, feedback delays and separate user-only and decoder-only controls.
5. Review a second licensed recording day and a ground-truth simulator such as MEArec. Add paper surveillance only through permitted endpoints, with a separate human admission check.


## 30 December 2026 UTC · Cycle 2

**Decision.** Treat a live browser calculation, a dated regression receipt and a physical measurement separately. The browser reruns four link policies with controls for capacity, queue depth and burst erasures. Only the checksum benchmark times the visitor's device. It keeps data local. The new reader defaults to the benchmark, retains five earlier routes and provides four more views for independent review, controller comparison, recording summaries and receipts.

### Experiments and outcomes

1. [Instrument](instrument/README.md). A new 48-bin host replay at 09:14:58 UTC had 15 wall times over 15 ms. A separate [daily replay](results/pulse-0001.json) at 09:24:20 UTC had 10. All event digests matched. The two runtimes show host variability. The board validator accepts paired event-counter and calibrated rail captures. Actual hardware evidence remains a GAP.
2. [Wireless](wireless/README.md). At 32 kbit/s the full event stream missed many deadlines. Counts delivered 94.38% on average over five simulations against 40.31% for full events. A feedback controller recalculates a format every 48 frames. On seed 11 it trailed fixed counts. No production policy was selected.
3. [Label study](studies/README.md). The old heuristic detected none of 120 small errors. The calibrated method caught 108 with 22 false alarms in 800 held cues. The independent 80-item reviewer omits forecasts and answers and exports decisions for a separate scorer. Human review is pending.
4. [Feedback study](studies/results.json). Losing four units plus a 90 ms lag yielded 0.780, 1.922, 2.351 and 2.407 task bits/s for frozen, user-only, decoder-only and dual adaptation. The paired difference between the two best arms is uncertain. No causal transfer to people or devices is established.
5. [Second recording](extension/README.md). Pynapple A2929-200711, one nonclinical animal, unspecified species. A held-out time block yielded 10.61° mean absolute angular error. It is a different task from the macaque reaches. The [source and hash](extension/results.json) support an aggregate report. No new raw recording is distributed. There is no verified second day for the same subject.
6. [Independent generator](calibration/README.md). The original 35-code rule missed every event on one of five SpikeInterface seeds, prompting a separate study of 16 new seeds plus noise controls. The 5× noise rule improved precision but missed more events. The 3× rule recovered more events but failed the false-alarm gate. Do not change the default.

### Operations

The [weekly source controller](watch/README.md) remains on its four-cycle budget. A separate [daily pulse](watch/PULSE.md) started with a lifetime budget of 28. Its first isolated replay passed the 48 digests, five wireless seeds and 54 link settings. Both schedules need retained stores and an awake machine. Baselines, schema and permission changes remain review-gated. [CI recipe](watch/CI.md) describes the independent runner and how to check execution. Reproducible local tests include malformed frames, time reversal, blind export scoring, missing measurements and receipt corruption.

### Next five tasks

1. Collect synchronized cycle-counter and calibrated rail traces on an instrumented development board with the same nonclinical signal fixture.
2. Pair quiet-host and contended-host runs before adjusting any processing budget. Keep every trial, including tail latency.
3. Test a shorter controller transition with selective retransmission on unseen disruption traces, charging overhead for control messages.
4. Gather independent blinded reviews with a locked key and compare abstention, accuracy and review time to the stored machine baseline.
5. Locate a licensed matched recording day and test weak-signal detection with multi-unit overlaps and separately calibrated gain.
