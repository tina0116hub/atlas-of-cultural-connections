# Phase 03 acquisition report

**Date** 2026-12-04 · **Batch** first multi-source pilot · **Status** machine-checked, human review pending.

## What was acquired

| Source | Raw records | Selected objects | Provider licence | Images |
|---|---:|---:|---|---:|
| Cleveland Museum of Art | 36 (12 queries × 6 candidates) | 30 | CC0 per object | 30 |
| Rijksmuseum OAI | 12 | 12 | Public-domain mark | 12 |
| **New total** | **48** | **42** | | **42** |

New entities: **49** — 34 OBJECT, 8 WORK, 5 PERSON, 2 ORGANIZATION.
New relations: **47** — 42 `HELD_BY`, 5 `CREATED`.
Merged total: **264 entities / 376 relations**, Met core 215 unchanged.

## Coverage

- Providers: Met, Cleveland Museum of Art, Rijksmuseum.
- New-batch editorial regions: East Asia, South Asia, Southeast Asia, West Asia, North Africa,
  Europe, Central America, South America, Sub-Saharan Africa, North America (some only via the
  holding institutions). At least four regions are represented by object records.
- Chronology: new records span the Neolithic to the 20th century; merged dataset now has **27 century
  buckets** (including BCE).
- Entity types: OBJECT, WORK, PERSON, ORGANIZATION. No EVENT/CONCEPT/SPECIES in this batch.

## Workflow actually followed

```
probe → data/raw/phase-03/{cleveland,rijks} → build-phase03.mjs
→ data/staging/phase-03 → validate_data.py --data-dir data/staging/phase-03
→ promote-phase03.mjs (checks Met 215, unique IDs/accessions, ≥3 providers, ≥4 regions)
→ public/data + data/releases/phase-03-multisource-2026-12-04.json
```

Raw query responses and the Rijks XML are preserved under `data/raw/phase-03/`. The staging batch is
preserved under `data/staging/phase-03/`. Nothing was hand-edited into `public/data`.

## What this batch is not

- It is **not** a cross-cultural relation batch. Every new relation is a collection fact:
  current holder or named creator. No `TRADED`, `TRANSLATED`, `INFLUENCED`, `MIGRATED` or
  `PRACTISED_IN` relation was created.
- It is **not** human-reviewed. New relations carry `reviewed_by: automated-qa:phase03-import`.
- It is **not** a replacement for the Met core; the 215 Met entities are preserved unchanged.

## Remaining acquisition limits

- Art Institute API was blocked by Cloudflare; Smithsonian and Europeana require keys.
- Cleveland `culture` and Rijks `coverage` are not origins; no place relation was inferred.
- Images are hot-linked from the two museums, not mirrored.
- No Chinese names were invented; `name_translations` remains empty where no source supplied one.
