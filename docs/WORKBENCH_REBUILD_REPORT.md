# ATLAS Workbench Rebuild — Delivery Report

**Date:** 2026-12-13  
**Target:** GitHub Pages static deployment  
**Public URL:** https://tina0116hub.github.io/atlas-of-cultural-connections/

## 1. Product structure

The site is now a single graph workbench, not a multi-page museum brochure.

- `/` — the only application route.
- Legacy module URLs redirect to `/`; GitHub Pages serves `404.html` as the SPA fallback.
- Chinese is the default interface language; `中 / EN` switches every UI control, relation label, field label, empty/error state and relation explanation.
- Header: brand, subtitle, search, language, mobile filter/detail controls.
- Left rail: 主题 / 国家·地区 / 文明 / 文物类型 / 功能 / 博物馆, multi-select with group clear and global reset.
- Centre: thumbnail-node Cytoscape network, relation-type switches, zoom/fit, focused/all view, loading/empty/error states.
- Right inspector: image, original object name, type, civilization, country/region, date, medium, function, museum, accession, official collection link and explained relations.
- Default view is a focused 85-artifact overview so thumbnails remain legible; “显示全部 · 246” shows the complete network.
- Old URLs no longer expose separate modules: `*` redirects to the workbench.

## 2. Final data

| Metric | Count |
|---|---:|
| Entities | **293** |
| Raw schema relations | **406** |
| Artifact records | **246** |
| — Object records | 222 |
| — Work records | 24 |
| Generated artifact–artifact relations | **1,843** |
| Civilizations represented | 19 |
| Object types represented | 14 |
| Functions represented | 10 |
| Museums represented in artifact records | 3 |

### Sources

- The Metropolitan Museum of Art: **215** entities
- Cleveland Museum of Art: **56** entities (36 existing + **20 new**)
- Rijksmuseum: **13** entities
- Penn Museum / Expedition Magazine: **4** contextual entities
- University of Washington, Silk Road Seattle: **3** contextual entities
- Encyclopaedia Britannica: **2** contextual entities

The 20 new records were selected from the official **Cleveland Museum of Art Open Access API**, filtered to CC0 records with an image, title, date and non-empty culture. Each one keeps its official accession number, official object page and source record. No culture, date or place was inferred.

## 3. Artifact relation system

| Type | Edges | Meaning |
|---|---:|---|
| `SAME_CIVILIZATION` | 245 | Same recorded cultural attribution |
| `SAME_MUSEUM` | 246 | Same current holding institution |
| `SAME_OBJECT_TYPE` | 716 | Same editorial object-type classification |
| `SAME_FUNCTION` | 488 | Same editorial function category |
| `SHARED_THEME` | 148 | Same recorded theme tag |
| **Total** | **1,843** | |

Implementation details:

- Relations are generated from real metadata; unknown values are excluded rather than merged.
- Groups use a bounded representative edge set, not a complete clique, to keep the graph readable.
- Edge keys are de-duplicated by relation type + unordered artifact pair.
- Each edge has a Chinese and English “why this edge exists” explanation, the metadata value and group size.
- `SAME_OBJECT_TYPE` and `SAME_FUNCTION` are explicitly labelled as **editorial classification from museum object names/types**, not historical transmission evidence.
- No object is claimed to have influenced or traded with another object from name/type similarity.
- The graph keeps the official object-to-museum facts in the artifact records; raw schema relations remain intact.

## 4. Images

- **246** artifact records have a local thumbnail (96px) and a local detail image (420px).
- Thumbnails: **509 KB total** (246 JPEG files).
- Detail images: **7.1 MB total**.
- **237** images were downloaded from official museum image endpoints and resized locally.
- **9** records use a neutral generated placeholder because the official source image could not be downloaded. No placeholder is presented as a photograph of the object.
- Every artifact retains its official source URL separately from the local derivative.
- Image originals are not bulk-stored; the local derivatives are the only repository copies.

## 5. Deduplication audit

- Entity IDs: **0 duplicates**.
- Artifact accession numbers within the same museum: **0 duplicates**.
- Artifact source record provider+record ID pairs: **0 duplicates across artifacts**.
- Raw relation endpoints: **0 invalid endpoints**.
- Name similarity was **not** used to merge records. Multiple “Bread Plate” records remain separate because they have different accessions/source records.
- 20 new Cleveland records were checked against existing IDs and accessions before import; no existing record was deleted or rewritten.

## 6. Tests and checks

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `python scripts/validation/validate_data.py` | **OK — 0 errors, 25 warnings** |
| `python -m unittest discover` | **84 tests OK** |
| Production build | pass |
| GitHub Pages base-path build | pass, asset paths under `/atlas-of-cultural-connections/` |
| Browser console errors | none observed |
| Default search/filter/bilingual/node detail checks | pass |
| Mobile 390px layout | no horizontal overflow; filter drawer works |

Validator warnings are pre-existing data-quality gaps: some places lack coordinates, and some contextual records use reference-work sources. They are reported, not hidden or invented.

## 7. Deployment

- Vite base path derives from `GITHUB_REPOSITORY` / `VITE_BASE_PATH`.
- `dist/404.html` is written by `scripts/deploy/github-pages-404.mjs`.
- Existing GitHub Pages workflow remains in `.github/workflows/`.
- Base-path build verified: `index.html` assets resolve under `/atlas-of-cultural-connections/`.
- Push to `main` triggers the existing Pages workflow.

**Deployment status:** deployed from commit `7e2e996` and verified live. The live page returns the new Chinese title, manifests 293 entities / 406 relations, serves local thumbnails and renders the Cytoscape workbench with 85 focused artifacts (246 in the full view).

**Live URL:** https://tina0116hub.github.io/atlas-of-cultural-connections/

## 8. Known issues

1. **Cleveland image availability:** 9 of 246 image downloads failed; a neutral placeholder is used. The official source link remains available.
2. **Met source links:** automated HEAD checks receive HTTP 429 from metmuseum.org after repeated requests. The links are official collection URLs; a browser visit is the correct check.
3. **Derived classifications:** object type and function are editorial categories derived from recorded object names/types. They are disclosed in the interface and edge explanations and must not be read as historical influence.
4. **Human review:** the original corpus is still a machine-checked pilot; the generated comparison edges are structural metadata edges, not reviewed historical claims.
5. **Only three collecting museums:** the graph is honest about the current source coverage; no AIC or other records were added without a reviewed mapping.
6. **20 new records** have no editorial browse region and mostly no country relation; missing fields are hidden rather than fabricated.

## 9. Files

- `src/features/workbench/` — workbench UI, i18n, relation builder, graph.
- `public/data/artifacts/` and `public/data/thumbs/` — local image derivatives.
- `scripts/workbench/expand_cleveland.py` — reproducible official Cleveland import.
- `scripts/workbench/fetch_thumbs.py` — CORS-safe local image derivative builder.
- `tests/test_workbench_data.py` — data integrity tests.
- `public/data/manifest.json` — updated counts and source note.
