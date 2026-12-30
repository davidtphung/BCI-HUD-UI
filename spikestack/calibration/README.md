# Does an adaptive threshold rescue a weak unit?

**Decision · retain the baseline, promote neither candidate.** The 5× rule suppressed false alarms but missed the weak unit again. The 3× rule produced many accidental matches. This exploratory test applies only to SIMULATED recordings and PREDICTED events.

## Held-out comparison

[PLAN.md](PLAN.md) was written and hashed before running the comparison. Sixteen independent SpikeInterface single-unit recordings contain 734 true spikes after calibration. Sixteen additional noise-only arrays measure false alarms. Each arm sees the same 48 seconds of scored signal and 48 seconds of scored controls.

| Threshold | Matched | Missed | False events on signal | Precision | Recall | F1 | Noise-only false events per array second |
|---|---:|---:|---:|---:|---:|---:|---:|
| Fixed 35 | 535 | 199 | 3,137 | 14.57% | 72.89% | .243 | 65.79 |
| Robust 5× | 521 | 213 | 5 | 99.05% | 70.98% | .827 | 0 observed |
| Robust 3× | 617 | 117 | 7,965 | 7.19% | 84.06% | .132 | 165.63 |

The 5× rule's recall difference versus fixed 35 was −1.91 percentage points. Its paired 95% bootstrap interval spans −15.06 to +10.83 points. No recall improvement was established. The 3× rule failed both precision and false-alarm gates. High event rates can inflate recall because coincidental matches count within the tolerance window. Zero observed control alarms over 48 seconds cannot establish a zero long-term rate.

Noise matters. At noise SD 5 the 5× rule found 187 of 194 spikes versus 124 at fixed 35. At SD 12 those counts were 85 versus 129, while fixed 35 generated 3,114 false events on signal. Each noise stratum has just four seeds. The bootstrap pairs arms within recordings and resamples seeds inside each stratum, conditioning on the chosen noise levels and simulation assumptions.

## The original failure

Seed 883 reproduces the [original ADC checksum](../extension/results.json). Excluding the calibration second leaves 38 of the original 61 events. At fixed 35 and adaptive 27, all 38 were missed. Adaptive 16 matched 11 with **448 false events** and 2.40% precision. Seed 883 remains outside every held-out metric. The original experiment scored the strongest channel using the simulator's template. Here all eight channels participate and the detector receives only ADC samples, so the scores answer different questions.

## Method and replication

For each recording, compute `median(abs(diff(raw[:20000], axis=0))) / (0.67449 * sqrt(2))` across channels and time. This robust scale assumes independent, approximately Gaussian noise and sparse spikes. Round multiplied scales upward, hold each threshold fixed, then score seconds [1, 4). Pool simultaneous troughs with a 24-sample lockout and pair events one-to-one within ±10 samples at 20 kHz. The single-unit pooling rule could erase genuine coincident spikes in a multi-unit setting.

Use [the extension's Python 3.12 environment and MIT SpikeInterface 0.103.0 source](../extension/README.md). Run from spikestack. The tests require NumPy only.

```sh
make -C firmware all
python -IB calibration/test_challenge.py
python -IB calibration/challenge.py > /tmp/spikestack-calibration.json
diff -u calibration/results.json /tmp/spikestack-calibration.json
```

Eight offline tests passed. Two runs produced identical [results.json](results.json), including per-seed ADC hashes, thresholds, error counts and paired intervals. No firmware or active settings changed. A follow-up could test spatial waveform agreement with correlated-noise controls on fresh seeds, preserving the same precision and alarm limits.
