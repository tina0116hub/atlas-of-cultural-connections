# PHASE 05 — FINAL REPORT

**ATLAS OF CULTURAL CONNECTIONS**  
*A Digital Atlas of Humanity's Shared History*

**Date:** 2026-12-04  
**Public data:** **264 entities / 376 relations / 0 collections** · schema **1.2.0** · atlas **0.5.0**  
**Deployment target:** `dist/` for Netlify Drop (SPA fallback included)  
**Status:** seven routes functional; 13 research candidates remain outside the public graph and human review.

---

## 1. What was actually done

- Audited all seven routes in code and in a real Chrome browser.
- Replaced the Museum placeholder with an image-led collection gallery, filters, detail panel and source/licence display.
- Replaced the Timeline placeholder with a century-grouped, filterable chronology, an explicit undated band, and source detail.
- Upgraded Explore from topic/region entry points to a real browse surface with search, entity kind, region, topic, period, sort and record links.
- Added a Source filter to Connections; added relation-family colouring and a family legend; added the required Exchange empty-state notice.
- Removed the decorative city points and route arcs from the homepage map backdrop so the site does not imply unverified historical routes.
- Added a six-module index to the homepage and corrected portal copy that implied verified exchange.
- Added a reusable image fallback component for Explore and Museum.
- Added `public/_redirects` so direct sub-route refresh works on Netlify.
- Captured 10 real screenshots at `docs/assets/phase-05/`.
- Built, type-checked, ran all Python tests, ran the data validator and checked data/build consistency.

No candidate relation was published. No public entity, relation, collection, manifest or schema was modified.

---

## 2. Seven pages

| Route | Status | What it does now |
|---|---|---|
| `/` | **Complete** | Cinematic hero, honest pilot copy, real manifest counts, three portals plus all-six-module index, evidence/status sections. No invented map routes. |
| `/explore` | **Complete** | Browse 264 records with search, kind, region, topic, period and sort; 9 illustrated-first result cards; empty state; links to Database; topic/region/collection entry points below. |
| `/database` | **Complete** | 264 records, type/region/topic/source/period/search/sort, set grouping, detail panel, sources, licence, evidence state, related relations. Source filter present. |
| `/connections` | **Complete for current data** | Real Cytoscape graph, zoom/drag/select, entity/relation/evidence/period/topic/region/**source** filters, graph/list switch, detail panel, relation-family hue, legend, and explicit Exchange empty state. |
| `/museum` | **Complete** | 226 image-bearing records browsable by search, object kind, region and date/name sort; large selected-object view; gallery cards; accession, source, licence, credit; links to Database and Connections. Image fallback included. |
| `/timeline` | **Complete** | 240 dated records in 26 century groups; 24 undated records in a separate “Date not established” band; kind/region/century/search filters; click to detail; links to Database and Museum. No invented dates. |
| `/research` | **Complete** | Two full themes, source pages, chronologies, regions, actors/objects, evidence cards, Talas dispute, source details, limits, and a clear separation from the public graph. |

### Homepage

The hero is retained: dark cinematic world silhouette, warm-white display type, restrained gold/jade accents, real counts from the manifest. The map is now a **silhouette only**; the former decorative city points and route arcs were removed because they implied unverified coordinates and routes. The six-module index makes every section reachable.

### Explore

The new “Browse the pilot” section is the working entry point, not a search-only façade. Search “tea” returns 4 records in the browser audit. Cards are illustrated first where possible, with SafeImage fallbacks for records without images.

### Database

Existing functionality retained and checked: 264 records, filters, grouping, detail, source records, licences, relation panel and deep links. Counts are from the manifest, not hard-coded.

### Connections

- Source filter added; the first audit exposed a defect: because the graph is progressively expanded, selecting Cleveland initially returned only its seeded organisation (1 entity). Fixed by auto-expanding matching provider records and restoring the pre-filter expansion on clear. Now 37 → **36** visible and clear → **37**; see Phase 05.1 acceptance report.
- Edge hue now represents relation family: collection, attribution, exchange, structural. HELD_BY, SOURCE_RECORDED_COUNTRY and CREATED receive distinct hues; evidence remains encoded by line style.
- The exact notice is shown: **“No exchange relations have passed human review yet.”**
- Graph/list toggle, zoom, pan, selection and detail remain functional.

### Museum

Built as an actual digital collection surface, not a placeholder. The selected object is large and editorial; the grid is dense and visual. Images come only from existing licensed records (CC0 / public domain); each shows credit and licence. Missing/broken images render a monogram fallback.

### Timeline

A century-banded vertical chronology with a sticky detail panel on desktop. Dates are copied from records; negative dates display as BCE. Undated records are explicitly outside the line. Filters work by kind, region and century; search and sort are available.

### Research

The two Phase 04B themes remain intact and now sit in the completed site navigation. The page keeps the 13 candidates in staging and states 0 human-reviewed / 0 in the graph.

---

## 3. Interactions and browser QA

Real Chrome, local production build:

| Check | Result |
|---|---|
| All seven routes render an h1 | yes |
| Console errors | 0 on all seven |
| Desktop horizontal overflow | none |
| Mobile 390 px overflow | none on all seven |
| Direct sub-route navigation | server fallback works; `dist/_redirects` added for Netlify |
| Explore search | 264 → **4 records** for “tea” |
| Museum card click | URL changed to `?entity=object:cle-130939`; selected record updated |
| Timeline item click | URL changed to `?entity=object:cle-130939`; detail updated |
| Connections source filter | “Cleveland Museum of Art” → **36 of 264** visible; clear restores **37**; list view consistent |
| Connections list/graph | both controls present; list renders |
| Research source details | opens; Bellingradt PDF link present |
| Database detail deep link | unchanged and working |
| Broken-image fallback | SafeImage used in Explore and Museum |

The audit counted lazy images as not-yet-complete on Database/Museum at first paint; scrolling and screenshot capture load them. No failed source image was observed.

---

## 4. Visual changes

- Museum: large image-led feature with object title, date, description, holder/source/licence facts; gallery grid with hover crop; neutral dark surfaces, no white cards.
- Timeline: large serif hero, three count columns, search/filters, vertical century rail, selected-item detail.
- Explore: added browse controls and an image-first card grid; kept topic/region sections below.
- Connections: family legend and source filter; Exchange notice as a bordered gold/ink panel.
- Homepage: removed route-like arcs; added module index; corrected exchange language.
- All pages keep the existing type system, ink surfaces, gold/jade accents and editorial spacing.

Screenshots: `docs/assets/phase-05/01`–`10`.

---

## 5. Files changed / added

**Pages and components**

- `src/pages/MuseumPage.tsx`, `MuseumPage.module.css` — new.
- `src/pages/TimelinePage.tsx`, `TimelinePage.module.css` — new.
- `src/pages/ExplorePage.tsx`, `ExplorePage.module.css` — browse section.
- `src/components/media/SafeImage.tsx`, `SafeImage.module.css` — new fallback.
- `src/pages/HomePage.tsx`, `HomePage.module.css` — portal copy, six-module index.
- `src/components/maps/WorldMapBackdrop.tsx` — removed decorative routes/points.
- `src/app/router.tsx` — lazy Museum/Timeline routes.

**Connections**

- `src/features/connections/graph-filters.ts` — provider filter.
- `src/features/connections/GraphToolbar.tsx` — Source select.
- `src/features/connections/GraphLegend.tsx` — relation-family legend.
- `src/features/connections/graph-config.ts` — relation families.
- `src/features/connections/graph-adapter.ts` — family/type edge hues.
- `src/pages/ConnectionsPage.tsx`, `ConnectionsPage.module.css` — providers, Exchange notice.

**Build/QA**

- `scripts/dev/capture-screenshots.mjs` — Phase 05 preset.
- `public/_redirects` — Netlify SPA fallback.
- `docs/PHASE_05_FINAL_REPORT.md` — this report.
- `docs/assets/phase-05/` — 10 screenshots.

**Not changed**

- `public/data/**`, `public/data/manifest.json`, schema, candidate JSON, existing Phase 04 reports.

---

## 6. Public data final statistics

From `public/data/manifest.json` and the validator:

| Metric | Value |
|---|---:|
| Entities | **264** |
| Relations | **376** |
| Collections | **0** |
| Schema | **1.2.0** |
| Atlas | **0.5.0** |
| Relation types | HELD_BY 226 · SOURCE_RECORDED_COUNTRY 131 · CREATED 19 |
| Attestation | source-stated 376 |
| Human-reviewed | **0** |

Build data hashes match `public/data`:
manifest `836b25b58dda`; entities `9e49ee3c413f`; relations `a281ede3d735`.

---

## 7. Data review status and research limits

- All 376 public relations remain **museum-derived collection facts**.
- The 13 paper/tea candidates are **not public**; review status: **4 KEEP, 6 REVISE, 3 HOLD**.
- No candidate is independently corroborated or human-reviewed.
- The public graph contains no exchange claims. The Exchange empty state says so explicitly.
- Research sources are Bellingradt/Gehbald (T2 synthesis, pp. 8–10 read) and V&A (T2 curatorial essay). The Talas-captives story is called “outdated” by Bellingradt/Gehbald; no relation was created.
- No coordinates were added, so no map layer or route is drawn.
- 16 place records still lack coordinates (pre-existing validator warnings).

---

## 8. Images and licences

| Use | Image | Licence / credit |
|---|---|---|
| Research paper theme / Home | Great Mongol Shahnama text page, 1330–35, Cleveland Museum of Art 1943.658.a | **CC0**; Cleveland Museum of Art |
| Research tea theme | Tea Caddy, 1762–63, The Met 59.30a,b | **CC0**; The Met |
| Research tea theme | Teacup, ca. 1876–80, The Met 2025.794.11 | **CC0**; The Met |
| Museum/Explore/Database | Existing pilot media | Existing CC0 / public-domain records; credit/licence shown per record |

No V&A image was used. No unlicensed image was added. SafeImage fallback displays initials rather than a broken image.

---

## 9. Build, TypeScript, Python, data validation

| Check | Result |
|---|---|
| `npm run build` | **passed** (2.40 s; index 299.49 kB / 96.38 gzip; Cytoscape 451.14 kB / 144.51 gzip) |
| `tsc -b` | **passed** |
| Python tests | **76 / 76 passed** |
| Data validator | **264 / 376 / 0 · 0 errors · 16 warnings** (pre-existing place coordinates) |
| Public ↔ dist data | manifest, entities, relations hashes **identical** |
| Netlify fallback | `dist/_redirects` present (`/* /index.html 200`) |

---

## 10. Not finished / honest gaps

- The 13 candidate relations are not published and have no human review.
- No exchange-network view can be populated until a relation passes review; the empty state is intentional.
- No global map or historical route layer: coordinates are missing or not verified.
- No curated collections; 0.
- Museum images are remote museum CDN URLs; if a provider removes an image, the fallback appears.
- Two research themes rest on two sources, not independent corroboration.
- The data validator’s 16 place-coordinate warnings remain.
- The 24 undated records are shown in an explicit unknown band, not assigned years.

---

## 11. Deployment readiness

**Ready for static deployment**, with the research caveat above.

- Build artifact: `dist/`
- Netlify redirect: `dist/_redirects` (`/* /index.html 200`)
- No backend, no keys, no runtime API dependency for the published pages.
- Data is static JSON under `dist/data/` and matches `public/data`.

### Netlify Drop

Drag the **`dist/` directory itself** to Netlify Drop. The exact directory is:

`E:\26秋\数字人文导论\ATLAS-OF-CULTURAL-CONNECTIONS\dist`

Do not upload the repository root. Do not run a deployment command from this agent.

---

## 12. Decisions for a human reviewer

1. Approve or reject the 4 KEEP candidates (P1, P4, P5, T1) before any Exchange edge is considered.
2. Rule on P8’s `INFLUENCED` scope and T4’s hedged design claim.
3. Decide whether the 13 candidates need a second independent source before review.
4. Decide whether region-level PLACE entities are acceptable for the graph.
5. No schema change is proposed in Phase 05.

**Final position:** the site is now complete enough to show publicly as a **machine-checked museum-derived pilot with two source-based research themes**, not as a verified global exchange network.
