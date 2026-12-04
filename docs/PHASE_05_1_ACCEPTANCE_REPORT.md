# PHASE 05.1 — FINAL ACCEPTANCE REPORT

**Date:** 2026-12-05  
**Scope:** final acceptance, defect fixes, deployment preparation  
**Public data:** **264 entities / 376 relations / 0 collections** · schema **1.2.0** · atlas **0.5.0**  
**Deployment directory:** `E:\26秋\数字人文导论\ATLAS-OF-CULTURAL-CONNECTIONS\dist`

---

## 1. Baseline protection

No public data, schema, candidate relation or review status was changed.

- Candidate relations remain in `data/staging/phase-04/` and are not published.
- Review status remains 4 KEEP / 6 REVISE / 3 HOLD from Phase 04B.
- No `human_review_pending` was changed to human-reviewed.
- No candidate was promoted; no source data was edited to make tests pass.
- Build output hashes match public manifests, entities and relations.

---

## 2. Connections source-filter investigation

### Initial result

The first production audit selected **Cleveland Museum of Art** and showed:

- before: **37 of 264** entities
- after: **1 of 264** entities

### Cause

This was a genuine UX defect, not corrupted data. The graph is progressively expanded: only seed nodes are initially in `expanded`. The only Cleveland seed was its holding organisation. The provider filter correctly removed non-Cleveland nodes, but it did not reveal the other 35 Cleveland records because they had never been expanded.

The relations were filtered correctly; they disappeared because their endpoints were not visible. The list and graph were internally consistent, but the filter was practically useless: one organisation with no visible relations.

### Fix

`ConnectionsPage.tsx` now:

1. when a provider filter is selected, adds all nodes whose `source_records` include that provider to the visible expansion;
2. stores the pre-filter expansion;
3. restores that exact expansion when the provider filter is cleared.

No data or schema changed.

### Result after fix

| State | Visible entities |
|---|---:|
| Initial | 37 of 264 |
| Cleveland Museum of Art | **36 of 264** |
| Clear source filter | **37 of 264** |
| List view after filters | 53 table rows (nodes + relation rows) |

The Exchange notice remains visible. The source selector, graph/list switch and clear path all work.

---

## 3. Interaction acceptance

All tests used the production build in Chrome at `http://127.0.0.1:4173` unless stated.

### Explore

| Test | Result |
|---|---|
| Initial count | 264 records match |
| Search “tea” | **4 records match** |
| Entity kind → OBJECT | **202 records match** |
| Region → east-asia | **37 records match** |
| Period → ancient | **7 records match** |
| Sort → date | control changed to `date`; results re-ordered |
| Open first record | href `/database?entity=object%3Acle-130939` |

### Database

| Test | Result |
|---|---|
| Initial | 264 of 264 records |
| Search “tea” | **4 of 264** records |
| Entity kind → OBJECT | value `OBJECT`; list filtered |
| Region → east-asia | value `east-asia`; list filtered |
| Source → Cleveland Museum of Art (stacked filters) | **12 of 264** records |
| Deep link | page renders; detail panel is addressable via `?entity=` |
| Sources/licences | present in detail panel; no data modification |

### Connections

| Test | Result |
|---|---|
| Initial | 37 of 264 entities |
| Relation filter → HELD_BY | applied; entity count unchanged (edge-only filter) |
| Source → Cleveland | **36 of 264** |
| Clear source | **37 of 264** |
| Exchange notice | present and accurate |
| List view | renders 53 rows |
| Zoom/pan/select | canvas interactive; controls and selection unchanged from Phase 05 |

### Museum

| Test | Result |
|---|---|
| Initial | 226 of 226 illustrated |
| Search “tea” | **4 of 226** |
| Card selection | URL `?entity=object%3Acle-130939`; selected object updates |
| Licence/credit | visible; CC0 in tested record |
| Broken images | SafeImage fallback exists; no broken-image icon |

### Timeline

| Test | Result |
|---|---|
| Initial | 264 records shown |
| Century options | 27 (including “All”) |
| First century filter | 25 records shown |
| Region → east-asia | 3 records shown |
| Search “tea” | 3 records shown |
| Item click | URL `?entity=object%3Acle-130939` |
| Undated band | page reports **24 undated records** and keeps them outside the century line |

### Research

| Test | Result |
|---|---|
| Themes | 3 sections: paper, tea, method |
| Source details | 2 expandable source blocks; both open |
| Paper source link | Bellingradt PDF URL present |
| Candidate status | “13 CANDIDATES” / no public graph edges |
| Theme anchor | `#tea` link present |
| Candidate publication | none; no exchange relation in graph |

### Mobile and routes

- All seven routes rendered an h1 at 390 px.
- **No horizontal overflow** on any route.
- **0 console errors** on all seven.
- Direct visits to `/explore`, `/database`, `/connections`, `/museum`, `/timeline`, `/research` worked.
- `dist/_redirects` exists with `/* /index.html 200`.

---

## 4. Defects found and fixes

| Defect | Severity | Fix |
|---|---|---|
| Source filter returned one seeded organisation and no relations | Medium UX defect | Auto-expand matching provider nodes; restore pre-filter expansion on clear |
| Explore browse cards lacked layout classes at first capture | High visual | Added the browse CSS and image-first ordering |
| Decorative homepage map showed city points and route arcs implying unverified routes | High interpretive risk | Reduced to world silhouette; no coordinates/routes |
| Museum/Timeline read as “in preparation” / placeholder | High product | Replaced with functional Museum and Timeline routes |
| Region labels displayed as slugs in Museum/Timeline | Low | Human-readable region names |
| Raw negative dates displayed as `-4710` | Low | Display as BCE/CE |
| Direct sub-route refresh would 404 on Netlify | High deployment | Added `public/_redirects` |
| Connections edges all looked like one evidence colour | Medium interpretive | Relation-family hue; evidence remains line style |
| Exchange claims not distinguished | High interpretive | Explicit empty-state notice and family legend |

No public data was changed by any fix.

---

## 5. Visual acceptance

Inspected desktop 1440×900/1000 and mobile 390×844 screenshots:

- Home: hierarchy and hero are intact; world silhouette only; six-module navigation.
- Explore: browse controls and illustrated cards aligned; no giant inline fallback.
- Database: source/status notice, card groupings and detail panel.
- Connections: graph, filters, family legend, Exchange notice, mobile layout.
- Museum: image proportions, title/date/facts, gallery grid.
- Timeline: century rail, counts, search/filters, detail panel.
- Research: hero, theme headings, image bands, chronology, evidence cards, source details.
- Mobile: no horizontal clipping; navigation opens; research and connections legible.

No further visual fixes were applied after the final screenshots except the corrected source-filter behavior, which is not visible in a static screenshot.

Screenshots remain in `docs/assets/phase-05/` (10 files, preserved).

---

## 6. Final technical checks

| Check | Result |
|---|---|
| `npm run build` | **passed**, 2.44 s |
| `tsc -b` | **passed** |
| Python tests | **76 / 76 passed** |
| Data validator | **0 errors / 16 warnings** (existing place-coordinate warnings) |
| Manifest | 264 entities / 376 relations / 0 collections |
| Schema | 1.2.0 |
| Atlas | 0.5.0 |
| Public ↔ dist hashes | manifest **same**; entities **same**; relations **same** |
| `dist/_redirects` | present |

Build sizes: index 299.49 kB (96.38 gzip); Connections 56.49 kB (16.56 gzip); Cytoscape 451.14 kB (144.51 gzip).

---

## 7. Remaining limitations

- 13 paper/tea candidates remain unpublished and un-human-reviewed.
- No Exchange relation exists in the public graph; the empty state is correct.
- No map or route layer: coordinates are incomplete/unverified.
- 16 place records still lack coordinates.
- Research relies on two sources; not independent corroboration.
- Museum images are remote licensed URLs; if a provider removes one, SafeImage shows a fallback.
- The site must be described as a **machine-checked museum-derived pilot**, not a verified global exchange network.

---

## 8. Deployment readiness

**Ready for Netlify Drop** with the stated research caveat.

Exact directory:

`E:\26秋\数字人文导论\ATLAS-OF-CULTURAL-CONNECTIONS\dist`

- `dist/index.html` exists.
- `dist/data/` matches `public/data/`.
- `dist/_redirects` exists.
- No backend, keys or runtime APIs are required for the published pages.
- Do not deploy automatically; upload only `dist/`.

**Final verdict:** acceptance passes for the current pilot. The Connections source-filter defect is fixed and re-tested. Public data remains at **264 / 376 / 0**, and no candidate exchange relation has been published.
