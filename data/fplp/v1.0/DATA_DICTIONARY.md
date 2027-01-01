# Data dictionary: The Faculty Parental Leave Project data set, 2010–2026, version 1.0

## The data set
The data set records the parental-leave policies of 205 U.S. and Canadian universities for tenured and tenure-track faculty, at three dates: the 2009–10, 2017–18 and 2026–27 academic years. The same 205 institutions are in all three years. Each year has its own CSV file, structured encodings, provenance index and reference tables, in its own folder (`2010/`, `2018/`, `2026/`). The guidance, the code and this dictionary are shared by the three years.

| | 2010 | 2018 | 2026 |
|---|---|---|---|
| **File** | `2010/parental_leave_2010.csv` | `2018/parental_leave_2018.csv` | `2026/parental_leave_2026.csv` |
| **Policies in force** | in the 2009–10 academic year, read as they stood on 1 January 2010 | in the 2017–18 academic year; each record's `reference_date` gives the date its documents were read (22 February 2018 for the Université de Montréal, which v1.0 left undated) | in the 2026–27 academic year, read as they stood on 15 November 2026 |
| **Institutions without values** | California Institute of Technology, Long Island University, Oregon Health and Science University, University of Bridgeport | California Institute of Technology, Nova Southeastern University, Oregon Health and Science University, University of Bridgeport | Nova Southeastern University, Rensselaer Polytechnic Institute, Toyota Technological Institute at Chicago, University of Tulsa |
| **Population exception** | Florida Institute of Technology | Florida Institute of Technology | University of Bridgeport |

- **Files:** each CSV is UTF-8 and comma-separated, with one header row and 205 rows, one per institution, sorted by `institution_id`.
- **The faculty described:** all values describe tenured and tenure-track faculty on the main campus who become parents through a birth, with up to two years of service. A policy adopted but not yet in effect on the reference date is recorded but not counted.
- **Institutions without values:** for four institutions in each year, the governing faculty policies could not be obtained. Their value columns are empty, and `values_available` is `no`.
- **Population exception:** where an institution has no tenured or tenure-track faculty, its nearest equivalent is coded in their place, and `population_exception` names the group coded.
- **Units:** all durations are in weeks, rounded to one decimal place. A week is 5 working days or 7 calendar days. An academic term is converted to weeks as described under `term_weeks`.

## Parents and variants
- **Birth parent:** the parent who gives birth. **Non-birth parent:** the birth parent's partner. Adoption and foster provisions are recorded in the structured encodings but counted in neither role.
- **Guaranteed** values count benefits a faculty member is entitled to, including those granted on request. Columns ending `_disc` also count benefits the institution may grant or refuse, or that are negotiated.

## Columns
The three files have the same 53 columns, in the same order, with the same meanings. The one column whose name differs is `aau_member_<year>`, which carries the year of its file.

### Identity and context
| Column | Meaning |
|---|---|
| `institution_full` | Full name of the institution |
| `institution_short` | Short name for display (the full name where that is already short) |
| `institution_id` | Stable identifier, the same in all three years, used in the structured encodings and the other files of the data set |
| `country` | `US` or `Canada` |
| `region` | U.S. census region (`Northeast`, `Midwest`, `South`, `West`) or `Canada` |
| `state_province` | Two-letter state or province code; `CA-federal` for the Naval Postgraduate School, a federal institution in California whose leave follows federal rules |
| `control` | `public` or `private` |
| `aau_member_2010`, `aau_member_2018`, `aau_member_2026` | `1` if a member of the Association of American Universities on 1 January 2010, in January 2018, or on 15 November 2026, else `0` |
| `prestige_rank` | Field-general prestige rank of Wapman et al. (2022), 1 = most prestigious; U.S. only, empty where not ranked; the same in all three years |
| `population_exception` | Empty, or the faculty group coded in place of the tenure stream at an institution that has none |
| `values_available` | `yes`, or `no` if the governing faculty policies could not be obtained |

### Primary values
For each parent, the primary value is the longer of (a) weeks of paid leave funded by the employer and (b) weeks of relief from duties at full pay. Relief that follows a counted leave adds to it. Pay drawn only from the faculty member's own sick or vacation balances counts as zero, and so does a general sick-leave or disability plan with no childbirth-specific provision. An employer's top-up of a government benefit counts. Among alternatives, the one worth the most weeks at full pay counts.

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
| `statutory_floor_birth_weeks`, `statutory_floor_nonbirth_weeks` | Job-protected leave guaranteed by statute in the institution's jurisdiction on the year's floor date (1 January 2010, 1 January 2018, 15 November 2026). For U.S. institutions, this is the FMLA (12 weeks), or more where a state family- or medical-leave act that covers the institution as an employer gives more: 10 states and the District of Columbia in 2010 and in 2018, and 12 states and the District of Columbia in 2026 (`<year>/reference/state_floor.csv`). For Canadian institutions, it is the provincial employment standards |

### How the values were computed
| Column | Meaning |
|---|---|
| `term_weeks` | Weeks per academic term, used to convert values stated in terms to weeks |
| `term_source` | Where `term_weeks` comes from, in order of precedence: `policy` (stated in the policy); `calendar` (the institution's academic calendar for the year: 2009–10, 2017–18 or 2026–27, first day of classes to last day of exams, less recesses of three or more weekdays, longest regular term, rounded up); `v1` (2018 only: the term length used by the original 2018 data set, v1.0); `default` (16 for a semester or term, 11 for a quarter). Filled whenever a term length is known for the institution, and used only for values stated in terms. Empty when none is known |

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
| `use_limits` | Stated limits on how often a benefit can be used (for example "1 per career"), listed by component. The list includes components not in force on the reference date, which the record flags `not_yet_effective` |

### Governing documents
| Column | Meaning |
|---|---|
| `collective_agreement` | `yes` when a collective agreement covering the in-scope faculty is among the institution's governing documents on the reference date, else `no`. An agreement with a faculty association that is not a union does not count, nor does an agreement that covers only other employees (lecturers, adjunct faculty or staff). The agreement's documents are listed in `<year>/reference/collective_agreement.csv` |
| `source_gaps` | Values that may differ from the governing policy because a governing document in force on the reference date could not be obtained (for example, it was behind a sign-in, or no web-archive copy from that year exists). Each entry names the columns, the missing document and why it is missing (`columns: document (why)`). Columns that rest on the same document are listed together, and entries are separated by "; ". Empty when no such gap was found. Gaps were identified while reading each institution's documents, and where a value differs from the same institution's value in another year and the difference traces to a missing document. One entry per column and document is in `<year>/reference/source_gaps.csv` |

## Using the three years together
- **Join key:** `institution_id`.
- **Columns that describe each year's own date:** `aau_member_<year>`, `statutory_floor_birth_weeks`, `statutory_floor_nonbirth_weeks`, `term_weeks`, `term_source`, `collective_agreement` and `population_exception`.
- **Columns that are the same in all three years:** `institution_full`, `institution_short`, `country`, `region`, `state_province`, `control` and `prestige_rank`.
- **Comparisons across years** should set aside the values that either year names in `source_gaps`, since those values may rest on a missing document.

## The comparison with the original 2018 data
`2018/v1_differences_2018.csv` compares the 2018 values with the original 2018 data set (v1.0; Morgan et al. 2018), which is published unchanged in `data/2018/v1.0/` in the repository. For each institution, it gives the v1.0 primary values and the 2018 values of this data set for each parent (the columns named as in the CSV), whether they agree, and the cause and a short explanation of each disagreement. Values agree when the weeks are within 1 and the relief category is the same. Where v1.0 did not specify the relief, or both values are 0 weeks, the weeks alone decide. Agreement is given for the guaranteed values and for the values with discretionary provisions. The causes are listed in `2018/reference/v1_causes_2018.csv`:

| Cause | Meaning |
|---|---|
| `rule_difference` | The 2018 values follow a rule that v1.0 did not apply, such as counting a semester of teaching relief that follows a paid leave, or the length of a term in the institution's own calendar |
| `v1_missing_now_found` | The 2018 values include a provision that v1.0 did not find, such as a teaching-relief policy in a faculty handbook or collective agreement where the v1.0 source was a human-resources page |
| `v1_error` | v1.0 recorded the policy incorrectly |
| `not_determinable` | No governing document could be obtained, so the 2018 values are empty |
| `different_reference_date` | The policy changed between 1 January 2018 and the date v1.0 recorded it |
| `discretionary_provisions` | The values differ only when discretionary provisions are counted |

## Related files
- **`<year>/records/`:** the structured encoding of each institution's policy, with the verbatim quotes behind each coded field.
- **`<year>/provenance/index.csv`:** one row per source document a record lists or cites: its original URL, web-archive capture (`wayback_url`, `wayback_timestamp`), retrieval date, type, size, SHA-256 and version. `note` says how the copy was obtained, `cited_by` lists the components that cite the document by `doc_ids`, and `quoted_by` lists those with a quote of six or more words found in its saved text (statutes only for the institution's own jurisdiction). A statute used by several institutions is listed once, with an empty `institution_id`, so such rows are joined on `doc_id` alone. `url` is the address the document was requested from, and some servers redirected to another address. The index is the authoritative list of each document's address, capture and retrieval date. The `documents` list in a structured encoding repeats these as the reader recorded them. The documents themselves are not released.
- **`<year>/reference/`:** the tables the year's CSV is built from: institution metadata, component tiers, the academic-calendar term lengths, government programs, the statutory floors by jurisdiction and the state leave acts, collective agreements and source gaps (and, for 2018, the causes of the v1.0 differences).
- **`collections.csv`:** the three years, each with its reference date, floor date and the tables it reads.
- **`guidance/`:** the coding rules, schema, coding checklist, field meanings and reader instructions (version 1.29), which govern all three years.
- **`code/`:** the Python code that rebuilds the data files from the records. `code/REPRODUCE.md` describes how.
- **Column names in the code:** the derivation (`code/derive.py`) names the primary value `weeks_2018def_<parent>` (the definition of the original 2018 data set), its range maximum `weeks_2018def_max_<parent>`, the relief kind `relief_2018def_<parent>`, and the secondary values `fullpay_equiv_weeks_`, `paid_weeks_total_`, `generic_plan_weeks_max_` and `protected_weeks_max_<parent>`. `build_csv.py` renames them as above.

## Versions
- **v1.0:** this release, the first of the data set. It is the current version of the 2018 and 2026 data, and the first release of the 2010 data.
- **Archived versions:** the earlier, separate releases of the 2018 data (v2.0 and v2.1) and of the 2026 data (v1.0) are archived in `data/2018/` and `data/2026/` in the repository. Use them only to check or reproduce past work. New work should use this data set.

## Citation and license
- **This data set:** A. Clauset, "The Faculty Parental Leave Project data set, 2010–2026, v1.0" (2027), https://github.com/aaronclauset/parental-leave.
- **The original 2018 data (v1.0):** A. C. Morgan, S. F. Way, M. Galesic, D. B. Larremore and A. Clauset, "Paid parental leave at US and Canadian universities" (2018).
- **License:** the data, the structured encodings, guidance and reference tables are released under the Creative Commons Attribution 4.0 International License (CC BY 4.0). The code is released under the BSD 3-Clause license. The verbatim quotes in the structured encodings are short excerpts of documents whose copyright remains with their owners. They are included so that each coded value can be checked against its source.
