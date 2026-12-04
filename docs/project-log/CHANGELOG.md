# Changelog

All notable changes to this project are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[semantic versioning](https://semver.org/) for the application and a separate version for the
data schema.

---

## [0.7.0] — Phase 03 multi-source pilot, 2026-12-04

**First non-Met batch.** 49 new entities from Cleveland Museum of Art and Rijksmuseum, merged with the 215-record Met core.

### Added

- Cleveland Open Access and Rijksmuseum OAI acquisition; raw responses and logs.
- 30 Cleveland objects, 12 Rijks objects, 5 makers, 2 holding organisations; 47 relations.
- Database source filter; multi-source status copy.
- Phase 03 source, acquisition, quality, relation and visual reports.

### Changed

- Dataset 264 entities / 376 relations; atlas 0.5.0; app 0.7.0.
- Status remains machine-checked pilot, human review pending.

### Not done

- No trade/translation/influence relations; no human review; no coordinates or map.

---

## [0.6.0] — Phase 02C remediation, 2026-12-03

**Audit fixes and schema 1.2.** The Met pilot remains the only dataset; it is now labelled and
modelled as a machine-checked, museum-derived pilot with human review pending.

### Added

- `creator_attribution`, `editorial_region`, `attestation`, relation type `SOURCE_RECORDED_COUNTRY`;
  CREATED accepts ORGANIZATION.
- `scripts/data/remediation.mjs`, `migrate-1.2.mjs`, migration archive and review queue.
- 9 remediation regression tests; 68 tests total.
- Explore coverage panel; Database set grouping and placeholders; Connections evidence/licence and
  visible-only layout.

### Changed

- 219 → 215 entities (4 anonymous PERSON records removed; 2 organisations converted), 337 → 329
  relations (8 removed; 131 renamed to recorded country).
- Global status copy is manifest-driven; footer no longer says “No records published yet”; homepage
  no longer says “intentionally empty”; module copy no longer says only the graph works.
- App 0.6.0, schema 1.2.0, data 0.4.0.

### Not done

- Phase 03 multi-source batch (0 new records), human review, coordinates, trade/influence relations.

---
## [0.5.0] — Phase 03, 2026-12-03

**First published dataset and real-data front end.** 219 entities and 337 relations from 184 Met
Open Access object records, with 184 licence-checked images.

### Added

- Acquisition pipeline: `scripts/data/acquire.mjs`, `build.mjs`, `coverage.mjs`; raw, staging,
  review, rejected and release folders under `data/`.
- Published dataset at `public/data/`: 168 OBJECT, 16 WORK, 18 PERSON, 16 PLACE, 1 ORGANIZATION;
  337 relations (`CREATED` 22, `HELD_BY` 184, `ORIGINATES_IN` 131), all T1 Met records.
- 184 CC0 images, each with its own credit and licence; `isPublicDomain` checked per object.
- `DatabasePage` with search, kind/region/topic/century filters, record detail, sources, licence and
  image attribution.
- `ExplorePage` with the eight topics, region counts and illustrated records.
- Connections now defaults to published data, with a separate Demo mode; entities and relations
  carry their records into the inspector; topic/region filters added.
- `tests/test_published_dataset.py` (8 tests) and 59 Python tests in total.
- Six Phase 03 documents under `docs/data/`, plus the generated coverage matrix.

### Changed

- Dataset schema stays 1.1.0; manifest `atlas_version` 0.3.0; app 0.5.0; phase label Phase 03.
- Graph canvas re-creates its elements when switching between published and demo datasets.
- Connection inspector shows source records, evidence notes, scope notes and image attribution.

### Verified

- `npm run build`: exit 0, 1737 modules.
- `tsc -b`: clean.
- Python: 59/59 tests pass; validator reports 219 entities / 337 relations / 0 errors / 16 warnings
  (places without coordinates).
- Browser interaction: 11/11 on the published mode.
- No credentials in the repository; no API key used.

### Not done

- Independent T2 cross-verification, human review of the 28 flagged records, coordinates for places,
  EVENT/CONCEPT/SPECIES records, trade/translation/influence relations, Europeana/Smithsonian (keys).

---
## [0.4.0] — Phase 02C, 2026-12-02

**Schema 1.1 implemented, graph refined, acceptance passed.** The model now has eight entity kinds,
source tiers, an explicit review state and machine-enforced relation semantics. The published
dataset is still empty by design.

### Added

- **Schema 1.1.0** across `src/types/`, `scripts/validation/`, `public/data/*.json` and the
  documentation: `ORGANIZATION` and `SPECIES` entity types, `cultural_context`, `repository`,
  `place_kind` + `valid_from`/`valid_to`, `concept_kind`, `source_tier`, relation `scope_note` and
  `verification`.
- **Six relation types**: `ORIGINATES_IN`, `PRACTISED_IN`, `PART_OF`, `AFFILIATED_WITH`, `HELD_BY`,
  `SUBJECT_OF`; `BORN_IN` narrowed to `PERSON`.
- **`scripts/validation/relations.py`**: domain/range table read by the validator, with a parity test
  against `RELATION_TYPE_DEFINITIONS`.
- **New validator rules**: entity/relation kind requirements, tier rule (`EVIDENCE_TIER`),
  review gate (`VERIFICATION_REQUIRED`), repository resolution, cultural-context source range,
  place validity order, `ASSOCIATED_WITH_SPECIFIC` warning.
- **19 new Python tests** (32 → 51), including a positive ORGANIZATION relation and schema-version
  consistency checks.
- **Demo graph**: `ORGANIZATION` (House of Wisdom) and `SPECIES` (Silkworm) nodes plus five edges;
  demo now 35 entities / 50 relations.
- **Graph controls**: relation-label switch (on by default), labels suppressed while a node is
  selected, legend moved into the inspector's empty state.
- **Phase 02C screenshots** in `docs/assets/phase-02c/` (six real captures).
- **`docs/reports/PHASE_02C_REPORT.md`**, ADR-022.

### Changed

- Graph canvas now fills the viewport (`calc(100svh - 22rem)`), header compressed to one line of
  metadata plus a demo pill; edge width/opacity and node underlay raised for contrast; dimmed nodes
  35 % instead of 18 %.
- Homepage entity grid is four columns (eight kinds); hero intro and fact text enlarged.
- Manifest/datasets at `1.1.0`, `atlas_version` `0.2.0`, app `0.4.0`; footer and module pages report
  v1.1.0.

### Verified

- `npm run build`: 1737 modules, exit 0; `index` 306.96 kB (98.88 gzip), `ConnectionsPage` 45.48 kB
  (13.38), `graph-adapter` 3.92 kB, `cytoscape` 451.14 kB (144.51, lazy), CSS 29.96 + 15.87 kB.
- `tsc -b`: clean.
- Python: 51/51 tests pass; validator reports 0 entities, 0 relations, 0 collections, 0 errors,
  0 warnings.
- Browser interaction suite: 11/11 (filters, list view, deep link, mobile menu, Escape, theme).
- No hardcoded credentials, no external runtime URLs in `src/`, demo/published data strictly separate.

### Not done (deliberate)

- No formal records ingested; pilot re-grading and the first 150–250 records belong to Phase 03.
- No JSON Schema file: the contract is TypeScript types + Python validator + the dataset files.
- Graph clustering, edge bundling, keyboard panning and URL-encoded filters remain future work.

---
## [0.3.0] — Phase 02B, 2026-12-02

**Global architecture and visual experience.** The site is now a cinematic, dark-first digital-atlas
front end with a working, evidence-graded connection-graph prototype. The published dataset is still
**empty** (0 records); schema 1.1 exists as a design proposal only.

### Added — experience

- **New design system** (`src/styles/tokens.css`): ink/parchment palettes, gold and jade accents, a
  display/serif + system-sans type scale, spacing, radii, motion tokens. Dark is the primary mode;
  light is a full second palette. A tiny inline bootstrap in `index.html` applies the stored or
  system theme before first paint; `?theme=light|dark` is supported for documentation and sharing.
- **Homepage rebuilt** around a full-bleed world map: local Natural Earth silhouette (public domain),
  projected trade arcs and city dots, editorial display type, bilingual title, two primary routes
  into the platform, a "network, not a list" premise, three entry points (Explore / Museum /
  Connections), the six entity kinds, the evidence legend and an honest status close.
- **World map asset pipeline**: `scripts/export/build-world-map.mjs` fetches the 110m land GeoJSON
  once, simplifies it (5,143 → 3,677 points) and writes a 43 kB SVG; `src/components/maps/` projects
  lon/lat with the same constants. No runtime tiles, keys or third-party requests.
- **Header and navigation**: six module links, active states, a theme toggle, and a mobile sheet that
  closes on navigation or `Escape`.
- **Module pages** for Explore, Database, Museum, Timeline and Research in the new language: kicker,
  display title, honest status, numbered capabilities and a status aside. They state what does not
  exist yet instead of showing placeholder metrics.
- **Connection-graph prototype** at `/connections` (see below), plus `docs/architecture/CONNECTION_GRAPH.md`.

### Added — connection graph

- Cytoscape.js 3.35, dynamically imported (separate 451 kB chunk / 144.5 kB gzip) and route-level lazy
  loading of the page chunk (43 kB / 12.9 kB gzip), so the homepage bundle never carries the graph.
- 33 illustrative entities across all six kinds and 45 typed, evidence-graded connections. Demo data
  is quarantined in `src/features/connections/demo/` and labelled on the page banner, canvas
  watermark and inspector.
- Interaction: node/edge selection with a side inspector, double-click neighbourhood expansion,
  filters by entity kind, relation type, evidence grade, period and free-text search, zoom controls,
  fit-to-view, ten-step selection history, and a keyboard-accessible **List** view with the same
  filters.
- Evidence encoding uses line style **and** colour (solid/dashed/dotted); node kind uses shape
  **and** colour; a legend documents both.
- Deep-linkable selection: `?node=…` / `?edge=…` restore the view and are updated on selection.

### Added — architecture and documentation

- `docs/architecture/SCHEMA_V1_1.md` — proposal for schema 1.1: `ORGANIZATION` and `SPECIES` types,
  `cultural_context`, `repository`, `place_kind`/validity, `concept_kind`, `source_tier`,
  `verification`, six new relation types, tier rules for `VERIFIED`, validation rules and migration.
- `docs/design/DESIGN_SYSTEM.md` — palette, type, space, motion, components, page patterns, graph
  visual language, accessibility and screenshot workflow.
- `docs/architecture/CONNECTION_GRAPH.md` — demo data shape, filtering semantics, expansion,
  performance, interactions, accessibility and the plan for real records.
- Four ADRs (017–021): dark-first self-hosted visuals, Cytoscape as a lazy dependency, demo
  quarantine, deep-linkable selection, and the schema-1.1 direction.
- `scripts/dev/capture-screenshots.mjs` — dependency-free DevTools-protocol harness for true 390 px
  and 1440 px captures.
- Six documentation screenshots in `docs/assets/`.

### Changed

- `src/app/site-config.ts`: phase, version, navigation. `site-config` now also drives the footer.
- `src/app/router.tsx`: six module routes; `/connections` lazy-loaded.
- `src/pages/HomePage.tsx`, module pages, header/footer and shared styles rewritten.
- `src/types/` and the validator are **unchanged** (schema 1.0.0 remains the runtime contract).

### Deliberately not done

- No schema migration, no records ingested, `public/data` still counts 0.
- No map view, timeline or database browser; those modules remain statements of intent.
- No map tile provider, no external fonts, no analytics, no keys.
- No changes to the validation rules or the published data model.

### Verified

- `npm run build` — succeeds; output: `index` 306.60 kB (98.70 gzip), `ConnectionsPage` 43.55 kB
  (12.90 gzip), `graph-adapter` 3.56 kB, `cytoscape` 451.14 kB (144.51 gzip, lazy), CSS 29.87 +
  15.71 kB (6.57 + 3.00 gzip).
- TypeScript strict build passes (`tsc -b`), including the new graph module.
- 32 Python tests and the data validator still pass unchanged.
- Visual verification at 1440×900 and 390×844, dark and light; screenshots listed in
  `docs/design/DESIGN_SYSTEM.md`.

---

## [Unreleased] — Phase 02A, 2026-12-01

**Data-source feasibility and tea pilot.** No application code, UI or published dataset changed.
This phase tested whether real data can be obtained, licensed, tracked and graded.

### Added

- `scripts/acquisition/probe-sources.mjs` — live probe of Wikidata, the Met and Wikimedia Commons:
  status, latency, field coverage, licence signals, rate-limit behaviour; 14 requests, raw samples
  kept.
- `scripts/acquisition/pilot-harvest.mjs` — resolves 17 tea-topic entities through the live Wikidata
  search API (no recalled IDs), fetches statements with references, and selects three public-domain
  Met objects. Every 429/`Retry-After` event is logged.
- `scripts/acquisition/verify-facts.mjs` — tertiary verification of key statements plus the Met's
  published API terms and a Commons file's licence fields.
- `docs/data-sources/API_PROBE_REPORT_2026-12.md` — the feasibility report: what responded, what
  fields exist, what the licences actually permit, and the rate limits observed.
- `docs/data-sources/PILOT_TEA_CANDIDATES.md` — 20 candidate entities and 25 candidate relations with
  sources, URLs, licences, proposed grades and open questions.
- `docs/data-sources/DATA_SOURCE_REGISTER.md` — sources S1–S4 registered as *tested, not ingested*,
  with per-source conditions (§5.1) and sources deliberately not used (§5.2).
- Evidence artifacts under `scripts/acquisition/probes/2026-12-01/` (366 kB: 32 raw samples plus
  three summaries).

### Findings that changed assumptions

- The Met **retired `/v1/search` on 2026-10-01** (HTTP 410). v1.1 paginates with `offset`/`limit`,
  and its `isPublicDomain=true` search parameter is **ignored** — rights must be checked per object.
- Wikidata statements are **unreferenced in 57%** of the harvested relevant statements (67 of 117).
  A Wikidata statement alone is no longer treated as evidence; the tea item has **no `P31`**.
- Wikidata throttles anonymous clients: HTTP 429 with `Retry-After: 4` and `Retry-After: 42`, even at
  a 1.2 s serial delay.
- Commons licensing varies per file: six distinct licences across twelve sampled files.
- The Met's `culture` field is an attribution, not a place: the pilot's Yixing teapot is **not** from
  Jingdezhen, and mapping culture to a place would have fabricated a relation.

### Changed

- `docs/data-sources/DATA_SOURCE_REGISTER.md` — status header and §5 rewritten around tested sources.
- `scripts/acquisition/README.md` — now documents the implemented probes and the evidence-retention
  rules rather than a purely planned layout.

### Deliberately not done

- Nothing written to `public/data` (still 0 entities, 0 relations).
- No schema change, no UI change, no map or graph work, no new dependency.
- No `DISPUTED` relation: the grade needs two read, conflicting sources, and this phase read one
  encyclopedia entry per topic.
- No image selected for publication; licence fields were probed, not exercised.

### Verified

- `npm run build` — unchanged, passes.
- `python -m unittest discover -s tests` — 32 tests pass.
- `python scripts/validation/validate_data.py` — `OK - 0 entities, 0 relations, 0 collections`.
- Three sources reachable; JSON parsed for every payload; 0 unresolved entity lookups out of 17.

---

## [0.1.0] — 2026-12-01

**Phase 01 — Initialization.** First working baseline: a static site, a typed data model, a
governance framework and a validation pipeline. No historical records are published yet.

### Added — application

- Vite 7 + React 19 + TypeScript 5.9 project, strict TypeScript with `noUncheckedIndexedAccess`.
- Routing with React Router 7.9 (`createBrowserRouter`), shared layout, 404 page and route-level
  error boundary that hides internals in production builds.
- Design system in `src/styles/`: colour, type, spacing and radius tokens; separate light and dark
  palettes selected by `prefers-color-scheme`; base typography using system fonts (no web-font
  requests, no third-party origins).
- Responsive front page: project identity in English and Chinese, subtitle, tagline, build status,
  the five planned platform parts, and a public legend of the three evidence grades.
- Live data-release panel that reads `public/data/manifest.json` and reports the published counts
  and the data team's status note. Counts are never hard-coded, so the interface cannot overstate
  what exists.
- `src/types/`: `AtlasEntity`, `AtlasRelation`, `AtlasCollection`, `LicenseInfo`, `SourceRecord`,
  `MediaReference`, `Coordinates`, `ExternalIdentifier`, plus the closed vocabularies for entity
  types, 23 relation types, evidence grades, editorial states and collection kinds.
- `src/utils/evidence.ts`: the only sanctioned way to decide whether a relation may be presented
  as verified (grade **and** minimum source count).
- `src/utils/localize.ts`: explicit language fallback that returns `null` instead of inventing text.
- `src/data/loadDataset.ts`: typed, `BASE_URL`-aware JSON loader with a named error type.
- `src/hooks/useAtlasManifest.ts`: abortable manifest fetch with loading/ready/error states.
- Accessibility baseline: skip link, semantic landmarks, visible focus, `aria-live` data status,
  `lang="zh-Hans"` on Chinese text, reduced-motion support.

### Added — data and governance

- `public/data/` with `manifest.json`, empty but schema-valid `entities.json`, `relations.json`,
  `collections.json` and `places.geojson`. **Zero records published by design.**
- `docs/data-dictionary/ENTITY_SCHEMA.md` and `RELATION_SCHEMA.md`: every field, enum, identifier
  convention, dating grammar and publication rule, with validation codes.
- `docs/data-sources/DATA_SOURCE_REGISTER.md`: per-record provenance requirements, licence policy
  (including "licences differ within one platform"), registration checklist, takedown procedure.
  The register is deliberately empty — no external data is yet registered.
- `docs/research-methods/METHODOLOGY.md`: scope, eligibility, entity matching, dating, relation
  judgement, evidence grading, review workflow, limitations and ethics.
- `docs/architecture/TECHNICAL_ARCHITECTURE.md`: layers, pipeline, routing, styling, security,
  deployment, planned visualization dependencies and risks.
- `docs/project-log/DECISIONS.md`: twelve architecture decision records.

### Added — tooling

- `scripts/validation/validate_data.py`: standard-library Python 3.12 validator covering schema
  shape, identifier conventions, dates, coordinates, referential integrity, provenance
  completeness, licence resolution, the evidence contract and manifest/count consistency.
- `scripts/validation/vocabulary.py`: Python mirror of the TypeScript vocabularies.
- `tests/`: 32 unit tests over a synthetic fixture — including the rule that a relation without
  sources can never pass as verified — plus vocabulary-parity tests and a guard that the shipped
  dataset validates.
- npm scripts: `dev`, `build`, `preview`, `typecheck`, `validate:data`, `test`.
- `.npmrc` redirecting the npm cache and logs into the project (`.npm-cache/`), so installs do not
  depend on a machine-wide cache.
- `.gitignore` covering dependencies, build output, caches, secrets and data staging areas.

### Verified

- `npm run build` — TypeScript project references compile clean; Vite builds 1707 modules to
  `dist/` in ~2.7 s. Output: 282.66 kB JS (91.09 kB gzip), 13.73 kB CSS (3.60 kB gzip).
- `python -m unittest discover -s tests` — 32 tests, all passing (Python 3.12.14).
- `python scripts/validation/validate_data.py` — `OK - 0 entities, 0 relations, 0 collections`.
- Visual check in headless Chrome at 1440 px and 780 px, light and dark; responsive stacking
  confirmed. The five-part overview uses 1 → 2 → 3 columns so no row is left with a single orphan.
- Dependency audit: 9 direct dependencies (4 runtime, 5 development), no visualization library in
  the initial bundle, no analytics, no fonts, no secrets.

### Notes and limitations

- No CMS, no authentication, no write API. Content changes go through version control and a
  rebuild, which is the intended Phase 01 workflow.
- No map, network graph, chart, timeline, exhibition or entity page yet. Their directories exist
  with scope notes; the libraries are planned and pinned but not installed.
- Interface copy is English only; the data model is multilingual from the start.
- Reviewer independence is limited while the project has a single maintainer (see methodology §8).
- The atlas's own content licence is undecided (ADR-006); third-party rights are tracked per
  record regardless.

[0.1.0]: #010--2026-12-01
