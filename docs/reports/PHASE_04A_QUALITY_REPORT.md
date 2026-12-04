# Phase 04A quality report

**Date** 2026-12-04 · **Scope** paper/tea research pilot · **Public data** unchanged
**Candidate sources** 2 · **Candidate entities** 18 · **Candidate relations** 13

## 1. Counts

| Item | Result |
|---|---:|
| Sources actually opened | 2 |
| Candidate entities | 18 |
| Candidate relations | 13 |
| A — source-stated candidate | 11 |
| B — further verification | 2 |
| C — rejected | 0 |
| Independently corroborated | 0 |
| Inferred | 0 |
| Human-reviewed | 0 |
| Relations in `public/data` | 376 (unchanged) |
| Entities in `public/data` | 264 (unchanged) |
| Collections | 0 (unchanged) |

## 2. Source quality

- **Bellingradt/Gehbald 2025** is a T2 peer-reviewed synthesis in *Globalgeschichte / Global History*
  3.2, pp. 1–28, CC BY-SA 4.0. The PDF was opened; pp. 8–10 were read. It is a synthesis that cites
  Bloom and Hansen; it is not a primary archive.
- **V&A “Teapot design through time”** is a T2 curatorial essay, last updated 3 November 2025, no
  byline and no footnotes. It supports the tea narrative but not object-level provenance.
- **No paper claim is independently corroborated** by a second source. **No tea claim is independently
  corroborated** by a second source. All 13 are `source-stated`.
- The Talas-captives claim is explicitly called “outdated” by Bellingradt/Gehbald p. 8; no relation was
  created for it.

## 3. Automated validation

`data/staging/phase-04/validation-report.json`:

- **22 checks, 0 failures**.
- JSON parses for sources, entities, relations, controversies, coverage.
- 18 entity IDs unique; 13 relation IDs unique.
- All endpoints exist in candidate entities or existing `place:china`.
- Domain/range valid:
  - `ORIGINATES_IN` CONCEPT/SPECIES → PLACE
  - `PRACTISED_IN` CONCEPT → PLACE
  - `TRANSPORTED` OBJECT → PLACE
  - `INFLUENCED` OBJECT→OBJECT and CONCEPT→CONCEPT
- Every required field present; every source ID registered; every source page present.
- Every `source_quote` is ≤25 words.
- All relations `source-stated`, `human_review_pending`.
- No excluded types (`MIGRATED_TO`, `TRANSMITTED`, `TRADED_WITH`, `TRANSLATED_INTO`).
- No duplicate relation tuple.
- Controversy has `relation_created: false`.
- Public counts and schema unchanged: 264 / 376 / 0, schema 1.2.0.

**Automation did not verify historical truth, the printed PDF page image, or human approval.** It only
checked structure, endpoints, types, fields, quote length and isolation.

## 4. Existing tests

`python -m unittest discover -s tests -p 'test_*.py'` → **76 tests, OK**.

No application code, schema, page or graph was changed, so no TypeScript/build regression was
introduced. The new staging data is not read by the app.

## 5. Graph readiness — checked, not changed

Current code:

- `src/features/connections/graph-adapter.ts:196` styles edges by `evidence` only.
- `src/features/connections/graph-config.ts:40` defines `VERIFIED`/`DISPUTED`/`INFERRED` visuals.
- `src/pages/ConnectionsPage.tsx:181` builds relation filters from types actually present.
- All 376 public relations are collection facts (`HELD_BY`, `SOURCE_RECORDED_COUNTRY`, `CREATED`).

Consequences:

- A separate **Exchange Network** view is **not currently implemented**. If it were added now, it
  should show an honest empty state (“No human-reviewed exchange relation yet”) because all 13
  candidates are outside `public/data`.
- **Collection Network** is the current graph: holdings, attribution and recorded country.
- **All Relations** would need both families; it would currently be 100% collection.
- Evidence grade and relation family must be separate visual channels. The current edge colour only
  encodes evidence, so adding exchange edges without a family channel would make ownership and
  transmission look alike.

Recommendation (not implemented): derive a family map in `graph-config.ts`, add an
Exchange/Collection/All switch, use family for colour/hue and attestation for line style, and show an
empty state for Exchange. Do not draw the 13 candidates as approved edges.

## 6. Problems and risks

- 11 A candidates rest on **one T2 synthesis** (paper) and **one curatorial essay** (tea); “A” means
  source-stated, not independently verified.
- No named object, cargo, merchant, workshop or route in the paper relations.
- Region-level entities (Central Asia, North Africa, Europe, Americas) are coarse; a reviewer may
  require city/polity-level entities.
- `PRACTISED_IN` is used for “paper age” in Iberia/Italy (B) and for broad Korea/Japan claims; the
  reviewer must decide whether these are practice claims or use claims.
- `TRANSPORTED` for paper to North Africa/Americas and tea to Europe is commodity-level; no shipment.
- `INFLUENCED` for Islamic→European papermaking and Chinese ewer→English teapot is broad; the second is
  explicitly hedged (“thought to have been”).
- No coordinates; no map.
- The V&A article’s “over 3000 years ago” is not a precise date.
- The Bellingradt/Gehbald article’s “outdated” judgment is a secondary synthesis, not a new primary
  refutation.

## 7. Recommended human review order

1. **P5 Baghdad 794** — strongest paper relation; verify the underlying Bloom citation.
2. **P4 Samarkand around 650** — central to the Talas dispute; verify the specialist literature.
3. **P1 China origin** — broad but foundational; check the earliest paper evidence.
4. **P8 Islamic → European papermaking** — decide whether `INFLUENCED` is the right type.
5. **P2/P3 Korea/Japan** — country-level; check a specialist source.
6. **T2/T3/T4** — tea cases; T4 must keep the hedge.
7. Do not promote P6/P7 as-is; they are B and need city/workshop evidence.

## 8. Proof that public data was not modified

- `public/data/manifest.json`: **264 entities, 376 relations, 0 collections, schema 1.2.0**.
- No candidate ID begins with anything other than `candidate:`; the ID collision check passed.
- No file under `public/data/` was written.
- No promote command was run.
- New files are confined to `data/staging/phase-04/`, `docs/research/` and this report.

## 9. Deliverables

- `docs/research/PHASE_04_SOURCE_REVIEW.md`
- `docs/research/PHASE_04_RELATION_CANDIDATES.md`
- `docs/research/PHASE_04_PAPER_MOVEMENT.md`
- `docs/research/PHASE_04_TEA_MOVEMENT.md`
- `data/staging/phase-04/` (sources, entities, relations, controversies, coverage, README,
  validation-report)
- `docs/reports/PHASE_04A_QUALITY_REPORT.md`
