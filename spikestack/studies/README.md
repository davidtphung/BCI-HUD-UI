# SpikeStack · missed cues and delayed feedback

**SIMULATED** · Independent engineering tests with zero participants. The [local plan](plan.md) preceded the first run. All ten calibration and ten evaluation sessions ran without substitutions or failed checks. A read-only replay regenerated the four primary JSON files byte for byte. The source modules and original benchmark remain unchanged. [Study code](study.py) · [Summary](results.json) · [Session results](runs.json)

## Subtle cue errors

**The original warning rule missed all 120 errors.** A calibrated review rule caught 108 of 120, with 22 false alarms among 130 flags. Its pooled precision was 83.1% and recall 90.0%. Precision for the old rule is undefined because it issued no warnings.

1. Generate an adverse eight-channel session, run the fixed C extractor, reject noisy and clipping-contaminated observations and assign online cluster IDs. Use the simulator's task targets to construct a new label fixture with 12 random single-step errors (±45°) among 80 training trials. Discard the original broad-error cues.
2. Hold out every fifth cue in turn. Predict its two-dimensional direction from sorted counts with ridge fitted on the other four folds. Compare its angle with the observed cue. Each forecast excludes its own cue. The audit can use other trials later in the session, so this is a retrospective screen.
3. On calibration seeds 301–310, count wrong labels and total trials in angular disagreement bins. Apply (wrong + 1) / (total + 2) to estimate the probability of a wrong cue. The bin at or above 90° has no calibration trials. Its 0.5 fallback expresses ignorance. The review threshold is inclusive at 0.5.
4. Freeze that table before evaluation seeds 401–410. The held targets are reserved for scoring after label generation. The audit still fits a new regression on each session's observed, noisy cues. No automatic replacement labels enter the fit.

The mean squared probability error (Brier score) was **0.0342**, versus 0.1275 for the constant 15% calibration prevalence. The paired difference was −0.0933, with a 95% interval of −0.0997 to −0.0864. The pooled expected calibration error across five equal-width probability bins was 0.0166. Two bins were empty. The 49 middle-bin cases had a mean predicted risk of 52.8% and an observed error rate of 65.3%. The aggregate error hides this local weakness.

### Review protocol

The **unassisted review** uses only trial IDs, observed cues and [count profiles](profiles.json). Use the same shuffled order Q001–Q080 throughout. Each vector contains sorted event totals over one 240 ms trial, ordered CH01A, CH01B through CH08A, CH08B. CH08 was screened out. Reference row *d* averages 100 training trials with generated heading *d* from the ten **calibration** sessions. Each index is 45° counterclockwise from +x. Cluster identities are local to each session, without registration between seeds. Reference counts give a comparison, with no guarantee of cell correspondence.

The [shuffled packet](blind.json) contains all 80 training trials from evaluation seed 401 with no answer labels. It **does** contain forecasts, estimated cue-error probabilities (the confidence field), disagreements and flags. Omit those fields for unassisted review. Keep the answer key separate. A source checkout permits reconstruction of the answers, so this separation alone cannot verify blinding.

Save decisions before scoring. The offline [scorer](score.py) expects a JSON object with profile `spikestack.blind-review/1`, flag `SIMULATED` and an entries array. Each entry needs a unique trial_id, original_cue as an integer, assisted and truth_ever_shown both explicitly false, and a decision string of `keep`, `uncertain` or a heading index from `0` to `7`.

```sh
python3 -IB studies/score.py path/to/frozen-review.json
```

Omitted trials and abstentions count separately. The scorer compares proposed changes and model flags on identical decided trials. Exact heading accuracy separately checks the proposed direction. Comparisons on a selected subset can be biased. Score once after freezing a review because even aggregate feedback can reveal individual answers. The local checks cannot prove the reviewer never saw the key. No human decisions have been collected.

## Delayed feedback and lost units

Each entry is mean achieved bits/s across ten simulations, followed by hits out of 320 attempts. Every timeout contributes its full 1.8 seconds. The metric credits each hit with log₂(1 + 1/0.32) bits and divides total credit by simulated task duration.

| Stress | Frozen | User only | Decoder only | Both |
| --- | ---: | ---: | ---: | ---: |
| Neither | 2.789 · 316 | 4.953 · 320 | 5.225 · 320 | 5.258 · 320 |
| Four lost units | 2.249 · 286 | 3.264 · 310 | 3.386 · 307 | 3.422 · 308 |
| 90 ms lag | 0.029 · 8 | 1.377 · 210 | 2.331 · 264 | 2.628 · 277 |
| Both stressors | 0.780 · 161 | 1.922 · 273 | 2.351 · 292 | 2.407 · 294 |

**Joint updates gained 1.627 bits/s over frozen under both stressors**, with a paired 95% interval of 1.208 to 2.095. A post hoc comparison with decoder-only updates gave +0.056 [−0.107, +0.243]. These data give little reason to prefer joint updates over decoder-only.

The frozen controller behaved unexpectedly. With lag alone it hit only eight targets. Removing units raised that count to 161. Every seed showed the same sign. A possible mechanism is a change in command speed or direction that alters overshoot. Test that explanation with gain-matched trajectories before interpreting the effect. Intentional loss of signals is unsupported.

- Train one ridge model per seed on the observed cues that passed the calibrated screen. Keep the original 0.70 rad tuning shift. Silence four random cluster columns on usable channels starting at trial 104. This is an artificial post-sort dropout.
- Replay the same goal order and random quantiles in all arms. A simulated user requests movements from target-conditioned bins resampled with replacement from trials 112–135. The decoder sees counts. Only the simulator sees the target bank. Visual lag delays position by six 15 ms steps. Target acquisition is evaluated immediately on actual position. At the end of each reach, only early errors already available after that delay can update user rotation (gain 0.08), decoder rotation (0.22) or both. The arms differ in total gain, so they cannot identify a uniquely biological mechanism.
- With neither stressor, frozen and joint outputs matched the original simulator for the same fitted model in every seed. Real reaction time, radio loss, device power and human throughput are unmeasured.
- Separately score pooled direction R² over trials 112–135 after dropout. Rotation fitted on trials 104–111 raised mean R² from 0.452 to 0.726. Introducing two ±45° errors among these eight calibration cues gave 0.713. This separate alignment was never applied to the cursor arms.

All intervals use 20,000 percentile bootstrap resamples of whole evaluation seeds. They condition on one fixed calibration table and one generator. Repeated bins and reaches are dependent. These intervals do not estimate variation between people.

## Reproduce locally

From the SpikeStack directory, with NumPy installed, run the following commands. The default study run prints summary JSON. Passing `--write` explicitly regenerates the four primary JSON files. The separately requested manual reference profiles are a post-plan supplement. Regenerate them after the original packet with `python3 -IB studies/profiles.py > studies/profiles.json`.

```sh
make -C firmware all
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python3 -IB studies/study.py
python3 -IB studies/test_study.py -v
```
