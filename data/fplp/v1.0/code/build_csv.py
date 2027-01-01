"""Build the data set CSV from the structured records.

Usage (from the version folder, data/fplp/v1.0/):
    python code/build_csv.py 2026 [--out 2026/parental_leave_2026.csv]

For one data set (2010, 2018 or 2026), reads <year>/records/<institution_id>.json and, in <year>/reference/,
institutions.csv (with any population exception), component_tiers.csv, collective_agreement.csv and source_gaps.csv;
derives every figure with derive.py (guaranteed, and with discretionary provisions); and writes one row per
institution, sorted by institution_id. The columns are described in DATA_DICTIONARY.md; the rules cited are in
guidance/rules.md.

Released under the BSD 3-Clause license (see LICENSE-CODE).
"""
import argparse
import csv
import json
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import derive  # noqa: E402
from collection_years import COLLECTIONS  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent  # the version folder
RELIEF = {"All duties": "all duties", "Just teaching": "teaching only", "Other": "other", "": ""}
TERM_SOURCE = {"stated": "policy", "calendar": "calendar", "coding_2018": "v1", "kind_default": "default", "": ""}
ROLES = ("birth", "nonbirth")
TIERS = ("primary", "secondary", "tertiary", "contextual")


def read_csv(path):
    with open(path, encoding="utf-8") as f:
        return list(csv.DictReader(f))


def flag_count(rec, prefix):
    """Components carrying at least one flag that starts with prefix."""
    return sum(any(str(f).startswith(prefix) for f in c.get("flags") or []) for c in rec["components"])


def source_gaps(rows):
    """The `source_gaps` value: one entry per missing document, naming every column it may affect, in the form
    `<column>, <column>: <missing document> (<why it is missing>)`; entries separated by "; "."""
    groups = {}
    for r in rows:
        groups.setdefault((r["missing_document"], r["why"]), []).append(r["column"])
    return "; ".join(f"{', '.join(cols)}: {doc} ({why})" for (doc, why), cols in groups.items())


def row_for(year, meta, rec, tiers, terms):
    g = derive.derive(rec, terms, False)  # guaranteed
    d = derive.derive(rec, terms, True)   # with discretionary provisions
    row = {k: meta[k] for k in ("institution_full", "institution_short", "institution_id", "country", "region", "state_province", "control",
                                f"aau_member_{year}", "prestige_rank", "population_exception")}
    row["values_available"] = "no" if g["missing"] else "yes"
    for suffix, x in (("", g), ("_disc", d)):
        for role in ROLES:
            row[f"{role}_weeks{suffix}"] = x[f"weeks_2018def_{role}"]
        for role in ROLES:
            row[f"{role}_relief{suffix}"] = RELIEF[x[f"relief_2018def_{role}"]]
        for role in ROLES:
            row[f"{role}_weeks_max{suffix}"] = x[f"weeks_2018def_max_{role}"]
    for name, field, roles in (("fullpay_equiv_weeks", "fullpay_equiv_weeks", ROLES),
                               ("paid_weeks_total", "paid_weeks_total", ROLES),
                               ("generic_plan_weeks", "generic_plan_weeks_max", ("birth",)),
                               ("protected_weeks_max", "protected_weeks_max", ROLES)):
        for suffix, x in (("", g), ("_disc", d)):
            for role in roles:
                row[f"{role}_{name}{suffix}"] = x[f"{field}_{role}"]
    floor = rec.get("statutory_floor") or {}
    row["statutory_floor_birth_weeks"] = floor.get("weeks_birth", "")
    row["statutory_floor_nonbirth_weeks"] = floor.get("weeks_nonbirth", "")
    row["term_weeks"] = g.get("term_weeks_used", "")
    row["term_source"] = TERM_SOURCE[g.get("term_source", "")]
    row["n_components"] = len(rec["components"])
    count = Counter(tiers[(rec["slug"], c["component_id"])] for c in rec["components"])
    for t in TIERS:
        row[f"n_{t}"] = count.get(t, 0)
    row["n_version_uncertain"] = flag_count(rec, "version_uncertain")
    row["n_pay_inferred"] = flag_count(rec, "ambiguous: pay level not stated; full pay inferred")
    for k in ("conditional_refusal", "scope_limits", "use_limits"):
        row[k] = g.get(k, "")
    row["collective_agreement"] = meta["collective_agreement"]
    row["source_gaps"] = source_gaps(meta["source_gaps"])
    return row


def build(year, out):
    folder = ROOT / year
    meta = {r["institution_id"]: r for r in read_csv(folder / "reference" / "institutions.csv")}
    union = {r["institution_id"]: r["collective_agreement"] for r in read_csv(folder / "reference" / "collective_agreement.csv")}
    gaps = {}
    for r in read_csv(folder / "reference" / "source_gaps.csv"):
        gaps.setdefault(r["institution_id"], []).append(r)
    for inst_id, m in meta.items():
        m["collective_agreement"] = union[inst_id]
        m["source_gaps"] = gaps.get(inst_id, [])
    tiers = {(r["institution_id"], r["component_id"]): r["tier"] for r in read_csv(folder / "reference" / "component_tiers.csv")}
    terms = derive.earlier_term_weeks(year)
    rows = []
    for inst_id in sorted(meta):
        with open(folder / "records" / f"{inst_id}.json", encoding="utf-8") as f:
            rec = json.load(f)
        if derive.collection_year(rec) != year:
            sys.exit(f"{inst_id}: the record's reference_date belongs to data set {derive.collection_year(rec)}, not {year}")
        rows.append(row_for(year, meta[inst_id], rec, tiers, terms))
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with open(out, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(rows)
    print(f"wrote {len(rows)} rows to {out}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("year", choices=sorted(COLLECTIONS), help="the data set")
    ap.add_argument("--out", help="default <year>/parental_leave_<year>.csv")
    a = ap.parse_args()
    build(a.year, a.out or ROOT / a.year / f"parental_leave_{a.year}.csv")
