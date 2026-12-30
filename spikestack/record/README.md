# SpikeStack record 0.1 · PROPOSAL

A local export of one **SIMULATED** session, with **PREDICTED** event features, cluster assignments and screening decisions. Zero participants. No biological species, measured brain signals, anatomy, observed human intention or participant clock. A schema review is required before adopting this proposal. It leaves the separate Brainweave BCI-Record unchanged.

## Reproduce

Use CPython 3.12, a C11 build of the extractor and the generated `build/session.npz`. Run from the SpikeStack root with the [optional packages](requirements.txt) installed in a dedicated environment. The main synthetic experiment works without this exporter.

```sh
make -C firmware all
python3 -m pip install -r record/requirements.txt
python3 -IB record/export.py build/session.npz build/record
python3 -IB record/export.py --check build/session.npz build/record
python3 -IB record/test_export.py -v
```

The output path must be new and its parent must exist. An export is staged and read back before the directory becomes visible. Use `--check` for an existing export. If the code or session changes, retain the previous input and matching source revision and export into a new directory. Work only with trusted local files. The replay runs the compiled local extractor.

## Data contract

[JSON Schema 2020-12](proposal.schema.json) covers `record.json`. The [semantic validator](export.py) regenerates the adverse session from its seed, replays threshold detection, reconstructs quality masks, refits the online sorter and recomputes counts and cue review flags. Every submitted array must equal this replay, including dtype. Simulations from other generators, public sessions and clinical data are outside the contract.

| Item | Definition |
| --- | --- |
| Clock | Assigned zero, 20,000 scans/s, zero-based half-open intervals. 136 trials × 4,800 scans = 32.64 s. Bin width 300 scans = 15 ms. Bin and event times denote support or trough, never the time a downstream decision is available. |
| Channels | Eight ordered synthetic lanes numbered 0–7. ADC codes in [−512, 511]. No gain, spatial coordinates or impedance. |
| Injection truth | `sample, channel, local_unit`. Generator IDs 0 and 1 remain distinct from unsupervised labels. Preserve all injected spikes and collisions, even if missed. |
| Detected events | Stable order by `sample, channel`. Three high-pass ADC counts and three offsets in scans. `cluster=-1` for rejected observations. `keep` marks retention after the robust channel and clipping screens. See [firmware](../firmware/README.md). |
| Bin joins | Bin i owns scans [300i, 300i + 300). Slice feature rows [`start_row`, `stop_row`) in O(1) plus returned rows. Empty ranges are valid. Counts include retained events in column `2*channel+cluster`. |
| Labels | `target` is the generator reference. `cue` is a potentially corrupted class. Both encode kπ/4 radians from +x. `flagged` denotes out-of-fold disagreement on the first 80 trials. A zero on later trials means unassessed. Keep truth outside feature training. |
| Splits | Trials [0,80) training including [0,32) calibration. [80,104) same-day test, [104,112) recalibration, [112,136) shifted test. Simulated shift, no separate day of observation. |
| Provenance | Source files and input NPZ identified by SHA-256. Field values carry shape, dtype, method, evidence flag and SHA-256 over logical C-order bytes. Hashes detect changes against a trusted baseline. Estimated features have no calibrated uncertainty. |

## Read the formats

- **NWB/HDF5** · `session.nwb`. The epoch 1970-01-01 UTC is a required placeholder. `acquisition/raw` uses a generic [NWB TimeSeries](https://nwb-schema.readthedocs.io/en/latest/format.html) with ADC counts. A voltage ElectricalSeries would require a calibrated gain. The processing module `spikestack` contains count and rail time series and tables for injected spikes, detected features, channel quality and bin ranges. Trial intervals have exact start samples, task labels and split. Scratch `proposal` carries the record. The test runs PyNWB schema validation and reads every table and stream back.
- **Zarr v3** · `session.zarr` is a column store. Each field in a table is a separate array. The raw array uses one trial per chunk. Counts are flattened to bin × 16 and rail flags to bin × 8, encoded as 0/1. Root attributes carry the proposal. This is a standalone Zarr layout, independent of NWB-Zarr.
- **BIDS task events** · `sub-sim_task-direction_events.tsv` gives onset and duration in seconds alongside zero-based sample, task type, reference, cue, review flag and split. The JSON sidecar explains the extra columns. The [BIDS events convention](https://bids-specification.readthedocs.io/en/stable/modality-agnostic-files/events.html) is used for this pair only. No full BIDS dataset validation or DANDI readiness is claimed.

Example for a single bin in the column store, after export.

```python
import zarr
s = zarr.open_group("build/record/session.zarr", mode="r")
i = 1280
lo = int(s["bins/start_row"][i])
hi = int(s["bins/stop_row"][i])
print(s["features/sample"][lo:hi], s["counts"][i])
```

The six tests check bin and split boundaries, a changed reference class, altered TSV duration, damaged raw NWB values, shifted Zarr row indices, valid replay and refusal to overwrite. They use temporary generated fixtures. Bytewise identity of complete HDF5 files is not expected because object IDs and creation times can vary.
