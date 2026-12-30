# Four or eight labels after a simulated shift?

**SIMULATED · review only.** In ten new sessions, aligning with four cues improved mean direction R² by **0.4370** over a frozen direction decoder. All ten improved. The 95% paired bootstrap interval for this mean gain was **0.4026 to 0.4695**.

| Calibration cues | Mean test R² | Sample SD |
| --- | ---: | ---: |
| Frozen · 0 | 0.4642 | 0.0508 |
| First 4 | 0.9013 | 0.0272 |
| All 8 | 0.9090 | 0.0186 |

Four beat eight in three of ten sessions. Their paired mean difference was −0.00774 (descriptive 95% interval −0.01756 to −0.000024). The upper end is sensitive to resampling. No equivalence margin was specified. The [plan](plan.md) fixes the primary comparison, split and paired bootstrap over seeds.

**Checks.** The first run retained every seed. Changing the last four calibration cues by 180° left the frozen and four-cue predictions identical. The scorer alone received held targets. A separate arithmetic check reproduced means, SDs and wins from [saved rows](rotation.json) and verified disjoint seeds and both file hashes.

**Limits.** All arms saw the same unlabeled signal history through an online sorter. Only the decoder rotation differed. Test trials started after all eight calibration trials, so this measures labeled examples saved, with no time saving demonstrated. The shift is a pure rotation and calibration cues are clean. These conditions favor the correction. Test nonrotational shifts and corrupted calibration cues on new seeds before considering adoption. No baseline changed.

**Replay** with NumPy and the existing firmware extractor from the SpikeStack directory.

```sh
make -C firmware all
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python3 -IB experiments/rotation.py
```

The script prints the comparison to standard output. No data fetch, update or publication runs.
