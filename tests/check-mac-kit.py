"""Inspect a built or downloaded Mac kit without executing the archive."""
import hashlib
import os
import stat
import sys
from pathlib import Path, PurePosixPath
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
site = root / 'dist'
archive = Path(sys.argv[1]) if len(sys.argv) > 1 else site / 'kit/Telepathy-Ganglion-Mac.zip'
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
expected = os.environ.get('EXPECTED_SHA256') or (site / 'kit/SHA256.txt').read_text().split()[0]
assert digest == expected, 'Mac kit checksum mismatch'
folder = 'Telepathy-Ganglion-Mac/'
launcher = ['Start.command', 'Train.command'] + ['bridge/' + name for name in (
    'mac.sh', 'requirements.txt', 'stream.py', 'local_kit.py', 'test_local_kit.py',
    'smoke.py', 'doctor.py', 'QUICKSTART.md'
)]
launcher += ['analysis/live/' + name for name in ('README.md', 'recording.py', 'report.py', 'train.py', 'requirements.txt')]
with ZipFile(archive) as zip_file:
    names = zip_file.namelist()
    assert zip_file.testzip() is None
    assert len({name.casefold() for name in names}) == len(names)
    for entry in zip_file.infolist():
        name = entry.filename
        path = PurePosixPath(name)
        assert name.startswith(folder) and '\\' not in name and name == str(path), name
        assert not any(part.startswith('.') or part in ('__pycache__', 'node_modules')
                       for part in path.parts), name
        assert stat.S_ISREG(entry.external_attr >> 16), name
        mode = 0o755 if name.endswith('.command') else 0o644
        assert stat.S_IMODE(entry.external_attr >> 16) == mode, name
        if name.startswith(folder + 'dist/'):
            assert path.suffix in ('.html', '.css', '.js', '.woff2', '.wasm', '.task',
                                   '.svg', '.png', '.ico', '.jpg', '.webp', '.glb',
                                   '.mp4', '.vtt', '.pdf', '.txt'), name
        else:
            assert name[len(folder):] in launcher + ['Quick Start.pdf', 'README.txt', 'Play and train.txt', 'Open Signal Lab.html', 'Open Channel Lab.html'], name

    for name in launcher:
        assert zip_file.read(folder + name) == (root / name).read_bytes(), name
    assert zip_file.read(folder + 'README.txt') == (root / 'bridge/QUICKSTART.md').read_bytes()
    assert zip_file.read(folder + 'Play and train.txt') == (root / 'analysis/live/README.md').read_bytes()
    for name in ('Open Signal Lab.html', 'Open Channel Lab.html'):
        viewer = zip_file.read(folder + name)
        assert b'name="signal-lab-offline"' in viewer and b"default-src 'none'" in viewer
        assert b'<script src=' not in viewer and b'<link rel="stylesheet"' not in viewer
    pdf = (root / 'public/kit/Ganglion-Mac-Quick-Start.pdf').read_bytes()
    assert zip_file.read(folder + 'Quick Start.pdf') == pdf
    assert zip_file.read(folder + 'dist/kit/Ganglion-Mac-Quick-Start.pdf') == pdf
    marker = b'<meta name="telepathy-kit" content="local">'
    for name in ('index.html', 'kit/index.html', 'recorder/index.html', 'live/index.html', 'datasets/index.html', 'channels/index.html'):
        assert marker in zip_file.read(folder + 'dist/' + name), name

    # When testing the local build, verify that no app asset was stripped by the allowlist.
    if site.is_dir():
        for source in site.rglob('*'):
            if not source.is_file() or source.name in (archive.name, 'SHA256.txt', 'CNAME', '.nojekyll'):
                continue
            data = zip_file.read(folder + 'dist/' + source.relative_to(site).as_posix())
            if source.suffix == '.html':
                data = data.replace(marker, b'')
            assert data == source.read_bytes(), source

print('Mac kit passed', len(names), 'files, launcher, guide, permissions and SHA-256', digest)
