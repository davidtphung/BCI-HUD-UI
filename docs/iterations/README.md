# Iteration log

Build milestones are grouped by the decisions they introduced. Screenshots below show the resulting working features. These labels are a retrospective of this prototype, not past public releases or participant results.

| Version | Change and reason | Check |
|---|---|---|
| v0.1 | Standardized timestamps and four-channel samples so a pointer can stand in for a board. | 200 Hz clock and playback tests |
| v0.2 | Put intent state beside the spring. Suppress repeated dwell while resting on a target. | Hold, lock and recovery tests |
| v0.3 | Built the [letter matrix](12-atlas.png) and spring endpoints. Keep the selection prompt stable while mechanics change. | Hit-test desktop and narrow layouts |
| v0.4 | Separated 20-second effective rates from the literal 60-second expression to avoid a threefold ambiguity. | Formula tests and JSON |
| v0.5 | Shared a C++ DSP kernel across web and native. Added TypeScript fallback for immediate local use. | C++ and WASM parity |
| v0.6 | Added momentum, dwell keyboard and gaze focus to show the consequences of smoothing and confirmation. | Guided sequence and keys 1–5 |
| v0.7 | Isolated four sensory recipes in [WebGrid](05-grid.png). Keep grid and recipe fixed during each trial. | Start a timed run and inspect exports |
| v0.8 | Added [creative tasks](06-music.png), familiar desktop actions and switch scanning. | Record a loop, undo and change activities |
| v0.9 | Connected BrainFlow. Simulator fallback keeps the lab playable when input drops. | Synthetic bridge and 200-frame smoke test |
| v1.0 | Fixed event ordering discovered in a delayed click test. Added [local song playback](21-player.png) and downloadable WAV so compositions can leave the lab. | Browser replay, trial exports and deployed static build |

![Spring Lab desktop capture](01-spring.png)

![Creating a melody without precise timing](06-music.png)
