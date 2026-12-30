# SpikeStack · streaming front end

**SIMULATED sensor and firmware host.** This C11 implementation tests timing contracts on a computer using synthetic data. It has no medical use or device affiliation. All thresholds, windows, power budgets and packet assumptions are engineering choices for this benchmark.

## Run

From `spikestack`, with a C11 compiler, Make and Python 3 on Linux.

```sh
make -C firmware all test
make -C firmware sanitize
make -s -C firmware bench
./firmware/extract 8 35 < scans.i16le > events.csv
```

The input is headerless little-endian signed 16-bit integers holding 10-bit ADC codes in [−512, 511], in channel order within each 20 kHz scan. Channels range from 1 through 1,024. The threshold is a positive integer from 1 through 1,023. Empty input is valid. An incomplete scan, out-of-range value or I/O failure causes a nonzero exit. Discard any partial CSV on error.

The header is `sample,channel,a0,a1,a2,t0,t1,t2`. A sample index is the zero-based trough clock, with channel as the secondary sort key. The three signed high-pass amplitudes use ADC counts. Signed offsets from the trough use samples. For instance, `17,0,34,-122,25,-3,0,2` points to samples 14, 17 and 19. No voltage calibration is implied. The CSV is a host test interface. [SSK1 and SSK2](../docs/transport.md) carry the compact feature stream. SSK2 adds a screening bit per detection.

## Bounded work and delay

- Initialize the Q8 baseline to the first input. For later samples calculate `d = 256*x − baseline`, then add `trunc(d/16)` to the baseline. Round `d/256` to the nearest count, ties away from zero. The largest possible absolute difference is 261,888. This first-order high-pass attenuates slow drift. Its time constant is roughly 0.78 ms, and its baseline can still be disturbed by strong artifacts.
- Keep 32 filtered counts per channel. Accept a trough at or below the negative threshold when it is the earliest minimum within ±8 samples and at least 24 samples (1.20 ms) from the last accepted trough on that channel. Find flank maxima over [−8, −1] and [+1, +12] with ties nearest the trough. At most 16 neighbor checks and 18 flank comparisons per candidate. Positive-only spikes, close collisions and overlapping waveforms can be missed.
- No extrapolation. The first 8 and last 12 trough locations are ineligible. The latest required sample is 12 scans later (0.60 ms). The host driver alternates two eight-scan blocks. Block phase adds 0–7 scans, yielding 0.60–0.95 ms of data dependency before computation, buffering and transport. Actual OS scheduling, interrupts and Bluetooth delays are unbounded here.
- A 15 ms bin contains 300 scans. Its last trough can arrive in the next bin. Assign by `sample // 300` and retain the previous bin until all required scans arrive. For an end-of-bin deadline the final position becomes observable 0.55–0.90 ms after that boundary, treating scan zero as time zero. A downstream cleaner may introduce further delay.
- One caller owns the state. Reserve a worst-case event per channel before validating the scan. On backpressure or a bad frame, the clock and state remain untouched. Drain before retrying. The 1,024-event ring can accept an all-channel burst. No ISR synchronization, DMA hardware, radio or dropped-sample reconstruction is modeled.

## Reproducible evidence

The stream tests exercise all 65,536 input codes, DC steps, extrema, ties, blanking, a clock beyond 32 bits, invalid last channels and a simultaneous 1,024-event burst across a bin boundary. Seed `0x14eb4b7` drives 65,536 randomized frames with adversarial lengths and codes. [The host oracle](test_cli.py) independently computes the whole-trace result and compares actual executable output across DMA and bin boundaries. Sanitizer builds require GCC or compatible AddressSanitizer and UndefinedBehaviorSanitizer runtimes.

[Host run](host.json) · 2026-12-30 08:23 UTC · Linux x86-64 AMD EPYC 7763 guest · GCC 14.2.0 `-O2`. The deterministic [profile](profile.c) feeds 1,024 lanes with small periodic perturbations and 512 negative excursions per bin (33⅓ per second per channel on average). One warm-up and 32 timed bins. Each pair of instrumented and fused runs checks event count and feature digest agreement. Nearest-rank quantiles across these repeated bins measure timing variation on this machine only. Stage timing includes instrumentation overhead. The fused path measures `ss_feed` and queue draining together, with no CSV, packetization, radio or input generation. Its value is measured independently of the split stages.

| Stage | MEASURED host median µs/bin | p95 µs/bin | Median x86 reference ticks / channel-sample | SIMULATED allocation cycles/bin | SIMULATED mW at allocation |
| --- | ---: | ---: | ---: | ---: | ---: |
| Validate and decode LE | 346.252 | 1644.556 | 2.7525 | 300,000 | 0.4 |
| High-pass and store | 630.382 | 1634.354 | 5.0173 | 1,050,000 | 1.4 |
| Detect and enqueue | 493.205 | 1049.890 | 3.9410 | 1,200,000 | 1.6 |
| Drain and checksum | 20.157 | 50.319 | 0.1615 | 450,000 | 0.6 |
| Fused front end | 1645.256 | 4404.957 | 13.0969 | 3,000,000 | 4.0 |

The maximum observed fused time was 9.613 ms. The shared host can exceed that on another run. x86 TSC measures elapsed reference ticks, including preemption, and is unavailable in this benchmark on other architectures. Actual embedded cycles, worst-case execution time and power remain unmeasured.

**Storage on this ABI.** Per-channel state takes 80 bytes including 64 bytes for filtered history. Each queued event takes 24 bytes. The complete stream state needs 106,520 bytes. Ping-pong DMA blocks add 32,768 bytes, for 139,288 bytes of fixed data excluding code, stack, standard I/O and the host profile fixture.

**Budget assumption.** One hypothetical 200 MHz engine provides 3 million cycles per 15 ms, only 9.765625 cycles per channel-sample at 20.48 MS/s. The 10/35/40/15% stage split above is a planning allocation. At 20 pJ per busy cycle, allocating every cycle means 4 mW of compute alone, leaving no slack for real-time scheduling. Assess actual silicon with counters and rail measurements before choosing parallelism, channel count or sample rate. Converter, storage, radio and idle power are excluded. No temperature estimate is possible without thermal boundary conditions.
