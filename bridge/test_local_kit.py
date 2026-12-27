"""No hardware required. Run .venv/bin/python -m unittest discover -s bridge."""
import socket
import unittest
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
from unittest.mock import patch

import local_kit as kit
import stream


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

    def test_return_defaults_to_software_check_and_no_hardware(self):
        with patch("builtins.input", return_value=""):
            self.assertEqual(kit.choose_mode(), "check")
            with self.assertRaises(SystemExit):
                kit.board_options("native")

    def test_usb_port_picker_ignores_bluetooth_and_mac_debug_ports(self):
        ports = [Path("/dev/cu." + name) for name in
                 ["Bluetooth-Incoming-Port", "debug-console", "wlan-debug", "usbmodemABC"]]
        with patch.object(Path, "glob", return_value=ports):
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
        for change in [dict(board="Synthetic"), dict(board_id=46), dict(hz=250),
                       dict(t_ms=10), dict(t_ms=25), dict(ch=[1, 2, 3]),
                       dict(ch=[1, 2, 3, float("nan")]), dict(packet=None),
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


if __name__ == "__main__":
    unittest.main()
