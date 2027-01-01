"""The statutory leave floor of a record's jurisdiction (rule U7; the record field `statutory_floor`).

Read from the `floor_<year>_*` columns of the data set's statutory-baseline table (collections.csv;
<year>/reference/statutory_baseline.csv) by the institution's jurisdiction (<year>/reference/institutions.csv): U.S.
institutions take the federal FMLA row, Canadian institutions their province's. A state leave act that covers a U.S.
institution as an employer (the data set's state-floor table, <year>/reference/state_floor.csv: public, private or both
employers; listed institutions left out) raises the floor for a parent where it gives more than the FMLA; the FMLA
weeks are then kept as `fmla_weeks_*`, and `state_floor` lists every such act, with the weeks it gives each parent.
The floor is filled by code, never by a reader; every released record carries the value floor_for() returns, which
code/test_rebuild.py checks.

Usage (from the version folder, data/fplp/v1.0/): python code/statutory_floor.py 2026    # prints any record whose floor differs

Released under the BSD 3-Clause license (see LICENSE-CODE).
"""
import csv
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from collection_years import COLLECTIONS, baseline_table, collection_year, state_floor_table  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent  # the version folder


def citation(text):
    """The legal citation without the trailing list of saved-text document ids, e.g. '(2026_00, 2026_01)'."""
    return re.sub(r"\s*\([^()]*\b\d{4}_\d\d[^()]*\)\s*$", "", text)


def floors(year):
    """{jurisdiction: floor} from the floor_<year>_* columns of the data set's statutory-baseline table."""
    out = {}
    with open(baseline_table(year), encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if r.get(f"floor_{year}_weeks_birth"):
                out[r["jurisdiction"]] = {
                    "weeks_birth": float(r[f"floor_{year}_weeks_birth"]),
                    "weeks_nonbirth": float(r[f"floor_{year}_weeks_nonbirth"]),
                    "statute": f"{r['provision']} ({citation(r['source_citation'])})",
                    "source_doc": r[f"floor_{year}_source_doc"]}
    return out


def state_floors(year):
    """{state: [state floor rows]} from the data set's state-floor table ({} if the table is absent)."""
    out = {}
    path = state_floor_table(year)
    if path.exists():
        with open(path, encoding="utf-8") as f:
            for r in csv.DictReader(f):
                out.setdefault(r["jurisdiction"], []).append(r)
    return out


def jurisdictions(year):
    with open(ROOT / year / "reference" / "institutions.csv", encoding="utf-8") as f:
        return {r["institution_id"]: r for r in csv.DictReader(f)}


def floor_for(rec, table=None, juris=None, states=None):
    """The statutory_floor object for this record, or None if the table has no row for its jurisdiction."""
    year = collection_year(rec)
    table = table if table is not None else floors(year)
    juris = juris if juris is not None else jurisdictions(year)
    j = juris.get(rec["slug"])
    if not j:
        return None
    key = "US" if j["country"] == "US" else j["state_province"]
    row = table.get(key)
    if not row:
        return None
    out = {"jurisdiction": key, "year": year, **row, "table": "statutory_baseline.csv"}
    if j["country"] == "US":
        kind = "public" if j.get("control") == "public" else "private"
        acts = []
        for s in (states if states is not None else state_floors(year)).get(j["state_province"], []):
            if s["employer"] not in ("both", kind) or rec["slug"] in s["excluded_institutions"].split(";"):
                continue
            wb, wn = float(s["weeks_birth"]), float(s["weeks_nonbirth"])
            if wb > row["weeks_birth"] or wn > row["weeks_nonbirth"]:  # gives a parent more than the FMLA
                acts.append({"jurisdiction": s["jurisdiction"], "statutes": s["statutes"],
                             "source_docs": s["source_docs"], "weeks_birth": wb, "weeks_nonbirth": wn,
                             "note": s["note"], "table": "state_floor.csv"})
        if acts:
            out["fmla_weeks_birth"], out["fmla_weeks_nonbirth"] = row["weeks_birth"], row["weeks_nonbirth"]
            out["weeks_birth"] = max([row["weeks_birth"]] + [a["weeks_birth"] for a in acts])
            out["weeks_nonbirth"] = max([row["weeks_nonbirth"]] + [a["weeks_nonbirth"] for a in acts])
            out["state_floor"] = acts
    return out


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in COLLECTIONS:
        sys.exit(f"usage: python code/statutory_floor.py <data set: {' | '.join(COLLECTIONS)}>")
    year = sys.argv[1]
    table, juris, states = floors(year), jurisdictions(year), state_floors(year)
    bad = 0
    for p in sorted((ROOT / year / "records").glob("*.json")):
        with open(p, encoding="utf-8") as f:
            rec = json.load(f)
        if rec.get("statutory_floor") != floor_for(rec, table, juris, states):
            bad += 1
            print(f"{rec['slug']}: statutory_floor differs from the table")
    print(f"{bad} records differ")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
