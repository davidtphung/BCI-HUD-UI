# Can earlier spike counts predict hand velocity?

One rhesus macaque performed delayed reaches with obstacles. On the 249 validation reaches, the small causal transformer achieved pooled **R² 0.655**. The linear ridge baseline achieved **0.514**. This is a retrospective comparison on a previously examined workshop split. It cannot establish how any model would perform in a live cursor, another session or a person.

[Comparison protocol](PLAN.md) · [Machine-readable results](../results/maze.json) · [Source register](data/sources.json) · [Attribution and license](data/NOTICE.md)

## What enters the decoder

- **MEASURED, processed** · Mark Churchland and Matthew Kaufman (2022), [MC_Maze_Large](https://dandiarchive.org/dandiset/000138/draft), [DANDI 000138 metadata](https://github.com/dandisets/000138/blob/9b727ec8af566ba7288d8f8a0250579dd84ad495/dandiset.yaml), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Primary motor and dorsal premotor cortex at study level. The reviewed metadata describes public animal research. Human consent is inapplicable. The excerpts do not document the ethics review.
- **Derivative** · [CATNIP Laboratory workshop](https://github.com/catniplab/latent_dynamics_workshop/blob/2b7e8ef2daa06515d6e4fccdc7f3d317967caab6/mc_maze/data/monkey.hdf5) and [preprocessing](https://github.com/catniplab/latent_dynamics_workshop/blob/72e00f87c4a1ddaa5e251dfcc224dac12cd09b9f/mc_maze/data_preprocessing.py). Per reach there are 110 five-millisecond bins, 122 anonymous sorted unit columns and two velocity components. These columns represent upstream spike sorting. Raw waveforms, ground-truth identities and per-column electrode anatomy are unavailable. Public counts enter downstream of firmware and sorting.
- **Changes** · On 30 December 2026 SpikeStack reused the local Brainweave Ledger packets. Each gzip file decodes to counts shaped (trials, 110, 122), unsigned 8-bit C order, then velocity shaped (trials, 110, 2), little-endian float32 C order. The loader verifies the original register, notice and both packet hashes before use and promotes velocity to float64. The comparison against the pinned 54,467,024-byte workshop HDF5 matched all **6,696,580 counts** (181,914 summed spikes) and **109,780 velocity values**. No original NWB file was reconstructed.
- **Split** · Training has 250 reaches. The 249 reaches marked `test` by the loader correspond to the HDF5 `val` keys. The DANDI source reports 500 train and 100 test reaches. Why the derivative has only 499 remains unclear. No complete trial repeats within or across these splits. Trial chronology, filtering delay, physical velocity units, original NWB version and cross-day transfer remain unknown. These results do not use the official hidden NLB test.

## Clocks

Each trial resets independently. The [workshop script](https://github.com/catniplab/latent_dynamics_workshop/blob/72e00f87c4a1ddaa5e251dfcc224dac12cd09b9f/mc_maze/data_preprocessing.py) places neural bin 0 at −180 ms and velocity bin 0 at −100 ms relative to movement onset. This is a processing convention. For matched physical time, `aligned()` returns count bins 16–109 with velocity bins 0–93. For prediction, `load()` keeps the full windows. For target index i the feature sums the previous 16 count bins excluding i, clipping at reach start. At index 20, for example, counts 4–19 span [−160, −80) ms and the target begins at 0 ms. The evaluation uses indices 16–93 inclusive on every validation reach. Earlier tokens warm up the model. A demo shows the first validation reach using the first seed and unpretrained selective model, even if other models scored higher.

Features follow a strict past-only rule relative to the workshop indices. The annotated onset was known in advance for cutting these excerpts. The upstream processing of measured hand position could itself use later samples. This experiment cannot establish a biological lag or predict private intent.

## PREDICTED · Validation results

| Method | Pooled R² | 95% interval | Seed SD | Mismatched R² | Median / p95 step, µs | Approx. dense MACs per step |
|---|---:|---:|---:|---:|---:|---:|
| Time alone | 0.038 | 0.021–0.050 | — | 0.038 | 0.26 / 0.50 | 0 |
| Ridge | 0.514 | 0.491–0.537 | — | −0.549 | 1.38 / 1.50 | 244 |
| Kalman | 0.305 | 0.253–0.353 | — | −1.164 | 3.76 / 9.01 | 248 |
| GRU | 0.543 | 0.518–0.566 | 0.0120 | −0.577 | 73.55 / 387.14 | 10,560 |
| Selective state | 0.568 | 0.544–0.592 | 0.0058 | −0.564 | 61.46 / 730.17 | 8,832 |
| Selective + pretraining | 0.587 | 0.563–0.610 | 0.0045 | −0.585 | 57.95 / 334.75 | 8,832 |
| Count transformer | 0.655 | 0.635–0.676 | 0.0070 | −0.662 | 202.84 / 788.80 | 7,824–11,520 |

R² is one minus pooled squared error divided by squared deviations about held per-axis means across 38,844 scalar values. Each neural-model score averages the three seed scores. The 2,000 paired bootstrap draws resample entire held reaches and recenter the means each draw. Intervals condition on these fitted models and the one animal. They assume exchangeable validation reaches and may be optimistic if reaches are dependent. The mismatch shifts predictions one trial ahead with wraparound, preserving all within-trial timing. This negative control leaves a shared timing reference unchanged.

The transformer improved R² by **0.141** over ridge (paired interval +0.126 to +0.156). Its model sees both a longer history and learned reach-relative position. This comparison does not isolate attention as the cause. Next-count pretraining added **0.0194** relative to the matching unpretrained selective model (+0.0160 to +0.0228), below the 0.02 practical threshold for this extra step. It also received three extra optimization epochs. The readout did not observe the self-supervision labels directly. The Kalman baseline lost 0.209 relative to ridge. Adjacent count windows share 15 of 16 bins, which violates the independent observation noise assumption. Quantifying the effect would require an ablation.

## Model and timing details

1. All input and velocity scalers use only training reaches and the scored range. The time-only baseline averages training velocities per index. Ridge has penalty 100. The two-state Kalman filter learns velocity dynamics and observation maps with least squares, estimated process and observation covariance plus diagonal floors of 0.000001 and 0.01. It precomputes a finite series of gains and resets its mean to zero in normalized coordinates.
2. Each neural model uses a 24-dimensional state and a two-value readout. The GRU has 10,706 parameters. The selective decoder has 8,906, with three learned projections of each normalized token. The first yields a bounded candidate u, the second a retention a between 0.80 and 0.99 and the third a sigmoid gate g. Memory updates as m ← a·m + (1−a)·u. The readout sees u + g·(m−u). An optional head predicts count i with a Poisson loss on strictly earlier counts during training only. The transformer has 9,866 parameters, learned within-reach position, two attention heads and an incremental key/value cache. Memory and caches are cleared at each trial.
3. CPU steps measure one decision at a time with a warm model and prepared features. The timer includes Python dispatch. Feature extraction, conversion, radio transmission, and training are excluded. Each fit has one warm reach then 234 timed decisions from the same validation reach. For neural models, each reported timing is the median of the three respective seed statistics. The shared x86-64 host experienced variable scheduling delays. These are indicative observed times with one PyTorch thread, without a real-time guarantee, device power measurement or embedded deployment. Approximate multiply-accumulates count linear maps and attention products only. They exclude memory traffic, biases, pointwise gates, normalization and preprocessing. The transformer cost varies as 7,008 + 48 × (i+1). A causal transformer accuracy advantage alone cannot justify a wearable design.

## Replay

From the SpikeStack folder, use Python 3.12, NumPy 2.3.5 and PyTorch 2.10 CPU. Only the optional HDF5 comparison needs h5py. Commands below run offline. The first two need just NumPy.

~~~sh
python3 -IB public/maze.py
python3 -IB public/test_maze.py
python3 -IB public/test_benchmark.py
python3 -B -m public.benchmark --out results/maze-local.json
python3 -IB public/verify_hdf5.py /path/to/reviewed/monkey.hdf5
~~~

The HDF5 check verifies the size and registered SHA-256 before parsing. The benchmark tests perturb future bins and a neighboring trial, check causal batch and streaming agreement, and verify the resampling units. `results/maze.json` preserves the first run. Retain all notices when redistributing either the arrays or their derivatives.
