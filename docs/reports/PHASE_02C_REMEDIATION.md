# Phase 02C remediation report

**Date**: 2026-12-03 · **App** 0.6.0 · **Schema** 1.2.0 · **Data** 0.4.0
**Scope**: fix the findings of `PRE_PHASE_03_AUDIT.md`, then start Phase 03 data work.

## A. Files changed

**Data and migration**

- `scripts/data/remediation.mjs` — schema 1.2 transformation (new).
- `scripts/data/migrate-1.2.mjs` — archives and migrates the published dataset (new).
- `scripts/data/build.mjs` — applies remediation before writing the dataset.
- `scripts/data/coverage.mjs` — regenerated coverage.
- `data/migrations/2026-12-03-1.2.0/` — before/after files and 154-entry log.
- `data/releases/phase-02c-remediation-2026-12-03.json` — release record.
- `public/data/entities/entities.json`, `relations/relations.json`, `manifest.json`,
  `collections/collections.json`, `geography/places.geojson` — schema 1.2.

**Schema and tests**

- `src/types/entity.ts`, `src/types/relation.ts`, `src/types/index.ts` — creator attribution,
  editorial region, attestation, `SOURCE_RECORDED_COUNTRY`, CREATED domain.
- `scripts/validation/vocabulary.py`, `relations.py`, `validate_data.py` — schema 1.2 checks.
- `tests/test_remediation.py` — 9 regression tests; fixture updated.
- `docs/architecture/SCHEMA_V1_2.md` — migration record.

**UI and status**

- `src/app/data-status.ts` — single status vocabulary.
- `src/components/layout/SiteFooter.tsx` — manifest-driven counts and status.
- `src/pages/HomePage.tsx` — closing status now states the real 215/329 pilot.
- `src/pages/ExplorePage.tsx` + CSS — coverage panel, tag/region honesty, 12 regions.
- `src/pages/DatabasePage.tsx` + CSS — status banner, set grouping, accession, placeholders.
- `src/pages/ConnectionsPage.tsx`, `GraphToolbar.tsx`, `ConnectionGraph.tsx`, `DetailPanel.tsx`,
  `GraphLegend.tsx`, `atlas-graph.ts` — pilot wording, available filters, visible-only layout,
  attestation/licence, recorded-country label.
- `src/pages/ModulePage.tsx`, `src/app/modules.ts` — removed stale “empty dataset / graph only”
  copy; pilot data label and schema version are dynamic.

## B. What happened to the 219 records

| Outcome | Count |
|---|---:|
| Retained | 215 |
| Anonymous PERSON records removed | 4 |
| PERSON records converted to ORGANIZATION | 2 (included in the 215) |
| Relations removed | 8 (7 CREATED from anonymous makers + 1 dependent relation) |
| Relations renamed/retyped | 131 (`ORIGINATES_IN` → `SOURCE_RECORDED_COUNTRY`) |
| Still awaiting human review | **215** |

Entity kinds after migration: OBJECT 168, WORK 16, PERSON 12, PLACE 16, ORGANIZATION 3 = 215.
Relations after migration: HELD_BY 184, SOURCE_RECORDED_COUNTRY 131, CREATED 14 = 329.

Specific fixes:

- `person:liberty-and-co` → `org:liberty-and-co`; end date 2050 removed, note retained.
- `person:union-porcelain-works` → `org:union-porcelain-works`.
- Chinese Painter, Māori artist, Peruvian artist, Mabuiag Island artist: removed as PERSON;
  `creator_attribution` added to their 7 objects; no invented identity.
- `person:goya` name → “Francisco de Goya y Lucientes”; builder no longer strips the full name.
- 131 `ORIGINATES_IN` → `SOURCE_RECORDED_COUNTRY`; description and scope say “modern country
  recorded by the museum, not a historical origin or findspot”.
- All 329 relations: `attestation: "source-stated"`; `reviewed_by: "automated-qa:met-import"`.
- Every entity: `editorial_region` with a basis. 210 records have a region; 5 remain unclassified
  rather than forced.

## C. Status and evidence rules

| Term | Meaning in this project | Applied |
|---|---|---|
| Machine-checked | Validator, source URL/record, endpoint, licence and tier checks pass | 215 / 329 |
| Human review pending | No independent human scholarly review | all 215 |
| Human-reviewed | Named human checked the source against the record | 0 |
| Published | Meets the formal publication standard, including human review | **not used** |

- `VERIFIED` still means a T1/T2 source states the claim; it is not “independently verified”.
- `attestation` distinguishes `source-stated` (all current relations) from
  `independently-corroborated` (future; needs two sources) and `inferred`.
- The interface says “machine-checked museum-derived pilot · human review pending”, including the
  footer, homepage, Database, Explore, Connections and module pages.
- 0 collections is described as “No curated collections yet”, not as an empty database.

## D. Schema version and migration

Schema **1.2.0** adds `creator_attribution`, `editorial_region`, `attestation` and
`SOURCE_RECORDED_COUNTRY`; CREATED now accepts ORGANIZATION. Details, counts and compatibility are
in [SCHEMA_V1_2.md](../architecture/SCHEMA_V1_2.md). Before/after files and IDs are archived under
`data/migrations/2026-12-03-1.2.0/`. `build.mjs` applies the same remediation, so a rebuild does not
reintroduce the audit findings.

## E. Phase 03 first batch

**Not started. 0 new entities and 0 new relations were added.** No staging batch exists.
The remediation was a prerequisite, and the remaining time was spent on correctness, tests and
screenshots rather than on a lower-quality multi-source batch.

This is a deliberate shortfall against the 40–60 record target, not an unreported success. The
existing source audit (Met T1; Commons/Wikidata/Rijksmuseum reachable; Smithsonian/Europeana key
blocked) remains the basis for the next batch. No new source was used without a probe.

## F. Which relations are supported

All 329 published relations are **source-stated by the Met object record**:

- `HELD_BY` 184 — current holder.
- `SOURCE_RECORDED_COUNTRY` 131 — museum’s modern country field.
- `CREATED` 14 — maker, including 2 organisations.

There are still **no** trade, translation, migration, influence or practice relations. The network
is a museum-collection index, not yet a cross-cultural exchange network. Treating it as the latter
would be unsupported.

## G. Visual and interaction changes

- **Explore**: title + real coverage panel (215 records, 12 regions, 83 tagged, 5 unclassified),
  right-hand visual mass instead of empty space; tag counts explain multi-tagging and 132 untagged.
- **Database**: set/photo groups with accession ranges, “Shared museum photograph” and “Paired
  objects” headers, accession on every card, initial-letter placeholders instead of black boxes,
  machine-checked pilot banner.
- **Connections**: visible-only layout (labels readable), only data-bearing entity/relation filters,
  `Pilot` / `Demo` separation, “Museum-derived pilot” watermark, attestation + licence in the
  evidence panel, recorded-country relation label.
- **Global**: footer counts from the manifest; no “No records published yet”; no “intentionally
  empty”; module copy no longer says the graph is the only working module.

Screenshots (real build, 1440×900 / 390×844): `docs/assets/phase-03/01-database-desktop.png`,
`02-database-record.png`, `03-connections-published.png`, `04-connections-evidence.png`,
`05-explore.png`, `06-database-mobile.png`, `07-database-light.png`, `08-home-desktop.png`, `09-home-mobile.png`, `10-explore-mobile.png`, `11-connections-mobile.png`.

## H. Verification actually run

| Check | Result |
|---|---|
| `npm run build` | exit 0, 1737 modules |
| `tsc -b` strict | clean |
| Python tests | **68 / 68 pass** (59 previous + 9 remediation) |
| Validator | **215 entities / 329 relations, 0 errors, 16 warnings** (places without coordinates) |
| IDs / endpoints | 0 duplicate IDs, 0 duplicate accessions, 0 missing endpoints, 0 duplicate relation tuples |
| Source / licence | 329 relations with source; all 215 entities with source and CC-BY; 184 images CC0 |
| Manifest | counts 215/329/0, schema 1.2.0, `dist/data` hashes match `public/data` |
| Demo isolation | demo 35/50 absent from public data; separate Connections mode |
| Browser | 7 routes, 0 console errors, no horizontal overflow at 1440/390; images 0 failed after scroll |
| Secrets | 0 credential hits in `src`, `scripts`, `public` |

## I. Not done, and why

- **Phase 03 multi-source batch** (40–60 records): not started; see E.
- **Human scholarly review**: none; 215 remain pending; reviewer string is explicitly automated QA.
- **New cultural-exchange relations** (trade, translation, influence, migration): no source-backed
  records were added; generating them from collection metadata would be fabrication.
- **Coordinates**: 16 place records still lack coordinates; no map layer.
- **Stable source ids / JSON Schema**: still next-phase schema work.
- **Museum / Timeline / Research**: remain honest “in preparation” pages; the data interface is
  ready to consume later.
- **Image author/photographer** beyond the museum credit: still missing; 184 images are hot-linked
  from the Met.

## J. Next phase

1. Acquire 40–60 records from at least two non-Met sources, with at least four regions; stage,
   validate, then review. Start with Rijksmuseum OAI and Smithsonian if a key is approved.
2. For each proposed exchange relation, attach a T2 source (museum essay, monograph, journal) that
   states the relation; do not derive it from shared metadata.
3. Replace the automated reviewer with named human reviewers; keep `attestation` and review status
   separate.
4. Add coordinates from a gazetteer with provenance and a map view.
5. Stable source record ids and a JSON Schema export; then make schema 1.2 fields required.
