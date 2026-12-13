# ATLAS Workbench — Round 2 Acceptance Report

**Date:** 2026-12-13  
**Scope:** copy cleanup, official collection expansion, thumbnail/performance work, verification.  
**Core graph UI:** retained; no redesign.

## 1. Text cleanup

Removed from rendered UI:

- The long classification/false-transmission disclaimer repeated in the inspector.
- The node-colour/civilization explanatory note.
- The full “representative edge” rationale repeated on every relation row.
- The raw civilization annotation that duplicated the visible field.
- Long empty-state and detail instructions.
- Overlong filter/operation explanations.

Kept only:

- `ATLAS` + one Chinese subtitle.
- Search placeholder.
- Filter names and options.
- Five relation legend labels.
- Real object metadata.
- Source/licence information.
- Short loading, empty and error strings.

Current homepage contains no project-introduction paragraph and no scroll-to-read hero copy. The filter rail contains options only; the inspector contains real fields only. Relation rows now show the short metadata value (e.g. `中国`, `同一器物类型`, `饮食与储藏`) rather than a long disclaimer.

## 2. Final data

| Metric | Value |
|---|---:|
| Original independent artifacts | **246** |
| New independent artifacts | **800** |
| Final independent artifacts | **1,046** |
| Final entities (includes places, organizations, people, context) | **1,094** |
| Raw schema relations | **1,206** |

### Museum contribution

| Museum | Original artifacts | New artifacts | Final artifacts |
|---|---:|---:|---:|
| Cleveland Museum of Art | 50 | 400 | **450** |
| Art Institute of Chicago | 0 | 400 | **400** |
| The Metropolitan Museum of Art | 184 | 0 | **184** |
| Rijksmuseum | 12 | 0 | **12** |
| **Total** | **246** | **800** | **1,046** |

### Duplication

- Duplicate entity IDs: **0**
- Duplicate accession within museum: **0**
- Duplicate artifact source record pairs: **0**
- Invalid raw relation endpoints: **0**
- Cross-source dedupe rule: museum + original record ID, plus museum + accession.
- Names were **not** used to merge records. Same-title records with different accessions remain separate.
- **0 duplicate records were deleted**. 710 imported candidates that were not duplicates were excluded by the museum-balance quota (430 Cleveland, 280 AIC), not by deduplication.

### Coverage

- Artifacts with an image thumbnail: **1,043 / 1,046 = 99.71%**
- Artifacts with an official source record URL: **1,046 / 1,046 = 100%**
- Artifacts with a cultural label: **597 / 1,046 = 57.1%**
- Artifacts with a source-recorded country relation: **131 / 1,046 = 12.5%**
- Civilization filter groups represented: **28**
- Country filter values represented: **16**

### Sample distribution

Museum distribution: **450 Cleveland / 400 AIC / 184 Met / 12 Rijks**.

Top recorded cultural labels (raw museum attribution; multiple labels can map to one UI group):

| Label | Artifacts |
|---|---:|
| Not recorded | 449 |
| France | 65 |
| United States | 41 |
| Italy | 20 |
| Netherlands | 19 |
| Indian | 14 |
| Chinese, for American market | 13 |
| Sint-Helena | 12 |
| France, Paris | 12 |
| Iranian | 10 |
| Javanese | 10 |
| Italy, Florence | 9 |
| India | 8 |
| Guatemalan | 8 |
| Chinese | 7 |

Recorded-country relation distribution:

| Country | Artifacts |
|---|---:|
| Uzbekistan | 32 |
| Indonesia | 22 |
| China | 21 |
| Iran | 21 |
| Guatemala | 8 |
| Peru | 7 |
| New Zealand | 6 |
| India | 3 |
| Turkey | 2 |
| Spain | 2 |
| England | 2 |
| United States | 1 |
| Papua New Guinea | 1 |
| Nigeria | 1 |
| Australia | 1 |
| Yemen | 1 |

The AIC records do not expose a museum `culture` field, so they are not assigned a civilization. They remain searchable/filterable by type, function and museum; missing culture/country is left empty.

## 3. Relation system

Generated artifact–artifact edges:

| Type | Edges |
|---|---:|
| `SAME_CIVILIZATION` | 843 |
| `SAME_MUSEUM` | 1,046 |
| `SAME_OBJECT_TYPE` | 3,130 |
| `SAME_FUNCTION` | 2,088 |
| `SHARED_THEME` | 148 |
| **Total** | **7,255** |

- Groups use bounded representative edges, not complete cliques.
- Edge keys are unique by relation type + unordered pair.
- Unknown values are excluded rather than treated as equal.
- Object type and function are editorial classifications from recorded names/types; the UI shows their short values, not a promotional claim.
- No object is said to have influenced another from type similarity.

## 4. Images

- **1,046** local thumbnails.
- Dimensions: **220 × 220 px**, format **WebP**.
- Average size: **4,691 bytes**.
- Total: **4.68 MB**.
- Real museum images: **1,043**.
- Neutral placeholders: **3** (`object:aic-10507`, `object:aic-2583`, `object:aic-5890`).
- **No 420/高清副本** remains in `public/data/artifacts`; the directory was removed.
- Detail preview uses the **same 220 px thumbnail**; “查看博物馆原件” links to the museum.
- Node images are lazy: initial visibility is 77 artifacts and the initial page loaded **77 WebP requests**, not 1,046.
- Full view loads all 1,046 only after the user clicks “显示全部 · 1046”.
- Placeholder is a local neutral `ATLAS` graphic, never a fabricated artifact.

## 5. Functional verification

- New records are in the same JSON layer and enter the graph: **1,046 artifacts**, **7,255 generated edges**.
- Search: `Earrings` returns **1** result; arbitrary non-match returns the empty state. Tested.
- Filter: selecting `中国` reduced the graph to **21 artifacts / 125 relation edges**. Tested.
- Node click: opens the inspector with image, original name and real metadata. Tested.
- Relation legend, relation-type toggles, fit/zoom, all view: implemented.
- Language: default `zh-CN`; switch updates `html.lang`, search placeholder, filters and detail labels. Tested.
- Official links: 1,046/1,046 have official source URLs. Sample AIC and Cleveland URLs return **HTTP 200**. Met URLs return **429** to automated requests after repeated access; they are the official collection URLs and remain clickable.
- Mobile: no horizontal overflow at 390 px; filter drawer opens. Existing test.
- Console: no browser errors observed.

## 6. Build / validation

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `python scripts/validation/validate_data.py` | **OK — 0 errors, 25 warnings** |
| `python -m unittest discover` | **84 tests OK** |
| Production build | pass |
| GitHub Pages base path | pass; assets under `/atlas-of-cultural-connections/` |
| Live verification | pass — deploy commit `d9500e6` |

Warnings are pre-existing data-quality gaps (un-georeferenced places, a generic reference-work source, and one place–place relation warning). They are not hidden.

## 7. Remaining issues

1. Three AIC thumbnail downloads failed and use a neutral placeholder; source URLs are valid.
2. AIC does not provide a culture field; 400 records have no civilization attribution. 449 artifacts overall have no source culture label.
3. Only 131 artifacts have a source-recorded country relation; AIC/Cleveland new imports mostly do not.
4. The relation layer is structural metadata, not reviewed historical influence. Type/function groups are editorial classifications.
5. Met search API currently returns HTTP 410; no new Met records were added in this round. Existing 184 Met artifacts remain.
6. The default view is intentionally limited to 77 artifacts for legibility; full 1,046 remains available through “显示全部”.

## 8. Deployment

Live URL: https://tina0116hub.github.io/atlas-of-cultural-connections/

The live page was verified after deploy commit `d9500e6`: title `ATLAS｜跨文化文物关系图谱`, manifest **1,094 entities / 1,206 relations**, default graph **77 artifacts / 143 relations**, 3 canvases, no browser console errors.
