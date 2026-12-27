# Self-pilot and voluntary usability check

For recorded muscle-switch input, use the separate [OpenBCI Ganglion protocol](ganglion.md). It includes a before-and-after calibration report for accuracy, fatigue and music creation.

Choose **Self-test** for your own pilot. Keep it separate from **Volunteer** sessions. Ask before recording or saving any observations. Leave out names, health details, images and physiological data. For research with participants, seek appropriate review and accessible informed consent.

## Six-note usability session

Can someone tell when a note registers and resume after a break without an unintended selection?

Open the [standalone session](https://linked.davidtphung.com/usability/) or `/usability/` locally. It uses the simulator without a headset, camera or board. Set a comfortable volume. Keep the input method, window size and sound settings the same across rounds.

### Facilitator script

1. “Would you like to play six notes twice while I watch? The page counts attempts and times selections. You can rest, skip questions or stop at any point.” Wait for consent and agree on a stop signal.
2. Offer one practice note. “Aim at the mint circle and select it. If you miss, try the same note again. Go at your own pace.” Click, lift after dragging on touch, or aim with the arrow keys and press Enter. The cursor center must be on or inside the circle.
3. The page pauses automatically after note three. “Take as much time as you like. Continue when you’re ready.” The cursor resumes at center. Watch for retries or requests for help on note four.
4. After **each round**, ask “How easy or difficult was that? What told you a note had registered? When you resumed, what did you intend to play and what happened?” The rating (1 very hard to 5 very easy), report of help resuming and observation are optional.
5. Change **one setting**. Raise damping from 8 to 18 or increase target radius by 40%. Repeat the same six notes **C, G, D, A, E, C′** with the same break and questions.
6. Review the results together. “May I save these results and comments on this device?” With permission, download JSON or choose **Print or save PDF**. Ask separately before sharing or quoting. Delete the file on request.

### Compare the two rounds

Compare median time per note, time to note four after rest, total active time, misses and error rate alongside any feedback. Timing starts at round start, the preceding hit or resume and ends at the next hit. It includes retries and excludes pauses. Error rate is misses divided by all explicit attempts. Changes are **after minus before**, with error rate changes in percentage points.

Report the change tested, assistance and stopped rounds. A miss alone cannot tell you what someone intended. The baseline always comes first, so practice or fatigue may explain a difference.

## Separate Spring Lab walkthrough

Invite someone to try Spring Lab only after they agree. Explain they may stop at any time. Ask them to aim for a mint target, park while moving, wait and recover. Observe whether a selection fires during the break and whether they can aim again without help. Ask when they felt safe to rest.

Choose **Raw vs Elastic** for two 15-second rounds. Ask which felt easier and when each selection felt complete. This quick check always runs direct aim first, so the second round may reflect practice or fatigue. A longer comparison should counterbalance order as described below.

The results drawer offers a local JSON download with optional feedback. Save only with permission and omit identifying information. Closing clears the comparison. Ask separately before publishing any observations. This task uses separate scoring from WebGrid.

## Longer WebGrid and music protocol

1. Ask “Would you like to try a few controls for up to five minutes? You can skip anything or stop.” Agree on a stop signal. Explain that the 1988 concept has changing highlights. Offer reduced motion, high contrast, input choice and breaks. Check quiet listening volume.
2. Practice in Spring Lab. Say “Choose the mint target in whichever way feels comfortable. You can undo a recent selection.” Avoid coaching after the first success.
3. Try two 20-second WebGrid trials with the same grid and input. Randomize which comes first, raw control or elastic tension. Give at least a minute between them or stop earlier. Repeat with reversed order on a different day if useful.
4. Say “Make a short tune, change one note and play it back. Stop it when you want.” For a listening task, let the person choose a local song. Ask them to start it and make it quieter. Record help needed to use the file picker separately.
5. Ask “When did you know the action worked? Was there a moment you wanted it to stop?” Offer the questionnaires below. Let the person decide what may be saved. Delete data on request.

### WebGrid measures

Record condition, input, order, grid, cue, duration, hits, misses, false clicks, corrections and rest time in [results.csv](results.csv). Use the in-app trial comparison for an immediate view. The [analysis notebook](../../analysis/session.ipynb) recomputes metrics and combines optional survey rows without a network request.

- The requested WebGrid expression is `log2(N_click × grid² − 1) × max(correct − incorrect, 0) / 60`. N_click is one. Effective BPS scales the fixed-minute expression by 60 / observed seconds. Atlas uses a common 6×6 reference. This is a task score and cannot establish clinical information transfer capacity.
- Median selection time covers successful, retained choices. Travel is in logical CSS pixels. Error rate is false clicks / all clicks. A corrected false click remains in the error rate. Correction cost is elapsed time from commit to undo. An unattempted prompt counts separately as missed.
- Alignment shift is estimated visual arrival minus intent onset. Missing visual arrivals stay null. Report sample source and any fallback. Avoid pooling synthetic and hardware data.

### SUS

Rate each item 1 (strongly disagree) to 5 (strongly agree). Adapted from Brooke’s System Usability Scale. For odd items subtract one from the answer. For even items subtract the answer from five. Multiply the sum by 2.5. Omit the score if any answer is missing.

1. I would like to use this system frequently.
2. I found the system unnecessarily complex.
3. I thought the system was easy to use.
4. I would need technical support to use this system.
5. I found the functions well integrated.
6. I thought there was too much inconsistency.
7. I think most people would learn to use this system quickly.
8. I found the system cumbersome.
9. I felt confident using the system.
10. I needed to learn a lot before getting started.

### Raw NASA-TLX

Rate each from 0 to 100 after each condition. Ask about mental demand, physical demand, time pressure, performance, effort and frustration. For performance use 0 for perfect and 100 for failure. For other items use 0 for low and 100 for high. Average all six for the unweighted raw score. Keep missing answers blank. See the [NASA TLX materials](https://humansystems.arc.nasa.gov/groups/tlx/).

### Results template

Report sample size, completed and stopped tasks, task order, medians, ranges, help required, comfort, comments approved for use and missing data. Describe a proposed change and what evidence would reverse it. Empty cells mean unobserved. No participant data is included.
