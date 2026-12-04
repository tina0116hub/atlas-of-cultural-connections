# Schema 1.2 — remediation record

**Status: implemented on 2026-12-03.** Schema 1.2 is a **compatible extension** of 1.1 plus one
semantic correction. It was introduced after the pre-Phase-03 audit.

## What changed

| Change | Reason |
|---|---|
| `creator_attribution` on entities | Anonymous/group maker labels (Chinese Painter, Māori artist, …) were wrongly modelled as PERSON records. They now stay on the object as attribution. |
| `editorial_region` on entities | Browse region must not be a place, origin, findspot or coordinate. It records `region`, `basis` (`museum-country`, `culture-attribution`, `manual`, `unclassified`) and a note. |
| `attestation` on relations | Separates a source that states a relation (`source-stated`) from independent corroboration (`independently-corroborated`) and project inference (`inferred`). |
| Relation type `SOURCE_RECORDED_COUNTRY` | Replaces the misuse of `ORIGINATES_IN` for the Met's modern `country` field. Domain OBJECT/WORK → PLACE; the label is explicitly a museum-recorded modern country. |
| `CREATED` domain | Now accepts ORGANIZATION as well as PERSON (Liberty & Co., Union Porcelain Works). |
| `ORIGINATES_IN` | Still defined, reserved for a historical origin with a source; no record uses it after this migration. |

`VERIFIED` keeps its schema meaning — a T1/T2 source states the claim — but the UI now shows
`attestation` and the dataset-wide status “machine-checked, human review pending”. The word
"published" is no longer used as a quality claim in the interface.

## Migration

`node scripts/data/migrate-1.2.mjs` archives the old files under
`data/migrations/2026-12-03-1.2.0/` and writes the new dataset. It is also applied by
`scripts/data/build.mjs` through `remediation.mjs`.

| Count | Before | After |
|---|---:|---:|
| Entities | 219 | 215 |
| Relations | 337 | 329 |
| PERSON | 18 | 12 |
| ORGANIZATION | 1 | 3 |
| CREATED | 22 | 14 |
| HELD_BY | 184 | 184 |
| SOURCE_RECORDED_COUNTRY | 0 | 131 |
| ORIGINATES_IN | 131 | 0 |

Removed: 4 anonymous PERSON records and their 8 relations (7 CREATED, 1 relation whose endpoint was
anonymous). Renamed: 131 ORIGINATES_IN relations. Archived: all before/after files and a 154-entry
log in `data/migrations/2026-12-03-1.2.0/migration-log.json`.

## Validation

- `schema_version` is 1.2.0 in manifest, entities, relations, collections and geography.
- Validator implements the new fields; missing/invalid values are errors.
- 14 reconciliation and regression tests cover anonymous creators, organisations, Goya, Liberty's
  placeholder date, recorded country wording, editorial region, attestation and duplicate accessions.
- 68 Python tests pass; validator reports 0 errors / 16 place-coordinate warnings.

## Backward compatibility

1.1 fields are untouched. Records without the new optional fields would still parse, but all
published records are backfilled. A future 1.3 should make the fields required and add stable source
record ids (`source_record_index` remains an index).
