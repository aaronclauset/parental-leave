"""Check that the released data files are reproduced exactly from the released records, reference tables and code.

Usage (from the version folder, data/fplp/v1.0/):
    python code/test_rebuild.py

For each data set in collections.csv, rebuilds the data set CSV into a temporary folder and compares it byte for byte
with the released copy, and checks every record's statutory floor against the floor tables (the statutory-baseline and
state-floor tables the data set's row names). For the 2018 data, it also rebuilds the differences file against v1.0
(2018/v1_differences_2018.csv) from the released CSV, which the first check confirms. For each year, it rebuilds the
website's timeline data (<year>/timelines.json). Exits 0 when all match.

Released under the BSD 3-Clause license (see LICENSE-CODE).
"""
import filecmp
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from collection_years import COLLECTIONS  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
CODE = ROOT / "code"


def main():
    failed = 0
    with tempfile.TemporaryDirectory() as tmp:
        for year in COLLECTIONS:
            released = ROOT / year / f"parental_leave_{year}.csv"
            rebuilt = Path(tmp) / released.name
            subprocess.run([sys.executable, str(CODE / "build_csv.py"), year, "--out", str(rebuilt)], check=True,
                           cwd=ROOT, stdout=subprocess.DEVNULL)
            same = filecmp.cmp(rebuilt, released, shallow=False)
            print(f"{'OK  ' if same else 'DIFF'} {released.relative_to(ROOT)}")
            failed += not same
            released = ROOT / year / "timelines.json"
            rebuilt = Path(tmp) / f"timelines_{year}.json"
            subprocess.run([sys.executable, str(CODE / "build_site_data.py"), year, "--out", str(rebuilt)], check=True,
                           cwd=ROOT, stdout=subprocess.DEVNULL)
            same = filecmp.cmp(rebuilt, released, shallow=False)
            print(f"{'OK  ' if same else 'DIFF'} {released.relative_to(ROOT)}")
            failed += not same
            # every record's statutory floor is the one the floor tables give (U7)
            floor = subprocess.run([sys.executable, str(CODE / "statutory_floor.py"), year], cwd=ROOT,
                                   capture_output=True, text=True)
            print(f"{'OK  ' if floor.returncode == 0 else 'DIFF'} {year} records' statutory_floor against the floor tables")
            failed += floor.returncode != 0
            if year == "2018":  # the comparison with the v1.0 data set
                released = ROOT / year / "v1_differences_2018.csv"
                rebuilt = Path(tmp) / released.name
                subprocess.run([sys.executable, str(CODE / "build_differences.py"), "--out", str(rebuilt)], check=True,
                               cwd=ROOT, stdout=subprocess.DEVNULL)
                same = filecmp.cmp(rebuilt, released, shallow=False)
                print(f"{'OK  ' if same else 'DIFF'} {released.relative_to(ROOT)}")
                failed += not same
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
