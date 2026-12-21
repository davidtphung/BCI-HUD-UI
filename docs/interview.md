# Interview notes

## Five decisions

1. Use a repeatable A, E, C sequence across eras to make the change in input mechanics observable.
2. Track the onset, arrival and commit separately. A single total hides the part that changed.
3. Ship a working simulator first. A missing dongle should not prevent evaluation.
4. Keep target acquisition dark and analysis white to separate motor attention from reading.
5. Add switch-based melody composition. A wrong note is an understandable, low-stakes correction task.

## Three tradeoffs

- Smoothing lowers jitter and can add lag. Show both signals while tuning.
- A confident preview can save travel and can mislead on a sudden turn. Retract it when confidence falls.
- A one-switch scan reduces motor demand, but increases the wait for late controls. Consider grouping by task.

## Two failures and lessons

- A browser test used a 7.5-second timeout for a 20-second trial. The timer was doing its job. Wait for the visible result and verify exported sample count.
- A catch-up step could timestamp an outside click before the movement that produced it. Advance the clock at input boundaries, keep event timestamps ordered and test the boundary case.

Describe these as implementation lessons. No patient research has been conducted.
