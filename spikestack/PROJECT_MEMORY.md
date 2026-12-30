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

## Next five tasks

1. Measure cycle counters, working memory and power rails on a nonclinical development board using the same digital fixtures.
2. Stress burst queues and packet loss under a rate limit. Compare counts, event features and latent packets at equal budgets.
3. Test subtle cue errors and confidence calibration against independent ground truth. Compare suggested labels with a blinded manual review.
4. Repeat the alignment study with unit dropout, noisy calibration, feedback delays and separate user-only and decoder-only controls.
5. Review a second licensed recording day and a ground-truth simulator such as MEArec. Add paper surveillance only through permitted endpoints, with a separate human admission check.
