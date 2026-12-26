# Telepathy Studio design file

[Preview the design frames](https://linked.davidtphung.com/preview/?file=studio) in the browser. The original design file stays in this repository. The [web prototype](https://linked.davidtphung.com/) is the interactive implementation. The file contains design references and editable components. Use Inter and JetBrains Mono.

| Page | Use |
|---|---|
| 00 · Studio guide | Story, palette and typography |
| 01 · Screens | 21 captured references from the browser at desktop and phone widths |
| 02 · Editable layouts | Corresponding frame trees, editable labels, grouping, layout and surface treatments |
| 03 · Components | 233 component nodes including signal controls, toggles, navigation, music controls and activity panels |
| 04 · Process | Concept sketch, wireframe and working prototype |

The document was generated from actual rendered layouts using OpenPencil’s scene graph and Kiwi exporter. It was read back using OpenPencil and openfig-core. Figma desktop import has not been tested. Some visual details, including GPU surfaces, scope traces, rendered icons, complex controls and charts, are raster layers. Reference screenshots preserve exact appearance where font metrics, clipping or gradients in the editable frames differ. The audio player example uses a generated melody. Hardware screens represent synthetic input.

## Framing

A cursor can be accurate yet exhausting. Consider changing the volume from bed with a single switch. The relevant outcome is whether the person can lower it quickly, hear the change and recover from an unwanted selection without needing help. A benchmark alone misses whether the person feels in control.

## Working personas and journeys

These are hypotheses to guide evaluation. They do not describe study participants.

| Person and context | Journey | Likely breakdown | Design response and next question |
|---|---|---|---|
| Maya has high-level paralysis and uses a reliable switch with head support | Choose music → listen → reduce volume → rest | A fast scan passes the control before the pulse arrives | Adjustable scanning, persistent controls and explicit pause. How might we give pause priority without slowing creative tasks? |
| Ren has variable hand control after a stroke and enjoys composing | Try timbres → record eight steps → change step three → share | Jitter inserts a second event or replaces the wrong step | Single-step undo, selection outlines and offline WAV. How might we make a mistaken note easy to hear and replace? |
| Alex loses endurance during a conversation and uses eye movement | Find a phrase → confirm → show it → clear | A spontaneous blink appears deliberate | Require repeat selection when confidence is low. How might we let a person reject a phrase before it appears? |
| Sam facilitates a self-pilot and needs to understand a slow trial | Inspect signal → choose input → run a short task → export | The chart can make model output look measured | Mark modeled traces, log source per frame, retain misses. How might we separate decoder latency from movement time? |

## Principles and discarded approaches

1. **Mask noise honestly.** Show a compact glance strip. Hide the four moving traces until requested. Hold N to compare the pointer with the reticle.
2. **Protect agency.** Lower confidence suppresses prediction. A blink, EMG event or switch remains a fallible input. Never infer consent or diagnosis from one.
3. **Make errors cheap.** One undo is more predictable than a confirmation dialog on every action. Preserve the cost of an error in telemetry even if corrected.
4. **Respect fatigue.** Make dwell optional. A compulsory long wait charges time on every intended action. Provide short trials, rest and voluntary stopping.
5. **Keep feedback redundant.** Color, shape, text and sound reinforce different parts of the interaction. A user can mute or reduce movement.

Loose spring settings can carry the cursor beyond the intended target. Keep underdamping available as an experiment, with a moderate default. The design rejects a permanently visible oscilloscope and compulsory dwell. These are design judgments, not findings from human subjects.

## Engineering constraints

| Constraint | Decision | Cost to investigate |
|---|---|---|
| 5 ms samples, 15–120 ms typical window | Model the delay before the visual spring. Use 0 ms as a simulator control. | A 45 ms window consumes nine samples before movement appears. |
| Four channels at 200 Hz | Budget 800 scalar samples/s. Assign EMG and EOG to separate channels. | 3.2 kB/s at float32 before transport overhead. JSON adds overhead. |
| Noise, baseline drift, packet loss | Notch, bandpass, calibrated RMS, hold last sample and suppress stale pulses. | More smoothing can increase time to target. Simulated dropout is independent, real radio losses may cluster. |
| Battery and radio | Keep inference local. Do not send images. Show received rate and fall back after stale input. | The 350 ms fallback interval is a prototype default. Battery telemetry is unavailable. Test runtime with a real board. |
| Prediction | A fixed-gain alpha-beta filter estimates position and velocity. Project ten ticks when confidence exceeds 0.65. | Abrupt turns break the constant-velocity assumption. Confidence is a heuristic quality signal, not a trained probability. |
| Hands-free access | Scan controls in order, support Enter and adjustable dwell. | Long lists slow access. OS file selection may require assistance. |

## Fidelity and evidence

A sketch checks where to place the target and where attention returns after a miss. A wireframe checks whether controls occlude it. Timing questions need a real loop, so the next prototype uses a running spring and shader. A repeatable timed benchmark is the release check. Revisit those decisions with switch users before drawing conclusions about accessibility.
