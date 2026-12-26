# RETURN · Contact routing bench

A small executable model of the proposed chime controller. It returns data describing what the controller would request. It never moves an actuator, produces vibration, plays audio or accesses human signals. The browser prototype is separate.

## Reproduce the checks

With Node.js 18 or later, open this directory and run `node check.mjs`. No install or network access is needed. A failed assertion stops the run. A successful run replaces `results.csv` with the scenario names and observed counts. Each row starts a fresh simulation.

The packaged run passed 20 scenarios on Node.js 24.22.3. A timeout in a fault scenario is an expected result. Counts describe deliberately chosen cases, so they cannot estimate real failure rates.

## Read the contract

- A staged C, E or G can change or be canceled silently. Only an explicit send while staged creates one strike request. Further attempts during the wait are discarded.
- A report must name the same request ID and key. Arrival is measured at the router on a monotonic clock. At 799 ms a match is timely. At 800 ms the deadline has already expired, even if a scheduled timer was delayed.
- Touch defaults off. A match can request one 35 ms tap if touch was enabled and the performer did not park. Receiving a duplicate report has no effect.
- Park clears a staged choice and blocks play. After send, the existing request can still resolve. A remaining Park suppresses touch and requires explicit resume. Cancel after send cannot retract the note.
- A missing match latches a fault. The performer must check the instrument and issue a manual reset. Reset clears the fault without sending a note or reusing a prior request ID. A new strike requires a new selection and send.

## Read the limits

One router represents one continuous simulated session. A host supplies ordered events with nondecreasing times in milliseconds and should send a tick at the deadline to update the screen during silence. The model also checks elapsed time on every event.

IDs are unique through manual resets within the same session. Before connecting hardware, isolate messages across restarts with a new session identifier and verify the sensor independently. A matching message cannot establish that a real contact occurred, that the note sounded, or that anyone felt a tap. The deadline and tap duration are design choices awaiting physical and perceptual testing.
