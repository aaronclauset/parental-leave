<p align="center"><img src="assets/logo_green.png" width="140" alt="The Faculty Parental Leave Project logo"></p>

# The Faculty Parental Leave Project

The Faculty Parental Leave Project aims to measure, track, and understand the parental-leave benefits that universities provide to faculty. Parenthood is among the most impactful events in a faculty career, and that impact can vary broadly across individuals and across institutions. This project aims to measure that variability, identify patterns in leave benefits, and understand how parenthood is changing for faculty.

Parental leave policies are often complicated, and many faculty are not aware of the benefits their own university provides. The project systematically collects and analyzes these policies, and provides open data for researchers to use to better understand how parenthood impacts academic careers.

**Official website:** https://aaronclauset.github.io/parental-leave/ — highlights from the data, an interactive explorer, every institution's policy as a benefits timeline, and the release notes.

**New, December 2026:** the 2026 data (v1.0), a complete record of the parental-leave policies of 205 universities as they stood on 15 November 2026; and version 2.1 of the 2018 data, a minor update of v2.0.

## Data sets
Each data set is a sample of institutions, measured at one point in time. Each released version has its own folder, `data/<sample>/v<version>/`, which holds everything needed to use and rebuild it. Use the current version of each sample:

| Sample | Version | Released | Institutions | Files | Release notes |
|---|---|---|---|---|---|
| 2026 | **v1.0** | December 2026 | 205 | `data/2026/v1.0/` | [2026 v1.0](https://aaronclauset.github.io/parental-leave/release-notes/2026-v1.0.html) |
| 2018 | **v2.1** | December 2026 | 205 | `data/2018/v2.1/` | [2018 v2.1](https://aaronclauset.github.io/parental-leave/release-notes/2018-v2.1.html) |

Both samples cover tenured and tenure-track faculty at the same 205 research universities in the United States and Canada: the PhD-granting institutions on the Computing Research Association's Forsythe List. The **2026** data describe the policies in force on 15 November 2026 (the 2026–27 academic year); the **2018** data describe the policies in force in the 2017–18 academic year. Each institution keeps the same identifier and names in both, and 51 of the 2026 data set's 53 columns are the same in the 2018 data set; the release notes list the differences.

**Archived versions** of the 2018 data are kept unchanged, to check or reproduce past work; new work should use v2.1:
- `data/2018/v2.0/`: version 2.0 (November 2026), with its [release notes](https://aaronclauset.github.io/parental-leave/release-notes/2018-v2.0.html);
- `data/2018/v1.0/`: version 1.0 (April 2018, corrected to January 2019), published with Morgan et al. (2018). The root file `parental_leave_policies.tsv` is the same file, kept for existing links, and the 2018 website that presented it is archived in `archive/2018-v1.0/` ([view it](https://aaronclauset.github.io/parental-leave/archive/2018-v1.0/)).

## What the data measure
Parental leave benefits typically come in two forms. A **leave** is time away from all duties, often paid. **Relief** (or modified duties) keeps the faculty member employed at full pay while removing some duties, usually teaching. The **primary value** measures, for each parent, the number of weeks of employer-paid leave or of full-pay relief, whichever is longer. Each value is recorded for the **birth parent** and the **non-birth parent**, both as **guaranteed** and **with discretionary benefits**. Secondary values describe pay and job protection more broadly. Every column is defined in each version's `DATA_DICTIONARY.md`.

Policy discovery, collection, and extraction were automated using a structured pipeline of large language models (Claude) and deterministic code. Models found each institution's documents, read them and encoded each policy as a set of components, each coded field paired with a verbatim quote from the source. Deterministic code then checked every record and computed every value. Questions the coding rules did not settle were decided by the research team and written into the rules. The website's "Data collection protocol" section describes each step and the limitations.

## What is in this repository
Each version folder (`data/2026/v1.0/`, `data/2018/v2.1/`) holds:

| Path | Content |
|---|---|
| `parental_leave_<sample>_v<version>.csv` | The data set, one row per institution |
| `DATA_DICTIONARY.md` | Every column of the data set |
| `records/` | The structured encoding of each institution's policy (JSON), with the verbatim quote supporting every coded field |
| `guidance/` | The coding guide (version 1.27): rules, schema, checklist, field meanings and reader instructions |
| `provenance/index.csv` | Each source document, with its URL where one is public, its web-archive capture where one exists, its retrieval date and SHA-256 |
| `reference/` | The tables the data set is built from: institutions, statutory baselines and state floors, government programs, academic-calendar term lengths, AAU membership, the prestige crosswalk, component tiers, collective agreements and source gaps |
| `code/` | The code that rebuilds every data file from the encodings |
| `timelines.json`, `files.json` | Each institution's components on a timeline, and the release's file list |

The 2018 v2.1 folder also holds `v1_v2.1_differences.csv`, comparing v1.0 and v2.1 values, with the cause of each difference.

Elsewhere in the repository:

| Path | Content |
|---|---|
| `data/2018/v2.0/`, `data/2018/v1.0/` | The archived 2018 versions, unchanged |
| `index.html`, `2018/`, `release-notes/`, `assets/` | The website |
| `archive/2018-v1.0/` | The 2018 website, kept as it was: the original home page, the interactive policy page, and the comparison with the technology industry (with `tech.tsv` and the `python/` notebook) |
| `parental_leave_policies.tsv` | The v1.0 data set at its original path, for existing links |

## Reproducing the data
With Python 3.9 or later (standard library only), from a version's folder:

```
cd data/2026/v1.0
python code/test_rebuild.py
```

This rebuilds the data set and the timelines (for 2018 v2.1, also the differences file, using the v1.0 file in `data/2018/v1.0/`) from `records/` and `reference/`, and checks them byte for byte against the released files. `code/REPRODUCE.md` describes each step. The source documents themselves are not distributed; `provenance/index.csv` identifies each one by its URL and, where one exists, its web-archive capture; a few copies were supplied by institutions and have no public URL.

## License
- **Data, encodings, guidance and reference tables** (every version): Creative Commons Attribution 4.0 International (CC BY 4.0); see `LICENSE`.
- **Code that rebuilds the data** (the `code/` folder of each release, such as `data/2026/v1.0/code/`): BSD 3-Clause; see `LICENSE-CODE`.
- **Website** (`index.html`, `2018/`, `release-notes/` and `assets/`, including their scripts, styles, visual design and viewer data) and the project's name and logo: © Aaron Clauset, all rights reserved. The archived 2018 website (`archive/2018-v1.0/`): © A. C. Morgan, S. F. Way, M. Galesic, D. B. Larremore and A. Clauset, all rights reserved. Neither is covered by the licenses above.
- The verbatim quotes in the encodings are short excerpts of documents whose copyright remains with their owners; see `SOURCES_NOTICE.md`.

## How to cite
- **2026 data, version 1.0:** A. Clauset, "Faculty parental-leave policies at U.S. and Canadian universities, 2026 v1.0" (2026). https://github.com/aaronclauset/parental-leave
- **2018 data, version 2.1:** A. Clauset, "Faculty parental-leave policies at U.S. and Canadian universities, 2018 v2.1" (2026). https://github.com/aaronclauset/parental-leave
- **2018 data, version 2.0:** A. Clauset, "Faculty parental-leave policies at U.S. and Canadian universities, 2018 v2.0" (2026). https://github.com/aaronclauset/parental-leave
- **2018 data, version 1.0:** A. C. Morgan, S. F. Way, M. Galesic, D. B. Larremore and A. Clauset, "Paid parental leave at US and Canadian universities" (2018).

## About us
The Faculty Parental Leave Project is based at the University of Colorado Boulder. Its contributors are [Allison C. Morgan](https://allisonmorgan.github.io), [Samuel F. Way](http://samfway.com), [Michael J. D. Hoefer](https://www.michaelhoefer.com), [Daniel B. Larremore](https://larremorelab.github.io/dan), [Mirta Galesic](https://sites.google.com/site/mirtagalesic/) and [Aaron Clauset](https://aaronclauset.github.io).

**Publication:** A. C. Morgan, S. F. Way, M. J. D. Hoefer, D. B. Larremore, M. Galesic and A. Clauset, "The unequal impact of parenthood in academia." *Science Advances* 7(9), eabd1996 (2021). [doi:10.1126/sciadv.abd1996](https://doi.org/10.1126/sciadv.abd1996)

**Funding:** from 2016 to 2023, supported in part by the National Science Foundation (award SMA 1633791), the Air Force Office of Scientific Research (award FA9550-19-1-0329), and a National Science Foundation Graduate Research Fellowship (award DGE 1650115).
