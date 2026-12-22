"""Local BrainFlow-to-browser bridge. Only the first four EXG channels leave this process."""
import argparse
import asyncio
import json
import math

from brainflow.board_shim import BoardShim, BoardIds, BrainFlowInputParams
from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed


async def run(options):
    params = BrainFlowInputParams()
    params.serial_port = options.port or ""
    params.mac_address = options.address
    board_id = (BoardIds.SYNTHETIC_BOARD if options.synthetic else
                BoardIds.GANGLION_NATIVE_BOARD if options.native else BoardIds.GANGLION_BOARD).value
    board = BoardShim(board_id, params)
    rate = board.get_sampling_rate(board_id)
    channels = board.get_exg_channels(board_id)[:4]
    if len(channels) != 4:
        raise ValueError("Expected four EXG channels")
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
    origins.extend(options.origin)
    board.prepare_session()
    try:
        board.start_stream()
        async with serve(accept, "127.0.0.1", 8765, origins=origins, max_size=1024, compression=None):
            print(f"Listening on 127.0.0.1:8765 | {board_id=} | {rate} Hz → 200 Hz", flush=True)
            phase = 0
            index = 0
            while True:
                await asyncio.sleep(.015)
                data = board.get_board_data()
                packets = []
                for column in data[channels].T:
                    phase += 200
                    if phase < rate:
                        continue
                    phase -= rate
                    samples = column.tolist()
                    if not all(map(math.isfinite, samples)):
                        continue
                    packets.append({"ch": samples, "t_ms": index * 5,
                                    "board": "Synthetic" if options.synthetic else "Ganglion"})
                    index += 1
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
            board.stop_stream()
        finally:
            board.release_session()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--synthetic", action="store_true")
    mode.add_argument("--port", help="Ganglion USB dongle serial path")
    mode.add_argument("--native", action="store_true", help="Native BLE instead of USB dongle")
    parser.add_argument("--address", default="", help="Optional Ganglion BLE identifier")
    parser.add_argument("--origin", action="append", default=[], help="Additional trusted browser origin")
    try:
        asyncio.run(run(parser.parse_args()))
    except KeyboardInterrupt:
        pass
