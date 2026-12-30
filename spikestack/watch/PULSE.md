# SpikeStack · daily regression pulse

A bounded offline check of the [wireless experiment](../wireless/PLAN.md) and [host replay](../instrument/README.md). This job performs no downloads, data admission, training on new recordings, permission changes, deployment or automatic edits. The separate weekly watcher has its own receipts and budget.

## Run or resume

Use Linux with a trusted Python 3.12 environment, NumPy 2.3.5, GCC in the system path and Node.js 22 or later on PATH. Start from the SpikeStack directory. Use a dedicated owner-only directory outside the project on an executable filesystem supporting directory locks and fsync.

```sh
python3 -IB watch/test_pulse.py -v
store="$HOME/.local/state/spikestack-pulse"
python3 -IB watch/pulse.py --store "$store" --cycles 1
```

This verifies existing history or performs the first run. A run typically takes several seconds on a Linux host. The following foreground command continues the same chain through a maximum of 28 receipts.

```sh
python3 -IB watch/pulse.py --store "$store" --cycles 28
```

- The cycle count is a total budget per store. Repeating a satisfied budget checks prior receipts and reviewed files. It does not spend an additional cycle.
- The next run becomes eligible **24 hours after the previous finish** in UTC. The monitor sleeps between checks. A host outage delays the next run. There is no burst catch-up.
- To pause, create `"$store/STOP"` with `touch`. The process checks at least every 15 seconds while waiting. A running check finishes first. To resume, remove only that marker and invoke the same command. No daemon or service is installed.
- Keep a persistent store and use an external process supervisor if needed. A terminated workspace cannot run the monitor. CI can use a fresh private temporary directory and one cycle.

## What a receipt means

1. The runner verifies a SHA-256 pin over the paths and content hashes of the 18 reviewed files in `pulse.INPUTS`. It copies just those bytes to a private temporary directory. Only the copied C binaries and regenerated output files are used. A changed file blocks execution until human review.
2. The host probe replays 48 simulated bins across 1,024 channels. All event digests must match. Median, p95, maximum and 15 ms deadline misses are new **MEASURED host** timings. The count of misses informs the next experiment. Variability alone cannot fail a correctness check. Board power, cycles and timing remain **GAP**.
3. Python regenerates five **SIMULATED** sessions and the link sweep. It checks raw and wire hashes, excluded channel IDs, the full report and the viewer fixture. Float differences of at most 1e-10 are allowed. Node independently checks the regenerated fixture, including 54 link settings. Excluded IDs are zero-based. Channel 7 corresponds to CH08 in the interface.
4. A passing receipt proposes a host contention experiment after deadline misses, or a link or channel experiment based on the measured comparison. Those are review suggestions. No proposal changes the baseline. The guard compares all reviewed files again before recording success.

## Integrity and failures

The CLI sets a private umask, takes an exclusive directory lock and reserves `pulse-NNNN.json` before each replay. Receipts include UTC times, observed values, source pin, sequence, previous digest and SHA-256 of the sorted compact JSON without the final checksum field. Floating-point sweep hashes describe individual runs. The numeric tolerance governs replay acceptance.

A gap, changed checksum, inconsistent predecessor, unfinished receipt, failed stage or altered pin stops the run. Preserve evidence, inspect the failed stage, and review the underlying cause before starting a separately approved chain. An empty reserved file records interruption. Retain an external copy of each trusted chain head to detect rollback or rewriting by an owner. Local hashes alone cannot protect against removal of the latest receipts.

The entry point, operating system, clock, installed tools and libraries are trusted. Temporary execution isolates generated files but does not sandbox arbitrary code. Changes to the reviewed inputs require a separate human decision and a new reviewed pin.
