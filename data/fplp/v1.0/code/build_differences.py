"""Compare this release's 2018 data with the original 2018 data set (v1.0), institution by institution.

Usage (from the version folder, data/fplp/v1.0/):
    python code/build_differences.py [--out 2018/v1_differences_2018.csv]

Reads ../../2018/v1.0/parental_leave_policies.tsv (the v1.0 data set), 2018/parental_leave_2018.csv and
2018/reference/v1_causes_2018.csv, and writes one row per institution with the v1.0 primary values and this release's
for each parent (the columns named as in the data set CSV), whether they agree, and, where they do not, the cause and a
short explanation. Values agree when the weeks are within 1 and the relief category is
the same; v1's "Not specified" matches any category, and two values of 0 agree whatever their category. Where v1
has no value, the parent is not compared; where v1 has a value and this release has none (not determinable), they differ. Agreement is
given for the guaranteed values and for the values with discretionary provisions.

Released under the BSD 3-Clause license (see LICENSE-CODE).
"""
import argparse
import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # the version folder
YEAR = ROOT / "2018"
OUT = YEAR / "v1_differences_2018.csv"
V1_TSV = ROOT.parent.parent / "2018" / "v1.0" / "parental_leave_policies.tsv"  # the v1.0 data set, published in data/2018/v1.0/
# v1.0 rows are matched by name: v1.0 gives most institutions this release's full name, and 13 its short name. Three
# v1.0 names are spelled differently from both
V1_NAMES = {
    "queens_university": "Queens University",
    "university_of_illinois_urbana_champaign": "University of Illinois, Urbana Champaign",
    "university_of_massachusetts_dartmouth": "University of Massachusetts Dartmouth",
}
V1_RELIEF = {"All duties": "all duties", "Just teaching": "teaching only", "Other": "other"}
ROLES = (("birth", "woman"), ("nonbirth", "man"))


def num(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return None


def agree(v1_weeks, v1_relief, weeks, relief):
    """1 or 0; "" when v1 has no value. A v1 value with no value in this release (not determinable) is a disagreement."""
    a, b = num(v1_weeks), num(weeks)
    if a is None:
        return ""
    weeks_ok = b is not None and abs(a - b) <= 1
    relief_ok = v1_relief in ("Not specified", "") or V1_RELIEF.get(v1_relief, v1_relief) == relief or (a == 0 and b == 0)
    return int(weeks_ok and relief_ok)


def build(out):
    with open(V1_TSV, encoding="utf-8") as f:
        v1 = {r["university_name"]: r for r in csv.DictReader(f, delimiter="\t")}
    with open(YEAR / "parental_leave_2018.csv", encoding="utf-8") as f:
        data = list(csv.DictReader(f))
    with open(YEAR / "reference" / "v1_causes_2018.csv", encoding="utf-8") as f:
        causes = {(r["institution_id"], r["variant"]): r for r in csv.DictReader(f)}
    rows, problems = [], []
    for r in data:
        old = v1.get(V1_NAMES.get(r["institution_id"], r["institution_full"])) or v1.get(r["institution_short"])
        if old is None:
            problems.append(f"{r['institution_id']}: not in v1")
            continue
        row = {"institution_id": r["institution_id"], "institution_full": r["institution_full"],
               "institution_short": r["institution_short"]}
        for role, g in ROLES:
            row[f"v1_{role}_weeks"] = old[f"paid_leave_weeks_{g}"]
            row[f"v1_{role}_relief"] = V1_RELIEF.get(old[f"relief_{g}"], old[f"relief_{g}"])
            for column in (f"{role}_weeks", f"{role}_relief", f"{role}_weeks_disc", f"{role}_relief_disc"):
                row[column] = r[column]
        for variant, suffix in (("guaranteed", ""), ("discretionary", "_disc")):
            flags = [agree(old[f"paid_leave_weeks_{g}"], old[f"relief_{g}"], r[f"{role}_weeks{suffix}"],
                           r[f"{role}_relief{suffix}"]) for role, g in ROLES]
            both = "" if all(x == "" for x in flags) else int(all(x in (1, "") for x in flags))
            row[f"agree_{variant}"] = both
            cause = causes.get((r["institution_id"], variant), {})
            if both == 0 and not cause:
                problems.append(f"{r['institution_id']} ({variant}): differs, but no cause")
            if both == 1 and cause:
                problems.append(f"{r['institution_id']} ({variant}): agrees, but a cause is listed")
            row[f"cause_{variant}"] = cause.get("category", "") if both == 0 else ""
            row[f"explanation_{variant}"] = cause.get("explanation", "") if both == 0 else ""
        rows.append(row)
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with open(out, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(rows)
    print(f"wrote {len(rows)} rows to {out}")
    for p in problems:
        print("PROBLEM", p)
    return 1 if problems else 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(OUT))
    raise SystemExit(build(ap.parse_args().out))
