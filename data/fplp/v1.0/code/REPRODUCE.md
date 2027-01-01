# Reproducing the data files

Every data set CSV in this version folder (`data/fplp/v1.0/`), the website's timeline data for each year, and the 2018 data's differences file against the v1.0 data set, are computed from the structured records in `<year>/records/` and the tables in `<year>/reference/`, by the code in this folder. The 2018 data also read the v1.0 data set (`../../2018/v1.0/parental_leave_policies.tsv`), for its term lengths and its values. No step is done by hand.

The three data sets (2010, 2018 and 2026) are listed in `collections.csv`, one row each, with the reference date and the tables each reads. A record belongs to the data set whose reference years include the year of its `reference_date`.

## Requirements
Python 3.9 or later. Only the standard library is used.

## Commands
Run from the version folder, `data/fplp/v1.0/`:

```
python code/build_csv.py 2010     # 2010/parental_leave_2010.csv
python code/build_csv.py 2018     # 2018/parental_leave_2018.csv
python code/build_csv.py 2026     # 2026/parental_leave_2026.csv
python code/build_differences.py  # 2018/v1_differences_2018.csv
python code/build_site_data.py 2026  # 2026/timelines.json (likewise 2010 and 2018)
python code/build_manifest.py     # files.json
python code/test_rebuild.py       # rebuilds the CSVs, the differences file and the timeline data, and checks them byte for byte against the released copies
```

`python code/derive.py --records 2026/records --out derived.csv [--include-discretionary]` writes every derived figure, per institution, with the derivation's notes. It is a fuller table than the CSV.

## What each file does
| File | Role |
|---|---|
| `derive.py` | Computes each figure from a record, by the rules in `guidance/rules.md` (the rule ids are cited in the code) |
| `collection_years.py` | Reads `collections.csv` and finds the data set a record belongs to, and the tables that data set reads |
| `pay_fraction.py` | Reads a pay level ("full pay", "one-half", "95%") from a component's `pay_fraction` text |
| `build_csv.py` | Writes one data set's CSV: institution metadata, both variants of every figure, the counts and flags, the collective agreement and the source gaps |
| `build_differences.py` | Compares the 2018 data with the v1.0 data set for each institution and attaches the cause of each disagreement |
| `build_site_data.py` | Places each institution's components on a timeline, per parent, for the website's policy viewer |
| `build_manifest.py` | Lists the release's principal files with their sizes |
| `statutory_floor.py` | Gives each record's statutory floor (rule U7) from its data set's statutory-baseline and state-floor tables; run alone with a data set (`python code/statutory_floor.py 2026`), it lists any record whose floor differs |
| `test_rebuild.py` | Checks that the three CSVs, the differences file and the timeline data are reproduced exactly, and that every record's statutory floor matches the tables |

## Inputs
| File | Content |
|---|---|
| `collections.csv` | The data sets: reference years, reference date, floor date, the tables each reads, and the earlier data set whose term lengths the 2018 data may use (rule R8, step 3) |
| `<year>/records/<institution_id>.json` | One structured record per institution (format: `guidance/schema.md`) |
| `<year>/reference/institutions.csv` | Institution metadata: name, country, region, state or province, control, AAU membership in the data set's year, prestige rank, and any population exception |
| `<year>/reference/component_tiers.csv` | The tier of every component (primary, secondary, tertiary, contextual) |
| `<year>/reference/calendar_*.csv` | Term lengths from the institutions' academic calendars for the data set's academic year (2009–10, 2017–18, 2026–27), with the calendar each was read from (rule R8, step 2: first day of classes to last day of exams, less recesses of three or more weekdays, for the longest regular term, rounded up to whole weeks) |
| `<year>/reference/programs.csv` | Government programs in force on the data set's reference date: kind, mechanism and waiting period (rules M1, R21) |
| `<year>/reference/statutory_baseline.csv` | The statutes by jurisdiction, with the data set's statutory floors (federal and provincial) |
| `<year>/reference/state_floor.csv` | The state leave acts that raise a U.S. institution's floor above the FMLA: the employers each covers, the weeks for each parent, the statutes and the institutions left out |
| `<year>/reference/collective_agreement.csv` | Whether a collective agreement covering the faculty is among each institution's governing documents, with the agreement's documents |
| `<year>/reference/source_gaps.csv` | One row per column and missing document: the values that may rest on a governing document that could not be obtained, and why it is missing |
| `2018/reference/v1_causes_2018.csv` | The cause and a short explanation of each disagreement between v1.0 and this release's 2018 data |
| `../../2018/v1.0/parental_leave_policies.tsv` | The v1.0 data set, unchanged; read for its term lengths and its values (2018 data only) |
