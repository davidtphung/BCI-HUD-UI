# Self-pilot and voluntary usability check

Use Simulator for this short, nonclinical activity. Start with yourself. A friend may freely opt in or stop without explanation. Do not assume anyone agrees to recording. Do not collect health details, names, images or physiological data. Ask before saving even anonymous observations. For research with participants, seek appropriate review and accessible informed consent. No clinical study is represented here.

## Quick cursor walkthrough

Invite someone to try Spring Lab only after they agree. Explain they may stop at any time. Ask them to aim for a mint target, park while moving, wait and recover. Observe whether a selection fires during the break and whether they can aim again without help. Ask when they felt safe to rest.

Choose **Raw vs Elastic** for two 15-second rounds. Ask which felt easier and when each selection felt complete. This quick check always runs direct aim first, so the second round may reflect practice or fatigue. A longer comparison should counterbalance order as described below.

The results drawer offers a local JSON download with optional feedback. Save only with permission and omit identifying information. Closing clears the comparison. Ask separately before publishing any observations. This task uses separate scoring from WebGrid.

## Setup and script

1. Ask “Would you like to try a few controls for up to five minutes? You can skip anything or stop.” Agree on a stop signal. Explain that the 1988 concept has changing highlights. Offer reduced motion, high contrast, input choice and breaks. Check quiet listening volume.
2. Practice in Spring Lab. Say “Choose the mint target in whichever way feels comfortable. You can undo a recent selection.” Avoid coaching after the first success.
3. Try two 20-second WebGrid trials with the same grid and input. Randomize which comes first, raw control or elastic tension. Give at least a minute between them or stop earlier. Repeat with reversed order on a different day if useful.
4. Say “Make a short tune, change one note and play it back. Stop it when you want.” For a listening task, let the person choose a local song. Ask them to start it and make it quieter. Record help needed to use the file picker separately.
5. Ask “When did you know the action worked? Was there a moment you wanted it to stop?” Offer the questionnaires below. Let the person decide what may be saved. Delete data on request.

## Measures

Record condition, input, order, grid, cue, duration, hits, misses, false clicks, corrections and rest time in [results.csv](results.csv). Use the in-app trial comparison for an immediate view. The [analysis notebook](../../analysis/session.ipynb) recomputes metrics and combines optional survey rows without a network request.

- The requested WebGrid expression is `log2(N_click × grid² − 1) × max(correct − incorrect, 0) / 60`. N_click is one. Effective BPS scales the fixed-minute expression by 60 / observed seconds. Atlas uses a common 6×6 reference. This is a task score and cannot establish clinical information transfer capacity.
- Median selection time covers successful, retained choices. Travel is in logical CSS pixels. Error rate is false clicks / all clicks. A corrected false click remains in the error rate. Correction cost is elapsed time from commit to undo. An unattempted prompt counts separately as missed.
- Alignment shift is estimated visual arrival minus intent onset. Missing visual arrivals stay null. Report sample source and any fallback. Avoid pooling synthetic and hardware data.

## SUS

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

## Raw NASA-TLX

Rate each from 0 to 100 after each condition. Ask about mental demand, physical demand, time pressure, performance, effort and frustration. For performance use 0 for perfect and 100 for failure. For other items use 0 for low and 100 for high. Average all six for the unweighted raw score. Keep missing answers blank. See the [NASA TLX materials](https://humansystems.arc.nasa.gov/groups/tlx/).

## Results template

Report sample size, completed and stopped tasks, task order, medians, ranges, help required, comfort, comments approved for use and missing data. Describe a proposed change and what evidence would reverse it. Empty cells mean unobserved. No participant data is included.
