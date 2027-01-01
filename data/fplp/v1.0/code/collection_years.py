"""The data sets and the data set a record belongs to.

Each data set reads its policies as of one reference date. collections.csv (in the version folder, data/fplp/v1.0/)
lists the data sets, one row each: the reference-date years that belong to it, its reference date and floor date, and
the tables it reads (academic calendar, statutory baseline, state floor, programs), as paths relative to the version
folder. A record belongs to the data set whose reference years include the year of its `reference_date`.

A record with no reference date, a date with no year in it, or a date in no data set raises an error: no data set is
ever assumed. The year is read wherever it stands in the date.

Released under the BSD 3-Clause license (see LICENSE-CODE).
"""
import csv
import re
from pathlib import Path
from typing import NamedTuple

ROOT = Path(__file__).resolve().parent.parent  # the version folder
TABLE = ROOT / "collections.csv"
# the earlier data sets whose term lengths derive.py can read (R8 step 3): only v1.0, the first 2018 data set,
# published beside this release in data/2018/v1.0/
EARLIER_TERM_LENGTH_FILES = {"v1.0": ROOT.parent.parent / "2018" / "v1.0" / "parental_leave_policies.tsv"}


class Collection(NamedTuple):
    years: tuple  # the reference-date years that belong to the data set
    calendar: Path  # the academic-calendar table of the data set's academic year
    baseline: Path  # the statutory floors: floor_<label>_* columns
    state_floor: Path  # the state leave acts that raise the floor
    programs: Path  # the government programs
    earlier_term_lengths: str  # an earlier data set whose term lengths R8 may use ("v1.0" for 2018), or ""


def load_collections(table=TABLE):
    """The data sets, by label. Refuses a table in which a reference year belongs to two data sets (a record's data set
    is found from the year of its reference date, so the match would depend on row order), or that names an earlier
    data set whose term lengths the code cannot read."""
    out, owner = {}, {}
    with open(table, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            label = r["data_set"]
            for y in r["reference_years"].split():
                if y in owner:
                    raise ValueError(f"{table}: reference year {y} belongs to both {owner[y]} and {label}; "
                                     "each year must belong to one data set")
                owner[y] = label
            if r["earlier_term_lengths"] and r["earlier_term_lengths"] not in EARLIER_TERM_LENGTH_FILES:
                raise ValueError(f"{table}: data set {label} names earlier term lengths {r['earlier_term_lengths']!r}; "
                                 "derive.py can read only v1.0's (R8 step 3)")
            out[label] = Collection(tuple(r["reference_years"].split()), ROOT / r["calendar"],
                                    ROOT / r["statutory_baseline"], ROOT / r["state_floor"], ROOT / r["programs"],
                                    r["earlier_term_lengths"])
    return out


COLLECTIONS = load_collections()


def collection_year(rec):
    """The data set a record belongs to ("2010", "2018" or "2026"), from its reference date."""
    date = str(rec.get("reference_date") or "")
    if not date:
        raise ValueError(f"record {rec.get('slug', '?')} has no reference_date, so its data set is unknown")
    m = re.search(r"(?<!\d)(?:19|20)\d\d(?!\d)", date)
    year = m.group(0) if m else ""
    for label, collection in COLLECTIONS.items():
        if year in collection.years:
            return label
    raise ValueError(f"reference_date {rec.get('reference_date')!r} ({rec.get('slug', '?')}) is in no data set "
                     f"({', '.join(COLLECTIONS)}) of collections.csv")


def calendar_table(label):
    """The academic-calendar table of a data set."""
    return COLLECTIONS[label].calendar


def baseline_table(label):
    """The statutory-floor table of a data set (its floor_<label>_* columns)."""
    return COLLECTIONS[label].baseline


def state_floor_table(label):
    """The state-floor table of a data set."""
    return COLLECTIONS[label].state_floor


def program_table(label):
    """The program table of a data set."""
    return COLLECTIONS[label].programs


def earlier_term_lengths(label):
    """The earlier data set whose term lengths R8's step 3 may use for this data set ("v1.0" for 2018), or ""."""
    return COLLECTIONS[label].earlier_term_lengths


def earlier_term_lengths_file(label):
    """The file of the earlier data set's term lengths, or None if the data set names none."""
    return EARLIER_TERM_LENGTH_FILES.get(COLLECTIONS[label].earlier_term_lengths)
