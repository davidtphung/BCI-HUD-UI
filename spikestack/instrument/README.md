# SpikeStack · timing and rail validation

**Question.** Can one replay bin finish within 15 ms, and how much energy does a nonclinical development board use over that same active interval? The computer provides the first timing observation. **Board cycles, working memory, power and energy are GAP.** No hardware rail capture was available. No implanted equipment or human data enter this test.

## Reproduce the host test

From the SpikeStack root, use a C11 compiler on Linux, Make and Python 3.11+. No Python packages are required for the instrument.

```sh
make -C instrument test
make -s -C instrument run
```

The first command runs a C harness and 15 Python tests. The second prints a new JSON result. Preserve the [first full 48-bin snapshot](results.json) as a comparison. Recorded 30 December 2026 at 09:14:58 UTC on a shared Linux x86-64 guest, GCC 14.2.0 `-O2`. The two commands leave the saved results untouched.

| Evidence | Observation |
| --- | --- |
| SIMULATED input | 1,024 lanes × 300 scans per bin, 512 generated excursions per bin |
| MEASURED host elapsed time | Median 12.507 ms, p95 28.320 ms, maximum 47.626 ms |
| MEASURED missed deadline | 15 of 48 replay bins took longer than 15 ms |
| MEASURED host layout | 106,520 bytes stream state, 614,400 bytes preloaded fixture, 1,536 bytes trace buffer |
| SIMULATED comparator | 200 MHz × 15 ms gives 3,000,000 cycles per bin |

The candidate misses the timing target in this run. A median below the deadline cannot establish real-time capability. No target clock conversion was applied to host time. The [earlier profile](../firmware/README.md) uses the same digital generator with a different timed schedule, including a separate stage pass. The two runs do not isolate an optimization effect. Keep both. No extrapolation from host timing to device temperature, battery life or power is justified.

The replay initializes the [production C front end](../firmware/stream.h), warms up on bin zero and records bins 0 through 47 with continuous filter state. For each bin, the input is preloaded before timing. The marker encloses the counter reads around validation, filtering, detection, queue draining and a deterministic event digest. Input generation, hardware acquisition, CSV writes, radio transfer, screening, inference and graphics are excluded. Each 15 ms window is a processing budget. Bins run back to back without pacing. The 48 values are successive wall-clock observations using `CLOCK_MONOTONIC` and include scheduling delays. The p95 is the 46th ordered value. The sample maximum supplies no worst-case bound.

## Use the C hooks on a development board

Implement the two callbacks in [probe.h](probe.h). A counter callback reads the documented hardware **cycle counter**, widens its unsigned value without sign extension, and returns false if invalid. A marker callback synchronously sets a digital output captured on the same clock as the rail meter. Apply the device's required I/O barriers and counter setup in the board support package. The compiler fence in the portable code does not replace them. Keep the counter frequency fixed. A coarse system tick or elapsed host time cannot substitute for a cycle count.

Use [host.c](host.c) as the minimal port. Replace its two callbacks and send stored rows only after all runs. Reserve static memory or supply the two precomputed alternating input blocks in read-only storage. Record actual board object sizes, link map, stack high-water mark and memory placement separately. The host allocation excludes board-specific buffers, code and stack.

1. Initialize once with `ss_init(&stream, SS_CHANNELS, 50)`. Generate bin 0 with `probe_fill` and call `probe_run` with a null hook pointer to warm up. Check every return value.
2. For each bin, prefill the corresponding input, then call `probe_run(&stream, input, sizeof input, &hooks, &rows[i])`. Keep each marker edge synchronous, with reads immediately inside the rising and falling edges. Use one acquisition ID and a common time origin. If a read or frame fails, abandon that run and reinitialize. A failed operation may have advanced the filter.
3. Pair each rising and falling edge to the corresponding stored counter row in order. Include all 48 bins, including stalls. Verify the pulse count and inspect alignment on the instrument before exporting.

## Analyze an offline paired recording

```sh
python3 -IB instrument/analyze.py board setup.json counters.csv rail.csv
```

The tool writes a **NEEDS_REVIEW** report to stdout. It cannot replace a published result. Use anonymized bench run IDs with no usernames or medical data. Set `scope` to `SIMULATED` for generated traces. Only declare `MEASURED` for recorded physical captures. The flag is an operator declaration. The result still identifies the spike input as simulated.

| Required setup.json key | Meaning |
| --- | --- |
| `capture`, `board`, `rail`, `meter`, `calibration` | Nonempty strings identifying this run, development board, measured rail, meter and traceable calibration reference |
| `firmware_sha256` | 64 lower-case hex characters identifying the tested firmware image |
| `scope` | Recording origin as described above |
| `clock_hz`, `counter_bits` | Positive integer counter frequency and width up to 64 bits |
| `max_gap_ns` | Positive integer maximum permissible rail sample spacing |
| `timing_tolerance_ns` | Independently characterized positive bound for the two marker edges, read overhead, frequency uncertainty and timing alignment together |

Use these exact CSV headers. Each row starts with the same run ID as the setup. The external marker and rail timestamps are unsigned integer nanoseconds relative to a shared origin. `cycle_start` and `cycle_stop` are the raw unsigned readings in decimal. `digest` is the 16-digit lower-case hex event witness. `events` is the number drained.

```text
capture,bin,start_ns,stop_ns,cycle_start,cycle_stop,events,digest
```

Use each of the eleven setup fields once. The second CSV contains calibrated voltage and current sampled together. For the supported single supply, current is nonnegative.

```text
capture,time_ns,voltage_v,current_a
```

The [tests](test_instrument.py) construct paired files in a temporary directory and exercise the analysis with a synthetic wrap and a known integral. An entire active pulse at zero current is rejected for this workload. Rail readings must bracket every pulse, be strictly ordered and have no gaps exceeding the supplied limit. Gate duration must span at least ten such gaps. Timing tolerance must be at most 5% of each gate. The clock check rejects a gate long enough to hide an entire counter period and verifies the modular difference against marker duration. One crossing through zero is valid. The sequence and digest check detects common missing-work errors. The digest is a regression witness and cannot authenticate data.

Energy is the trapezoidal integral of sampled instantaneous power V × I in watts, with piecewise-linear power interpolation to the two gate boundaries. W × ns divided by 1,000 yields µJ. Mean active power in mW equals total µJ × 1,000,000 divided by total gate ns. This is gross energy on the selected rail during the pulses. Idle subtraction, gaps between pulses and separate supply rails are outside its scope. Capture provenance, calibration, instrumentation loading, measurement bandwidth and uncertainty still require human review. Failing cases cover malformed, unpaired, truncated, misaligned and overlong observations.
