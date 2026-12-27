"""Local BrainFlow-to-browser bridge. Only the first four EXG channels leave this process."""
import argparse
import asyncio
import json
import math

from brainflow.board_shim import BoardShim, BoardIds, BrainFlowInputParams
from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed

if __package__:
    from .doctor import serial_candidates
else:
    from doctor import serial_candidates


def choose_usb():
    try:
        ports = serial_candidates()
    except OSError:
        raise SystemExit("Cannot list USB ports. Verify the receiver in OpenBCI GUI and retry.") from None
    if not ports:
        raise SystemExit("No /dev/cu.* serial device found. Check the BLED112 and USB adapter, or try native BLE.")
    print("Choose the Ganglion serial device you identified when plugging in the dongle.")
    for i, path in enumerate(ports, 1):
        print(f"  {i}. {path}")
    selection = input("Port number (Return to cancel): ").strip()
    if selection not in {str(i) for i in range(1, len(ports)+1)}:
        raise SystemExit("No port selected.")
    return str(ports[int(selection)-1])


async def run(options, *, local_ready=None):
    params = BrainFlowInputParams()
    params.serial_port = choose_usb() if options.usb else (options.port or "")
    params.mac_address = options.address
    board_id = (BoardIds.SYNTHETIC_BOARD if options.synthetic else
                BoardIds.GANGLION_NATIVE_BOARD if options.native else BoardIds.GANGLION_BOARD).value
    board = BoardShim(board_id, params)
    rate = board.get_sampling_rate(board_id)
    channels = board.get_exg_channels(board_id)[:4]
    if not options.synthetic and (rate != 200 or channels != [1, 2, 3, 4]):
        raise ValueError("Unexpected Ganglion EXG profile. Check the BrainFlow version.")
    if len(channels) != 4:
        raise ValueError("Expected four EXG channels")
    timestamps = board.get_timestamp_channel(board_id)
    packages = board.get_package_num_channel(board_id)
    peers = set()

    async def accept(ws):
        peers.add(ws)
        try:
            await ws.wait_closed()
        finally:
            peers.discard(ws)

    # Permit the two local Vite servers without trusting every service on the Mac.
    origins = [f"http://{host}:{port}" for host in ("localhost", "127.0.0.1")
               for port in (5173, 4173)]
    if options.studio:
        origins = ["https://linked.davidtphung.com"]
    origins.extend(options.origin)
    # The standalone kit serves just one origin. Other Vite servers and
    # the public website must not receive the local kit's data.
    if local_ready is not None:
        origins = ["http://127.0.0.1:4173"]
    print("Allowed browser origins:", ", ".join(origins), flush=True)
    board.prepare_session()
    started = False
    try:
        board.start_stream()
        started = True
        async with serve(accept, "127.0.0.1", 8765, origins=origins, max_size=1024, compression=None):
            print(f"Listening on 127.0.0.1:8765 | {board_id=} | {rate} Hz → 200 Hz", flush=True)
            if local_ready is not None:
                local_ready.set()
            phase = 0
            index = 0
            first_stamp = None
            while True:
                await asyncio.sleep(.015)
                data = board.get_board_data()
                packets = []
                for col, column in enumerate(data[channels].T):
                    phase += 200
                    if phase < rate:
                        continue
                    phase -= rate
                    # Preserve gaps in the bridge sample sequence. Never turn a
                    # rejected sample into an apparently complete recording.
                    tick = index * 5
                    index += 1
                    samples = column.tolist()
                    stamp = float(data[timestamps, col])
                    package = float(data[packages, col])
                    if not all(map(math.isfinite, [*samples, stamp, package])):
                        continue
                    if first_stamp is None:
                        first_stamp = stamp
                    packets.append({
                        "ch": samples, "t_ms": tick, "hz": 200,
                        "board": "Synthetic" if options.synthetic else "Ganglion",
                        "board_id": board_id, "packet": int(package),
                        "brainflow_ms": round((stamp - first_stamp) * 1000, 3),
                    })
                if packets and peers:
                    payload = json.dumps(packets, separators=(",", ":"))
                    for peer in tuple(peers):
                        try:
                            await asyncio.wait_for(peer.send(payload), timeout=.1)
                        except (ConnectionClosed, TimeoutError):
                            peers.discard(peer)
                            await peer.close()
    finally:
        try:
            # Stopping an unstarted BrainFlow stream can mask the original error.
            if started:
                board.stop_stream()
        finally:
            board.release_session()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--synthetic", action="store_true")
    mode.add_argument("--usb", action="store_true", help="Choose a macOS serial port interactively")
    mode.add_argument("--port", help="Ganglion USB dongle serial path")
    mode.add_argument("--native", action="store_true", help="Native BLE instead of USB dongle")
    parser.add_argument("--address", default="", help="Optional Ganglion BLE identifier")
    parser.add_argument("--studio", action="store_true", help="Allow the HTTPS studio instead of local Vite")
    parser.add_argument("--origin", action="append", default=[], help="Additional trusted browser origin")
    try:
        asyncio.run(run(parser.parse_args()))
    except KeyboardInterrupt:
        pass
