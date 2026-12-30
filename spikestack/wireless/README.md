# Which data survive a constrained link?

[Try the live test](https://linked.davidtphung.com/spikestack/#live) · [Pre-run plan](PLAN.md) · [Fixed results](results.json) · [Simulator](link.py) · [Interactive controller](engine.js)

**SIMULATED** · Eight channels, 20 kHz, 15 ms bins. No human recordings or wireless device. Five fixed seeds from the [adverse fixture](../docs/plan.md). For each seed, 24 successive test trials contain 384 frames spanning 5.76 seconds. The link is empty at the start. We compare the same trained decoder, sorter history, screening and test labels under three payload formats.

| Format | Offered kbit/s | Delivered by 45 ms | Mean held R² ± sample SD |
| --- | ---: | ---: | ---: |
| Event features | 38.76 | 40.31% | 0.510 ± 0.024 |
| Unit counts | 16.00 | 94.38% | 0.914 ± 0.023 |
| Two-coordinate projection | 8.53 | 94.38% | 0.914 ± 0.023 |

At **32 kbit/s**, three queue slots and a 5% disruption probability per three-bin block, counts kept almost all of the held-out score. The extra detail in the full stream was expensive. Even with negligible line delay, erasures remain. The projection saves bandwidth at the cost of committing to a decoder and losing the ability to inspect counts. The numbers above refer to the fixed sweep. The interactive view runs one of those seeds (11) with an additional exploratory controller.

## Accounting

- The service clock starts at bin closure. Offered bits are exact [SSK2](../docs/transport.md) frame lengths or a modeled 14-byte envelope plus 16 uint8 counts or two signed int8 projected coordinates. The one-time session header, calibration weights, acknowledgements, retries, physical layer and compute are excluded. The original experiment separately counts the stream header.
- FIFO includes the transmitter. Drain completions at or before an arrival, drop arrivals to a full queue and serve each accepted frame to completion. Record late frames before applying an erasure, so every frame has one outcome. Report the nearest-rank p95 of all accepted frames, including transmitted failures. A three-frame block has a shared seeded draw. The probability specifies an ensemble setting, not an exact number of losses.
- The projection is the contribution of a bin to the two-axis trained ridge readout. Set the two scales using the maximum absolute training contributions divided by 127. Saturate after rounding. The five fixed runs had zero clipped components. Count and event formats reuse the same unquantized contributions, assuming identical upstream assignments. The experiment cannot test drift due to missing events at a remote sorter.
- Missing bins contribute zero. Sum over each trial, add the intercept once and score pooled two-axis R². A negative score is possible. Intact 1 Mbit/s controls with no erasures for full events and counts must recover the archived direction score or the run stops.

## Feedback experiment

The adaptive mode starts with event features. Three parallel simulated queues estimate what each fixed policy would have delivered. At a 48-bin boundary, only the first 45 bins in the previous block count, allowing three intervals for feedback. Choose the richest format with at least 41 on-time arrivals among those 45, preferring features, then counts, then projections. Fall back to projection when all miss. Never reset the adaptive queue at a switch. No test answers enter this decision. This controller assumes visibility into the disruption trace for the shadow queues and costless switching.

On the default seed, adaptation delivered 333/384 and scored 0.883. Keeping counts throughout delivered 363/384 and scored 0.941. The initial exploration has a cost. The controller remains a selectable experiment.

## Reproduce

With Python 3.12, NumPy 2.3.5, Node 22+ and the C extractor, run from the SpikeStack directory.

~~~sh
make -C firmware all
OPENBLAS_NUM_THREADS=1 python3 -IB wireless/link.py
node wireless/check.js
~~~

The JavaScript tests compare the rendered seed against Python, vary 54 settings, reverse evaluation labels and perturb future sizes. The reader computes on device without a server. **Run local benchmark** separately checks CRC32 on sixteen embedded frames. Two warmup and 15 timed batches yield a median rate. Each batch lasts about seven milliseconds or 262,144 checks, whichever comes first. Rates include the JavaScript loop and timing calls. Display and between-batch waits are excluded. Exports include the actual browser UTC timestamp, batch rates, configuration and per-frame states. Timer resolution, load and browser optimization affect the result. No radio or processor power can be inferred.
