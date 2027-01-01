"""List the release's principal files with their sizes, for the release notes.

Usage (from the version folder, data/fplp/v1.0/):
    python code/build_manifest.py [--out files.json]

Released under the BSD 3-Clause license (see LICENSE-CODE).
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from collection_years import COLLECTIONS  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent  # the version folder
OUT = ROOT / "files.json"
SHARED_FILES = ["DATA_DICTIONARY.md", "collections.csv"]
SHARED_FOLDERS = ["guidance", "code"]
YEAR_FILES = ["parental_leave_{year}.csv", "timelines.json", "provenance/index.csv"]
YEAR_FOLDERS = ["records", "reference"]
EXTRA = {"2018": ["v1_differences_2018.csv"]}


def size(n):
    return f"{n / 1e6:.1f} MB" if n >= 1e6 else f"{n / 1e3:.0f} KB" if n >= 1e3 else f"{n} B"


def folder_entry(path, label):
    paths = sorted(p for p in path.iterdir() if p.is_file() and not p.name.startswith("."))
    total = sum(p.stat().st_size for p in paths)
    return {"path": label + "/", "size": f"{len(paths)} files, {size(total)}", "bytes": total}


def build(out):
    files = []
    for f in SHARED_FILES:
        files.append({"path": f, "size": size((ROOT / f).stat().st_size), "bytes": (ROOT / f).stat().st_size})
    for d in SHARED_FOLDERS:
        files.append(folder_entry(ROOT / d, d))
    for year in COLLECTIONS:
        for f in [x.format(year=year) for x in YEAR_FILES] + EXTRA.get(year, []):
            p = ROOT / year / f
            files.append({"path": f"{year}/{f}", "size": size(p.stat().st_size), "bytes": p.stat().st_size})
        for d in YEAR_FOLDERS:
            files.append(folder_entry(ROOT / year / d, f"{year}/{d}"))
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump({"files": files}, f, indent=1)
        f.write("\n")
    print(f"wrote {len(files)} entries to {out}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(OUT))
    build(ap.parse_args().out)
