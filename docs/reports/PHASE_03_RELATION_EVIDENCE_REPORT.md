# Phase 03 relation evidence report

## Relation counts

| Type | Count | Source-stated | Independently corroborated | Inferred |
|---|---:|---:|---:|---:|
| `HELD_BY` | 226 | 226 | 0 | 0 |
| `SOURCE_RECORDED_COUNTRY` | 131 | 131 | 0 | 0 |
| `CREATED` | 19 | 19 | 0 | 0 |
| **Total** | **376** | **376** | **0** | **0** |

Met core contributes 329; the new Cleveland/Rijksmuseum batch contributes 47.

## What each relation means

- `HELD_BY`: the museum record names the current holder. It does **not** describe provenance history,
  transfer, looting or sale.
- `SOURCE_RECORDED_COUNTRY`: the museum record supplies a modern country label. It is **not** a
  historical origin, findspot or cultural attribution.
- `CREATED`: the museum names a maker. It is a museum attribution, not independent scholarship.

Every relation has `attestation: "source-stated"`, an `evidence_note`, a `scope_note`, at least one
T1 source record, and `verification.status: "checked"` by an automated reviewer
(`automated-qa:met-import` or `automated-qa:phase03-import`).

## Cross-cultural relations: none

No `TRADED`, `TRANSLATED`, `INFLUENCED`, `MIGRATED`, `PRACTISED_IN`, `PART_OF` or `TRANSMITTED`
relation was added in this batch. The acquisition did not contain a T2 source that states a specific
cultural exchange, and shared culture/country metadata is not sufficient. The graph therefore
remains a **collection network**, not a verified exchange network.

## Candidate relation types for the next batch

| Type | Need |
|---|---|
| `TRADED` / `TRANSPORTED` | A trade-history or provenance source naming the transaction/route |
| `TRANSLATED` | A source naming the translation and its agents |
| `INFLUENCED` | A scholarly argument for direction and mechanism, not visual similarity |
| `PRACTISED_IN` | A source documenting practice at a place and period |
| `MIGRATED_TO` | A documented individual/group movement |

## Decision

The atlas must not present the 376 relations as evidence of cultural exchange. The UI labels the
dataset “museum-derived pilot” and the relation grades as source-stated; the next phase must add T2
exchange relations and human review before any stronger claim.
