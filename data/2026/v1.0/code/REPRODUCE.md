# Reproducing the data files

Every derived file in this version folder (`data/2026/v1.0/`): the data set and the website's timeline data, is computed from the structured records in `records/` and the tables in `reference/`, by the code in this folder. No step is done by hand.

## Requirements
Python 3.9 or later. Only the standard library is used.

## Commands
Run from this version's folder, `data/2026/v1.0/`:

```
python code/build_csv.py          # parental_leave_2026_v1.0.csv
python code/build_site_data.py    # timelines.json
python code/test_rebuild.py       # rebuilds both and checks them byte for byte against the released copies
```

`python code/derive.py --records records --out derived.csv [--include-discretionary]` writes every derived figure, per institution, with the derivation's notes. It is a fuller table than the CSV.

## What each file does
| File | Role |
|---|---|
| `derive.py` | Computes each figure from a record, by the rules in `guidance/rules.md` (the rule ids are cited in the code) |
| `pay_fraction.py` | Reads a pay level ("full pay", "one-half", "95%") from a component's `pay_fraction` text |
| `build_csv.py` | Writes the data set CSV: institution metadata, both variants of every figure, the counts and flags, the collective agreement and the source gaps |
| `build_site_data.py` | Places each institution's components on a timeline, per parent, for the website's policy viewer |
| `statutory_floor.py` | Gives each record's statutory floor (rule U7) from `reference/statutory_baseline.csv` and `reference/state_floor.csv`; run alone, it lists any record whose floor differs |
| `test_rebuild.py` | Checks that the two files above are reproduced exactly, and that every record's statutory floor matches the tables |
| `build_manifest.py` | Lists the release's principal files with their sizes |

## Inputs
| File | Content |
|---|---|
| `records/<institution_id>.json` | One structured record per institution (format: `guidance/schema.md`) |
| `reference/institutions.csv` | Institution metadata: name, country, region, state or province, control, AAU membership (2026), prestige rank |
| `reference/component_tiers.csv` | The tier of every component (primary, secondary, tertiary, contextual) |
| `reference/calendar_2026_27.csv` | Term lengths from the institutions' 2026–27 academic calendars, with the calendar each was read from (rule R8, step 2: first day of classes to last day of exams, less recesses of three or more weekdays, for the longest regular term, rounded up to whole weeks) |
| `reference/programs.csv` | Government programs in force in 2026: kind, mechanism and waiting period (rules M1, R21) |
| `reference/statutory_baseline.csv` | The statutes by jurisdiction, with the 2026 statutory floors (federal and provincial) |
| `reference/state_floor.csv` | The state leave acts that raise a U.S. institution's floor above the FMLA: the employers each covers, the weeks for each parent, the statutes and the institutions left out |
| `reference/collective_agreement.csv` | Whether a collective agreement covering the faculty is among each institution's governing documents, with the agreement's documents |
| `reference/source_gaps.csv` | One row per column and missing document: the values that may rest on a governing document that could not be obtained, and why it is missing |
