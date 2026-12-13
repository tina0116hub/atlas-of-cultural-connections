# ATLAS Workbench — Round 3 Report

**Date:** 2026-12-13  
**Scope:** graph readability, relation interaction, classification audit, country/civilization separation.  
**Unchanged:** overall visual identity, default Chinese, 1,046-artifact catalogue, existing interactions.

## 1. Graph readability

- Default relation types now exclude **Same museum** from the initial drawing. It remains available as a toggle and in the legend. This removes the long structural chains that crossed otherwise unrelated clusters.
- Secondary lines are quieter:
  - Same museum: opacity 0.20
  - Same function: opacity 0.32
  - Shared theme: opacity 0.38
- Within each civilization block, artifacts are sorted by **object type**, then name/ID. Same-type objects now sit next to each other; this reduces type-edge criss-crossing.
- Block spacing increased (54 px cell, 24 px gap) to reduce collisions.
- Layout remains **preset and deterministic**; no random force simulation, so refresh does not produce a new layout.
- Default focused view: **47 artifacts / 118 edges**; full catalogue: **1,046 artifacts**.
- Existing thumbnail nodes, border colours, zoom, fit, drag and click-selection are retained.
- On node selection, only the selected node, its direct neighbours and incident edges stay strong; all other nodes and edges dim (`is-dimmed`), so the local relation is readable.
- Edge labels are hidden by default. Hovering an edge or selecting it shows `relation type · value` (for example `同一文明 · 中国`). No wall of relation text covers the graph.
- The five relation types still have separate colours. The only change to the default is the quiet/absent **Same museum** line; it is not removed from the data or the toggles.

## 2. Relation semantics

- Five relation types remain: `SAME_CIVILIZATION`, `SAME_MUSEUM`, `SAME_OBJECT_TYPE`, `SAME_FUNCTION`, `SHARED_THEME`.
- The UI describes them as **metadata/structural relations**, not proven historical transmission or influence.
- Object type and function are editorial classifications; the inspector shows their short values.
- Graph edges are generated from metadata; no historical influence is inferred from a line.
- Edge labels are now specific: `同一文明 · 中国`, `同一器物类型 · 绘画`, etc.
- Clicking a node dims non-neighbours; clicking an edge focuses that edge and opens its detail.
- The default graph no longer draws same-museum edges because that relation is largely institutional, not a visual relation worth the extra crossing. It remains one click away.

Current generated edge inventory:

| Relation | Edges |
|---|---:|
| `SAME_CIVILIZATION` | 171 |
| `SAME_MUSEUM` | 1,046 |
| `SAME_OBJECT_TYPE` | 3,129 |
| `SAME_FUNCTION` | 2,087 |
| `SHARED_THEME` | 148 |
| **Total** | **6,581** |

The drop in `SAME_CIVILIZATION` from the previous 843 is intentional: 363 records whose source culture was a country name are no longer placed in a civilization group. The raw relation layer and the 1,046 artifacts are unchanged.

## 3. Classification audit

### Official source types

- **850** artifacts now carry an official museum source type tag: **450 Cleveland + 400 AIC**.
- The tag is stored as `source-type:<official value>` in `keywords`, so the published JSON schema is unchanged.
- When the official value is a real object class (Painting, Drawing, Sculpture, Vessel, Textile, Jewelry, Print, Furniture, etc.), the UI prefers it over name-based inference.
- Broad material words such as `Ceramic`, `earthenware`, `Metalwork` and `Silver` are **not** treated as object classes by themselves; they fall back to name/description rules because a ceramic can be a vessel or a figure.

### Corrections

- **303** type assignments changed relative to the previous name-only rules for the 850 officially tagged records.
- Main changes:

| Previous | Corrected | Count |
|---|---|---:|
| other | painting | 128 |
| other | sculpture | 84 |
| textile | painting | 27 |
| cosmetic | painting | 11 |
| painting | vessel | 10 |
| other | vessel | 6 |
| painting | sculpture | 5 |
| sculpture | painting | 5 |
| other | furniture | 2 |
| other | jewellery | 1 |
| other | textile | 1 |
| other | print | 1 |

(The table lists the main groups; the full audit sums to 303.)

- Current type distribution after correction:

| Type | Count |
|---|---:|
| Vessel / vessel-like | 318 |
| Painting | 250 |
| Sculpture | 175 |
| Other | 117 |
| Jewellery | 37 |
| Clothing | 31 |
| Arms | 30 |
| Textile | 23 |
| Furniture | 23 |
| Manuscript | 16 |
| Architecture | 15 |
| Instrument | 7 |
| Print | 3 |
| Seal | 1 |

The 117 `other` records are mostly Met/Rijksmuseum records without an official type tag; they are not assigned a more specific type without evidence.

### A Cottage in the Woods

Official Cleveland record: object ID **122345**, accession **1942.641**, `type: Painting`, `technique: oil on canvas`, `culture: Netherlands`, `creation_date: c. 1662`, department *European Painting and Sculpture*.

Current UI after correction:

| Field | Value |
|---|---|
| Type | **绘画** (official Painting) |
| Material | **oil on canvas** |
| Function | **知识与图像** |
| Country / region | **荷兰** |
| Civilization | **未标注** |
| Date | 1657–1667 (official c. 1662 range) |
| Accession | 1942.641 |
| Museum | Cleveland Museum of Art |

Two defects were found and fixed:

1. The previous name-only classifier put the work in **其他器物**. It is now **绘画**, using the official type.
2. The material extractor matched the **“Woods, c”** substring from the title/description. It now uses the museum medium field, giving **oil on canvas**. The same fallback is used for the other imported records with a medium value.

The record is **not** given a civilization: Cleveland’s `culture` value is **Netherlands**, a country name, not an evidenced civilization. It is shown as country/region **荷兰** and civilization **未标注**.

### Country and civilization

- Before this round, country names in `cultural_context` (for example Netherlands, France, United States, Italy) were treated as civilizations. That is a category error.
- **363** artifacts with a country-like source culture label are now **country-only**; they are no longer used as civilization values.
- Country/region is sourced from:
  - an explicit `SOURCE_RECORDED_COUNTRY` relation; or
  - a country-like museum culture label.
- Civilization is sourced only from culture-like/adjectival labels (Indian, Chinese, Iranian, Javanese, etc.).
- Unknown values remain unknown; there is no “Unknown” bucket that is assigned to a country or civilization.
- Current coverage:
  - **494** artifacts have a supported country/region.
  - **39** have both a supported country and a culture-like civilization.
  - **506** have neither; mostly AIC records, which expose neither a culture field nor a country relation in the imported fields.
  - Country filter values: **30**
  - Civilization filter groups: **15**
- Country and civilization are independent filters; selecting one does not silently select the other.

## 4. Filters

- “国家 / 地区” filters only `artifact.country`.
- “文明” filters only `artifact.civilizationKey`.
- Unknown values are excluded from both option lists; they are not coerced into a country or civilization.
- Existing theme, object type, function, museum, search and clear-all controls remain.
- No options were added merely to increase the list; the values come from source records or explicit country relations.

## 5. Verification

| Check | Result |
|---|---|
| Artifact count preserved | **1,046** |
| Raw relations preserved | **1,206** |
| Entities | **1,094** |
| Official source type tags | **850** |
| Type changes | **303** |
| A Cottage | Painting / oil on canvas / knowledge / Netherlands / civilization unknown |
| Default focused view | **47 artifacts / 118 edges** |
| Initial thumbnail requests | **47** |
| Full catalogue | 1,046 artifacts |
| Search | pass |
| Country filter | pass |
| Civilization filter | pass |
| Empty state | pass |
| Node click / neighbour dimming | pass |
| Edge hover / selected label | implemented; selected-edge path present; hover style not separately automated |
| Chinese default | pass |
| English toggle | pass |
| Mobile 390 px | pass; no horizontal overflow |
| TypeScript | pass |
| Data validator | **0 errors / 25 warnings** |
| Python tests | **86 tests OK** |
| Production build | pass |
| GitHub Pages base path | pass |
| Live verification | pass — deploy commit `451f80d` |

## 6. Remaining uncertainty

1. **850/1,046** artifacts have an official source type tag. The remaining 196 (mostly Met and Rijksmuseum) still use name/description inference.
2. **117** artifacts remain in `other`. They are not forced into a more specific type without evidence.
3. AIC exposes no `culture` field and the imported fields have no country relation for those 400 records. They remain unknown for both filters.
4. **506** artifacts have neither a supported country nor a supported civilization. This is reported as unknown, not filled.
5. Three AIC thumbnails remain neutral placeholders; no image was fabricated.
6. The relation layer is still metadata-based. It is not a reviewed historical-influence graph.
7. The default graph is deliberately smaller (47); the complete 1,046 remains behind “显示全部”.

## 7. Deployment

Live URL: https://tina0116hub.github.io/atlas-of-cultural-connections/

Production build and GitHub Pages deployment are performed from the existing `main` workflow. Final commit `451f80d` was verified live: title `ATLAS｜跨文化文物关系图谱`, default graph **47 artifacts / 118 edges**, country filter **30** values, civilization filter **15** groups, 3 canvases, no browser console errors.
