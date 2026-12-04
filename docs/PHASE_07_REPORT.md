# PHASE 07 — CONTENT AUDIT, DATA-QUALITY FIXES AND MUSEUM/RESEARCH UPGRADE

**Date:** 2026-12-05  
**Live site:** https://tina0116hub.github.io/atlas-of-cultural-connections/  
**Repository:** https://github.com/tina0116hub/atlas-of-cultural-connections  
**Baseline:** 264 entities / 376 relations / 0 collections · schema 1.2.0 · atlas 0.5.0

---

## 1. Executive summary

Phase 07 began with a code-and-data audit, not a visual rewrite. The audit confirmed one
major functional defect, one confirmed data-classification defect, several content gaps
that cannot honestly be filled from the current records, and a Museum/Research presentation
problem.

The safe, verifiable fixes are now implemented:

- Topic filtering reads **all** topic tags, not only the first. This fixes the Silk Road
  and People entrances, which previously resolved to zero records.
- Database no longer prints `OR`, `PE`, `PL` or any other entity-type abbreviation in the
  image position. It uses the shared SafeImage component with an explicit “No image” state.
- Five records misclassified as East Asia because of substring matching (`Isfahan`,
  `Kashan`, `Tabriz`, `Kushan`) are corrected; two Cypriot records now provide the
  previously empty Mediterranean browse region.
- Every region now has at least one record; 15 records remain deliberately unclassified.
- The homepage has a real eight-theme index; Explore's eight theme links now resolve to
  non-empty filtered views.
- Museum has four data-driven curated paths, a theme filter, an explicit selection rule,
  and a visible statement of the Buddhist-only religion gap.
- Research has a “Use the research” map linking themes to Database, Museum, Connections and
  Timeline, while keeping the existing two source-based themes and the 13 unpublished
  candidates unchanged.

No entities, relations, collections or candidates were invented or promoted. The public
counts remain **264 / 376 / 0**; the changes are editorial-region corrections and UI/data
access fixes.

---

## 2. Audit findings by reported issue

### Issue 1 — Silk Road entrance has no content

**Actual location:** `src/pages/DatabasePage.tsx`, `topicOf()` and the topic filter; the
Silk Road cards and links in `src/pages/ExplorePage.tsx` and the new homepage theme index.

**Finding:** 29 records carry `topic:silk-road`, but **none of them carry it as the first
topic tag**. `topicOf()` used `keywordTag()`, which returns only the first `topic:` value.
The Database filter therefore compared `topic !== 'all'` against a value that was never
`silk-road`, and every Silk Road link returned 0 records. `topicsPresent` also excluded
Silk Road for the same reason.

**Classification:** **program bug**, not missing content.

**Can existing data solve it?** Yes — the records already exist.

**Fix applied:** `topicsOf()` returns every topic tag; `topicsPresent` and the filter use
all tags. `/database?topic=silk-road` now returns **29 of 264 records**. The same fix makes
People (3), Words (6) and Tea (4) complete rather than partial.

**Remaining content issue:** the 29 Silk Road records are textiles/dress/ornament, not a
route, a caravan itinerary or named merchants. A genuine Silk Road narrative needs additional
object, place and people records with sources; the filter alone does not create that history.

---

### Issue 2 — Flowing Religions is overwhelmingly Buddhist

**Actual location:** `public/data/entities/entities.json` topic tags; `TOPICS` in
`src/data/topics.ts`; `MuseumPage.tsx` collection note.

**Finding:** only **3** records carry `topic:religions`: Standing Buddha, Seated Buddha,
Crowned Buddha. There is no Christian, Islamic, Jewish or Hindu object in the published
pilot. This is not a display bug: the data simply does not contain that diversity.

**Classification:** **data coverage gap**.

**Can existing data solve it?** No. The three records are real and correctly sourced, but
they cannot represent six traditions.

**Fix applied:** no objects were added. Museum now states explicitly that the Religions
theme is Buddhist-only and is not presented as a balanced exhibition. The topic remains
visible with its true count, not padded.

**Sources needed for a real expansion:** Met/Cleveland/Rijksmuseum open-access records for
Christian, Islamic, Jewish and Hindu objects with explicit culture/date/place and image
licences; museum curatorial essays for the connection claims. Every object needs its own
source record; a religion must not be inferred from an object’s shape alone.

---

### Issue 3 — Tea theme is too small

**Actual location:** `public/data/entities/entities.json` (`topic:tea`); Research theme
`Tea, Bricks and Porcelain` in `ResearchPage.tsx`.

**Finding:** **4** records: Teacup, Tea gown, Tea Caddy, Tea Chest. Three are first-tag
records, which is why the old Database filter showed 3. The research page has a five-node
source-based tea timeline, but that is research prose, not graph data.

**Classification:** **data coverage gap** plus the same first-tag bug.

**Fix applied:** Database all-tag filtering now returns **4**. The Tea theme remains small
and is labelled as such. No tea-leaf object or trade record has been invented.

**Sources needed:** V&A tea collections and the existing V&A article; Met tea wares; a
source that distinguishes tea leaf, drinking practice, vessels, trade and design influence.
The current 4 objects do not establish a tea route.

---

### Issue 4 — Flowing Text / paper is not the same as writing

**Actual location:** Research page has a paper theme (`From Mulberry to Rag`); Database has
`topic:words` and `topic:knowledge`.

**Finding:** **6** records carry `topic:words`, but only **1** had it first; **14** carry
`topic:knowledge`, 12 first. These are mostly calligraphy pages and a small number of
knowledge objects. The Research paper theme is a material-history argument about paper; it
is not a history of scripts, translation or book trade.

**Classification:** **content-design gap**, partly masked by the first-tag bug.

**Fix applied:** Database all-tag filtering now returns **6** Words records. The Research
page now explicitly links its paper/tea arguments to the Database knowledge/tea filters
and describes the distinction. No new textual tradition was claimed.

**Sources needed:** dated manuscript/print records (Met, Cleveland, V&A, university
collections), colophons and translation evidence. Do not label a manuscript “translated”
without a source that says so.

---

### Issue 5 — Migration / People on the Move has no real content

**Actual location:** `topic:people` records; `TOPICS` description “Travellers, merchants,
pilgrims and translators.”

**Finding:** **3** records, all self-portraits (two American, one European). They are
portraits, not evidence of migration, and none carries a documented movement or route.

**Classification:** **content-design problem plus data gap**. The label over-promises.

**Fix applied:** The all-tag filter now makes the three records reachable, but the site does
not claim they represent migration. No route or birthplace/activity place was inferred.
The report recommends either renaming the theme to “People and Portraits” until migration
records exist, or sourcing genuine traveller/merchant/pilgrim records with explicit
itinerary evidence.

**Sources needed:** archival biographies, merchant/consular records, pilgrimage accounts,
museum diaspora collections. Birthplace, activity place, findspot and route must remain
separate fields; no route may be drawn from a single birthplace.

---

### Issue 6 — Mediterranean missing and region classification incomplete

**Actual location:** `public/data/entities/entities.json` (`editorial_region` and
`region:` keywords); `scripts/data/build-phase03.mjs`, `regionFor()`.

**Finding A — the missing region:** `REGIONS` already contained `mediterranean`, but no
published record had that value. The Database dropdown built its options only from regions
present, so Mediterranean disappeared entirely; Explore showed it dimmed at 0.

**Finding B — a real misclassification bug:** `regionFor()` tested an overly broad China
regex containing `han` **before** the Iran/India tests. It matched:

- “Iran, Is**fahan**…” → East Asia
- “Iran, Ka**shan**…” → East Asia
- “Iran, Ta**briz**…” → East Asia
- “India, Mathura, Ku**shan**…” → East Asia (both records)

**Classification:** **data-classification defect**, caused by substring matching.

**Fix applied:**

- 5 records corrected: 3 Iran → `west-asia`; 2 Mathura/Kushan → `south-asia`.
- 2 Cypriot ship models → `mediterranean`, with an explicit note that this is an editorial
  browse region, not a claim of origin.
- `scripts/data/build-phase03.mjs` regex now tests Iran/India before China and uses word
  boundaries for `han`, `qi` and `ming`, preventing regeneration of the bug.
- All **13** regions now appear in Database; Mediterranean has **2** records.
- 15 records remain unclassified rather than forced.

**Region rule used:** `editorial_region` is a browse lens; it is not an origin, findspot,
production place or route. Cross-region objects are not silently assigned multiple
countries. A future multi-region model needs a schema change; none was made here.

---

### Issue 7 — OR / PE / PL abbreviations in Database images

**Actual location:** `src/pages/DatabasePage.tsx`, card rendering:

```tsx
{entity.entity_type.slice(0, 2)}
```

This produced `OR` for ORGANIZATION, `PE` for PERSON and `PL` for PLACE. It was a
**program bug and internal-code leak**, not an image field.

**Fix applied:**

- Replaced the raw `<img>` / type-code branch with `SafeImage`.
- Missing image or failed URL now renders an explicit **“No image”** visual state.
- Record detail uses the same SafeImage and states “No image supplied by the source record.”
- No unrelated image is substituted.
- Source, licence and credit remain shown only where the source record provides them.

The browser audit found **no remaining `OR`/`PE`/`PL` card text** (`typeAbbreviations: []`).

---

### Issue 8 — Museum is only an image gallery

**Actual location:** `MuseumPage.tsx`, `illustrated` filter.

**Finding:** Museum intentionally filtered to `media.length > 0`; 226 of 264 records have
media, 38 do not. There was no curatorial selection argument, only a gallery plus search.

**Classification:** **content-design problem**, not a bug.

**Fix applied:**

- Added a **Theme** filter over existing topic tags.
- Added four data-driven curated paths: Objects of the Silk Road, Art Across Borders,
  Writing and the Book, Tea and Its Vessels.
- Each path states its selection rule and true illustrated count; clicking it filters the grid.
- Added an explicit note: the museum is not a complete collection; it shows only records
  with an image and licence; Religions in Motion is not a balanced exhibition because the
  data contains only three Buddhist objects.
- Kept the existing dark editorial layout and source/licence display.

**Not done:** no invented exhibition and no claim that a group of objects proves a route or
a cultural influence.

---

### Issue 9 — Research page is only two themes

**Actual location:** `ResearchPage.tsx`; constants and sections for paper and tea; 13
candidates in `data/research/phase-04a/`.

**Finding:** two source-based themes, both with timelines, evidence cards, limits and source
details. The page did not explain how a visitor should use the research with the rest of
the site.

**Classification:** **content-design gap**; not a reason to invent a third theme.

**Fix applied:** added a **“Use the research”** section with five links into Database
(knowledge, tea), Museum, Connections and Timeline, plus an explicit statement that research
does not create graph edges. The two themes remain the only published themes; the 13
candidates remain staging-only and 0 human-reviewed.

**Sources needed for new themes:** a defined historical question, at least one T1/T2 source,
a chronology, a scope statement, a source register and an open-questions section. A theme is
not a licence to infer graph relations.

---

### Issue 10 — Image, link, blank-state and mobile checks

Verified in Chrome on the production build:

- all seven routes render an h1;
- 0 console errors;
- no horizontal overflow at 1440 px or 390 px;
- Database topic links 29/3/4/6 return real records;
- Mediterranean 2 records and is present in the dropdown;
- Museum curated path changes the grid from 226 to 29 for Silk Road;
- Research map links resolve;
- no remaining type-code placeholders in Database card text.

**Still to verify manually:** source-image CDN availability over time; all Museum pictures
are remote licensed URLs. SafeImage handles broken images, but it does not cache them.

---

### Issue 11 — Homepage and Explore theme entrances

**Finding:** Explore had eight topic links but two were empty due to Issue 1. Home had no
theme index at all, only three module portals.

**Fix applied:**

- Home now has an eight-theme index, each linking to `/database?topic=…`.
- Explore's full-database link preserves the selected region, kind and topic; previously it
  dropped the topic.
- All eight topics have at least one record after the filter fix.

**Caveat:** “has records” is not the same as “has enough records for a balanced theme.”
Religions (3), Tea (4), People (3) and Words (6) remain visibly thin.

---

## 3. Topic counts (after fix)

| Topic | Records with tag | First-tag records (old filter) | Current result |
|---|---:|---:|---:|
| Art Across Borders | 55 | 55 | 55 |
| Maritime Connections | 26 | 9 | 26 |
| The Silk Road | 29 | **0** | **29** |
| The Spread of Knowledge | 14 | 12 | 14 |
| The Movement of Words | 6 | 1 | 6 |
| The Journey of Tea | 4 | 3 | 4 |
| Religions in Motion | 3 | 3 | 3 |
| People on the Move | 3 | **0** | **3** |

The counts are **tag counts**, not unique records: 52 records carry more than one tag.

---

## 4. Data changes

**No entity, relation, collection, candidate or human-review status was added or promoted.**

Seven records received corrected `editorial_region` metadata and matching
`region:` keywords. Full before/after and reasons are in
`data/releases/phase-07-2026-12-05.json`.

| Record | Before | After | Reason |
|---|---|---|---|
| Royal Carpet with Silk and Metal Thread | east-asia | west-asia | Source label begins “Iran, Isfahan” |
| Luster Dish with Seated Prince | east-asia | west-asia | Source label begins “Iran, Kashan” |
| Bahram Gur … Great Mongol Shahnama | east-asia | west-asia | Source label begins “Iran, Tabriz” |
| Gateway Bracket | east-asia | south-asia | Source label begins “India, Mathura” |
| Corner Railing Pillar … | east-asia | south-asia | Source label begins “India, Mathura” |
| Terracotta model of a ship | null | mediterranean | Museum label “Cypriot” |
| Terracotta model of a ship | null | mediterranean | Museum label “Cypriot” |

`manifest.generated_at` is now 2026-12-05 and its note records the region-only correction.
Counts remain **264 / 376 / 0**. Coverage output was regenerated:
`docs/data/coverage.json`.

---

## 5. Remaining limitations and source needs

| Gap | Current state | What is needed |
|---|---|---|
| Silk Road as a narrative | 29 tagged objects; no route, caravan, merchant or place records | Open-access objects plus caravan/route place records and academic synthesis; do not draw a single fixed route |
| Religious diversity | 3 Buddhist objects only | Christian, Islamic, Jewish and Hindu objects with explicit culture/date/image licences |
| Tea | 4 objects | Tea-leaf/plantation/trade objects and sources; distinguish leaf, practice, vessel, trade and design |
| Flowing Text | 6 words + 14 knowledge tags | Manuscripts, print and translation records with colophons/source statements |
| Migration | 3 self-portraits, not migration evidence | Named travellers/merchants/pilgrims with documented movement; no inferred routes |
| Mediterranean | 2 Cypriot objects as a browse region | More Mediterranean objects and a rule for cross-region overlap |
| Multi-region entities | Schema has one `editorial_region` | A schema proposal, not a silent data hack |
| Human review | 0 reviewed relations | Actual independent review; machine checks must not be renamed human review |
| Exchange graph | 0 exchange edges | Reviewed candidate relations only; 13 remain staging |

No new historical claim is made in this phase. The site is still a machine-checked
museum-derived pilot, not a complete world history.

---

## 6. Build, tests and files

| Check | Result |
|---|---|
| `npm run build` | passed |
| `tsc -b` | passed |
| Python tests | 76 / 76 passed |
| Data validator | 0 errors / 16 existing place-coordinate warnings |
| Public ↔ dist hashes | manifest, entities, relations identical after build |
| `dist/404.html` | generated |
| Live seven-route audit | all render; 0 console errors; no horizontal overflow |

**Changed source/config:**

- `src/pages/DatabasePage.tsx`, `DatabasePage.module.css` — all-tag filtering, URL sync,
SafeImage, readable regions.
- `src/pages/ExplorePage.tsx` — all-tag links and preserved filter in “Open the full database”.
- `src/pages/MuseumPage.tsx`, `MuseumPage.module.css` — theme filter and curated paths.
- `src/pages/HomePage.tsx`, `HomePage.module.css` — eight-theme index.
- `src/pages/ResearchPage.tsx`, `ResearchPage.module.css` — research-to-atlas map.
- `scripts/data/build-phase03.mjs` — region-regex root cause fix.
- `public/data/entities/entities.json` — seven region corrections only.
- `public/data/manifest.json` — generated date/note update; same counts.
- `data/releases/phase-07-2026-12-05.json` — change record.
- `docs/data/coverage.json`, generated coverage matrix — regenerated.
- `docs/PHASE_07_REPORT.md` — this report.

---

## 7. Deployment

The existing GitHub Actions workflow remains the deployment mechanism:

`.github/workflows/deploy.yml` builds with the repository base, generates `404.html`,
uploads `dist`, and deploys through GitHub Pages.

**Actual Phase 07 deployment**

- Commit: `b7d5130` — “Phase 07: fix topic filters, region metadata and collection entry points”
- Workflow run: `47398153679`
- Build: **success**
- Deploy: **success**
- Live URL: `https://tina0116hub.github.io/atlas-of-cultural-connections/`

Live post-deployment verification:

| Check | Live result |
|---|---|
| `/database?topic=silk-road` | 29 of 264 records |
| `/database?topic=people` | 3 of 264 records |
| `/database?region=mediterranean` | 2 of 264 records; option present |
| Home theme links | 8 |
| Explore theme links | 8 |
| Museum curated paths | 4; Silk Road path filters to 29 illustrated |
| Research map links | 5 |
| No-image record | “No image” state present; region reads “North America” |
| Mobile 390 px | no horizontal overflow on Database/Museum |
| Console | 0 errors |

**Live URL:** `https://tina0116hub.github.io/atlas-of-cultural-connections/`
