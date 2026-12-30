# Two independent checks · 2026-12-30 UTC

The held-out animal task tests a decoder. The separate simulation tests firmware detection under known spike timing. Neither validates human intent estimation, cross-day transfer or a clinical device.

## One animal session

The [Pynapple authors’ example](https://github.com/pynapple-org/pynapple/tree/82ded9cb929342e0636d1662d52f480d9793b975#readme) identifies A2929-200711 as animal head-direction data. The [Neurosuite NWB 2.4.0 fixture](https://github.com/pynapple-org/pynapple/blob/82ded9cb929342e0636d1662d52f480d9793b975/tests/nwbfilestest/neurosuite/pynapplenwb/A2929-200711.nwb) has 15 already sorted units, 98,794 spikes across the session and 63,527 tracked samples. Species, acquisition date and external subject provenance remain unconfirmed. The session identifier, animal behavior and units differ from MC_Maze_Large. No day pairing is inferred.

The [repository license](https://github.com/pynapple-org/pynapple/blob/82ded9cb929342e0636d1662d52f480d9793b975/LICENSE) is MIT, copyright Pynapple authors. This analysis treats the bundled test fixture as a software example for local testing. No separate raw data grant was found. Keep NWB files private and publish only aggregate results. The fetch path verifies SHA-256 of license, README and fixture in order against pins in evaluate.py. No repository code is imported from the download.

During wake tracking, count each unit's spikes in disjoint 250 ms intervals, including the left endpoint. Use the last tracked ry angle strictly before each right endpoint, at most 20 ms old. Complete intervals include 44,612 events. Treat tracked direction and sorted timestamps as MEASURED derivatives with unknown sorting and tracking uncertainty. The decoder estimates contemporaneous orientation, which can move during each bin.

Train on the first 1,583 bins, omit four, and evaluate the final 530. Standardize from training statistics only. Fit ridge with penalty 10 to sine and cosine, with an unpenalized intercept. Recover PREDICTED direction by atan2. Mean absolute shortest-arc error was **10.609°**, versus **84.707°** for the training circular mean and **94.406°** after rolling predictions by 30 s. The 95% interval of **9.235° to 12.134°** uses 2,000 circular moving-block bootstrap resamples of test errors with five-second blocks and seed 403. It conditions on this model and recording. Serial dependence beyond five seconds could widen uncertainty. The time-shift control is descriptive.

For another primate task, [MC_RTT metadata](https://github.com/dandisets/000129/blob/34ef4ba36c546a16d4598702a514be7b7be8f34c/dandiset.yaml) lists CC BY 4.0. DANDI and the GitHub LFS media host returned HTTP 403 here. The available NLB test object was only an LFS pointer. No MC_RTT result is inferred.

## Independent ground truth

[SpikeInterface 0.103.0](https://pypi.org/project/spikeinterface/0.103.0/) is MIT, copyright 2019 SpikeInterface. Installed LICENSE SHA-256 is `a38131a45bb35c90fe528ca5378bc238e5e3cc9850a75a6f7a3cb8dff2b1f20d`. Generate five SIMULATED four-second sessions at 20 kHz with eight channels and one unit each, seeds 882–886. Round one simulator unit to one ADC count and clip to ten bits. Run all channels through the C executable at threshold 35. Select the channel with the most negative noiseless template using oracle knowledge. Pair sorted events one to one within ±10 samples.

The 248 detections all matched, with 248/309 pooled recall (80.26%). Seed 883 missed all 61 spikes. Its template reached −5.749 before quantization. The strongest channel's Q8 residual spanned −22 to +20, with minima of −17 to −6 in truth windows. Zero samples reached −35. The diagnostic mirrors ss_filter and checks emitted troughs against the C output. Test adaptive gain on fresh seeds before revising thresholds. This optimistic channel selection cannot establish full-array precision or multi-unit sorting accuracy.

## Reproduce from spikestack in an isolated Python 3.12 environment

```sh
python -m pip install numpy==2.3.5 h5py==3.16.0 scipy==1.17.0 spikeinterface==0.103.0 neo==0.14.2 probeinterface==0.3.0 quantities==0.16.2 zarr==2.18.7 numcodecs==0.15.1 pydantic==2.11.7
make -C firmware all
python -IB extension/test_evaluate.py
python -IB extension/evaluate.py --fetch > /tmp/spikestack-extension.json
diff -u extension/results.json /tmp/spikestack-extension.json
```

Use `--local /private/path/A2929-200711.nwb` instead of `--fetch` for an already reviewed, checksum-matched offline fixture. Eight tests and repeated local and in-memory network runs passed with identical JSON.
