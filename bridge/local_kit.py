"""Run the packaged Studio and its BrainFlow bridge together on loopback."""

import argparse
import asyncio
import contextlib
import json
import logging
import math
import re
import socket
import sys
import threading
import time
import warnings
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from types import SimpleNamespace

with warnings.catch_warnings():
    # The pinned BrainFlow version imports pkg_resources at module load.
    warnings.filterwarnings("ignore", message="pkg_resources is deprecated as an API.*",
                            category=UserWarning, module="brainflow.board_shim")
    from brainflow.board_shim import BoardShim, BoardIds, BrainFlowError
from websockets.asyncio.client import connect
from websockets.exceptions import WebSocketException

if __package__:
    from .stream import run, choose_usb
else:
    from stream import run, choose_usb

HOST = "127.0.0.1"
PORT = 4173
SITE = f"http://{HOST}:{PORT}"
BUILD = Path(__file__).resolve().parents[1] / "dist"
MODES = ("check", "practice", "usb", "native")


class SetupError(Exception):
    """A recoverable setup failure with a specific next step."""


class Studio(SimpleHTTPRequestHandler):
    """Only serve published static files, never the checkout or its logs."""
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".wasm": "application/wasm",
                      ".woff2": "font/woff2", ".vtt": "text/vtt", ".mp4": "video/mp4"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BUILD), **kwargs)

    def log_message(self, *args):
        pass

    def list_directory(self, path):
        self.send_error(404)

    def end_headers(self):
        if getattr(self, "video", False):
            self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        super().end_headers()

    def send_head(self):
        self.video = False
        self.remaining = None
        if self.headers.get("Host") != f"{HOST}:{PORT}":
            self.send_error(403)
            return
        path = Path(self.translate_path(self.path)).resolve()
        if path.is_dir():
            path = (path / "index.html").resolve()
        if (not path.is_relative_to(BUILD) or not path.is_file()
                or any(part.startswith(".") for part in path.relative_to(BUILD).parts)
                or path.name == "CNAME" or path.suffix.lower() in {
                    ".json", ".wav", ".csv", ".mid", ".npz", ".pt", ".npy"}):
            self.send_error(404)
            return
        self.video = path.suffix.lower() == ".mp4"
        # Safari probes the first two bytes. Browsers also request open-ended
        # or suffix ranges on a seek. Only process a single range for an
        # authorized video, leaving all other static responses to the stdlib.
        if self.video and self.command == "GET" and "If-Range" not in self.headers:
            requested = self.headers.get("Range", "")
            match = re.fullmatch(r"bytes=([0-9]{0,18})-([0-9]{0,18})", requested.strip(), re.I)
            if match and any(match.groups()):
                return self.video_part(path, *match.groups())
        return super().send_head()

    def video_part(self, path, first, last):
        try:
            size = path.stat().st_size
            start = int(first) if first else max(0, size - int(last))
            end = min(int(last), size - 1) if first and last else size - 1
            if start > end:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            source = path.open("rb")
        except OSError:
            self.send_error(404)
            return
        try:
            source.seek(start)
            self.remaining = end - start + 1
            self.send_response(206)
            self.send_header("Content-Type", "video/mp4")
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
            self.send_header("Content-Length", str(self.remaining))
            self.end_headers()
            return source
        except BaseException:
            source.close()
            raise

    def copyfile(self, source, outputfile):
        try:
            if self.remaining is None:
                return super().copyfile(source, outputfile)
            while self.remaining:
                block = source.read(min(64 * 1024, self.remaining))
                if not block:
                    break
                outputfile.write(block)
                self.remaining -= len(block)
        except (BrokenPipeError, ConnectionResetError):
            # Seeking or leaving the page can cancel a previous transfer.
            pass


def board_options(mode):
    synthetic = mode in ("practice", "check")
    port = None
    if not synthetic:
        print("Verify your board in OpenBCI GUI, then quit it. Use battery power only.")
        print("Disconnect electrodes before charging. Keep only your intended board on nearby.")
        if mode == "usb":
            print("Use the /dev/cu.* device that appeared when you plugged in the Ganglion dongle.")
            port = choose_usb()
        else:
            print("Use Terminal's Bluetooth permission. For a BLED112 dongle choose USB instead.")
        if input("Start reading four channels from this board? [y/N] ").strip().lower() not in ("y", "yes"):
            raise SystemExit("No board opened.")
    return SimpleNamespace(usb=False, port=port, address="", synthetic=synthetic,
                           native=mode == "native", studio=False, origin=[])


def check_board_profiles():
    for board in (BoardIds.GANGLION_BOARD, BoardIds.GANGLION_NATIVE_BOARD):
        # Fail before opening a board if the driver no longer matches the
        # EXG rows, timestamp and marker fields in the GUI playback reader.
        if (BoardShim.get_sampling_rate(board.value) != 200 or
                BoardShim.get_exg_channels(board.value) != [1, 2, 3, 4] or
                BoardShim.get_emg_channels(board.value) != [1, 2, 3, 4] or
                BoardShim.get_num_rows(board.value) != 15 or
                BoardShim.get_package_num_channel(board.value) != 0 or
                BoardShim.get_timestamp_channel(board.value) != 13 or
                BoardShim.get_marker_channel(board.value) != 14):
            raise SetupError("Unexpected Ganglion profile. Use the pinned BrainFlow version.")


def check_row(row, expected_id, previous):
    expected_name = "Synthetic" if expected_id == -1 else "Ganglion"
    if (not isinstance(row, dict) or row.get("board") != expected_name
            or type(row.get("board_id")) is not int or row["board_id"] != expected_id
            or row.get("hz") != 200):
        raise SetupError("The stream source does not match the selected mode. Stop other bridges.")
    channels = row.get("ch")
    if (not isinstance(channels, list) or len(channels) != 4
            or not all(type(v) in (float, int) and abs(v) <= 1e9 for v in channels)
            or type(row.get("t_ms")) is not int or row["t_ms"] < 0
            or type(row.get("packet")) is not int or row["packet"] < 0
            or (expected_id != -1 and row["packet"] > 200)
            or type(row.get("brainflow_ms")) not in (float, int)
            or not math.isfinite(row["brainflow_ms"]) or row["brainflow_ms"] < 0):
        raise SetupError("Missing channel or timing data. Check the board in OpenBCI GUI.")
    if previous is not None and row["t_ms"] - previous != 5:
        raise SetupError("Sample gap. Move the board closer to its receiver and retry.")
    return row["t_ms"]


async def check_samples(expected_id):
    count = 0
    previous = None
    low, high = [math.inf]*4, [-math.inf]*4
    async with asyncio.timeout(8):
        async with connect(f"ws://{HOST}:8765", origin=SITE, proxy=None,
                           compression=None, max_size=65536) as ws:
            started = time.monotonic()
            while count < 400:
                batch = json.loads(await ws.recv())
                if not isinstance(batch, list) or not batch:
                    raise SetupError("Empty sample batch. Check the bridge and retry.")
                for row in batch:
                    previous = check_row(row, expected_id, previous)
                    for i, value in enumerate(row["ch"]):
                        low[i], high[i] = min(low[i], value), max(high[i], value)
                    count += 1
                    if count == 400:
                        break
            elapsed = time.monotonic() - started
    rate = 400 / max(elapsed, 0.001)
    if not 160 <= rate <= 240:
        raise SetupError(f"Received {rate:.0f} frames/s. Check the dongle and Bluetooth connection.")
    flat = [f"CH{i+1}" for i in range(4) if high[i] - low[i] < 0.1]
    if expected_id == -1 and flat:
        raise SetupError("Flat synthetic channel. Check BrainFlow installation.")
    source = "Synthetic" if expected_id == -1 else "Ganglion"
    print(f"PASS  {source} / 400 frames / 4 channels / 5 ms spacing / {rate:.0f} frames/s observed")
    if flat:
        print("Flat channels:", ", ".join(flat), "— verify the muscle channel before recording.")


def studio_url(mode, music=False):
    if music:
        if mode not in ("usb", "native"):
            raise SetupError("Choose USB or native for live music.")
        return SITE + "/live/?source=ganglion#setup"
    return SITE + ("/#openbci" if mode in ("practice", "check") else "/recorder/")


async def session(mode, auto_open, music=False):
    url = studio_url(mode, music)
    check_board_profiles()
    print("PASS  Ganglion USB and native profiles / 4 EXG channels / 200 Hz")
    print("MAP   CH1–CH4 = GUI EXG Channel 0–3 = BrainFlow rows 1–4 (µV)")
    try:
        with socket.socket() as test:
            test.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            test.bind((HOST, 8765))
    except OSError as exc:
        raise SetupError("Port 8765 is in use. Stop the other bridge with Control+C first.") from exc
    try:
        site = ThreadingHTTPServer((HOST, PORT), Studio)
    except OSError as exc:
        raise SetupError("Port 4173 is in use. Close the other preview or kit first.") from exc
    with site:
        options = board_options(mode)
        if options.synthetic:
            board_id = BoardIds.SYNTHETIC_BOARD.value
        else:
            board_id = (BoardIds.GANGLION_NATIVE_BOARD if options.native else BoardIds.GANGLION_BOARD).value
        ready = asyncio.Event()
        print("Opening the synthetic board…" if options.synthetic else "Looking for the Ganglion…")
        bridge = asyncio.create_task(run(options, local_ready=ready))
        waiting = asyncio.create_task(ready.wait())
        try:
            done, _ = await asyncio.wait([waiting, bridge], timeout=35,
                                         return_when=asyncio.FIRST_COMPLETED)
            if bridge in done:
                await bridge
                raise SetupError("The bridge stopped before the connection was ready.")
            if waiting not in done:
                raise SetupError("The board did not start. Check the blue LED and close other apps.")
            await check_samples(board_id)
            if mode == "check":
                print("Software check complete. No physical board opened. No recordings saved.")
                return
            thread = threading.Thread(target=site.serve_forever, daemon=True)
            thread.start()
            try:
                print("Studio:", url)
                print("Channel lab:", SITE + "/channels/")
                print("Ganglion Live:", SITE + "/live/#setup" if options.synthetic else studio_url(mode, True))
                if options.synthetic:
                    print("Choose Connect bridge to see test traces. In the recorder choose Practice.")
                elif music:
                    print("Check the nine electrodes, then connect in the local tab.")
                    print("Check each channel for six seconds. Rest, gently activate, then release.")
                    print("Keep the tab visible. Start with the volume low when playing.")
                    print("Save JSON before leaving the tab. Use Train.command with a guided take.")
                else:
                    print("Choose Connect Ganglion. Select the muscle channel you verified in the GUI.")
                print("Keep this window open. Press Control+C here to stop and release the board.")
                if auto_open:
                    with contextlib.suppress(webbrowser.Error, OSError):
                        await asyncio.to_thread(webbrowser.open, url)
                await bridge
            finally:
                site.shutdown()
                thread.join(timeout=2)
        finally:
            for task in (waiting, bridge):
                if not task.done():
                    task.cancel()
            await asyncio.gather(waiting, bridge, return_exceptions=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", nargs="?", choices=MODES, default="check")
    parser.add_argument("--no-browser", action="store_true", help="Print the local URL without opening it")
    parser.add_argument("--music", action="store_true", help="Open electrode setup and the four-channel instrument")
    args = parser.parse_args()
    BoardShim.disable_board_logger()
    logging.getLogger("websockets.server").setLevel(logging.CRITICAL)
    try:
        asyncio.run(session(args.mode, not args.no_browser, args.music))
    except KeyboardInterrupt:
        print("\nStopped. The local studio and bridge have closed.")
    except EOFError:
        sys.exit("No selection received. Start the kit in Terminal.")
    except SetupError as exc:
        sys.exit(str(exc))
    except BrainFlowError as exc:
        sys.exit(f"BrainFlow could not open or stream from the board ({exc.exit_code}). "
                 "Quit OpenBCI GUI, check battery and receiver, and retry the software check.")
    except (TimeoutError, OSError, WebSocketException) as exc:
        sys.exit(f"Local stream unavailable ({type(exc).__name__}). "
                 "Quit other bridges and try the software check.")


if __name__ == "__main__":
    main()
