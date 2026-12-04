# Pre-Phase 03 audit — ATLAS OF CULTURAL CONNECTIONS

**Audit date**: 2026-12-03 · **Scope**: current working tree, published JSON, validator, built site
**Mode**: read-only. No records, statuses, pages or manifest values were modified.

Evidence base: `public/data/*.json`, `data/raw/met/objects/*.json`, `src/**`, the Python validator,
the built `dist/`, live pages at 1440×900 and 390×844, and sample calls to the Met API. Scripts used
for the audit live under `.cache/` and are not part of the dataset.

---

## A. Current project state

| Item | Actual value |
|---|---|
| Published entities | **219** |
| Published relations | **337** |
| Collections | 0 |
| Manifest | `schema_version` 1.1.0, `atlas_version` 0.3.0, counts 219 / 337 / 0 |
| Entity kinds | OBJECT 168, WORK 16, PERSON 18, PLACE 16, ORGANIZATION 1 |
| Relation types | HELD_BY 184, ORIGINATES_IN 131, CREATED 22 |
| Evidence | VERIFIED 337, DISPUTED 0, INFERRED 0 |
| Source tiers | T1 219 entity sources + 337 relation sources; T2/T3/T4 0 |
| Images | 184, all `CC0-1.0` |
| Python tests | 59/59 pass |
| Validator | 0 errors, 16 warnings (places without coordinates) |
| Built data vs source data | `dist/data` manifest/entities/relations hashes identical to `public/data` |
| Browser routes | `/`, `/explore`, `/database`, `/connections`, `/museum`, `/timeline`, `/research` all render with an h1; console errors 0 |

**Important framing**: this is a real, source-traceable museum-derived pilot. It is **not** a
human-reviewed cultural-exchange dataset.

---

## B. Data integrity statistics

| Metric | Count | Method |
|---|---:|---|
| Entity records in file | 219 | `entities.json` length |
| Relation records in file | 337 | `relations.json` length |
| Duplicate entity IDs | 0 | id grouping |
| Duplicate relation IDs | 0 | id grouping |
| Duplicate relation tuples (source, target, type) | 0 | tuple grouping |
| Duplicate accession numbers | 0 | `repository.accession_number` |
| **Deduplicated entity count** | **219** | no record can be merged on ID or accession |
| Suspected duplicate entities (confirmed) | **0** | no same accession/ID |
| Display-duplicate records sharing one image | **14 records in 2 image groups** | image URL grouping |
| Same-title groups (sets/series/pairs) | **28 groups** | title grouping; distinct accessions |
| Entities without source records | 0 | all 219 have one |
| Entities without licence | 0 | all 219 have CC-BY-4.0 |
| Objects without date | 0 | 184/184 dated |
| Entities without a region tag | **57** | 53 objects + 4 persons |
| Places without coordinates | **16** | all places |
| Objects without image | 0 | 184/184 have one |
| Persons without dates | **8** | see C |
| Entities without cultural-context label | 72 | 49 objects, 6 persons, 16 places, 1 organisation |
| Relations without source | 0 | all 337 |
| Relations without note/verification | 0 | all 337 |

Region distribution from tags: East Asia, Central Asia, South Asia, Southeast Asia, West Asia,
Europe, Central America, South America, North America, Oceania, Sub-Saharan Africa = 11 regions.
**No North African record**; 53 objects are culture-only and get `region:unclassified`, so regional
coverage is understated by construction.

---

## C. Duplicate and anomalous records

### C1. `Angel hanging from a hook` — 4 records, one photograph

`object:met-204277` (64.164.181), `204278` (.182), `204279` (.183), `204280` (.184) all have the
same title, date 1750–1799, culture “probably Ecuadoran, Quito”, medium and image
`.../180753.jpg`. A fifth record, `object:met-202998` (“High priest”, 64.164.222), uses the same
image. Accessions are distinct and no ID repeats, so these are **distinct catalogue objects
photographed together**, not duplicate records. In the Database they read as five identical cards.

### C2. `Bread Plate` — 9 records, one photograph

`object:met-1000` … `met-1008`, accessions 10.149.99–107, all use
`.../DP258638.jpg`. Again distinct accessions; the cards are visually indistinguishable.

### C3. `Amulet Case, One of a Pair`

`object:met-444680` (91.1.1145) and `object:met-444682` (91.1.1147) are a genuine pair; different
accessions and different images. **Not a duplicate.** The pair belongs in one set-level display,
not two unrelated cards.

### C4. Same-title groups (28)

Most are legitimate series or pairs: `Bread Plate` (9), `Spear` (10), `Shawl` (9), `Robe` (5),
`Jewelry set` (7), `Bracelet` (3), `Earring, one of a pair` (4), `Textile fragment` (2),
`Page of Calligraphy` (2), `Self-portrait` (3 different artists), `Liberty` (2 different works).
No deletion is justified; the UI needs grouping by set/accession series.

### C5. Entity-type errors

| Record | Current type | Problem | Suggested |
|---|---|---|---|
| `person:liberty-and-co` | PERSON | Liberty & Co. is a department store; Met role “Department Store”; dates 1875–2050 | ORGANIZATION |
| `person:union-porcelain-works` | PERSON | Union Porcelain Works is a manufacturer; Met role “Manufacturer” | ORGANIZATION |
| `person:chinese-painter` | PERSON | Anonymous descriptor, no dates/ULAN, not an individual identity | Do not model as PERSON; use cultural attribution |
| `person:maori-artist` | PERSON | Anonymous descriptor used for 4 objects | Do not model as PERSON |
| `person:peruvian-artist` | PERSON | Anonymous descriptor | Do not model as PERSON |
| `person:mabuiag-island-artist` | PERSON | Anonymous descriptor | Do not model as PERSON |

### C6. Persons with no dates (8)

`chinese-painter`, `maori-artist`, `peruvian-artist`, `mabuiag-island-artist`,
`master-of-the-heraldic-ship`, `mir-ali-al-husaini`, `umar-aqta`, `yuan-xilian`.
No ULAN for most of them; `data/review/queue.json` flags 12 artists without ULAN (including the two
organisations).

### C7. Name anomalies

- `person:goya` has name “Goya” because the builder strips a trailing parenthetical from the Met
  display name; the full “Francisco de Goya y Lucientes” is lost.
- `person:chinese-painter`, `person:maori-artist`, etc. are labels, not names.
- `person:liberty-and-co` end date **2050** is a museum placeholder, not a historical date.

### C8. Region and date gaps

- 53 objects have a culture but **no country**, so no `ORIGINATES_IN` and no region tag: e.g.
  14 “Indian”, 5 “Chinese”, 4 “Indian (Naga)”, 3 “Tibet”, 3 “American”, 2 “Cypriot”, 2
  “Thailand…”, 1 “Egyptian”. These are real objects; the region is missing because the pipeline
  maps only the `country` field.
- 4 persons have no region tag (`john-singleton-copley`, `joseph-kyle`, `regiomontanus`,
  `yuan-xilian`) because their source object has no country.
- 16 places have no coordinates, so the atlas cannot place them on a map; the validator emits 16
  warnings.

---

## D. Source and licence audit

| Check | Result |
|---|---|
| Source provider | all 219 entity sources: The Metropolitan Museum of Art; all 337 relation sources: Met |
| Source record id matches object | 0 mismatches for object/work entities and for relations |
| Source URL domain | object/person/place sources point to `metmuseum.org/art/collection/search/<id>`; the organisation source points to the Met About page |
| Met API sample | objects 1000, 204277, 444680 re-fetched: title, accession, `isPublicDomain`, image URL and repository identical to local raw |
| Image HTTP sample | all three `primaryImage` URLs returned 200 `image/jpeg` |
| Wikidata/Wikipedia as evidence | none; 52 Wikidata URLs exist only as `external_identifiers` |
| Met `culture` converted to a place | no; culture-only objects have no `ORIGINATES_IN` and no `place` record |
| Met `country` used as origin | yes, 131 `ORIGINATES_IN`; the field is a modern country label, not necessarily an excavated origin — scope note says this, the relation type is stronger |
| Source tiers | T1 219/219 entities; T1 337/337 relations; **T2 = 0** |
| Entity licence | CC-BY-4.0 219/219 |
| Source licence | CC0 218, UNKNOWN 1 (the museum About page used for `org:metropolitan-museum-of-art`) |
| Image licence | CC0 184/184; media licence equals source licence in all 184 |
| Image credit | “The Metropolitan Museum of Art” 184/184; **no artist/photographer name** |
| Missing image caption/source record | 0 / 0 |

**Judgement**: provenance is real and checkable, but it is **single-source** and the image credit is
institutional, not authorial. “Met object record = T1” is a project policy decision; it is not an
independent verification of the attribution.

### Status wording risk

The site says “PUBLISHED PILOT — 219 records with Met object sources (T1) — independent human review
pending” on Connections, but:

- every page footer says **“No records published yet”**;
- the homepage closing paragraph says the dataset is **“intentionally empty”**;
- Database and Explore call the set “published” without a human-review qualifier;
- 337/337 relations are marked `VERIFIED` and `reviewed_by: phase03-automated-editorial-qa`.

A first-time visitor can reasonably read “Published” as “reviewed and endorsed”. The current mix is
contradictory and should not ship as-is. Recommended taxonomy:
`Draft` → **`Machine-checked pilot (T1)`** → `Human-reviewed` → `Published`. Until step 3, every
surface should say “pilot, machine-checked, human review pending”, and the footer must show the real
counts.

---

## E. Evidence-grade audit

| Grade | Count | Assessment |
|---|---:|---|
| VERIFIED | 337 | Every relation is supported by a T1 object record, but none was independently cross-checked |
| DISPUTED | 0 | No source comparison was performed; the grade is unused |
| INFERRED | 0 | No inference was needed because only museum-stated relations were generated |
| checked | 337 | All by the same non-human reviewer string `phase03-automated-editorial-qa` |

Specific concerns:

1. **HELD_BY = 184 / 337 (55%)**. This is the museum’s current holding, not a cultural exchange.
2. **ORIGINATES_IN = 131**. Derived from the Met `country` field; the field is a modern country
   label, not necessarily a findspot or historical origin. Scope notes qualify it, but the grade
   remains VERIFIED.
3. **CREATED = 22**, of which **9** rest on an identity that is not a person or is an organisation:
   Liberty & Co. (1), Union Porcelain Works (1), Chinese Painter (1), Māori artist (4), Peruvian
   artist (1), Mabuiag Island artist (1).
4. No relation was generated from the seven other required semantic areas (trade, migration,
   translation, influence, etc.). The “network” is a museum catalogue graph, not yet a cultural
   exchange network.

**Verdict**: the tier rule is technically satisfied, but “VERIFIED” overstates the epistemic status
for museum attributions. Either introduce a UI label (“museum-asserted”) or re-grade the
attribution-dependent relations to INFERRED, with a written rule.

---

## F. Schema 1.1 implementation

| Item | Code | Data | Verdict |
|---|---|---|---|
| ORGANIZATION / SPECIES types | present in `ENTITY_TYPES` | ORGANIZATION 1, SPECIES 0 | implemented, not exercised |
| `cultural_context` | required + validated | 219/219 | implemented |
| `repository` | validated for OBJECT/WORK | 184/184 objects | implemented |
| `place_kind` | required for PLACE | 16/16 | implemented |
| `valid_from` / `valid_to` | validated | 0 used | implemented, not exercised |
| `concept_kind` | required for CONCEPT | 0 CONCEPT | implemented, not exercised |
| `source_tier` | enforced | 219 + 337 all T1 | implemented |
| `verification` | publication gate | 337 checked, 0 human | implemented, human step missing |
| Six new relation types | all defined with domain/range | only HELD_BY + ORIGINATES_IN used | 4 of 6 unused |
| VERIFIED requires T1/T2 | `_carrying_tier_count` + `EVIDENCE_TIER` | 0 violations | implemented |
| Domain/range | `relations.py` + parity test | 0 violations | implemented |
| Manifest/dataset versions | 1.1.0 / 1.1.0 | consistent | implemented |

Still documentation-only or unexercised:

- stable source IDs (`source_records[]` has no id; `cultural_context.source_record_index` is an
  array index);
- JSON Schema file (contract is TS + Python + files);
- T2/T3/T4 source handling in practice (only T1 data exists);
- multi-source entities (all 219 have exactly one source);
- EVENT / CONCEPT / SPECIES records;
- historical place validity (`valid_from`/`valid_to` never used);
- human review (field exists, no human reviewer).

---

## G. Site-wide consistency

| Question | Finding |
|---|---|
| Same dataset on all pages? | Yes. Home, Explore, Database, Connections, Museum, Timeline, Research read `manifest.json` / `entities.json` / `relations.json`; `dist/data` hashes match `public/data` |
| Stale manifest or cache? | No stale manifest; no service worker; counts are 219/337 everywhere |
| Dynamic statistics? | Yes on Home facts, Database header, Explore header, Connections header, module status blocks |
| Topic counts correct? | They are computed from tags: Art 55, Silk Road 29, Maritime 26, Knowledge 14, Words 6, Tea 4, Religions 3, People 3. 83 entities carry at least one topic tag, 52 carry two or more, sum 140. Counts are per tag, not unique records; **136 entities have no topic tag** |
| Region counts | 11 regions; 53 objects plus 4 persons unclassified; North Africa 0 |
| Published vs Demo isolated? | Yes: demo ids are absent from `public/data`; Connections defaults to Published; Demo is a separate mode; demo counts never enter the manifest |
| Old “0 records” state still present? | **Yes**: footer on every page (`SiteFooter.tsx:39`), homepage closing (`HomePage.tsx:261`), unused database module note (`modules.ts:69`), stale module side note (`ModulePage.tsx:89`), timeline/research copy (`modules.ts:141,165`) |

### Inconsistency list

| Location | Text/behaviour | Actual state |
|---|---|---|
| `src/components/layout/SiteFooter.tsx:39` | “No records published yet” | 219 published |
| `src/pages/HomePage.tsx:261` | “public dataset is intentionally empty…” | 219 published; same page shows 219 facts |
| `src/app/modules.ts:69` | “currently contains zero records” | 219; note is unused because `/database` is a real page, but still stale code |
| `src/pages/ModulePage.tsx:89` | “The graph is the one module with a working interaction prototype today” | Database/Explore/Connections all work |
| `src/app/modules.ts:141` | “timeline awaits a reviewed dataset” | A machine-checked pilot exists; wording conflates reviewed/available |
| `src/app/modules.ts:165` | “public pages follow in Phase 03” | They exist now |
| Footer | “Connection graph: illustrative demo” | Published mode is default and real |

---

## H. Page and visual audit

All routes were loaded at 1440×900 and four at 390×844.

| Page | Function | Visual / data |
|---|---|---|
| `/` | Hero, facts from manifest (219/337), closing empty-state copy | Contradiction between facts and closing; otherwise strong |
| `/explore` | 8 topics with real counts, region counts, 3 illustrated records | Counts correct; 136 untagged records; region zeros visible; good mobile |
| `/database` | Search, 4 filters, 219 cards, record detail | Real sources/licence/image; duplicate cards (C1/C2); 170 lazy images pending at first paint |
| `/connections` | Published default, demo mode, topic/region/type/relation/evidence/period filters, inspector | 35/219 visible on load; hub Met dominates; labels tiny at fit zoom; filters expose all 29 relation types although only 3 have data, and all 8 entity types although only 5 have data; evidence panel shows grade, scope, T1 source, but no licence line |
| `/museum` | Honest “In preparation” | No exhibition published; shows 219/337; side note “graph is the only working module” stale |
| `/timeline` | Honest “In preparation” | No timeline; copy says “awaits reviewed dataset” |
| `/research` | Method/source links | Copy says “public pages follow in Phase 03” stale |

Technical checks:

- no horizontal overflow at 1440 or 390;
- dark `rgb(7,14,18)`, light `rgb(245,240,230)`, both applied via `data-theme`;
- console errors: 0 on all routes;
- image failures: **0** after scrolling; on Database desktop 14 loaded / 170 still lazy at the
  snapshot, on mobile 56 loaded / 128 pending. Earlier “174 broken” is a lazy-loading artefact,
  not broken URLs.
- Database detail: image loaded, T1 source, CC0 licence link, accession, 3 relations — good.
- Connections evidence: T1 source, evidence, scope, reviewer, grade — good; licence not shown.

---

## I. Risk classification

### Critical

| ID | Issue | Evidence |
|---|---|---|
| C-01 | Public status contradiction: footer says no records, homepage says dataset empty, while 219 are shown | `SiteFooter.tsx:39`, `HomePage.tsx:261`; live text |
| C-02 | “Published / PUBLISHED PILOT” without human review; all 337 relations marked VERIFIED and automatically “checked” | manifest `published`; `reviewed_by` all `phase03-automated-editorial-qa`; 0 human review |
| C-03 | PERSON/ORGANIZATION misclassification and generic artists used as creators | Liberty & Co., Union Porcelain Works; 4 anonymous labels; 9 CREATED relations |
| C-04 | The network is 55% `HELD_BY` to one museum and contains no cultural-exchange relation types; it is a collection index, not yet a cultural network | 184/337 HELD_BY; 0 TRADED/TRANSLATED/INFLUENCED/MIGRATED |

### High

| ID | Issue | Evidence |
|---|---|---|
| H-01 | `ORIGINATES_IN` derives from modern `country`, not proven origin; 131 relations | build.mjs:505; Met `country` field |
| H-02 | 53 objects have no region because culture-only; 57 entities without region; coverage undercounts | entity keywords; C8 |
| H-03 | Duplicate-looking cards: 9 Bread Plates, 5 objects sharing one photo; 28 same-title groups | C1–C4; screenshots 01/07 |
| H-04 | Stale module copy and “graph only” claims | `modules.ts`, `ModulePage.tsx` |
| H-05 | No T2/T3/T4 evidence; no DISPUTED/INFERRED; `VERIFIED` is not independently checked | 0 T2; 337 VERIFIED |

### Medium

| ID | Issue |
|---|---|
| M-01 | 8 undated persons; 4 anonymous labels; Goya name truncated; Liberty end date 2050 |
| M-02 | Image credit lacks author/photographer; 184 remote images, 170 lazy at first paint |
| M-03 | 16 places without coordinates; no map layer |
| M-04 | `source_record_index` is an array index; no stable source record id |
| M-05 | Topic coverage: 136/219 untagged; tag sum 140 because 52 records have multiple topics |
| M-06 | Connections labels tiny at fit zoom; 29 relation types exposed, 4 have zero data; “unclassified” region filter |
| M-07 | Relation inspector omits licence; only source tier and citation |

### Low

| ID | Issue |
|---|---|
| L-01 | “England” vs “United Kingdom” modern-label inconsistency |
| L-02 | Database sort puts generic PERSON before OBJECT; no set grouping |
| L-03 | `0 collections` is correct but reads as an empty product |
| L-04 | No JSON Schema file; docs-only contract |

---

## J. Must fix before Phase 03

1. **Truthful global status.** Replace the footer “No records published yet” and homepage
   “intentionally empty” with real counts and “machine-checked pilot; human review pending”.
   Add the same status to Database and Explore, not only Connections.
2. **Define and enforce publication status.** Decide whether “published” requires human review;
   until then label the set “pilot”. Replace the automated reviewer string with a named human
   or explicitly “automated QA”. Do not call 337 relations “VERIFIED” without a written policy
   that says museum attribution counts as verification.
3. **Fix entity classification and creator semantics.** Move Liberty & Co. and Union Porcelain
   Works to ORGANIZATION; remove anonymous descriptors as PERSON records (or model them as
   cultural attribution, not individuals); re-evaluate the 9 CREATED relations; fix Goya’s name
   and Liberty’s 2050 end date.
4. **Resolve region coverage and topic under-tagging.** Map culture-only objects to an **editorial
   region tag** (never to a PLACE or `ORIGINATES_IN`), or state 53 unclassified objects in the UI;
   assign topics to more than 83 records or label the topics as partial.
5. **Handle set/duplicate presentation and add regression tests.** Group the 9 Bread Plates and the
   5 shared-photo objects (and the Amulet pair) as sets; add duplicate detection tests for
   accession, image and title, plus tests for entity type vs Met `artistRole`, region coverage,
   status copy vs manifest, and demo/published id isolation.

## K. Can be deferred

- Coordinates for the 16 countries and a map layer.
- T2 scholarly cross-verification and DISPUTED/INFERRED examples.
- Stable source-record IDs and a schema 1.2 migration.
- JSON Schema export.
- Image mirroring and author/photographer enrichment.
- Currency of “Museum”/“Timeline”/“Research” pages (they are explicitly “In preparation”).
- Graph clustering, label collision handling, filter pruning.
- Collections/exhibitions (0 collections is accurate).
- Topic count overlap presentation (explain multi-tag rather than change counting).

---

## L. Recommended Phase 03 sequence

1. **Status and copy correction** (C-01/C-02, stale module copy) — one small commit, no data change.
2. **Data correctness pass** (C-03, C-04, H-01, M-01) — fix entity types, anonymous creators,
   origin wording; decide the evidence-grade policy; regenerate only after review.
3. **Review workflow** — human review of `data/review/queue.json` (28), then sampled full review;
   record names, dates and decisions; change `reviewed_by` from automated.
4. **Coverage pass** — editorial region tags for culture-only objects, topic assignment, a
   coverage report that distinguishes “no country” from “no record”.
5. **Presentation pass** — set grouping in Database, duplicate badges, status banner, Connections
   hub/label tuning, relation licence line.
6. **Test expansion** — the audit tests listed below, then rebuild and re-screenshot.

### Tests that should exist but do not

- duplicate accession / duplicate image / duplicate title-group detection;
- entity type vs Met `artistRole` (Department Store/Manufacturer → ORGANIZATION);
- PERSON records must have an individual identity (not “Chinese Painter”);
- region coverage threshold and explicit list of unclassified objects;
- status copy consistency: footer and homepage counts must equal the manifest;
- topic counts must equal tag counts; document multi-tag overlap;
- every published entity/relation has a human reviewer once human review is claimed;
- image credit must include an author or an explicit “institutional credit” flag;
- published/demo ID isolation (already partially covered);
- source URL reachability and source record id ↔ object id (currently only sampled).

---

## Final answers

**1. How many of the 219 records meet formal publication requirements?**
**0** meet a formal human-reviewed publication standard. **219/219** pass the current machine
schema/source gate (one T1 source, valid endpoints, licence, validator), so “technically
publishable by the current validator” is 219; “formally reviewed for publication” is 0.

**2. How many are only candidates for review?**
All **219** are candidates for human review. **28** are explicitly in
`data/review/queue.json`; at least **2** have an organisation/person error, **4** are anonymous
labels, **53** lack a region tag, and **9** CREATED relations rest on questionable identities —
these sets overlap, so they cannot be added together.

**3. Can the site safely be called a digital humanities platform with a formal dataset?**
**No, not yet.** It is a real, traceable **museum-derived pilot**: the sources are genuine, the
validator passes, and the UI is strong. But it has no human review, no independent T2 evidence, a
collection-index network rather than a cultural-exchange network, and public copy that contradicts
its own counts. It should be called “machine-checked pilot dataset”, not “published dataset”.

**4. Five issues to fix first?**
1. Global status truth (footer/homepage/module copy vs 219/337).
2. Human review and a publication-status policy; stop calling automated QA “reviewed”.
3. PERSON/ORGANIZATION and anonymous-creator classification, plus the 9 affected CREATED relations.
4. `ORIGINATES_IN`/`VERIFIED` semantics and the absence of cultural-exchange relations.
5. Region/topic coverage and duplicate/set presentation, with regression tests.

---

## Appendix — commands behind the numbers

```text
node .cache/audit-data.mjs                  # counts, duplicates, missing fields, source/media audit
node scripts/validation/validate_data.py --stats
python -m unittest discover -s tests -p 'test_*.py'
node .cache/audit-site.mjs                  # live text/images/overflow/console per route
node .cache/audit-images.mjs                # scroll test: 0 failed images
node .cache/audit-detail.mjs                # Database detail + Connections evidence panel
node -e "…dist vs public sha256…"           # identical manifests and datasets
```
