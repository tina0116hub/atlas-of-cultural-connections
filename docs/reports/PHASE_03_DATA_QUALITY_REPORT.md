# Phase 03 data quality report

**Dataset** `public/data` · schema 1.2.0 · atlas 0.5.0 · generated 2026-12-04.

## Counts and validation

| Check | Result |
|---|---|
| Entities | **264** |
| Relations | **376** |
| Collections | 0 |
| Validator | **0 errors / 16 warnings** (all `PLACE_UNGEOREFERENCED`) |
| Python tests | **76 / 76** |
| Duplicate entity IDs | 0 |
| Duplicate relation IDs | 0 |
| Duplicate relation tuples | 0 |
| Duplicate provider+accession | 0 |
| Relations with missing endpoints | 0 |
| Entities with no source | 0 |
| Relations with no source | 0 |
| Entities without licence | 0 |
| Images without credit/licence | 0 |

## Entity composition

| Type | Count | Note |
|---|---:|---|
| OBJECT | 202 | Met 168 + Cleveland/Rijks 34 |
| WORK | 24 | Met 16 + Cleveland 8 |
| PERSON | 17 | Met 12 + Cleveland 5 |
| PLACE | 16 | Met only |
| ORGANIZATION | 5 | Met, Cleveland, Rijksmuseum |
| EVENT / CONCEPT / SPECIES | 0 | not in this batch |

## New batch (49 entities)

- 42 object/work records from Cleveland (30) and Rijksmuseum (12).
- 5 makers from Cleveland creator fields; one record each, no invented identities.
- 2 holding organisations.
- 5 `CREATED` relations; 42 `HELD_BY`.
- 30 Cleveland objects are CC0; 12 Rijks objects carry a public-domain mark.
- All new records have a stable source id, URL, retrieval date, T1 tier, licence and editorial note.
- `cultural_context` is the museum culture/coverage label. It is **not** converted to a place and
  never creates an origin relation.
- 49 new entities is inside the requested 40–60 range.

## Quality issues / known defects

- **No cross-cultural relation.** The batch adds collection facts, not trade, translation or
  influence. This is the main failure against the Phase 03 research goal.
- Cleveland `culture` strings mix period, dynasty and geography ("China, Ming dynasty…"). They are
  preserved verbatim as cultural context; the editorial region is a separate, clearly labelled field.
- Rijksmuseum records are all from one shipwreck set, so their `coverage = Sint-Helena` is not
  diverse and is not a historical origin.
- 16 place records still lack coordinates; no map points were invented.
- 5 new PERSON records carry no external authority id; they are museum creator strings.
- Human review: 0. All new relations are automated-QA checked only.
- Name translations are empty for new records where no source supplied Chinese names.

## Preservation of the Met core

- 215 Met entities remain, with their 329 relations.
- No Met ID, source URL, evidence grade or relation was overwritten.
- New providers are distinguishable in `source_records[].provider`, and Database has a source filter.

## Verification commands

```text
python scripts/validation/validate_data.py --stats
python -m unittest discover -s tests -p 'test_*.py'
node scripts/data/build-phase03.mjs
node scripts/data/promote-phase03.mjs
```
