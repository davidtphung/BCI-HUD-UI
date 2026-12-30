# SSK2 · Event transport

[Python codec](../packets.py) · [C producer](../firmware/README.md) · [Tests](../test_pipeline.py) · [Fault injection](https://linked.davidtphung.com/spikestack/#bench)

This is a research transport for a finite recording at 20 kHz. It retains six integer features and a screening decision for each detection. It discards the waveform. The viewer checks frame integrity on the visible excerpt. The receiver in Python additionally enforces canonical data, bounds and ordering.

## Byte layout

Multi-byte fields are little-endian. All CRCs use the unsigned 32-bit value returned by Python's `zlib.crc32` with its default start value. They detect accidental corruption. They provide no authentication.

| Record | Fields in wire order | Bytes |
| --- | --- | ---: |
| Session | ASCII SSK2, channel count u16, frame count u32, CRC over the preceding 10 bytes | 14 |
| Frame | zero-based sequence u32, event count u16, payload length u32, payload, CRC over this header and payload | 14 + payload |
| Event | positive delta, three signed i16 ADC residuals, packed time offsets u8 | 8–10 |
| Decisions | one bit per event in event order, least significant bit first within each byte | ceil(count / 8) |

Each 15 ms bin contains 300 scans. Emit empty frames too. The payload holds the events followed by the decision bytes. A one bit retains an event for sorting. Require zero padding in the final byte. SSK1 is the feature-only variant with a different magic and no decision bytes. The caller must explicitly expect the correct version.

Reset the previous position to −1 at every frame start. Flatten the trough address as `scan_in_bin × channels + channel`, with both indices starting at zero. Store the difference from the previous position as an unsigned base-128 integer, low group first, bit 7 indicating continuation. At most three bytes are allowed. For example, with eight channels the first event at scan 17, channel 3 has position 139 and delta 140, encoded as `8c 01`. The high nibble of the time byte holds 1–8 scans before the trough, the low nibble 1–12 after it. The trough's own relative time is zero. Thus offsets (−3, 0, 2) become `32` in hex.

The receiver checks sequence, size and CRC before exposing a frame. Reject duplicates, non-minimal integers, out-of-range values, bad padding, trailing bytes and incomplete recordings. Earlier valid frames may already have been streamed when an error occurs. Use `decode_screened` to obtain an all-or-error session. Keep the raw samples, quality policy, clock and channel map with the source record. A frame cannot supply that context by itself.

## Budget check

At 512 events per bin, SSK2 requires 4,174–5,198 bytes per bin excluding the one-time stream header. Even the lower bound exceeds 1,875 bytes at an assumed 1 Mbit/s. A larger queue buys time during a transient. It cannot accommodate a sustained excess. Before moving clustering on-device, compare that cost against the loss of auditability from transmitting only counts.
