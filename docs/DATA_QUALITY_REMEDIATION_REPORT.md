# ATLAS Data-Quality Remediation Report

**Date:** 2026-12-13  
**Scope:** full-catalogue audit, image repair, Met source fields, taxonomy, quality gate, limited official expansion, relation cleanup.

## 1. Executive result

| Metric | Value |
|---|---:|
| Records audited | **1,196** |
| Original 1,046 cohort preserved | **1,046** (all in audit CSV) |
| New official Met records | **150** |
| Main quality-gated display | **741** |
| Archive / non-display | **455** |
| Local thumbnails | **1,196 / 1,196** real WebP files |
| Official description available | **592 / 1,196** |
| Official description in main display | **285 / 741** |
| Source classification present | **1,115 / 1,196** |
| Source URL present | **1,196 / 1,196** |
| Duplicate accession groups | **0** |
| Generated relation edges | **4,365** |
| Default focused graph | **47 artifacts / 54 edges** |

The main graph is deliberately quality-gated, not a dump of the archive.

## 2. Audit artifacts

- [Full 1,196-row audit](audit/ATLAS_full_audit.csv) — every row has cohort, official fields, image status, URL status, description status, quality status and exclusion reason.
- [Audit summary](audit/ATLAS_full_audit_summary.json).
- [Image repairs](audit/image_repairs.csv).

The audit distinguishes:

- source-record absence (e.g. no Culture field);
- failed or blocked HTTP verification (Met 403/429);
- local program errors that were fixed (placeholder filenames, URL encoding, missing derivatives);
- unsupported inference (left null).

## 3. Image repair

- **All 1,196 artifacts now have a real local 220 px WebP thumbnail.**
- **52 previously placeholder/short local images** were repaired from their official image URLs.
- **150 new Met images** were downloaded and converted.
- No high-resolution image is packaged in the repository.

Specific records:

| Record | Before | After |
|---|---|---|
| Collar, Met 125390, C.I.40.56.1a–c | ATLAS placeholder | real Met image; URL `%E2%80%93` corrected |
| Earring, One of a Pair, Met 444693, 91.1.1164 | ATLAS placeholder | real Met image; space in filename encoded |
| 50 other short/placeholder local derivatives | placeholder | real local images |

The image audit does not claim visual subject matching beyond the official record/image URL pairing. It verifies that the URL belongs to the same official object record and that the local file is non-placeholder.

## 4. Met fields and descriptions

All 184 pre-existing Met records were refreshed from the object endpoint (not the retired search endpoint), plus 150 new records.

The structured field is:

```json
"taxonomy": {
  "source_culture": "...",
  "source_geography": "...",
  "source_period": "...",
  "source_classification": "...",
  "country_region": "...",
  "civilization": "...",
  "classification_source": "...",
  "official_description": "...",
  "description_source_record_index": 0
}
```

- `source_culture` is the museum Culture field verbatim.
- `source_geography` is Geography Type/Country/Region/City/State concatenated verbatim.
- `source_period` is Met Period/Dynasty/Reign where provided.
- `source_classification` is the museum classification.
- `country_region` is a supported country/place, never derived from Culture.
- `civilization` is a traceable core-region key or null.
- `classification_source` records the API and, where applicable, the core-region rule.

### Collar

- Met Object ID **125390**
- Accession **C.I.40.56.1a–c**
- Source Culture: **China**
- Source Geography: null (Met does not provide one)
- Country/region: **null** (Culture China is not copied into country)
- Core region: **East Asia** via source Culture rule
- Source classification: **Accessory-Neckwear**
- UI type: **服饰 (clothing accessory)**; function: **人体装饰**
- Image: restored from `images.metmuseum.org/.../CI40.56.1a%E2%80%93c.jpg`
- Official description: **null in the Met object API**; UI shows “暂无馆方介绍”.

### Earring, One of a Pair

- Met Object ID **444693**
- Accession **91.1.1164**
- Source Culture: **null**
- Source Geography: **“Attributed to, present-day Uzbekistan, Bukhara”**
- Country/region: **Uzbekistan**
- Core region: **Islamic cultural region** via explicit Bukhara/geography rule
- Source classification: **Jewelry**
- UI type: **首饰与人体装饰**; function: **人体装饰**
- Image: restored from `.../91_1_1152%2091_1_1164.jpg`
- Official description: **null in the Met object API** (`objectDescription: null`). The live Met object page returned 429 to automated text requests; no overview text was fabricated. The UI shows “暂无馆方介绍”.

This is an unresolved source-access limitation, not a code omission. The image and object fields are present.

## 5. Core regions

The main display has **six core groups plus an explicitly unknown AIC group**:

| Core region | Main artifacts |
|---|---:|
| Islamic cultural region | **81** |
| East Asia | **65** |
| Africa | **45** |
| Classical & medieval Europe | **47** |
| South Asia | **61** |
| Indigenous Americas | **42** |
| **Core total** | **341** |
| Country/place-only AIC, civilization unknown | **400** |
| **Main total** | **741** |

AIC does not expose a Culture field. Its records are **not assigned a civilization**; those with a source place remain in the main display as country/place records with civilization unknown. No country name was promoted to civilization for AIC.

## 6. Quality gate and excluded records

Main display admission requires:

- official source record and URL;
- real local image;
- official/source classification;
- accession;
- supported core region, or AIC source geography.

Excluded: **455** records.

| Exclusion reason | Count |
|---|---:|
| No supported core region or AIC source geography | 374 |
| Official classification missing | 81 |
| Missing image | 0 |
| Missing URL | 0 |
| Missing accession | 0 |

Every excluded record has its reason in `ATLAS_full_audit.csv`.

## 7. Source distribution

### Archive (1,196)

| Museum | Count |
|---|---:|
| Art Institute of Chicago | 400 |
| Cleveland Museum of Art | 450 |
| The Metropolitan Museum of Art | 334 |
| Rijksmuseum | 12 |

### Main display (741)

| Museum | Count |
|---|---:|
| Art Institute of Chicago | 400 |
| The Metropolitan Museum of Art | 198 |
| Cleveland Museum of Art | 143 |

The 150 new Met objects are selected from the official Met Open Access CSV and object endpoint, with public-domain images and source fields. They add African, European, Americas and other samples. Rijksmuseum’s 12 records remain archived because they lack a supported source classification/core region.

## 8. Country and civilization coverage

- Country/region taxonomy coverage in archive: **633 / 1,196**.
- Main display with a supported country/region: **550 / 741**; **191** have a source place but no country filter value.
- Country filter values: **31** (city names are kept in `source_geography`, not promoted to country).
- Civilization filter groups: **6**.
- Main records with explicit core region: **341**; main records with civilization unknown: **400** (AIC).
- AIC country-only records are not given a fabricated civilization.

## 9. Classification

- **1,115 / 1,196** records have a source classification tag.
- **81** lack a source classification and are excluded from main.
- Main display classification is therefore **100% source-supported** by the admission gate.
- Types are based on official classification where present; broad material words such as “Ceramic” and “Metalwork” are not treated as object classes by themselves.
- A Cottage in the Woods: official Painting, material **oil on canvas**, function **knowledge**, source Culture Netherlands; it has no supported core region and therefore remains in the archive.

## 10. Descriptions

- **592 / 1,196** records have an official text description from the source API.
- **285 / 741** main records have an official description.
- The detail panel now displays the official text verbatim, with a source label; when absent it displays “暂无馆方介绍”.
- **604** records have no official description in the source. This is source absence, not a program bug.
- No description was invented or rewritten.

## 11. URL and duplicate results

| Check | Result |
|---|---:|
| Source URL present | 1,196 / 1,196 |
| HTTP 200 on HEAD | 839 |
| HTTP 403/429 (blocked) | 334 |
| Unverified | 23 |
| HTTP 404 / invalid | **0** |
| Duplicate accession groups | **0** |
| Duplicate entity IDs | **0** |
| Duplicate source pairs | **0** |

Blocked Met URLs are a rate/WAF response, not evidence that the object URL is invalid. The audit records the exact status.

## 12. Relations

- **SHARED_THEME is disabled and no longer generated.** The broad theme graph was removed because “art”, “ocean” etc. do not establish a meaningful object-to-object relation.
- Theme values remain available as a browse/filter field, but do not create edges.
- Remaining generated kinds:
  - `SAME_CIVILIZATION`
  - `SAME_MUSEUM`
  - `SAME_OBJECT_TYPE`
  - `SAME_FUNCTION`
- Main graph: **741 artifacts / 4,365 generated edges**.
- Default focused graph: **47 artifacts / 54 edges**.
- Same-museum edges are off by default and available through the toggle.
- Relation pair detail now includes accession numbers, so same-title objects (e.g. Bread Plate) are distinguishable.
- No claim of historical transmission or influence is made from a line.

## 13. Verification

| Check | Result |
|---|---|
| TypeScript | pass |
| Data validator | **0 errors / 25 warnings** |
| Python tests | **89 tests OK** |
| Production build | pass |
| Main display | **741 artifacts / 4,365 relations** |
| Default focused view | **47 artifacts / 54 relations** |
| Image placeholders | **0** |
| Browser console errors | none |

## 14. Remaining limitations

1. AIC exposes no Culture; 400 AIC records are main-display country/place records with civilization **unknown**, not fabricated.
2. Rijksmuseum 12 records have no supported source classification/core region and are archived.
3. **81** records lack a source classification; they are archived.
4. **604** records lack an official description; the UI states this explicitly.
5. Earring 444693 has no overview in the Met object API; the official page returned 429 to automated requests. No text was invented.
6. **334** URL checks were blocked by museum rate/WAF responses; **23** remained unverified. There were **0 invalid/404** results.
7. The 150 new Met objects are a balanced-region supplement, not a complete Met download.

## 15. Deployment

- Live URL: https://tina0116hub.github.io/atlas-of-cultural-connections/
- Deployed commit: **`5fa6232`**
- Live verification: **741 artifacts / 4,365 relations**, default **47 / 54**, country filter **31**, civilization filter **6**, no console errors.
