# Data dictionary: faculty parental-leave policies, 2026, version 1.0

## The file
- **File:** `parental_leave_2026_v1.0.csv`: UTF-8, comma-separated, one header row.
- **Rows:** 205, one per institution of the 2018 data set (version 2.1), so that every 2026 value has a 2018 partner.
- **Reference date:** every value describes the policies in force in the 2026–27 academic year, read as they stood on 15 November 2026, for tenured and tenure-track faculty on the main campus who become parents through a birth, with up to two years of service. A policy adopted but not yet in effect on that date is recorded but not counted.
- **Values unavailable:** for 4 institutions the governing faculty policies were not publicly accessible. Their value columns are empty, and `values_available` is `no`.
- **Population exception:** where an institution has no tenured or tenure-track faculty, its regular full-time faculty are coded in their place, and `population_exception` names the group coded. The one such row is the University of Bridgeport.
- **Units:** all durations are in weeks, rounded to one decimal place. A week is 5 working days or 7 calendar days. An academic term is converted to weeks as described under `term_weeks`.

## Parents and variants
- **Birth parent:** the parent who gives birth. **Non-birth parent:** the birth parent's partner. Adoption and foster provisions are recorded in the structured encodings but counted in neither role.
- **Guaranteed** values count benefits a faculty member is entitled to, including those granted on request. Columns ending `_disc` also count benefits the institution may grant or refuse, or that are negotiated.

## Columns

### Identity and context
| Column | Meaning |
|---|---|
| `institution_full` | Full name of the institution |
| `institution_short` | Short name for display (the full name where that is already short) |
| `institution_id` | Stable identifier, used in the structured encodings and the other release files; the same as in the 2018 data set |
| `country` | `US` or `Canada` |
| `region` | U.S. census region (`Northeast`, `Midwest`, `South`, `West`) or `Canada` |
| `state_province` | Two-letter state or province code; `CA-federal` for the Naval Postgraduate School, a federal institution in California whose leave follows federal rules |
| `control` | `public` or `private` |
| `aau_member_2026` | `1` if a member of the Association of American Universities on 15 November 2026, else `0` |
| `prestige_rank` | Field-general prestige rank of Wapman et al. (2022), 1 = most prestigious; U.S. only, empty where not ranked |
| `population_exception` | Empty, or the faculty group coded in place of the tenure stream at an institution that has none |
| `values_available` | `yes`, or `no` if the governing policies were not publicly accessible |

### Primary values (the measure of the 2018 data set)
For each parent, the longer of (a) weeks of paid leave funded by the employer and (b) weeks of relief from duties at full pay. Relief that follows a counted leave adds to it. Pay drawn only from the faculty member's own sick or vacation balances counts as zero, and so does a general sick-leave or disability plan with no childbirth-specific provision. An employer's top-up of a government benefit counts. Among alternatives, the one worth the most weeks at full pay counts.

| Column | Meaning |
|---|---|
| `birth_weeks`, `nonbirth_weeks` | Primary value, guaranteed |
| `birth_relief`, `nonbirth_relief` | Kind of relief over that period: `all duties` (a leave), `teaching only` (teaching relieved, research continuing), `other` (relief of another kind), or empty when the value is 0 |
| `birth_weeks_max`, `nonbirth_weeks_max` | The same, reading any stated range at its upper value (the main columns use the lower value) |
| `birth_weeks_disc`, `nonbirth_weeks_disc`, `birth_relief_disc`, `nonbirth_relief_disc`, `birth_weeks_max_disc`, `nonbirth_weeks_max_disc` | The same three, also counting discretionary or negotiated benefits |

### Secondary values
| Column | Meaning |
|---|---|
| `birth_fullpay_equiv_weeks`, `nonbirth_fullpay_equiv_weeks` (and `_disc`) | Weeks of employer-funded pay, each weighted by the share of salary paid |
| `birth_paid_weeks_total`, `nonbirth_paid_weeks_total` (and `_disc`) | Weeks with any pay because of the birth, from any source (employer, government benefit, insurance), excluding the faculty member's own balances; overlapping periods count once |
| `birth_generic_plan_weeks` (and `_disc`) | Weeks a birth parent can be paid through a general sick-leave or disability plan, at its short-term entitlement |
| `birth_protected_weeks_max`, `nonbirth_protected_weeks_max` (and `_disc`) | Longest continuous period of job-protected leave because of the birth, including statutory leave. **A maximum:** some leaves require a medical condition. Leaves for the parent's own illness, or (for the non-birth parent) for care of the birth parent, count only up to 52 weeks after the birth (or after the start of the earliest counted leave, where one begins before the birth) |
| `statutory_floor_birth_weeks`, `statutory_floor_nonbirth_weeks` | Job-protected leave guaranteed by statute in the institution's jurisdiction on 15 November 2026: for U.S. institutions the FMLA (12 weeks), or more where a state family- or medical-leave act that covers the institution as an employer gives more (12 states and the District of Columbia; `reference/state_floor.csv`); for Canadian institutions the provincial employment standards |

### How the values were computed
| Column | Meaning |
|---|---|
| `term_weeks` | Weeks per academic term, used to convert values stated in terms to weeks |
| `term_source` | Where `term_weeks` comes from, in order of precedence: `policy` (stated in the policy), `calendar` (the institution's 2026–27 academic calendar: first day of classes to last day of exams, less recesses of three or more weekdays, longest regular term, rounded up), `default` (16 for a semester or term, 11 for a quarter). Filled whenever a term length is known for the institution, and used only for values stated in terms; empty when none is known |

### Policy structure
| Column | Meaning |
|---|---|
| `n_components` | Number of components (distinct provisions) in the institution's structured encoding |
| `n_primary`, `n_secondary`, `n_tertiary`, `n_contextual` | Components by tier: primary (paid leave and relief that can set the primary value); secondary (unpaid job-protected leave, government benefits, short-term sick-leave or disability plans); tertiary (provisions no value measures, such as tenure-clock stops, part-time return, own balances, donated leave); contextual (other faculty groups, staff, adoption only, or general-purpose leaves) |

### Flags for sensitivity analyses
| Column | Meaning |
|---|---|
| `n_version_uncertain` | Components resting on a document whose version in force on the reference date could not be confirmed |
| `n_pay_inferred` | Relief components with no stated pay level, read as full pay |
| `conditional_refusal` | Benefits granted unless the institution makes a stated finding (for example "undue burden"), listed by component; counted as guaranteed |
| `scope_limits` | Leave or relief provisions limited to one college or unit, which are not counted for the main campus |
| `use_limits` | Stated limits on how often a benefit can be used (for example "1 per career"), listed by component. The list includes components not in force on the reference date; the record flags these `not_yet_effective` |

### Governing documents
| Column | Meaning |
|---|---|
| `collective_agreement` | `yes` when a collective agreement covering the in-scope faculty is among the institution's governing documents, else `no`. An agreement with a faculty association that is not a union does not count, nor does an agreement that covers only other employees (lecturers, adjunct faculty or staff). The agreement's documents are listed in `reference/collective_agreement.csv` |
| `source_gaps` | Values that may differ from the governing policy because a governing document in force on the reference date could not be obtained (most often because it is behind a sign-in). Each entry names the columns, the missing document and why it is missing (`columns: document (why)`); columns that rest on the same document are listed together, and entries are separated by "; ". Empty when no such gap was found. One entry per column and document is in `reference/source_gaps.csv` |

## Related files
- **`records/`:** the structured encoding of each institution's policy, with the verbatim quotes behind every coded field.
- **`guidance/`:** the coding rules, schema, coding checklist, field meanings and reader instructions (version 1.27, the same version as the 2018 data, version 2.1).
- **`provenance/index.csv`:** one row per source document a record lists or cites: its original URL, web-archive capture (`wayback_url`, `wayback_timestamp`), retrieval date, type, size, SHA-256 and version; `note` says how the copy was obtained; `cited_by` lists the components that cite the document by `doc_ids`, and `quoted_by` those with a quote of six or more words found in its saved text (statutes only for the institution's own jurisdiction). The documents themselves are not released.
- **`reference/`:** the tables the CSV is built from (institution metadata, component tiers, the 2026–27 calendar term lengths, government programs, the statutory floors by jurisdiction and the state leave acts, collective agreements, source gaps).
- **`timelines.json`:** each institution's components placed on a timeline, per parent, for the website's policy viewer.
- **`code/`:** the code that rebuilds every data file from the records; `code/REPRODUCE.md` says how.
- **Column names in the code:** the derivation (`code/derive.py`) names the primary value `weeks_2018def_<parent>` (the 2018 data set's definition), its range maximum `weeks_2018def_max_<parent>`, the relief kind `relief_2018def_<parent>`, and the secondary values `fullpay_equiv_weeks_`, `paid_weeks_total_`, `generic_plan_weeks_max_` and `protected_weeks_max_<parent>`; `build_csv.py` renames them as above.

## Versions
- **v1.0 (2026):** this file, the first release of the 2026 data.
- **The 2018 data** are released separately, in `data/2018/` (current version 2.1), with the same definitions; the two years can be compared value by value.

## Citation and license
- **v1.0:** A. Clauset, "Faculty parental-leave policies at U.S. and Canadian universities, 2026 v1.0" (2026), https://github.com/aaronclauset/parental-leave.
- **License:** the data, the structured encodings, guidance and reference tables are released under the Creative Commons Attribution 4.0 International License (CC BY 4.0). The code is released under the BSD 3-Clause license. The verbatim quotes in the structured encodings are short excerpts of documents whose copyright remains with their owners; they are included so that every coded value can be checked against its source.
