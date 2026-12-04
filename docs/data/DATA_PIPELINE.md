# Data pipeline — Phase 03

The pipeline is deliberately small and re-runnable. Each stage writes a file that the next stage
reads; nothing is edited by hand between acquisition and export.

```
SOURCE DISCOVERY → ACQUISITION → RAW → NORMALISATION → ENTITY RESOLUTION
→ RELATIONS → REVIEW QUEUE → VALIDATION (Python) → PUBLICATION → COVERAGE
```

## Directories

| Path | Contents | Versioned |
|---|---|---|
| `data/raw/met/objects/*.json` | Verbatim Met object responses, one file per object | no (`.gitignore` candidate) |
| `data/raw/met/index.json` | Selected objects with the query that found them | no |
| `data/raw/met/search-log.json` | Every search request, its total and any error | no |
| `data/staging/entities.json` | Normalised schema-1.1 candidates | no |
| `data/staging/relations.json` | Generated relations with evidence | no |
| `data/review/queue.json` | Records needing a human decision (28) | yes |
| `data/rejected/rejected-raw.json` | Downloaded objects that failed a gate (180) | yes |
| `data/releases/phase-03-2026-12-03.json` | Manifest + statistics snapshot | yes |
| `public/data/` | The published dataset the site reads | yes |

## Commands

```bash
# 1. acquire (resumable; reuses raw files)
node scripts/data/acquire.mjs

# 2. normalise, resolve identities, build relations, write staging + public
node scripts/data/build.mjs

# 3. validate with the same Python validator used by the tests
python scripts/validation/validate_data.py --stats

# 4. refresh coverage statistics and the generated matrix
node scripts/data/coverage.mjs
```

`acquire.mjs` is idempotent: object files already on disk are re-read, not re-downloaded, and the
existing index is loaded first. Re-running `build.mjs` overwrites staging and public files but never
touches `data/review/` decisions or raw bytes.

## Entity resolution

- **Objects / works**: identity is the Met `objectID` (`object:met-<id>` or `work:met-<id>`). No
  name-based matching. `WORK` is used only when the object's `objectName`/`classification` names a
  painting, drawing, print, manuscript, codex, folio, album or calligraphy — otherwise `OBJECT`.
- **Persons**: keyed by ULAN URL, then Wikidata URL, then `name|birth|death`; IDs are slugged names
  with a birth-year suffix on collision. The key is written into `notes` so a reviewer can see the
  merge basis.
- **Places**: the Met `country` field, normalised only by removing "present-day"/"probably" and
  "Aotearoa". `place_kind: "region"` and a note state that this is a modern label, not a historical
  polity. No culture label is ever converted into a place.
- **Organisation**: one record, `org:metropolitan-museum-of-art`, sourced to the museum's own
  About page.

## Relation generation

Only relations the object record states are generated:

| Relation | Source → target | Evidence note |
|---|---|---|
| `CREATED` | PERSON → OBJECT/WORK | Museum names the artist/maker |
| `HELD_BY` | OBJECT/WORK → ORGANIZATION | Museum states the current holder |
| `ORIGINATES_IN` | OBJECT/WORK → PLACE | Museum gives the country of origin |

Everything else is deliberately absent. `TRADED`, `TRANSLATED`, `INFLUENCED` and similar claims need
a source that states the specific relation; no relation was inferred from shared metadata.

## Publication gate

A record is written to `public/data/` only if:

1. it has at least one source record (all are T1 Met records);
2. its relation has an evidence note and a `verification.status` other than `unreviewed`;
3. the Python validator reports zero errors.

The 28 entries in `data/review/queue.json` are published but flagged (16 places without coordinates,
12 artists without ULAN). They are listed for a second human pass, not hidden.

## Counts from the 2026-12-03 run

| Stage | Count |
|---|---:|
| Raw objects downloaded | 364 |
| Selected and normalised | 184 |
| Rejected raw records | 180 |
| Published entities | 264 |
| Published relations | 376 |
| Images (CC0) | 184 |
| Review-queue entries | 35 |
