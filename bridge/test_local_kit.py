"""No hardware required. Run .venv/bin/python -m unittest discover -s bridge."""
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import unittest
from contextlib import redirect_stdout
from http.client import HTTPConnection
from io import StringIO
from pathlib import Path
from unittest.mock import patch

import local_kit as kit
import stream
import doctor


class MacKitTests(unittest.TestCase):
    def setUp(self):
        self.output = redirect_stdout(StringIO())
        self.output.__enter__()
        self.addCleanup(self.output.__exit__, None, None, None)

    def test_profile_and_simulators_do_not_request_hardware(self):
        kit.check_board_profiles()
        with patch("builtins.input", side_effect=AssertionError):
            for mode in ["practice", "check"]:
                options = kit.board_options(mode)
                self.assertTrue(options.synthetic)
                self.assertIsNone(options.port)
                self.assertFalse(options.native)

    def test_return_declines_reading_a_board(self):
        with patch("builtins.input", return_value=""):
            with self.assertRaises(SystemExit):
                kit.board_options("native")

    def test_usb_port_picker_ignores_bluetooth_and_mac_debug_ports(self):
        ports = [Path("/dev/cu." + name) for name in
                 ["Bluetooth-Incoming-Port", "debug-console", "wlan-debug", "usbmodemABC"]]
        with patch.object(Path, "iterdir", return_value=ports):
            with patch("builtins.input", side_effect=["1", "y"]):
                options = kit.board_options("usb")
            self.assertEqual(options.port, "/dev/cu.usbmodemABC")
            self.assertFalse(options.synthetic)
            self.assertFalse(options.native)
            with patch("builtins.input", return_value="2"), self.assertRaises(SystemExit):
                stream.choose_usb()
            with patch("builtins.input", side_effect=["1", "n"]), self.assertRaises(SystemExit):
                kit.board_options("usb")

    def test_native_is_opt_in_and_uses_no_serial_port(self):
        with patch("builtins.input", return_value="y"):
            options = kit.board_options("native")
        self.assertTrue(options.native)
        self.assertFalse(options.synthetic)
        self.assertIsNone(options.port)

    def test_source_channel_and_time_validation(self):
        row = dict(board="Ganglion", board_id=1, hz=200, t_ms=15,
                   ch=[1, 2, 3, 4], packet=8, brainflow_ms=23.8)
        self.assertEqual(kit.check_row(row, 1, 10), 15)
        for change in [dict(board="Synthetic"), dict(board_id=46), dict(board_id=True), dict(hz=250),
                       dict(t_ms=10), dict(t_ms=25), dict(ch=[1, 2, 3]),
                       dict(ch=[1, 2, 3, float("nan")]), dict(packet=None), dict(packet=201),
                       dict(brainflow_ms=float("inf"))]:
            with self.subTest(change=change), self.assertRaises(kit.SetupError):
                kit.check_row({**row, **change}, 1, 10)

    def test_busy_port_does_not_start_a_board(self):
        import asyncio
        for port in [8765, 4173]:
            with socket.socket() as busy:
                busy.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
                busy.bind((kit.HOST, port))
                busy.listen(1)
                with patch.object(kit, "run") as start:
                    with self.assertRaisesRegex(kit.SetupError, str(port)):
                        asyncio.run(kit.session("check", False))
                    start.assert_not_called()

    def test_ganglion_rows_reach_the_correct_channel_in_both_modes(self):
        """In-memory stream only. Use the installed BrainFlow channel descriptors."""
        import asyncio
        import json
        from contextlib import asynccontextmanager
        from types import SimpleNamespace
        import numpy as np

        for native, device in [(False, 1), (True, 46)]:
            with self.subTest(native=native):
                messages = []
                options = SimpleNamespace(usb=False, native=native, port="", address="",
                                          synthetic=False, studio=False, origin=[])

                class Peer:
                    async def wait_closed(self):
                        await asyncio.Future()

                    async def send(self, payload):
                        messages.extend(json.loads(payload))

                @asynccontextmanager
                async def receiver(accept, *_args, **_kwargs):
                    task = asyncio.create_task(accept(Peer()))
                    try:
                        yield
                    finally:
                        task.cancel()
                        await asyncio.gather(task, return_exceptions=True)

                data = np.full((15, 5), 76543.0)
                data[0] = [1, 1, 2, 2, 3]
                data[13] = 1755550000 + np.arange(5) / 200
                data[1:5, [0, 2, 3, 4]] = np.diag([11.5, -20.25, 33.75, -44.5])
                data[2, 1] = np.nan  # leave a hole in the 5 ms clock
                with patch.object(stream, 'BoardShim') as shim, patch.object(stream, 'serve', receiver):
                    board = shim.return_value
                    for method in ('get_sampling_rate', 'get_exg_channels',
                                   'get_timestamp_channel', 'get_package_num_channel'):
                        getattr(board, method).side_effect = getattr(kit.BoardShim, method)
                    board.get_board_data.side_effect = [data, RuntimeError('end of fixture')]
                    with self.assertRaisesRegex(RuntimeError, 'end of fixture'):
                        asyncio.run(stream.run(options))
                    self.assertEqual(shim.call_args.args[0], device)
                    self.assertEqual([p['board_id'] for p in messages], [device]*4)
                    self.assertEqual([p['t_ms'] for p in messages], [0, 10, 15, 20])
                    self.assertEqual([p['packet'] for p in messages], [1, 2, 2, 3])
                    self.assertEqual([p['ch'] for p in messages], data[1:5, [0, 2, 3, 4]].T.tolist())
                    board.release_session.assert_called_once()
                    board.stop_stream.assert_called_once()

    def test_unexpected_ganglion_layout_is_rejected_before_acquisition(self):
        import asyncio
        with patch('builtins.input', return_value='y'), patch.object(stream, 'BoardShim') as shim:
            board = shim.return_value
            board.get_sampling_rate.return_value = 200
            board.get_exg_channels.return_value = [2, 1, 3, 4]
            with self.assertRaisesRegex(ValueError, 'Unexpected Ganglion'):
                asyncio.run(stream.run(kit.board_options('native')))
            board.prepare_session.assert_not_called()

    def test_start_failure_releases_board_and_preserves_reason(self):
        import asyncio
        with patch.object(stream, 'BoardShim') as shim:
            board = shim.return_value
            board.get_exg_channels.return_value = [1, 2, 3, 4]
            board.start_stream.side_effect = RuntimeError("Cannot start")
            with self.assertRaisesRegex(RuntimeError, "Cannot start"):
                asyncio.run(stream.run(kit.board_options('check')))
            board.stop_stream.assert_not_called()
            board.release_session.assert_called_once()


class VideoTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        root = Path(folder.name).resolve()
        self.track = bytes(range(256)) * 300
        (root / "sample.mp4").write_bytes(self.track)
        (root / "other.txt").write_bytes(b"whole file")
        (root / ".hidden.mp4").write_bytes(b"hidden")
        for name in ("data.json", "recording.npz", "model.pt", "notes.mid"):
            (root / name).write_bytes(b"private")
        site = kit.ThreadingHTTPServer((kit.HOST, 0), kit.Studio)
        self.addCleanup(site.server_close)
        self.port = site.server_port
        self.enterContext(patch.object(kit, "PORT", self.port))
        self.enterContext(patch.object(kit, "BUILD", root))
        thread = threading.Thread(target=site.serve_forever, kwargs={"poll_interval": 0.02})
        thread.start()
        self.addCleanup(thread.join)
        self.addCleanup(site.shutdown)

    def request(self, requested=None, *, path="/sample.mp4", method="GET", **headers):
        if requested:
            headers["Range"] = requested
        connection = HTTPConnection(kit.HOST, self.port, timeout=4)
        try:
            connection.request(method, path, headers=headers)
            response = connection.getresponse()
            return response.status, response.headers, response.read()
        finally:
            connection.close()

    def test_video_seeks_and_initial_metadata_probe(self):
        total = len(self.track)
        for header, start, stop in [
            ("bytes=0-1", 0, 2), ("bytes=900-3199", 900, 3200), ("bytes=9-", 9, total),
            ("bytes=-24", total - 24, total), ("bytes=10-999999", 10, total),
        ]:
            status, headers, data = self.request(header)
            self.assertEqual(status, 206)
            self.assertEqual(headers["Content-Type"], "video/mp4")
            self.assertEqual(headers["Accept-Ranges"], "bytes")
            self.assertEqual(headers["Content-Range"], f"bytes {start}-{stop-1}/{total}")
            self.assertEqual(int(headers["Content-Length"]), stop - start)
            self.assertEqual(data, self.track[start:stop])
        status, headers, data = self.request(method="HEAD")
        self.assertEqual((status, data), (200, b""))
        self.assertEqual(headers["Accept-Ranges"], "bytes")
        self.assertEqual(int(headers["Content-Length"]), total)

    def test_video_ranges_preserve_host_and_file_restrictions(self):
        for header in ("bytes=999999-", "bytes=9-5", "bytes=-0"):
            status, headers, body = self.request(header)
            self.assertEqual((status, body), (416, b""))
            self.assertEqual(headers["Content-Range"], f"bytes */{len(self.track)}")
        for path in ("/data.json", "/recording.npz", "/model.pt", "/notes.mid",
                     "/.hidden.mp4", "/absent.mp4"):
            self.assertEqual(self.request("bytes=0-1", path=path)[0], 404)
        self.assertEqual(self.request("bytes=0-1", Host="example.test")[0], 403)
        self.assertEqual(self.request("bytes=0-1", path="/other.txt")[2], b"whole file")
        for header in (None, "bytes=0-1,4-6", "bad"):
            status, _, data = self.request(header)
            self.assertEqual((status, data), (200, self.track))


class LauncherTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(prefix='Extracted kit with spaces ')
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        for name in ('Start.command', 'bridge/mac.sh', 'bridge/doctor.py', 'bridge/requirements.txt'):
            dest = self.root / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(doctor.ROOT / name, dest)
        for name in ('bridge/local_kit.py', 'bridge/stream.py'):
            (self.root / name).write_text('raise AssertionError("Opened device software")\n')
        for path in ('index.html', 'recorder/index.html', 'kit/index.html', 'datasets/index.html',
                     'channels/index.html', 'live/index.html'):
            page = self.root / 'dist' / path
            page.parent.mkdir(parents=True, exist_ok=True)
            base = '../' if '/' in path else './'
            page.write_text(f'<script src="{base}assets/app.js"></script>')
        (self.root / 'dist/assets').mkdir()
        (self.root / 'dist/assets/app.js').write_text('/* app */')
        (self.root / 'dist/bci_dsp.wasm').write_bytes(b'wasm')
        (self.root / 'dist/kit/Ganglion-Mac-Quick-Start.pdf').write_bytes(b'%PDF')
        # Force tests to use the same supported Python running this suite.
        (self.root / 'python3.12').symlink_to(sys.executable)
        self.path = str(self.root) + os.pathsep + os.environ['PATH']

    def launch(self, *args, answer=''):
        return subprocess.run(['/bin/bash', 'Start.command', *args], cwd=self.root,
                              env=dict(os.environ, PATH=self.path), text=True, input=answer,
                              capture_output=True, timeout=8)

    def test_menu_selection_precedes_bootstrap(self):
        # The stub makes an accidental installation or hardware session impossible.
        (self.root / 'bridge/mac.sh').write_text('echo "Selected $*"\n')
        for reply, mode in [('', 'check'), ('1', 'check'), ('2', 'practice'),
                            ('3', 'usb'), ('4', 'native'), ('5', 'doctor')]:
            result = self.launch('--no-browser', answer=reply + '\n')
            self.assertEqual(result.returncode, 0)
            self.assertIn('Selected kit ' + mode + ' --no-browser', result.stdout)
        self.assertNotIn('Selected kit', self.launch(answer='Q\n').stdout)
        self.assertEqual(self.launch(answer='').returncode, 1)
        self.assertEqual(self.launch('usb', 'native').returncode, 2)
        self.assertEqual(self.launch('chekc').returncode, 2)
        self.assertNotIn('Selected kit', self.launch('--help').stdout)

    def test_live_music_menu_and_direct_modes(self):
        (self.root / 'bridge/mac.sh').write_text('echo "Selected $*"\n')
        for mode, choice in [('usb', '1'), ('native', '2')]:
            for result in [self.launch('--no-browser', answer='6\n' + choice + '\n'),
                           self.launch(mode, '--music', '--no-browser')]:
                self.assertEqual(result.returncode, 0)
                self.assertIn(f'Selected kit {mode} --music --no-browser', result.stdout)
            self.assertEqual(kit.studio_url(mode, True), kit.SITE + '/live/?source=ganglion#setup')
            self.assertEqual(kit.studio_url(mode), kit.SITE + '/recorder/')
        self.assertEqual(kit.studio_url('practice'), kit.SITE + '/#openbci')
        self.assertEqual(self.launch('practice', '--music').returncode, 2)
        with self.assertRaises(kit.SetupError):
            kit.studio_url('practice', True)

    def test_fresh_diagnostics_without_installation_or_paths(self):
        before = sorted(self.root.rglob('*'))
        for result in [self.launch('doctor'), self.launch(answer='5\n')]:
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertNotIn(str(self.root), result.stdout)
            self.assertNotIn('/dev/', result.stdout)
            self.assertEqual(result.stderr, '')
            self.assertRegex(result.stdout.splitlines()[-1],
                             r'^Ganglion kit \| files=ok \| python=3\.1[12] \| packages=install '
                             r'\| 4173=free \| 8765=free \| serial=\d+$')
        self.assertEqual(sorted(self.root.rglob('*')), before)

    def test_missing_python_still_gives_directions(self):
        tools = self.root / 'tools'
        tools.mkdir()
        (tools / 'dirname').symlink_to(shutil.which('dirname'))
        # Direct invocation avoids Start.command adding standard Homebrew directories.
        result = subprocess.run(['/bin/bash', 'bridge/mac.sh', 'kit', 'doctor'], cwd=self.root,
                                env={'PATH': str(tools)}, text=True, capture_output=True, timeout=8)
        self.assertEqual(result.returncode, 1)
        self.assertIn('brew install python@3.12', result.stdout)
        self.assertIn('python=missing | packages=unknown', result.stdout)
        self.assertFalse((self.root / '.venv').exists())

    def test_partial_kit_and_broken_environment(self):
        # A missing JS chunk should be detected even when all HTML is present.
        (self.root / 'dist/assets/app.js').write_bytes(b'')
        (self.root / '.venv').mkdir()
        result = self.launch('doctor')
        self.assertEqual(result.returncode, 1)
        self.assertIn('files=incomplete | python=broken | packages=unknown', result.stdout)
        self.assertIn('fresh kit', result.stdout)
        self.assertEqual(list((self.root / '.venv').iterdir()), [])

    def test_stale_or_missing_packages_are_detected_without_loading_them(self):
        env = self.root / '.venv'
        env.mkdir()
        self.assertEqual(doctor.package_status(self.root), 'repair')
        pins = (self.root / 'bridge/requirements.txt').read_text()
        (env / 'studio-requirements.txt').write_text(pins)
        site = env / 'lib' / ('python%d.%d' % sys.version_info[:2]) / 'site-packages'
        for line in pins.splitlines():
            package, version = line.split('==')
            metadata = site / f'{package}-{version}.dist-info' / 'METADATA'
            metadata.parent.mkdir(parents=True)
            metadata.write_text(f'Version: {version}\n')
            (site / package).mkdir()
            (site / package / '__init__.py').write_text('raise AssertionError("Imported package")')
        self.assertEqual(doctor.package_status(self.root), 'ready')
        (site / 'brainflow/__init__.py').rename(site / 'brainflow/absent.py')
        self.assertEqual(doctor.package_status(self.root), 'repair')

    def test_busy_local_port_and_serial_count_never_contact_devices(self):
        with socket.socket() as existing:
            existing.bind((kit.HOST, 0))
            existing.listen(1)
            self.assertEqual(doctor.port_status(existing.getsockname()[1]), 'busy')
        ports = [Path('/dev/cu.usbmodemPRIVATE123'), Path('/dev/cu.Bluetooth-Incoming-Port'),
                 Path('/dev/tty.usbmodemALSO_PRIVATE'), Path('/dev/cu.debug-console')]
        report = StringIO()
        with (patch.object(Path, 'iterdir', return_value=ports),
              patch.object(socket.socket, 'connect', side_effect=AssertionError),
              patch.object(socket.socket, 'listen', side_effect=AssertionError),
              redirect_stdout(report)):
            doctor.diagnose('ok', '3.12', self.root)
        self.assertIn('serial=1', report.getvalue())
        self.assertNotIn('PRIVATE', report.getvalue())
        self.assertNotIn(str(self.root), report.getvalue())


if __name__ == "__main__":
    unittest.main()
