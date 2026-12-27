"""Read-only setup checks. Intentionally has no third-party imports or board calls."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]


def serial_candidates():
    """List names only. A matching name never proves a device is a BLED112."""
    return sorted(p for p in Path('/dev').iterdir()
                  if p.name.startswith('cu.') and 'bluetooth' not in p.name.lower()
                  and p.name.lower() not in ('cu.debug-console', 'cu.wlan-debug'))


def package_status(root):
    """Compare the local package metadata with the pins, without importing native libraries."""
    env = root / '.venv'
    try:
        pins = (root / 'bridge/requirements.txt').read_bytes()
        if not pins.strip():
            return 'unknown'
        if not env.exists():
            return 'install'
        marker = env / 'studio-requirements.txt'
        if not marker.is_file() or marker.read_bytes() != pins:
            return 'repair'
        site = env / 'lib' / ('python%d.%d' % sys.version_info[:2]) / 'site-packages'
        for line in pins.decode('ascii').splitlines():
            if not line.strip() or line.startswith('#'):
                continue
            name, version = line.strip().split('==')
            if not name.isidentifier() or not all(n.isdigit() for n in version.split('.')):
                return 'unknown'
            metadata = site / f'{name}-{version}.dist-info' / 'METADATA'
            if not metadata.is_file() or not (site / name / '__init__.py').is_file():
                return 'repair'
            with metadata.open(encoding='utf-8') as details:
                value = next((s.strip() for s in details if s.startswith('Version: ')), '')
            if value != 'Version: ' + version:
                return 'repair'
        return 'ready'
    except (OSError, ValueError):
        return 'unknown'


def studio_files_present(root):
    """Check the entry pages and referenced JS and CSS for partial extractions."""
    from html.parser import HTMLParser

    class References(HTMLParser):
        def __init__(self):
            super().__init__()
            self.files = []
            self.scripts = 0

        def handle_starttag(self, tag, attrs):
            fields = dict(attrs)
            if tag == 'script' and fields.get('src'):
                self.scripts += 1
                self.files.append(fields['src'])
            if tag == 'link' and fields.get('rel') in ('modulepreload', 'stylesheet'):
                self.files.append(fields.get('href') or '')

    site = root / 'dist'
    try:
        for entry in ('index.html', 'kit/index.html', 'recorder/index.html', 'datasets/index.html',
                      'channels/index.html', 'live/index.html'):
            page = site / entry
            parser = References()
            parser.feed(page.read_text(encoding='utf-8'))
            parser.close()
            if not parser.scripts:
                return False
            for path in parser.files:
                asset = (page.parent / path).resolve()
                if site not in asset.parents or not asset.is_file() or not asset.stat().st_size:
                    return False
        return True
    except (OSError, ValueError, RuntimeError):
        return False


def port_status(port):
    # Mirror the kit's local bind. Never listen, contact a service or inspect
    # its processes, and release the port immediately.
    import errno
    import socket
    try:
        with socket.socket() as probe:
            probe.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            probe.bind(('127.0.0.1', port))
        return 'free'
    except OSError as exc:
        return 'busy' if exc.errno == errno.EADDRINUSE else 'unknown'


def diagnose(files, runtime, root=ROOT):
    print("Setup diagnostics  /  Offline, no installation or board access")
    if files != 'ok' or not studio_files_present(root):
        files = 'incomplete'
        print("FIX   Extract the whole kit. For a source checkout, run npm ci && npm run build.")
    else:
        print("PASS  Studio, recorder and connection guide files found.")
    if runtime == 'missing':
        print("FIX   Install Python 3.11 or 3.12. With Homebrew, run brew install python@3.12.")
        packages = 'unknown'
    elif runtime == 'broken':
        print("FIX   Python environment damaged or unsupported. Extract a fresh kit and use Python 3.11 or 3.12.")
        packages = 'unknown'
    else:
        print(f"PASS  Python {runtime} supported.")
        packages = package_status(root)
        print({
            'ready': "PASS  Local package versions match the kit. Run the software check to test loading.",
            'install': "NEXT  First run. The software check installs packages from PyPI in this folder.",
            'repair': "FIX   Local packages are incomplete or out of date. Retry the software check with internet.",
            'unknown': "FIX   Package list unavailable. Extract a fresh kit in a writable folder."
        }[packages])

    ports = {n: port_status(n) for n in (4173, 8765)}
    for port, status in ports.items():
        if status == 'free':
            print(f"PASS  Port {port} available.")
        elif status == 'busy':
            app = 'studio or preview' if port == 4173 else 'bridge'
            print(f"FIX   Port {port} in use. Stop the previous {app} with Control+C, then retry.")
        else:
            print(f"FIX   Cannot check port {port}. Verify local network permissions.")

    try:
        serial = len(serial_candidates())
    except OSError:
        serial = 'unknown'
    if serial == 'unknown':
        print("INFO  USB list unavailable. Check the receiver in OpenBCI GUI.")
    elif serial == 0:
        print("INFO  No serial candidates. For USB, plug in the BLED112 and retry. Rehearsal works without it.")
    else:
        print(f"INFO  Serial candidates found — {serial}. For USB, verify the new port before selecting it.")

    ready = (files == 'ok' and packages in ('install', 'ready')
             and all(s == 'free' for s in ports.values()) and serial != 'unknown')
    if ready:
        print("NEXT  Run bash Start.command check to test 400 generated frames.")
    print("\nShare only this line for setup help.")
    print(f"Ganglion kit | files={files} | python={runtime} | packages={packages} | "
          f"4173={ports[4173]} | 8765={ports[8765]} | serial={serial}")
    return 0 if ready else 1


if __name__ == '__main__':
    if sys.argv[1:] == ['--packages-ready']:
        sys.exit(0 if package_status(ROOT) == 'ready' else 1)
    if (len(sys.argv) != 3 or sys.argv[1] not in ('ok', 'incomplete')
            or sys.argv[2] not in ('3.11', '3.12', 'missing', 'broken')):
        sys.exit('Run bash Start.command doctor from the Mac kit.')
    sys.exit(diagnose(sys.argv[1], sys.argv[2]))
