# When does a click feel complete?

**David T Phung** · Telepathy Studio · Interaction design and engineering · Independent concept

[Interactive case study](https://linked.davidtphung.com/case-study/) · [Try the prototype](https://linked.davidtphung.com/) · [Figma file](design/Telepathy-Studio.fig)

[![Spring overshoot chart with a control for switching damping values](iterations/designer-case.png)](https://linked.davidtphung.com/case-study/)

## Problem

A pointer with a delayed decoder has two clocks. A person starts a movement, then waits for a visual response. An interface that hides jitter can lengthen that wait. When there is no mechanical click, a second attempt may look reasonable even if the first one was accepted.

## Design question

Could a person using a single reliable action choose a target, know when it registered and cheaply undo a mistake? I chose a melody as a second task because changing one note makes selection and correction meaningful.

## Process

I separated physical input, a 200 Hz decoder and the rendered cursor. The same target sequence supports five interaction concepts. A scope stays hidden during play, while a timing plot separates movement onset from first visual arrival and commit. A spring model made stiffness and damping testable. I made the dwell interval adjustable because waiting is a cost on every successful action.

[Try the simulator](https://linked.davidtphung.com/). Increase latency and hold N. Follow the white reticle into a mint target. Compare the same WebGrid size with and without magnetic attraction. In Daily Life, record a phrase using eight notes and listen back.

## What changed

A 100 px step overshot by 37 px with damping 8. At 18 the overshoot fell to 5 px. I kept the higher damping as the default. The [bench checks](iterations/bench-checks.md) also show how much waiting a compulsory dwell adds and how many targets an always-open scope hides on a phone.

In Spring Lab, choose **Raw vs Elastic** to select the same sequence of targets for 15 seconds per cursor. Compare missed clicks alongside median time. In free play, press **P** to park mid-movement, then press **P** again to recover. Pending clicks clear and the cursor waits at center for a new aim.

## The cost of a more sensitive switch

In the [Ganglion study](https://linked.davidtphung.com/case-study/#session), the player follows eight cues and composes a sixteen-step phrase twice. The first take uses a fixed 40 µV muscle threshold. Five seconds of rest and five seconds of gentle activation give the second take its threshold. Optional fatigue ratings bracket each take. Listen to both takes with the player. A note played during an intended rest can feel more disruptive than a missing note.

The **simulated example** scores five of eight cues correctly before calibration and six after. Two softer gestures start registering, along with one unwanted click during a rest. Three additional notes sound in the phrase. The example has no fatigue ratings. No participant results are published.

[Record a local session](https://linked.davidtphung.com/recorder/) with the [four-channel setup guide](study/ganglion.md). The player can inspect each detected click and replay the very same signals under the other threshold. That separates a change in detection from a change in the way someone moved. The fixed-order comparison leaves practice, fatigue and recovery as possible explanations for differences between takes.

## Keeping the target during a pinch

In the [camera study](https://linked.davidtphung.com/case-study/#pinch), pinching changes the fingertip location just as the user wants to confirm a target. The prototype holds the last open-hand aim through closure. Try **Head + pinch** or **Finger + pinch** in [camera settings](https://linked.davidtphung.com/#camera). Check that a held gesture produces one click, then release fully to arm the next. Repeating the action with the hand briefly out of frame tests recovery.

## Implementation

[Spring animator](../src/engine/CustomSpringAnimator.ts) · [Three.js and WebGPU](../src/shaders/ZeroHapticReticle.ts) · [SwiftUI](../macos-native/AtlasMac/Studio.swift) · [Metal](../macos-native/AtlasMac/Reticle.metal) · [C++20 DSP](../cpp/bci_dsp.cpp)

## Engineering outcome

An automated 20-second browser exercise exported 4,000 sample frames, two intentionally correct selections and one intentional miss. That exercise caught an event-ordering issue and now has a regression test. A synthetic board exercised the four-channel bridge. An eight-note composition survived export to WAV and playback with a single-switch command. These are software checks. Human performance and comfort remain open questions.

## Next experiment

Invite switch users to choose a comfortable scanning speed and a preferred feedback cue. Counterbalance two short trials, allow breaks, and record correction cost together with self-reported effort. Then test one real listening task. A faster score is not a win if stopping the song becomes harder.

[Design file](design/Telepathy-Studio.fig) · [Iteration log](iterations/README.md) · [Study kit](study/README.md)
