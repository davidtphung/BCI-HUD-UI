# SpikeStack · Step 0 evidence review

30 December 2026 UTC · [Versioned source ledger](sources.json) · [Trial protocol](plan.md) · [Public data credits](../public/data/NOTICE.md)

**One signal path has known spikes. The other has measured behavior.** The simulator provides exact injection times and unit IDs so we can count missed spikes, merges and false alarms. The public reach data supply already sorted counts and hand velocity. They can test a decoder. They cannot validate the firmware, reveal intent or establish performance in a new participant.

The ledger records 17 documents inspected, one data file checked against a reviewed hash, and 14 inaccessible pages. A document hash identifies the bytes examined. A project license covers only its stated scope. Code, study data and model weights can have different licenses.

## What a channel can tell us

The [Blackrock UEA mapping code](https://github.com/BlackrockNeurotech/NPMK/blob/549a685ad2e61e44adfb352b0bff31edc19b192c/NPMK/@KTUEAMapFile/KTUEAMapFile.m) maps acquisition channels to physical electrodes in both directions and distinguishes connector banks and pins. A channel index alone gives no anatomical location or sorted neuron identity. Preserve the mapping version and mark absent geometry unknown. The source supplies a mapping convention. It does not establish which probe or wiring generated an anonymous matrix.

**SIMULATED design inputs** come from the project brief. At 1,024 channels, 20 kHz and 10 bits per sample the raw rate is 204.8 Mbit/s. A 15 ms interval contains 300 samples per channel, or 384,000 packed bytes. A hypothetical 1 Mbit/s application budget fits 1,875 bytes per interval. Eight-bit counts for 1,024 channels would take 1,024 bytes before headers, at the cost of timing within each interval, waveform detail and an explicit policy for counts above 255. A bursty event stream needs a queue and a visible loss counter. Averaging its size can conceal overflows. The link rate, thermal limits, six-feature layout and bin duration are engineering choices or unknowns. No specifications were recovered from a proprietary device.

| Representation | Retained | Risk to test |
| --- | --- | --- |
| Sample stream | Quantized amplitude, timing and waveform context | Clipping and channel calibration errors |
| Three amplitudes and three relative times plus a sample index and channel | Local extrema and event timing | Collisions, noise peaks and discarded waveform shape |
| Sorted counts | Rate and estimated unit identity within bins | Mistaken assignments, saturation, drift and lost fine timing |
| Learned state | Task-dependent history | Shift between sessions, hidden reliance on cues and limited auditability |

## Sorting evidence

- [MEArec methods summary](https://github.com/SpikeInterface/MEArec/blob/071899cae6eab7a6c261a6abb777a03d45135fa5/README.md) combines extracellular action-potential templates, spike trains, modulation and noise. SpikeStack uses its own simpler synthetic fixtures. A future MEArec run would need pinned templates, licenses and collision tests. No MEArec result is claimed.
- [SpikeInterface comparison guide](https://github.com/SpikeInterface/spikeinterface/blob/092beacc26b532b6971849269b19d64e2c15ac18/doc/modules/comparison.rst) describes event matching with a 0.4 ms default tolerance, one-to-one Hungarian unit matching and accuracy TP/(TP + FP + FN). Our [protocol](plan.md) uses ±4 samples at 20 kHz, or ±0.2 ms, and freezes a unit mapping from calibration. Conditional accuracy among matched spikes omits detection failures. Show it alongside recall, precision and correct assignments divided by all injected events. These metrics have different denominators.
- [Kilosort4 developers](https://github.com/MouseLand/Kilosort/blob/99f31f6c4fa363c9cf81cf8a907d596cdadaafb5/README.md) describe a Phy quality label based on estimated contamination below 20% inferred from refractory violations. That quality check cannot establish identity accuracy against hidden truth. Kilosort was neither run nor bundled.

## How timestamps and rights travel

- [NWB ElectricalSeries](https://github.com/NeurodataWithoutBorders/nwb-schema/blob/3ada52e0152847c937e168fd9565d95b37582112/core/nwb.ecephys.yaml) places time first, references the electrode table and defines voltage conversion. Preserve ADC codes and calibration metadata. Unknown conversion prevents a claim in volts. [NWB Units](https://github.com/NeurodataWithoutBorders/nwb-schema/blob/3ada52e0152847c937e168fd9565d95b37582112/core/nwb.misc.yaml) stores ascending spike times in seconds relative to the session reference. Binned counts cannot recover original spike times.
- [BIDS task events](https://github.com/bids-standard/bids-specification/blob/4f852ae8d4d6e0fa644c6de2108800d1ef7a6ee1/src/modality-agnostic-files/events.md) can include stimuli, responses and overlapping events. Preserve original cue, response and inferred target as separate records. Document custom columns in JSON. A standalone events table needs its associated recording and validation before claiming dataset conformance.
- [DANDI licensing guidance](https://github.com/dandi/dandi-docs/blob/894a1770db552c318bdb12e431a07f68ab78ed93/docs/user-guide-sharing/data-licenses.md) distinguishes CC BY 4.0 and CC0. Check the specific Dandiset, attribution, change notice and original consent conditions before reuse. Empty approval fields do not grant permission. No clinical or private recordings enter this project.

## What the public benchmark measures

**MEASURED, processed.** Churchland and Kaufman's [MC_Maze, 000128](https://github.com/dandisets/000128/blob/6f994f783340afde868da99ec741144992780407/dandiset.yaml) and [MC_Maze_Large, 000138](https://github.com/dandisets/000138/blob/9b727ec8af566ba7288d8f8a0250579dd84ad495/dandiset.yaml) describe sorted spiking from motor and dorsal premotor arrays during delayed reaches around barriers, with velocity calculated offline. Both pinned draft metadata files specify CC BY 4.0. Only the latter underlies the [CATNIP workshop derivative](https://github.com/catniplab/latent_dynamics_workshop/blob/2b7e8ef2daa06515d6e4fccdc7f3d317967caab6/mc_maze/data/monkey.hdf5). The release describes 500 training and 100 test reaches. The derivative contains 250 training and 249 validation reaches from one rhesus macaque, 122 count columns and 110 bins per reach. Its 181,914 spikes are counts summed across the included windows. The missing row relative to 500 is unexplained. The official test split is separate.

**Timing assumption.** The [workshop script](https://github.com/catniplab/latent_dynamics_workshop/blob/72e00f87c4a1ddaa5e251dfcc224dac12cd09b9f/mc_maze/data_preprocessing.py) specifies 5 ms bins and an 80 ms offset. Count bin zero begins at −180 ms and velocity bin zero at −100 ms relative to the annotated movement onset. Simultaneous pairs start at count bin 16 and velocity bin zero. The original filtering delay, unit identities and physical velocity units remain uncertain. See [the public trial protocol](../public/PLAN.md) for the causal history and baseline.

**PREDICTED.** [Neural Latents Benchmark](https://github.com/neurallatents/nlb_tools/blob/42f8410b88e12db136910fa2f888b025ea0aa2ae/README.md) describes four datasets and a primary task of inferring held-out neurons' firing rates from other neurons. Its [bits per spike](https://github.com/neurallatents/nlb_tools/blob/42f8410b88e12db136910fa2f888b025ea0aa2ae/nlb_tools/evaluation.py) measure compares log likelihood with a mean-rate null. This differs from radio bits per second, cursor throughput and velocity R². The maintainers report making challenge test targets public in January 2026. A fresh independent test still needs isolation from tuning.

[MOABB](https://github.com/NeuroTechX/moabb/blob/4d7b59edece2ba0fdacf44ccd289c62e88d43fe7/README.md) demonstrates cross-session evaluation for EEG. That split design motivates separate same-day, shifted-day and few-shot results. Its sample rates and EEG paradigms do not establish an intracortical decoder baseline.

## Model boundary

The [Universal Brain Model paper](https://github.com/facebookresearch/universal-brain/blob/57091e4458ab1a97f2507bd05e66a4dfb182b212/paper/universal_brain_model.pdf) matched the paper in the supplied repository ZIP byte for byte. The team reports 113.1k hours across 526 studies, masked reconstruction and stimulus-related prediction for EEG, MEG, iEEG, fMRI and fNIRS. The discussion reports first aggregate rank on each device against 60 comparator models over 74 unique tasks, with a top-three rank on 73% of 132 task–device pairs. The authors explicitly exclude single-neuron spiking and animal recordings from pretraining. The [processor](https://github.com/facebookresearch/universal-brain/blob/57091e4458ab1a97f2507bd05e66a4dfb182b212/universal_brain/processor.py) selects a device-specific tokenizer. A spike-count matrix requires its own validation. The [README](https://github.com/facebookresearch/universal-brain/blob/57091e4458ab1a97f2507bd05e66a4dfb182b212/README.md) says v0.1 checkpoints used a subset, code is MIT and weights are CC BY-NC 4.0. No weights were used. These are authors' claims, outside the SpikeStack benchmark.

## Access gaps

The cloud proxy denied HTTPS CONNECT before TLS for the [requested DJ Seo clip](https://youtu.be/0QijTRkE5xY), its YouTube page, a [possible longer transcript](https://lexfridman.com/neuralink-transcript/), [Neuralink](https://neuralink.com/), its [blog](https://neuralink.com/blog/), a PRIME update and the [2019 paper](https://www.jmir.org/2019/10/e16194/). No dialogue, six-feature convention, link timing, hardware performance or production algorithm is attributed to these pages. No affiliation or endorsement.

Direct access also failed for the [Hochberg intracortical study](https://www.nature.com/articles/nature04970), [Churchland paper](https://www.nature.com/articles/nature11129), [Kilosort4 paper](https://www.nature.com/articles/s41592-024-02232-7), [MEArec paper](https://link.springer.com/article/10.1007/s12021-020-09467-7), [NLB paper](https://arxiv.org/abs/2109.04463), benchmark website and DANDI web interface. The technical comparisons above rely on the cited developers' documentation and dataset metadata. They do not constitute a review of those inaccessible articles.
