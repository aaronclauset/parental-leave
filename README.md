<p align="center"><img src="assets/logo_green.png" width="140" alt="The Faculty Parental Leave Project logo"></p>

# The Faculty Parental Leave Project

The Faculty Parental Leave Project aims to measure, track, and understand the parental-leave benefits that universities provide to faculty. Parenthood is among the most impactful events in a faculty career, and that impact can vary broadly across individuals and across institutions. This project aims to measure that variability, identify patterns in leave benefits, and understand how parenthood is changing for faculty.

Parental leave policies are often complicated, and many faculty are not aware of the benefits their own university provides. The project systematically collects and analyzes these policies, and provides open data for researchers to use to better understand how parenthood impacts academic careers.

**Official website:** https://aaronclauset.github.io/parental-leave/ — highlights from the data, a page for each year with an interactive explorer and each institution's policy as a benefits timeline, and the release notes.

**New, January 2027:** the Faculty Parental Leave Project data set, 2010–2026, a record of the parental-leave policies of 205 universities in 2010, 2018 and 2026.

## The data set
The Faculty Parental Leave Project data set, 2010–2026 (version 1.0), records the parental-leave policies of the same 205 research universities in the United States and Canada in three years, for tenured and tenure-track faculty. The institutions are the PhD-granting institutions on the Computing Research Association's Forsythe List. Each year has the same columns and definitions, and each institution keeps the same identifier and names in all three years. The files are in `data/fplp/v1.0/`, with one folder for each year:

| Year | Policies in force | Institutions | Files | Data page |
|---|---|---|---|---|
| 2026 | 15 November 2026 | 205 | `data/fplp/v1.0/2026/` | [2026 data](https://aaronclauset.github.io/parental-leave/2026/) |
| 2018 | January–June 2018 | 205 | `data/fplp/v1.0/2018/` | [2018 data](https://aaronclauset.github.io/parental-leave/2018/) |
| 2010 | 1 January 2010 | 205 | `data/fplp/v1.0/2010/` | [2010 data](https://aaronclauset.github.io/parental-leave/2010/) |

All columns are described in the data dictionary, `data/fplp/v1.0/DATA_DICTIONARY.md`, and the release is described in the [release notes](https://aaronclauset.github.io/parental-leave/release-notes/fplp-v1.0.html). Version 1.0 was released in January 2027.

**Archived versions.** Use these only to check or reproduce past work. New work should use the Faculty Parental Leave Project data set, 2010–2026 (v1.0). Each is kept unchanged, with its own release notes:
- `data/2026/v1.0/`: the 2026 data, version 1.0 (December 2026), [release notes](https://aaronclauset.github.io/parental-leave/release-notes/2026-v1.0.html);
- `data/2018/v2.1/`: the 2018 data, version 2.1 (December 2026), [release notes](https://aaronclauset.github.io/parental-leave/release-notes/2018-v2.1.html);
- `data/2018/v2.0/`: the 2018 data, version 2.0 (November 2026), [release notes](https://aaronclauset.github.io/parental-leave/release-notes/2018-v2.0.html);
- `data/2018/v1.0/`: the original 2018 data, version 1.0 (April 2018, corrected to January 2019), published with Morgan et al. (2018). The root file `parental_leave_policies.tsv` is the same file, kept for existing links, and the 2018 website that described it is archived in `archive/2018-v1.0/` ([view it](https://aaronclauset.github.io/parental-leave/archive/2018-v1.0/)).

## What the data measure
Parental leave benefits typically come in two forms. A **leave** is time away from all duties, often paid. **Relief** (or modified duties) keeps the faculty member employed at full pay while removing some duties, usually teaching. The **primary value** measures, for each parent, the number of weeks of employer-paid leave or of full-pay relief, whichever is longer. Each value is recorded for the **birth parent** and the **non-birth parent**, both as **guaranteed** and **with discretionary benefits**. Secondary values describe pay and job protection more broadly. All columns are defined in the data dictionary.

Policy discovery, collection, and extraction were automated using a structured pipeline of large language models (Claude) and deterministic code. Models found each institution's documents, read them and encoded each policy as a set of components, each coded field paired with a verbatim quote from the source. Deterministic code then checked every record and computed every value. Questions the coding rules did not settle were decided by the research team and written into the rules. The "Data collection protocol" section of each year's data page describes each step and the limitations.

## What is in this repository
The version folder `data/fplp/v1.0/` holds:

| Path | Content |
|---|---|
| `<year>/parental_leave_<year>.csv` | The data for one year (2010, 2018 or 2026), one row per institution |
| `<year>/records/` | The structured encoding of each institution's policy (JSON), with the verbatim quote supporting each coded field |
| `<year>/provenance/index.csv` | Each source document, with its URL where one is public, its web-archive capture where one exists, its retrieval date and SHA-256 |
| `<year>/reference/` | The tables the year's data are built from: institutions, statutory baselines and state floors, government programs, academic-calendar term lengths, AAU membership, the prestige crosswalk, component tiers, collective agreements and source gaps |
| `<year>/timelines.json` | Each institution's components on a timeline |
| `2018/v1_differences_2018.csv` | Comparison of the original 2018 data (v1.0) and the 2018 values, with the cause of each difference |
| `DATA_DICTIONARY.md` | All columns of the data set |
| `guidance/` | The coding guide (version 1.29), shared by the three years: rules, schema, checklist, field meanings and reader instructions |
| `collections.csv` | The three years, each with its reference date and the reference tables it uses |
| `code/` | Python code that rebuilds the data files from the encodings |
| `files.json` | The release's file list, with sizes |

Elsewhere in the repository:

| Path | Content |
|---|---|
| `data/2026/v1.0/`, `data/2018/v2.1/`, `data/2018/v2.0/`, `data/2018/v1.0/` | The archived versions, unchanged |
| `index.html`, `2010/`, `2018/`, `2026/`, `release-notes/`, `assets/` | The website |
| `archive/2018-v1.0/` | The 2018 website, kept as it was: the original home page, the interactive policy page, and the comparison with the technology industry (with `tech.tsv` and the `python/` notebook) |
| `parental_leave_policies.tsv` | The original 2018 data set (v1.0) at its original path, for existing links |

## Reproducing the data
With Python 3.9 or later (standard library only), from the version folder:

```
cd data/fplp/v1.0
python code/test_rebuild.py
```

This rebuilds the three years' data files, the 2018 differences file (using the v1.0 file in `data/2018/v1.0/`) and the timelines from the records and reference tables, and checks them byte for byte against the released files. `code/REPRODUCE.md` describes each step. The source documents themselves are not distributed; `provenance/index.csv` identifies each one by its URL and, where one exists, its web-archive capture. A few copies were supplied by institutions and have no public URL.

## License
- **Data, encodings, guidance and reference tables** (all versions): Creative Commons Attribution 4.0 International (CC BY 4.0); see `LICENSE`.
- **Code that rebuilds the data** (the `code/` folder of each release, such as `data/fplp/v1.0/code/`): BSD 3-Clause; see `LICENSE-CODE`.
- **Website** (`index.html`, `2010/`, `2018/`, `2026/`, `release-notes/` and `assets/`, including their scripts, styles, visual design and viewer data) and the project's name and logo: © Aaron Clauset, all rights reserved. The archived 2018 website (`archive/2018-v1.0/`): © A. C. Morgan, S. F. Way, M. Galesic, D. B. Larremore and A. Clauset, all rights reserved. Neither is covered by the licenses above.
- The verbatim quotes in the encodings are short excerpts of documents whose copyright remains with their owners; see `SOURCES_NOTICE.md`.

## How to cite
- **The data set:** A. Clauset, "The Faculty Parental Leave Project data set, 2010–2026, v1.0" (2027). https://github.com/aaronclauset/parental-leave
- **The original 2018 data (v1.0):** A. C. Morgan, S. F. Way, M. Galesic, D. B. Larremore and A. Clauset, "Paid parental leave at US and Canadian universities" (2018).

The archived versions are cited in their release notes.

## About us
The Faculty Parental Leave Project is based at the University of Colorado Boulder. Its contributors are [Allison C. Morgan](https://allisonmorgan.github.io), [Samuel F. Way](http://samfway.com), [Michael J. D. Hoefer](https://www.michaelhoefer.com), [Daniel B. Larremore](https://larremorelab.github.io/dan), [Mirta Galesic](https://sites.google.com/site/mirtagalesic/) and [Aaron Clauset](https://aaronclauset.github.io).

**Publication:** A. C. Morgan, S. F. Way, M. J. D. Hoefer, D. B. Larremore, M. Galesic and A. Clauset, "The unequal impact of parenthood in academia." *Science Advances* 7(9), eabd1996 (2021). [doi:10.1126/sciadv.abd1996](https://doi.org/10.1126/sciadv.abd1996)

**Funding:** from 2016 to 2023, supported in part by the National Science Foundation (award SMA 1633791), the Air Force Office of Scientific Research (award FA9550-19-1-0329), and a National Science Foundation Graduate Research Fellowship (award DGE 1650115).
