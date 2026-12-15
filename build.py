"""Create a reproducible Chrome extension archive using the standard library."""
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZipInfo

root = Path(__file__).resolve().parent
src = root / "extension"
manifest = json.loads((src / "manifest.json").read_text(encoding="utf-8"))
version = manifest["version"]
if manifest["manifest_version"] != 3 or not re.fullmatch(r"[0-9]+(?:\.[0-9]+){0,3}", version):
    raise ValueError("Invalid manifest or version")
required = {"manifest.json", "style.css", "generator.mjs", "popup.mjs", "fill.mjs",
            manifest["action"]["default_popup"], manifest["background"]["service_worker"],
            *manifest["icons"].values()}
if {p.name for p in src.iterdir()} != required:
    raise ValueError("Unexpected or missing extension files. Review the build list.")
files = {}
for path in sorted(src.iterdir()):
    if path.is_symlink() or not path.is_file() or not path.stat().st_size:
        raise ValueError(f"Invalid extension file: {path.name}")
    files[path.name] = path.read_bytes()
files["LICENSE"] = (root / "LICENSE").read_bytes()
dest = root / "dist" / f"SecureKeyGen-{version}.zip"
dest.parent.mkdir(exist_ok=True)
with ZipFile(dest, "w") as archive:
    for name, data in files.items():
        entry = ZipInfo(name)
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, data)
with ZipFile(dest) as archive:
    if archive.testzip() or {n: archive.read(n) for n in archive.namelist()} != files:
        raise ValueError("ZIP verification failed")
print(dest.name, len(files), "files verified")
