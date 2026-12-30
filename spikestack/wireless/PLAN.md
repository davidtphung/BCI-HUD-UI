# Wireless stress test · before execution

Use the public synthetic protocol in [the original plan](../docs/plan.md). Preserve its adverse conditions and held trials. No hardware or Bluetooth measurements. Fit training-only screened ridge per session. Compare three 15 ms representations for eight channels at the same packet rate.

1. Count the actual SSK2 event frame bytes, including all detections and screening decisions.
2. Send 16 uint8 sorted unit counts with a 14-byte envelope.
3. Project counts to two ridge coordinates and quantize each to signed int8 with per-axis scales from retained training trials only. Send two bytes with the same envelope. Keep the intercept at the receiver.

Assume a connected stream, excluding one-time setup, model delivery and radio overhead. Replay the same 24 whole test trials (384 frames) per policy, in order, with an initially empty FIFO and a fixed 45 ms transport deadline measured from bin closure. Tail-drop when all queue slots including the transmitter are occupied. Mark transmitted frames after deadline late and consume their bandwidth. A shared seeded disruption trace erases three-bin blocks after transmission. Unavailable bins contribute zero counts. Account separately for every failure. Sort assignments are held fixed upstream, so no lost-packet effects on sorter drift are tested.

Compare default 32 kbit/s, three slots, 5% disruption probability and a capacity sweep including an unconstrained 1 Mbit/s control. Primary endpoint is mean held direction R² over five fixed simulated seeds. Report SD, deadline delivery, and all losses. Keep exploratory browser trials distinct from this fixed comparison. Verify the count and feature control recover the stored full-information score. Report failures and retain the existing standard regardless of results.
