# Cleaning scripts (planned)

**Purpose.** Turn acquired records into atlas records: normalise fields, reconcile names and
dates, match entities, and record every transformation.

**Planned shape**

```
scripts/cleaning/
├── README.md
├── normalise.py        # dates, names, identifiers, licence ids
├── match_entities.py   # candidate pairing against authority identifiers
└── reports/            # git-ignored review output
```

**Rules**

- Cleaning is deterministic and re-runnable; no silent manual edits.
- Every transformation is written into the record's `processing_note` in plain language.
- Entity matching proposes candidates; a human accepts a merge (see methodology §3).
- Duplicates are preferred over false merges.
- Output goes to a staging file and must pass `scripts/validation/` before export.

**Status.** Not implemented. Matching rules are documented in
`docs/research-methods/METHODOLOGY.md`.
