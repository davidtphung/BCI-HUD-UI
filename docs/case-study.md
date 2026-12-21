# When does a click feel complete?

**Telepathy Studio** · Interaction design and engineering · Independent concept

## Problem

A pointer with a delayed decoder has two clocks. A person starts a movement, then waits for a visual response. An interface that hides jitter can lengthen that wait. When there is no mechanical click, a second attempt may look reasonable even if the first one was accepted.

## Design question

Could a person using a single reliable action choose a target, know when it registered and cheaply undo a mistake? I chose a melody as a second task because changing one note makes selection and correction meaningful.

## Process

I separated physical input, a 200 Hz decoder and the rendered cursor. The same target sequence supports five interaction concepts. A scope stays hidden during play, while a timing plot separates movement onset from first visual arrival and commit. A spring model made stiffness and damping testable. I made the dwell interval adjustable because waiting is a cost on every successful action.

[Try the simulator](https://sere.davidtphung.com/BCI-HUD-UI/). Increase latency and hold N. Follow the white reticle into a mint target. Compare the same WebGrid size with and without magnetic attraction. In Daily Life, record a phrase using eight notes and listen back.

## Engineering outcome

An automated 20-second browser exercise exported 4,000 sample frames, two intentionally correct selections and one intentional miss. That exercise caught an event-ordering issue and now has a regression test. A synthetic board exercised the four-channel bridge. An eight-note composition survived export to WAV and playback with a single-switch command. These are software checks. Human performance and comfort remain open questions.

## Next experiment

Invite switch users to choose a comfortable scanning speed and a preferred feedback cue. Counterbalance two short trials, allow breaks, and record correction cost together with self-reported effort. Then test one real listening task. A faster score is not a win if stopping the song becomes harder.

[Design file](design/Telepathy-Studio.fig) · [Iteration log](iterations/README.md) · [Study kit](study/README.md)
