# ATLAS — Single-File Review Package for GPT

**Purpose:** one self-contained file containing the remediation report, the complete per-record audit, all exclusion reasons, the image-repair ledger, and deployment facts.

**Live URL:** https://tina0116hub.github.io/atlas-of-cultural-connections/  
**Production commit:** `5fa6232`  
**Remediation report commit:** `16f89ef`  
**Audit date:** 2026-12-13

> The table in Appendix A contains all 1,196 records. Appendix B contains the image-repair ledger (189 write operations). Appendix C contains all 455 records excluded from the main display, with reasons.

---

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


---

## Appendix A — Complete per-record audit (1,196 rows)

Compact columns: cohort, id, name, museum, accession, source classification, source culture, source geography, country, civilization, image status, official description status, quality display, exclusion reason, source URL/status.

| cohort | id | name | museum | accession | classification | source culture | source geography | country | civilization | image | description | quality | exclusion reason | source URL | URL status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| original-1046 | object:cle-108857 | Royal Carpet with Silk and Metal Thread | org:cleveland-museum-of-art | 91.1.884 | Carpet | Iran, Isfahan, Safavid period (1501-1722) |  |  | islamic | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/108857 | ok |
| original-1046 | object:cle-117940 | Cranes and Serpents | org:cleveland-museum-of-art | 91.1.884 | Sculpture | China, reportedly from Hunan province, Changsha, Warring States period (475–221 BCE), State of Chu (c. 1046–223 BCE) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/117940 | ok |
| original-1046 | object:cle-123985 | The Wade Cup with Animated Script | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Iran, Seljuq period of Iran (1037–1194) |  |  | islamic | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/123985 | ok |
| original-1046 | object:cle-126088 | Feline Incense Burner | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Iran, Khurasan, Seljuq period of Iran (1037–1194) |  |  | islamic | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/126088 | ok |
| original-1046 | object:cle-128067 | Buddha of the Future (Miroku Bosatsu) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Japan, Asuka period (538–710) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/128067 | ok |
| original-1046 | object:cle-128300 | Luster Dish with Seated Prince | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Iran, Kashan, Seljuq period of Iran (1037–1194) |  |  | islamic | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/128300 | ok |
| original-1046 | object:cle-130133 | Head of Amenhotep III Wearing the Blue Crown | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Egypt, New Kingdom (1540–1069 BCE), Dynasty 18, reign of Amenhotep III (1390–1352 BCE) |  |  | africa | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/130133 | ok |
| original-1046 | object:cle-130939 | Amulet in the Form of a Seated Figure with Bovine Head | org:cleveland-museum-of-art | 91.1.884 | Jade | Northeast China, Neolithic period, probably Hongshan culture (4700–2920 BCE) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/130939 | ok |
| original-1046 | object:cle-144280 | Apis Bull | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Egypt, Greco-Roman period (332 BCE–395 CE), Ptolemaic dynasty (305–30 BCE) |  |  | europe-classical-medieval | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/144280 | ok |
| original-1046 | object:cle-144301 | Repository for the Great Perfection of Wisdom Sutra and Eleven Volumes of the Great Perfection of Wisdom Sutra | org:cleveland-museum-of-art | 91.1.884 | Lacquer | Japan, Heian period (794–1185) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/144301 | ok |
| original-1046 | object:cle-145942 | Gateway Bracket | org:cleveland-museum-of-art | 91.1.884 | Sculpture | India, Mathura, Kushan period |  |  | south-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/145942 | ok |
| original-1046 | object:cle-147084 | Virupa | org:cleveland-museum-of-art | 91.1.884 | Sculpture | China, Ming dynasty (1368-1644), Yongle reign (1403-1424) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/147084 | ok |
| original-1046 | object:cle-149101 | Corner Railing Pillar with Drinking Scenes, Yakshis, and Musicians | org:cleveland-museum-of-art | 91.1.884 | Sculpture | India, Mathura, Kushan period |  |  | south-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/149101 | ok |
| original-1046 | object:cle-150993 | Double-Faced Crossbar from a Railing | org:cleveland-museum-of-art | 91.1.884 | Sculpture | India, Madhya Pradesh, Bharhut, Shunga period |  |  | south-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/150993 | ok |
| original-1046 | object:cle-151077 | Dog | org:cleveland-museum-of-art | 91.1.884 | Sculpture | China, Eastern Han dynasty (25–220 CE) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/151077 | ok |
| original-1046 | object:cle-152258 | Two Textile Fragment with Fanged Heads | org:cleveland-museum-of-art | 91.1.884 | Textile | Peru, South Coast, Ica Valley, Chavín style |  |  | americas | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/152258 | ok |
| original-1046 | object:cle-154710 | Bell (Lai Zhong) | org:cleveland-museum-of-art | 91.1.884 | Metalwork | China, Shaanxi province, Meixian, Western Zhou dynasty (c. 1046–771 BCE) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/154710 | ok |
| original-1046 | object:cle-156536 | Ibex Standard Finial | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Iran, Luristan |  |  | islamic | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/156536 | ok |
| original-1046 | object:cle-387502 | Architectural Vessel | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Central Andes (Peru), Recuay people |  |  | americas | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/387502 | ok |
| original-1046 | object:cle-455557 | India | org:cleveland-museum-of-art | 91.1.884 | Bound Volume | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://openaccess-api.clevelandart.org/api/artworks/455557 | ok |
| original-1046 | object:cle-94136 | Paint Box of Vizier Amenemope | org:cleveland-museum-of-art | 91.1.884 | Tools and Equipment | Egypt, New Kingdom (1540–1069 BCE), Dynasty 18, reign of Amenhotep II (1425–1400 BCE) |  |  | africa | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/94136 | ok |
| original-1046 | object:cle-94676 | Seated Amitayus Buddha | org:cleveland-museum-of-art | 91.1.884 | Sculpture | China, Northern Qi dynasty (550–577) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/94676 | ok |
| original-1046 | object:met-1000 | Bread Plate | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/1000 | blocked |
| original-1046 | object:met-1001 | Bread Plate | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/1001 | blocked |
| original-1046 | object:met-1002 | Bread Plate | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/1002 | blocked |
| original-1046 | object:met-1003 | Bread Plate | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/1003 | blocked |
| original-1046 | object:met-1004 | Bread Plate | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/1004 | blocked |
| original-1046 | object:met-1005 | Bread Plate | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/1005 | blocked |
| original-1046 | object:met-1006 | Bread Plate | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/1006 | blocked |
| original-1046 | object:met-1007 | Bread Plate | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/1007 | blocked |
| original-1046 | object:met-1008 | Bread Plate | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/1008 | blocked |
| original-1046 | object:met-1035 | Bulb Pot | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/1035 | blocked |
| original-1046 | object:met-104368 | Robe | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese |  |  | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/104368 | blocked |
| original-1046 | object:met-105347 | Armor with Archery Equipment and Box | org:metropolitan-museum-of-art | 91.1.884 | Armor for Man | Chinese | Country of Origin, China | China | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/105347 | blocked |
| original-1046 | object:met-106363 | Afternoon dress | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese |  |  | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/106363 | blocked |
| original-1046 | object:met-106957 | Robe | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese |  |  | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/106957 | blocked |
| original-1046 | object:met-109742 | Shawl | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese |  |  | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/109742 | blocked |
| original-1046 | object:met-116529 | Sunbonnet | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/116529 | blocked |
| original-1046 | object:met-1171 | Candlestand | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/1171 | blocked |
| original-1046 | object:met-117564 | Veil | org:metropolitan-museum-of-art | 91.1.884 |  | probably Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/117564 | blocked |
| original-1046 | object:met-123034 | Shawl | org:metropolitan-museum-of-art | 91.1.884 | Outerwear-Womenswear | India |  |  | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/123034 | blocked |
| original-1046 | object:met-123048 | Shawl | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/123048 | blocked |
| original-1046 | object:met-123076 | Shawl | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/123076 | blocked |
| original-1046 | object:met-123098 | Shawl | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/123098 | blocked |
| original-1046 | object:met-123220 | Shawl | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/123220 | blocked |
| original-1046 | object:met-123905 | Shawl | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/123905 | blocked |
| original-1046 | object:met-124296 | Earrings | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/124296 | blocked |
| original-1046 | object:met-124880 | Jewelry set | org:metropolitan-museum-of-art | 91.1.884 | Accessory-Jewelry | China (Miao-Geyi) |  |  | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/124880 | blocked |
| original-1046 | object:met-124881 | Jewelry set | org:metropolitan-museum-of-art | 91.1.884 | Accessory-Jewelry | China (Miao-Gejia) |  |  | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/124881 | blocked |
| original-1046 | object:met-124882 | Jewelry set | org:metropolitan-museum-of-art | 91.1.884 | Accessory-Jewelry | China (Miao-Juigan) |  |  | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/124882 | blocked |
| original-1046 | object:met-124883 | Bracelet | org:metropolitan-museum-of-art | 91.1.884 | Accessory-Jewelry | China (Miao-Wuya) |  |  | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/124883 | blocked |
| original-1046 | object:met-125390 | Collar | org:metropolitan-museum-of-art | 91.1.884 | Accessory-Neckwear | China |  |  | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/125390 | blocked |
| original-1046 | object:met-126455 | Sari | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Womenswear | India |  |  | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/126455 | blocked |
| original-1046 | object:met-126656 | Coat | org:metropolitan-museum-of-art | 91.1.884 | Outerwear |  | Made in, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/126656 | blocked |
| original-1046 | object:met-126673 | Pin (ttipqui) | org:metropolitan-museum-of-art | 91.1.884 | Metal-Ornaments | Peruvian | Peru | Peru | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/126673 | blocked |
| original-1046 | object:met-126722 | Dress | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Womenswear | Tibet |  |  | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/126722 | blocked |
| original-1046 | object:met-126754 | Robe | org:metropolitan-museum-of-art | 91.1.884 | Main dress | Tibet |  |  | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/126754 | blocked |
| original-1046 | object:met-126756 | Wedding robe | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Womenswear | Tibet |  |  | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/126756 | blocked |
| original-1046 | object:met-126842 | Ensemble | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Menswear |  | From, Uzbekistan, Bukhara | Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/126842 | blocked |
| original-1046 | object:met-126846 | Robe | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Menswear |  | Made in, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/126846 | blocked |
| original-1046 | object:met-126893 | Wedding shawl | org:metropolitan-museum-of-art | 91.1.884 | Outerwear | India |  |  | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/126893 | blocked |
| original-1046 | object:met-126982 | Robe | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Womenswear |  | Made in, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/126982 | blocked |
| original-1046 | object:met-127021 | Child's Waistcoat | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Childrenswear |  | Made in, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/127021 | blocked |
| original-1046 | object:met-127074 | Shawl | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/127074 | blocked |
| original-1046 | object:met-127126 | Chudar | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Menswear | India |  |  | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/127126 | blocked |
| original-1046 | object:met-127201 | Shawl | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/127201 | blocked |
| original-1046 | object:met-127219 | Trousers | org:metropolitan-museum-of-art | 91.1.884 | Main dress | India |  |  | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/127219 | blocked |
| original-1046 | object:met-127220 | Coat | org:metropolitan-museum-of-art | 91.1.884 | Outerwear-Menswear |  | Made in, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/127220 | blocked |
| original-1046 | object:met-127511 | Man's Robe | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Menswear |  | Made in, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/127511 | blocked |
| original-1046 | object:met-127540 | Sari | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Womenswear | India |  |  | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/127540 | blocked |
| original-1046 | object:met-127542 | Coat | org:metropolitan-museum-of-art | 91.1.884 | Outerwear-Menswear | India |  |  | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/127542 | blocked |
| original-1046 | object:met-127633 | Button | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese |  |  | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/127633 | blocked |
| original-1046 | object:met-13965 | Knotted Rug | org:metropolitan-museum-of-art | 91.1.884 |  | Caucasian | Made in, Iran, Caucasus, Shirvan | Iran | islamic | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/13965 | blocked |
| original-1046 | object:met-13974 | Knotted Rug | org:metropolitan-museum-of-art | 91.1.884 |  | Persian | Made in, Iran, Jushagan | Iran | islamic | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/13974 | blocked |
| original-1046 | object:met-141476 | Necklace | org:metropolitan-museum-of-art | 91.1.884 |  | Indian (Naga) |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141476 | blocked |
| original-1046 | object:met-141478 | Jewelry set | org:metropolitan-museum-of-art | 91.1.884 |  | Indian (Naga-Angami) |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141478 | blocked |
| original-1046 | object:met-141483 | Jewelry set | org:metropolitan-museum-of-art | 91.1.884 |  | Indian (Naga) |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141483 | blocked |
| original-1046 | object:met-141484 | Jewelry set | org:metropolitan-museum-of-art | 91.1.884 |  | Indian (Naga) |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141484 | blocked |
| original-1046 | object:met-141487 | Bracelet | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141487 | blocked |
| original-1046 | object:met-141494 | Jewelry set | org:metropolitan-museum-of-art | 91.1.884 |  | Indian (Naga) |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141494 | blocked |
| original-1046 | object:met-141495 | Headdress | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141495 | blocked |
| original-1046 | object:met-141553 | Necklace | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141553 | blocked |
| original-1046 | object:met-141570 | Bracelet | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141570 | blocked |
| original-1046 | object:met-141576 | Necklace | org:metropolitan-museum-of-art | 91.1.884 |  | Indian |  |  | south-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141576 | blocked |
| original-1046 | object:met-141731 | Ring | org:metropolitan-museum-of-art | 91.1.884 |  | Egyptian |  |  | africa | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141731 | blocked |
| original-1046 | object:met-141762 | Ear ornaments | org:metropolitan-museum-of-art | 91.1.884 |  | Indigenous American (Peruvian) |  |  | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/141762 | blocked |
| original-1046 | object:met-15927 | Teacup | org:metropolitan-museum-of-art | 91.1.884 |  | American | Made in, United States, Mid-Atlantic, New York, Brooklyn | United States |  | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/15927 | blocked |
| original-1046 | object:met-17691 | Cloth | org:metropolitan-museum-of-art | 91.1.884 |  | Guatemalan | Made in, Guatemala | Guatemala | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/17691 | blocked |
| original-1046 | object:met-17692 | Cloth | org:metropolitan-museum-of-art | 91.1.884 |  | Guatemalan | Made in, Guatemala | Guatemala | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/17692 | blocked |
| original-1046 | object:met-17693 | Cloth | org:metropolitan-museum-of-art | 91.1.884 |  | Guatemalan | Made in, Guatemala | Guatemala | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/17693 | blocked |
| original-1046 | object:met-17695 | Cloth | org:metropolitan-museum-of-art | 91.1.884 |  | Guatemalan | Made in, Guatemala | Guatemala | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/17695 | blocked |
| original-1046 | object:met-17704 | Belt fragment | org:metropolitan-museum-of-art | 91.1.884 |  | Peruvian | Made in, Peru | Peru | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/17704 | blocked |
| original-1046 | object:met-202998 | High priest | org:metropolitan-museum-of-art | 91.1.884 |  | probably Ecuadoran, Quito | Formerly considered made in, Peru | Peru | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/202998 | blocked |
| original-1046 | object:met-204272 | Kneeling woman with a bowl (from a nativity) | org:metropolitan-museum-of-art | 91.1.884 |  | Guatemalan | (none assigned), Guatemala | Guatemala | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/204272 | blocked |
| original-1046 | object:met-204273 | Kneeling woman with a basket (from a nativity) | org:metropolitan-museum-of-art | 91.1.884 |  | Guatemalan | (none assigned), Guatemala | Guatemala | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/204273 | blocked |
| original-1046 | object:met-204274 | Standing woman with a bowl on a plate from a nativity | org:metropolitan-museum-of-art | 91.1.884 |  | Guatemalan | (none assigned), Guatemala | Guatemala | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/204274 | blocked |
| original-1046 | object:met-204275 | Standing youth with dove | org:metropolitan-museum-of-art | 91.1.884 |  | Guatemalan | (none assigned), Guatemala | Guatemala | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/204275 | blocked |
| original-1046 | object:met-204277 | Angel hanging from a hook | org:metropolitan-museum-of-art | 91.1.884 |  | probably Ecuadoran, Quito | Formerly considered made in, Peru | Peru | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/204277 | blocked |
| original-1046 | object:met-204278 | Angel hanging from a hook | org:metropolitan-museum-of-art | 91.1.884 |  | probably Ecuadoran, Quito | Formerly considered made in, Peru | Peru | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/204278 | blocked |
| original-1046 | object:met-204279 | Angel hanging from a hook | org:metropolitan-museum-of-art | 91.1.884 |  | probably Ecuadoran, Quito | Formerly considered made in, Peru | Peru | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/204279 | blocked |
| original-1046 | object:met-204280 | Angel hanging from a hook | org:metropolitan-museum-of-art | 91.1.884 |  | probably Ecuadoran, Quito | Formerly considered made in, Peru | Peru | americas | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/204280 | blocked |
| original-1046 | object:met-22011 | Shirt of Mail and Plate | org:metropolitan-museum-of-art | 91.1.884 | Armor for Man | Iranian or Turkish | Country of Origin, Turkey | Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22011 | blocked |
| original-1046 | object:met-22015 | Turban Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Iranian | Country of Origin, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22015 | blocked |
| original-1046 | object:met-23017 | Kris with Sheath, the hilt representing Batara Bayu | org:metropolitan-museum-of-art | 91.1.884 | Krisses | Balinese | Country of Origin, Indonesia, Bali | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/23017 | blocked |
| original-1046 | object:met-23335 | Shaffron (Horse's Head Defense) | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Shaffrons | Iranian | Country of Origin, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/23335 | blocked |
| original-1046 | object:met-23378 | Kris with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Krisses | Balinese | Country of Origin, Indonesia, Bali | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/23378 | blocked |
| original-1046 | object:met-239937 | Glass krateriskos (unguent jar) | org:metropolitan-museum-of-art | 91.1.884 | Glass | Egyptian or Cypriot |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/239937 | blocked |
| original-1046 | object:met-241305 | Terracotta model of a ship | org:metropolitan-museum-of-art | 91.1.884 | Terracottas | Cypriot |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/241305 | blocked |
| original-1046 | object:met-241307 | Terracotta model of a ship | org:metropolitan-museum-of-art | 91.1.884 | Terracottas | Cypriot |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/241307 | blocked |
| original-1046 | object:met-24182 | Cuirass | org:metropolitan-museum-of-art | 91.1.884 | Armor Parts-Cuirasses | Iranian | Country of Origin, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24182 | blocked |
| original-1046 | object:met-24256 | Shaffron (Horse's Head Defense) | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Shaffrons | probably Iranian | Country of Origin, probably Iran | probably Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24256 | blocked |
| original-1046 | object:met-24312 | Kris | org:metropolitan-museum-of-art | 91.1.884 | Krisses | Balinese | Country of Origin, Indonesia, Bali | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/24312 | blocked |
| original-1046 | object:met-24313 | Kris and Sheath | org:metropolitan-museum-of-art | 91.1.884 | Krisses | Javanese or Sumatran (Banten Sultanate) | Country of Origin, Indonesia, Java | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/24313 | blocked |
| original-1046 | object:met-24315 | Kris Stand | org:metropolitan-museum-of-art | 91.1.884 | Kris Stand | Balinese | Country of Origin, Indonesia, Bali | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/24315 | blocked |
| original-1046 | object:met-24467 | Spear Head | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Iranian | Country of Origin, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24467 | blocked |
| original-1046 | object:met-25007 | Dagger (Kard) | org:metropolitan-museum-of-art | 91.1.884 | Knives | Iranian | Country of Origin, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/25007 | blocked |
| original-1046 | object:met-25031 | Helmet (Khula Khud) | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Iranian | Country of Origin, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/25031 | blocked |
| original-1046 | object:met-25032 | Dagger (Jambiya) | org:metropolitan-museum-of-art | 91.1.884 | Daggers | Iranian | Country of Origin, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/25032 | blocked |
| original-1046 | object:met-25377 | Turban Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Iranian | Country of Origin, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/25377 | blocked |
| original-1046 | object:met-25380 | Turban Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Iranian | Country of Origin, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/25380 | blocked |
| original-1046 | object:met-26603 | Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | possibly Iranian or Central Asian | Country of Origin, possibly Iran | possibly Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/26603 | blocked |
| original-1046 | object:met-26824 | Shield (peurise tuju bintang "seven star shield") | org:metropolitan-museum-of-art | 91.1.884 | Shields | Sumatran, Sultanate of Aceh | Country of Origin, Indonesia, Sumatra | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/26824 | blocked |
| original-1046 | object:met-27387 | Kris with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Krisses | Sumatran, Acheen | Country of Origin, Indonesia, Sumatra, Aceh | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/27387 | blocked |
| original-1046 | object:met-27623 | Eared Dagger | org:metropolitan-museum-of-art | 91.1.884 | Daggers | Iranian, Lorestan | Country of Origin, Iran, Lorestan | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/27623 | blocked |
| original-1046 | object:met-27625 | Cuirass (Chair-a'ina) | org:metropolitan-museum-of-art | 91.1.884 | Armor Parts-Cuirasses | Iranian | Country of Origin, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/27625 | blocked |
| original-1046 | object:met-30640 | Spear | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Javanese | Country of Origin, Indonesia, Java | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30640 | blocked |
| original-1046 | object:met-30642 | Two Pronged Spear (Bident) | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Javanese | Country of Origin, Indonesia, Java | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30642 | blocked |
| original-1046 | object:met-30644 | Spear with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Balinese | Country of Origin, Indonesia, Bali | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30644 | blocked |
| original-1046 | object:met-30645 | Spear with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Balinese | Country of Origin, Indonesia, Bali | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30645 | blocked |
| original-1046 | object:met-30656 | Spear | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Javanese | Country of Origin, Indonesia, Java | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30656 | blocked |
| original-1046 | object:met-30657 | Spear | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Indonesian | Country of Origin, Indonesia, Bengkulu, Enggano, Pulau | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30657 | blocked |
| original-1046 | object:met-30658 | Spear | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Indonesian | Country of Origin, Indonesia, Bengkulu, Enggano, Pulau | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30658 | blocked |
| original-1046 | object:met-30672 | Spear with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Sumatran, Acheen | Country of Origin, Indonesia, Sumatra, Aceh | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30672 | blocked |
| original-1046 | object:met-30687 | Spear | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Javanese | Country of Origin, Indonesia, Java | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30687 | blocked |
| original-1046 | object:met-30688 | Spear | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Javanese | Country of Origin, Indonesia, Java | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30688 | blocked |
| original-1046 | object:met-30689 | Spear | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Javanese | Country of Origin, Indonesia, Java | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30689 | blocked |
| original-1046 | object:met-30690 | Spear | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Javanese | Country of Origin, Indonesia, Java | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30690 | blocked |
| original-1046 | object:met-30691 | Spear | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Javanese | Country of Origin, Indonesia, Java | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30691 | blocked |
| original-1046 | object:met-30692 | Spear | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Javanese | Country of Origin, Indonesia, Java | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30692 | blocked |
| original-1046 | object:met-30704 | Spear with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Javanese | Country of Origin, Indonesia, Jawa | Indonesia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30704 | blocked |
| original-1046 | object:met-307481 | Pipe | org:metropolitan-museum-of-art | 91.1.884 | Wood-Implements | Central Province or Massim people | Papua New Guinea, Central or Milne Bay Province | Papua New Guinea |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/307481 | blocked |
| original-1046 | object:met-309900 | Saltcellar with Portuguese Figures | org:metropolitan-museum-of-art | 91.1.884 | Bone/Ivory-Containers | Edo peoples (Bini-Portuguese) | Nigeria, Court of Benin(?) | Nigeria | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/309900 | blocked |
| original-1046 | object:met-311197 | Papahou (treasure box) | org:metropolitan-museum-of-art | 91.1.884 | Wood-Containers | Maori people | Aotearoa New Zealand | Aotearoa New Zealand |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/311197 | blocked |
| original-1046 | object:met-311950 | Krar (mask) | org:metropolitan-museum-of-art | 91.1.884 | Costumes | Torres Strait Islander | Australia, Mabuiag Island, Queensland | Australia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/311950 | blocked |
| original-1046 | object:met-313620 | Treasure Box (Wakahuia) | org:metropolitan-museum-of-art | 91.1.884 | Wood-Containers | Maori people | New Zealand, North Island | New Zealand |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/313620 | blocked |
| original-1046 | object:met-313623 | Waka huia (treasure box) | org:metropolitan-museum-of-art | 91.1.884 | Wood-Containers | Maori people | New Zealand, North Island, Aotearoa | New Zealand |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/313623 | blocked |
| original-1046 | object:met-313626 | Tekoteko (gable figure) | org:metropolitan-museum-of-art | 91.1.884 | Wood-Sculpture | Maori people, Te Arawa | New Zealand, Aotearoa | New Zealand |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/313626 | blocked |
| original-1046 | object:met-313628 | Waka huia (treasure box) | org:metropolitan-museum-of-art | 91.1.884 | Wood-Containers | Maori people | New Zealand, Aotearoa | New Zealand |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/313628 | blocked |
| original-1046 | object:met-313647 | Mere pounamu (hand club) | org:metropolitan-museum-of-art | 91.1.884 | Stone-Implements | Maori people | New Zealand, Aotearoa | New Zealand |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/313647 | blocked |
| original-1046 | object:met-33530 | Bridle, Mane piece and Breast collar | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment | Uzbek, Kokand Khanate | Country of Origin, Uzbekistan, Kokand khanate | Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/33530 | blocked |
| original-1046 | object:met-38954 | Standing Buddha | org:metropolitan-museum-of-art | 91.1.884 | Sculpture | Thailand (Nakhon Pathom Province) |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/38954 | blocked |
| original-1046 | object:met-39980 | Seated Buddha | org:metropolitan-museum-of-art | 91.1.884 | Sculpture | China (Xinjiang Autonomous Region) |  |  | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/39980 | blocked |
| original-1046 | object:met-444408 | Astrolabe of ‘Umar ibn Yusuf ibn ‘Umar ibn ‘Ali ibn Rasul al-Muzaffari | org:metropolitan-museum-of-art | 91.1.884 | Metal |  | Made in, Yemen | Yemen |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/444408 | blocked |
| original-1046 | object:met-444635 | Hair Ornament [or Plait Ornament] | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Attributed to, probably Uzbekistan | probably Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444635 | blocked |
| original-1046 | object:met-444636 | Hair Ornament [or Plait Ornament] | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Attributed to, probably Uzbekistan | probably Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444636 | blocked |
| original-1046 | object:met-444637 | Hair Ornament [or Plait Ornament] | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Attributed to, probably Uzbekistan | probably Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444637 | blocked |
| original-1046 | object:met-444654 | Pendant, One of a Pair | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Attributed to, present-day Uzbekistan | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444654 | blocked |
| original-1046 | object:met-444665 | Ornament | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Made in, present-day Uzbekistan, Bukhara, Samarqand or Khiva | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444665 | blocked |
| original-1046 | object:met-444666 | Pendant, One of a Pair | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Attributed to, present-day Uzbekistan | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444666 | blocked |
| original-1046 | object:met-444680 | Amulet Case, One of a Pair | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Attributed to, present-day Uzbekistan, Samarqand | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444680 | blocked |
| original-1046 | object:met-444682 | Amulet Case, One of a Pair | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Attributed to, present-day Uzbekistan, Samarkand | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444682 | blocked |
| original-1046 | object:met-444683 | Ornament, One of a Pair | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Made in, present-day Uzbekistan, Bukhara or Samarqand | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444683 | blocked |
| original-1046 | object:met-444685 | Earring, One of a Pair | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444685 | blocked |
| original-1046 | object:met-444686 | Earring, One of a Pair | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Attributed to, present-day Uzbekistan | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444686 | blocked |
| original-1046 | object:met-444687 | Earring, One of a Pair | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Attributed to, present-day Uzbekistan | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444687 | blocked |
| original-1046 | object:met-444690 | Head Ornament | org:metropolitan-museum-of-art | 91.1.884 | Metal |  | Made in, present-day Uzbekistan, Samarqand | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444690 | blocked |
| original-1046 | object:met-444693 | Earring, One of a Pair | org:metropolitan-museum-of-art | 91.1.884 | Jewelry |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444693 | blocked |
| original-1046 | object:met-444991 | Hanging | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Embroidered |  | Attributed to, present-day Uzbekistan, Nurata | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/444991 | blocked |
| original-1046 | object:met-445226 | Hanging | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Embroidered |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/445226 | blocked |
| original-1046 | object:met-445235 | Dish | org:metropolitan-museum-of-art | 91.1.884 | Ceramics |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/445235 | blocked |
| original-1046 | object:met-445244 | Cover | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Embroidered |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/445244 | blocked |
| original-1046 | object:met-445278 | Carpet | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Rugs |  | Attributed to, present-day Uzbekistan, probably Samarqand | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/445278 | blocked |
| original-1046 | object:met-445288 | Dish | org:metropolitan-museum-of-art | 91.1.884 | Ceramics |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/445288 | blocked |
| original-1046 | object:met-446536 | Silk Weave | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Woven |  | Attributed to, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/446536 | blocked |
| original-1046 | object:met-446694 | Bowl | org:metropolitan-museum-of-art | 91.1.884 | Ceramics |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/446694 | blocked |
| original-1046 | object:met-446696 | Dish | org:metropolitan-museum-of-art | 91.1.884 | Ceramics |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/446696 | blocked |
| original-1046 | object:met-446968 | Hanging | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Embroidered |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/446968 | blocked |
| original-1046 | object:met-446969 | Textile Fragment | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Embroidered |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/446969 | blocked |
| original-1046 | object:met-446970 | Textile Fragment | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Embroidered |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/446970 | blocked |
| original-1046 | object:met-446973 | Tile | org:metropolitan-museum-of-art | 91.1.884 | Ceramics-Tiles |  | Attributed to, present-day Uzbekistan, Samarqand | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/446973 | blocked |
| original-1046 | object:met-451094 | Silk Curtain | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Woven |  | Probably made in, Spain | Spain |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/451094 | blocked |
| original-1046 | object:met-451470 | Silk Kashan Carpet | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Rugs |  | Made in, Iran, probably Kashan | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/451470 | blocked |
| original-1046 | object:met-451699 | Planispheric Astrolabe | org:metropolitan-museum-of-art | 91.1.884 | Metal |  | Attributed to, Iran, Mashhad | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/451699 | blocked |
| original-1046 | object:met-6388 | Plate | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese for export | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/6388 | blocked |
| original-1046 | object:met-6551 | Platter | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese for export | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/6551 | blocked |
| original-1046 | object:met-81588 | Tea gown | org:metropolitan-museum-of-art | 91.1.884 |  | American |  |  |  | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/81588 | blocked |
| original-1046 | object:met-8262 | Tea Caddy | org:metropolitan-museum-of-art | 91.1.884 |  | British | Made in, England, London | England |  | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/8262 | blocked |
| original-1046 | object:met-8268 | Tea Chest | org:metropolitan-museum-of-art | 91.1.884 |  |  | Made in, England | England |  | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/8268 | blocked |
| original-1046 | object:met-832287 | Crowned Buddha | org:metropolitan-museum-of-art | 91.1.884 | Sculpture | Thailand (Lopburi) |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/832287 | blocked |
| original-1046 | object:met-923639 | Astrolabe | org:metropolitan-museum-of-art | 91.1.884 | Metalwork-Copper alloy | German or Italian |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/923639 | blocked |
| original-1046 | object:rijks-ng-1977-118-w | Porselein en peper uit het VOC-schip Witte Leeuw | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1977-118-W | unverified |
| original-1046 | object:rijks-ng-1978-127-10501-w | Kom uit V.O.C.-schip de 'Witte leeuw' | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1978-127-10501-W | unverified |
| original-1046 | object:rijks-ng-1978-127-10502-w | Schotel uit V.O.C.-schip de 'Witte Leeuw' | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1978-127-10502-W | unverified |
| original-1046 | object:rijks-ng-1978-127-10504-w | Schotel uit V.O.C.-schip de 'Witte Leeuw' | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1978-127-10504-W | unverified |
| original-1046 | object:rijks-ng-1978-127-10751-w | Kom uit V.O.C.-schip de 'Witte Leeuw' | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1978-127-10751-W | unverified |
| original-1046 | object:rijks-ng-1978-127-11003-w | Kom uit V.O.C.-schip de 'Witte Leeuw' | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1978-127-11003-W | unverified |
| original-1046 | object:rijks-ng-1978-127-11004-w | Kom uit V.O.C.-schip de 'Witte Leeuw' | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1978-127-11004-W | unverified |
| original-1046 | object:rijks-ng-1978-127-11078-w | Deksel uit V.O.C.-schip de 'Witte Leeuw' | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1978-127-11078-W | unverified |
| original-1046 | object:rijks-ng-1978-127-11079-w | Deksel uit V.O.C.-schip de 'Witte Leeuw' | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1978-127-11079-W | unverified |
| original-1046 | object:rijks-ng-1978-127-11080-w | Deksel uit V.O.C.-schip de 'Witte Leeuw' | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1978-127-11080-W | unverified |
| original-1046 | object:rijks-ng-1978-127-11084-w | Scherven van kommen en deksels van porselein uit V.O.C.-schip de 'Witte Leeuw' | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1978-127-11084-W | unverified |
| original-1046 | object:rijks-ng-1978-127-23500-w | Bloempot van Chinees steengoed uit het wrak van het  V.O.C.-schip de 'Witte Leeuw' | org:rijksmuseum | 91.1.884 |  | Sint-Helena |  |  |  | real_local | absent | no | official classification missing | NG-1978-127-23500-W | unverified |
| original-1046 | work:cle-123433 | Bahram Gur Arrives at the House of a Merchant, text page (recto), from a Shahnama (Book of Kings) of Firdausi (940–1019 or 1025), known as the Great Mongol Shahnama | org:cleveland-museum-of-art | 91.1.884 | Manuscript | Iran, Tabriz, Ilkhanid period (1256-1353) |  |  | islamic | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/123433 | ok |
| original-1046 | work:cle-136178 | The Flight into Egypt | org:cleveland-museum-of-art | 91.1.884 | Print | Germany, early 16th Century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://openaccess-api.clevelandart.org/api/artworks/136178 | ok |
| original-1046 | work:cle-136311 | Arrival of the "Southern Barbarians" | org:cleveland-museum-of-art | 91.1.884 | Painting | Japan, Momoyama period (1573–1615) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/136311 | ok |
| original-1046 | work:cle-136312 | Arrival of the "Southern Barbarians" | org:cleveland-museum-of-art | 91.1.884 | Painting | Japan, Momoyama period (1573–1615) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/136312 | ok |
| original-1046 | work:cle-136313 | Arrival of the "Southern Barbarians" | org:cleveland-museum-of-art | 91.1.884 | Painting | Japan, Momoyama period (1573–1615) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/136313 | ok |
| original-1046 | work:cle-139454 | Landscape | org:cleveland-museum-of-art | 91.1.884 | Painting | Japan, Muromachi period (1392–1573) |  |  | east-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/139454 | ok |
| original-1046 | work:cle-680648 | View from the Top of the Rock, looking over the native Town, Trichinopoly, India | org:cleveland-museum-of-art | 91.1.884 | Photograph | India |  |  | south-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/680648 | ok |
| original-1046 | work:cle-680650 | Maharaja Ranbir Singh of Jammu and Kashmir with Sons and Courtiers | org:cleveland-museum-of-art | 91.1.884 | Photograph | Northern India, Pahari kingdoms |  |  | south-asia | real_local | official | yes |  | https://openaccess-api.clevelandart.org/api/artworks/680650 | ok |
| original-1046 | work:met-11366 | Self-portrait | org:metropolitan-museum-of-art | 91.1.884 |  | American |  |  |  | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/11366 | blocked |
| original-1046 | work:met-12902 | Harbor Scene | org:metropolitan-museum-of-art | 91.1.884 |  |  | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/12902 | blocked |
| original-1046 | work:met-12928 | Liberty | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/12928 | blocked |
| original-1046 | work:met-12929 | Liberty | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/12929 | blocked |
| original-1046 | work:met-12965 | Pater Patriae | org:metropolitan-museum-of-art | 91.1.884 |  | Chinese, for American market | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/12965 | blocked |
| original-1046 | work:met-12966 | Perry's Victory | org:metropolitan-museum-of-art | 91.1.884 |  |  | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/12966 | blocked |
| original-1046 | work:met-13014 | United States and Macedonian | org:metropolitan-museum-of-art | 91.1.884 |  |  | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/13014 | blocked |
| original-1046 | work:met-13020 | View of the Harbor at Canton | org:metropolitan-museum-of-art | 91.1.884 |  |  | Made in, China | China | east-asia | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/13020 | blocked |
| original-1046 | work:met-15026 | Self-portrait | org:metropolitan-museum-of-art | 91.1.884 |  | American |  |  |  | real_local | absent | no | official classification missing | https://www.metmuseum.org/art/collection/search/15026 | blocked |
| original-1046 | work:met-334004 | Self-Portrait | org:metropolitan-museum-of-art | 91.1.884 | Drawings |  | Country of Origin, Spain | Spain |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/334004 | blocked |
| original-1046 | work:met-446152 | Garden Scene | org:metropolitan-museum-of-art | 91.1.884 | Codices |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/446152 | blocked |
| original-1046 | work:met-446183 | Bustan (Orchard) of Sa'di | org:metropolitan-museum-of-art | 91.1.884 | Codices |  | Attributed to, present-day Uzbekistan, Bukhara | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/446183 | blocked |
| original-1046 | work:met-447043 | Section from the "Qur'an of `Umar Aqta' | org:metropolitan-museum-of-art | 91.1.884 | Codices |  | Attributed to, present-day Uzbekistan, Samarqand | present-day Uzbekistan | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/447043 | blocked |
| original-1046 | work:met-451686 | Page of Calligraphy | org:metropolitan-museum-of-art | 91.1.884 | Codices |  | Attributed to, Turkey | Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/451686 | blocked |
| original-1046 | work:met-452957 | Page of Calligraphy | org:metropolitan-museum-of-art | 91.1.884 | Codices |  | Made in, Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/452957 | blocked |
| original-1046 | work:met-49779 | Calligraphy | org:metropolitan-museum-of-art | 91.1.884 | Calligraphy | China |  |  | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/49779 | blocked |
| original-1046 | object:cle-107189 | Venus and Cupid in a Chariot | org:cleveland-museum-of-art | 91.1.884 | Drawing | Italy, Bologna |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1925.1188 | ok |
| original-1046 | object:cle-153374 | King Bana in his court, from an Usha-Aniruddha | org:cleveland-museum-of-art | 91.1.884 | Painting | Northern India, Pahari kingdoms |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1986.62 | ok |
| original-1046 | object:cle-112308 | Monster Face: Door Ring Holder (Pushou) | org:cleveland-museum-of-art | 91.1.884 | Metalwork | China, Henan province, Northern Dynasties period (386–581 CE) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1930.731 | ok |
| original-1046 | object:cle-97996 | Figure of Britannia | org:cleveland-museum-of-art | 91.1.884 | Ceramic | England, Staffordshire |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1917.626 | ok |
| original-1046 | object:cle-90249 | Mountain Market, Clear with Rising Mist | org:cleveland-museum-of-art | 91.1.884 | Painting | Korea, Joseon dynasty (1392–1910) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/2015.517 | ok |
| original-1046 | object:cle-136482 | Statue of Amenemhat III | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Egypt, Middle Kingdom (2040–1648 BCE), Dynasty 12, reign of Amenemhat III (1860–1814 BCE) |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1960.56 | ok |
| original-1046 | object:cle-132047 | Pendant: Face | org:cleveland-museum-of-art | 91.1.884 | Jewelry | Africa, West Africa, Côte d'Ivoire, possibly Baule-style goldsmith |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1954.602 | ok |
| original-1046 | object:cle-145999 | Portrait of George Pitt, First Baron Rivers | org:cleveland-museum-of-art | 91.1.884 | Painting | England, 18th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1971.2 | ok |
| original-1046 | object:cle-135336 | Berthe Morisot with a Muff | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.34 | ok |
| original-1046 | object:cle-150156 | Tea and Coffee Service | org:cleveland-museum-of-art | 91.1.884 | Silver | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74 | ok |
| original-1046 | object:cle-140001 | Imperial Red Cross Easter Egg | org:cleveland-museum-of-art | 91.1.884 | Miscellaneous | Russia, St. Petersburg |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1963.673 | ok |
| original-1046 | object:cle-142024 | Shell with Seated Noble | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Mexico or Central America, Maya |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1965.550 | ok |
| original-1046 | object:cle-95272 | Gardener's House at Antibes | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1916.1044 | ok |
| original-1046 | object:cle-153619 | Ganesha | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Southern Cambodia or Vietnam |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1987.147 | ok |
| original-1046 | object:cle-119014 | Mirror Case with a Couple Playing Chess | org:cleveland-museum-of-art | 91.1.884 | Ivory | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1940.1200 | ok |
| original-1046 | object:cle-439542 | Buddha of the Future (Miroku Bosatsu) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Japan, Asuka period (538–710) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1950.86.a | ok |
| original-1046 | object:cle-439545 | Halo for Buddha of the Future (Miroku Bosatsu) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Japan, Asuka period (538–710) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1950.86.b | ok |
| original-1046 | object:cle-136291 | Time (from Chateau de Chaumont set) | org:cleveland-museum-of-art | 91.1.884 | Tapestry | France, Lyon(?), early 16th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1960.176.3 | ok |
| original-1046 | object:cle-104769 | Bella Donna Charger | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Italy, Papal States, Deruta |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1923.1096 | ok |
| original-1046 | object:cle-155499 | Memorial head (nsodie) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Ghana, Akan-style sculpture, unknown female ceramicist |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1990.22 | ok |
| original-1046 | object:cle-94979 | Nathaniel Hurd | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1915.534 | ok |
| original-1046 | object:cle-102578 | Portrait of Dora Wheeler | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1921.1239 | ok |
| original-1046 | object:cle-92937 | Stag at Sharkey's | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1922.1133 | ok |
| original-1046 | object:cle-151904 | The Biglin Brothers Turning the Stake | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1927.1984 | ok |
| original-1046 | object:cle-110180 | The Race Track (Death on a Pale Horse) | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1928.8 | ok |
| original-1046 | object:cle-141639 | Twilight in the Wilderness | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1965.233 | ok |
| original-1046 | object:cle-149112 | Church Street El | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1977.43 | ok |
| original-1046 | object:cle-135299 | Adeline Ravoux | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.31 | ok |
| original-1046 | object:cle-93014 | View of Schroon Mountain, Essex County, New York, After a Storm | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1917.1335 | ok |
| original-1046 | object:cle-135382 | The Red Kerchief | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.39 | ok |
| original-1046 | object:cle-128391 | Portrait of a Family Playing Music | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1951.355 | ok |
| original-1046 | object:cle-140161 | A Woman's Work | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1964.160 | ok |
| original-1046 | object:cle-125104 | Frieze of Dancers | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1946.83 | ok |
| original-1046 | object:cle-138464 | Cupid and Psyche | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1962.37 | ok |
| original-1046 | object:cle-127571 | Portrait of a Man, Possibly Girolamo Rosati | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1950.250 | ok |
| original-1046 | object:cle-109245 | Elizabeth Shewell West and Her Son, Raphael | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1927.393 | ok |
| original-1046 | object:cle-160885 | Portrait of Tieleman Roosterman | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1999.173 | ok |
| original-1046 | object:cle-140408 | Peregrine Falcons (Duck Hawks) | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1964.351 | ok |
| original-1046 | object:cle-117032 | The Sacrifice of Isaac | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy, Florence |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1937.577 | ok |
| original-1046 | object:cle-135428 | Hunting near Hartenfels Castle | org:cleveland-museum-of-art | 91.1.884 | Painting | Germany |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.425 | ok |
| original-1046 | object:cle-131819 | A Genoese Lady with Her Child | org:cleveland-museum-of-art | 91.1.884 | Painting | Flanders |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1954.392 | ok |
| original-1046 | object:cle-150389 | The Holy Family on the Steps | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1981.18 | ok |
| original-1046 | object:cle-148758 | The Crucifixion of Saint Andrew | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy, Naples |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1976.2 | ok |
| original-1046 | object:cle-138359 | Wineglass and a Bowl of Fruit | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1962.292 | ok |
| original-1046 | object:cle-137259 | Mme L . . . (Laure Borreau) | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1962.2 | ok |
| original-1046 | object:cle-98268 | George Washington at Princeton | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1917.946 | ok |
| original-1046 | object:cle-122351 | The Burning of the Houses of Lords and Commons, 16 October 1834 | org:cleveland-museum-of-art | 91.1.884 | Painting | England, 19th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1942.647 | ok |
| original-1046 | object:cle-126769 | Fight Between a Tiger and a Buffalo | org:cleveland-museum-of-art | 91.1.884 | Painting | France, late 19th-early 20th Century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1949.186 | ok |
| original-1046 | object:cle-149410 | In the Waves (Dans les Vagues) | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1978.63 | ok |
| original-1046 | object:cle-135661 | Diana and Her Nymphs Departing for the Hunt | org:cleveland-museum-of-art | 91.1.884 | Painting | Flanders |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1959.190 | ok |
| original-1046 | object:cle-135214 | The Troubadour | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.23 | ok |
| original-1046 | object:cle-97155 | Portrait of a Couple | org:cleveland-museum-of-art | 91.1.884 | Painting | Northern Italy, late 16th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1916.793 | ok |
| original-1046 | object:cle-134072 | Sunny Autumn Day | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1956.578 | ok |
| original-1046 | object:cle-125249 | The Large Plane Trees (Road Menders at Saint-Rémy) | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1947.209 | ok |
| original-1046 | object:cle-124089 | Portrait of a Woman | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1944.90 | ok |
| original-1046 | object:cle-136510 | Water Lilies (Agapanthus) | org:cleveland-museum-of-art | 91.1.884 | Painting | France, late 19th century-early 20th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1960.81 | ok |
| original-1046 | object:cle-155783 | The Power of Music | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1991.110 | ok |
| original-1046 | object:cle-136911 | View of Florence | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1961.39 | ok |
| original-1046 | object:cle-147017 | Branch Hill Pond, Hampstead | org:cleveland-museum-of-art | 91.1.884 | Painting | England, 19th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1972.48 | ok |
| original-1046 | object:cle-143602 | Low Waterfall in a Wooded Landscape with a Dead Beech Tree | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1967.63 | ok |
| original-1046 | object:cle-135539 | Mourner from the Tomb of Philip the Bold, Duke of Burgundy (1364–1404) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Netherlands, active Dijon, 15th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.67 | ok |
| original-1046 | object:cle-149768 | Saint John the Baptist in a Landscape | org:cleveland-museum-of-art | 91.1.884 | Painting | Flanders, Bruges |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1979.80 | ok |
| original-1046 | object:cle-156112 | Tea Table | org:cleveland-museum-of-art | 91.1.884 | Furniture and woodwork | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1991.45 | ok |
| original-1046 | object:cle-111811 | Nataraja, Shiva as the Lord of Dance | org:cleveland-museum-of-art | 91.1.884 | Sculpture | South India, Tamil Nadu, Chola period (900–1200s) |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1930.331 | ok |
| original-1046 | object:cle-149665 | Ruin by the Sea | org:cleveland-museum-of-art | 91.1.884 | Painting | Switzerland |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1979.57 | ok |
| original-1046 | object:cle-155665 | Red-Figure Calyx-Krater (Mixing Vessel): Medea in Chariot (A); Telephos with Baby Orestes (B) | org:cleveland-museum-of-art | 91.1.884 | Ceramic | South Italian, Lucanian |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1991.1 | ok |
| original-1046 | object:cle-122338 | The Annunciation | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands, Leuven, 15th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1942.635 | ok |
| original-1046 | object:cle-171296 | Vale of Kashmir | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2014.12 | ok |
| original-1046 | object:cle-148753 | Violette Heymann | org:cleveland-museum-of-art | 91.1.884 | Drawing | France, early 20th Century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1926.1976 | ok |
| original-1046 | object:cle-106841 | Table Fountain | org:cleveland-museum-of-art | 91.1.884 | Metalwork | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1924.859 | ok |
| original-1046 | object:cle-135920 | Saint Lawrence | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Germany, Würzburg, 16th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1959.42 | ok |
| original-1046 | object:cle-147938 | Interior of the Pantheon, Rome | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1974.39 | ok |
| original-1046 | object:cle-128392 | Edge of the Woods Near L'Hermitage, Pontoise | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1951.356 | ok |
| original-1046 | object:cle-128842 | Saint Peter Repentant | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1951.454 | ok |
| original-1046 | object:cle-98823 | Amitabha Triad | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Korea, Joseon dynasty (1392–1910) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1918.501 | ok |
| original-1046 | object:cle-153603 | Portrait of Machtelt Suijs | org:cleveland-museum-of-art | 91.1.884 | Painting | Flanders |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1987.136 | ok |
| original-1046 | object:cle-155860 | The Young Eastern Woman | org:cleveland-museum-of-art | 91.1.884 | Painting | Austria |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1991.163 | ok |
| original-1046 | object:cle-160289 | Portrait of Lisa Colt Curtis | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1998.168 | ok |
| original-1046 | object:cle-135538 | Mourner from the Tomb of Philip the Bold, Duke of Burgundy (1364–1404) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Netherlands, active Dijon, 15th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.66 | ok |
| original-1046 | object:cle-142792 | Wrestlers in a Circus | org:cleveland-museum-of-art | 91.1.884 | Painting | Germany, 20th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1966.49 | ok |
| original-1046 | object:cle-283088 | Icon of the New Testament Trinity | org:cleveland-museum-of-art | 91.1.884 | Painting | Byzantium, Constantinople |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/2016.32 | ok |
| original-1046 | object:cle-145412 | Portrait of Hottō Enmyō Kokushi | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Japan, Kamakura period (1185–1333) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1970.67 | ok |
| original-1046 | object:cle-103366 | Elizabeth Beltzhoover Mason | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1921.428 | ok |
| original-1046 | object:cle-119143 | Mourner from the Tomb of John the Fearless and Margaret of Bavaria | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Spanish, Burgundy, Dijon, 15th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1940.129 | ok |
| original-1046 | object:cle-138885 | Hours of Queen Isabella the Catholic, Queen of Spain | org:cleveland-museum-of-art | 91.1.884 | Bound Volume | Flanders, Bruges and Ghent |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1963.256 | ok |
| original-1046 | object:cle-140078 | La Cervara, the Roman Campagna | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1963.91 | ok |
| original-1046 | object:cle-142560 | Standing Buddha | org:cleveland-museum-of-art | 91.1.884 | Sculpture | India, Kashmir |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1966.30 | ok |
| original-1046 | object:cle-129799 | Backrest of a Litter | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Central Andes, North Coast, Chimú people, late Intermediate period |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1952.233 | ok |
| original-1046 | object:cle-148021 | Eleven-Headed Bodhisattva of Compassion (Avalokiteshvara) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Western Himalayas |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1975.101 | ok |
| original-1046 | object:cle-122349 | Portrait of the Ladies Amabel and Mary Jemima Yorke | org:cleveland-museum-of-art | 91.1.884 | Painting | England, 18th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1942.645 | ok |
| original-1046 | object:cle-119132 | Mourner from the Tomb of Philip the Bold, Duke of Burgundy (1364–1404) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Netherlands, active Dijon, 15th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1940.128 | ok |
| original-1046 | object:cle-98627 | The Age of Bronze | org:cleveland-museum-of-art | 91.1.884 | Sculpture | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1918.328 | ok |
| original-1046 | object:cle-145450 | Interior of a Church | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1971.1 | ok |
| original-1046 | object:cle-149146 | Raft Cup | org:cleveland-museum-of-art | 91.1.884 | Silver | China, Yuan (1271-1368) or early Ming dynasty (1368-1644) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1977.7 | ok |
| original-1046 | object:cle-127239 | Seated Male Carrying Maize | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Central Mexico, Aztec style, 13th-16th century |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1949.555 | ok |
| original-1046 | object:cle-146148 | Basket of Plums | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1971.47 | ok |
| original-1046 | object:cle-113202 | The Holy Family with Saint John the Baptist and Saint Margaret | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1932.227 | ok |
| original-1046 | object:cle-124739 | Mantle | org:cleveland-museum-of-art | 91.1.884 | Textile | Peru, South Coast, Paracas (Cavernas) style |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1946.226 | ok |
| original-1046 | object:cle-172815 | Mount Starr King, Yosemite | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1922.684 | ok |
| original-1046 | object:cle-145407 | Ganesha | org:cleveland-museum-of-art | 91.1.884 | Sculpture | South India, Medieval period, Chola dynasty(10th-13th century) |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1970.62 | ok |
| original-1046 | object:cle-122979 | Saluting Protective Spirit | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Neo-Assyrian (911–609 BCE), Iraq, Nimrud, Northwest Palace, reign of Ashurnasirpal II (883–859 BCE) |  |  | islamic | real_local | official | yes |  | https://clevelandart.org/art/1943.246 | ok |
| original-1046 | object:cle-137198 | Jar with Lion-Head Handles | org:cleveland-museum-of-art | 91.1.884 | Ceramic | China, Jiangxi Province, Jingdezhen, Yuan dynasty (1271–1368) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1962.154 | ok |
| original-1046 | object:cle-145463 | Danaë | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1971.101 | ok |
| original-1046 | object:cle-159234 | Crucifix with Scenes of the Passion | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy, Pisa |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1995.5 | ok |
| original-1046 | object:cle-106088 | Early Morning After a Storm at Sea | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1924.195 | ok |
| original-1046 | object:cle-115405 | The Pigeon Tower at Bellevue | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1936.19 | ok |
| original-1046 | object:cle-135310 | Two Poplars in the Alpilles near Saint-Rémy | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.32 | ok |
| original-1046 | object:cle-152834 | Sideboard | org:cleveland-museum-of-art | 91.1.884 | Furniture and woodwork | America, Pennsylvania, Philadelphia?, 19th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1985.72 | ok |
| original-1046 | object:cle-130130 | Cup with Daoist Figures | org:cleveland-museum-of-art | 91.1.884 | Jade | China, Qing dynasty (1644–1911), Qianlong period (1736–95) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1952.510 | ok |
| original-1046 | object:cle-144743 | A Hare and a Leg of Lamb | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1969.53 | ok |
| original-1046 | object:cle-149041 | Covered Tureen on Stand (Pot-à-oille) | org:cleveland-museum-of-art | 91.1.884 | Silver | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1977.182 | ok |
| original-1046 | object:cle-114974 | Buddha Calling on Earth to Witness | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Northeastern India, Bihar, Tetravan, Pala Period (750-1197) |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1935.146 | ok |
| original-1046 | object:cle-153765 | Commemorative figure (lefem) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Africa, Central Africa, Cameroon, Bangwa Kingdom |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1987.62 | ok |
| original-1046 | object:cle-168322 | Icon of the Mother of God and Infant Christ (Virgin Eleousa) | org:cleveland-museum-of-art | 91.1.884 | Painting | Republic of Venice, Kingdom of Candia, Candia (Heraklion, Crete, Greece) or Byzantine Empire, Constantinople (Istanbul, Turkey) |  |  | islamic | real_local | official | yes |  | https://clevelandart.org/art/2010.154 | ok |
| original-1046 | object:cle-129216 | Front Cover for a Gospel Book of French Cardinal Jean La Balou (1421–1491) | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Italy, Florence |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1952.109 | ok |
| original-1046 | object:cle-136944 | Parshva | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Central India |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1961.419 | ok |
| original-1046 | object:cle-112876 | Portable Altar of Countess Gertrude | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Germany, Lower Saxony?, Romanesque period, 11th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1931.462 | ok |
| original-1046 | object:cle-141644 | Jonah Cast Up | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Anatolia, late Roman-early Christian |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1965.238 | ok |
| original-1046 | object:cle-137298 | Prayer Niche (Mihrab) | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Iran, Isfahan, in the style of the Safavid period (1501–1722) |  |  | islamic | real_local | official | yes |  | https://clevelandart.org/art/1962.23 | ok |
| original-1046 | object:cle-147480 | Ballgame Hip Protector (Yoke) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Mexico, Gulf Coast, Classic Veracruz style (600-1100) |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1973.213 | ok |
| original-1046 | object:cle-147155 | Zaō Gongen | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Japan, Kamakura period (1185–1333) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1973.105 | ok |
| original-1046 | object:cle-135185 | Mount Sainte-Victoire | org:cleveland-museum-of-art | 91.1.884 | Painting | France, late 19th-early 20th Century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.21 | ok |
| original-1046 | object:cle-152017 | Fire-flame Cooking Vessel (Ka'en Doki) | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Japan, Jōmon period (c. 10,500–300 BCE) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1984.68 | ok |
| original-1046 | object:cle-121188 | Romaine Lacaux | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1942.1065 | ok |
| original-1046 | object:cle-123168 | The Call | org:cleveland-museum-of-art | 91.1.884 | Painting | France, late 19th–early 20th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1943.392 | ok |
| original-1046 | object:cle-141935 | Samuel Williams | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1965.474 | ok |
| original-1046 | object:cle-136217 | Christ and the Virgin in the House at Nazareth | org:cleveland-museum-of-art | 91.1.884 | Painting | Spain |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1960.117 | ok |
| original-1046 | object:cle-135420 | Morning Glory with Black | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.42 | ok |
| original-1046 | object:cle-144495 | Buffalo Mask | org:cleveland-museum-of-art | 91.1.884 | Mask | Africa, West Africa, Burkina Faso, possibly Bwa-style maker |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1969.2 | ok |
| original-1046 | object:cle-161427 | Tomb Guardian with Animal Head | org:cleveland-museum-of-art | 91.1.884 | Ceramic | China, probably Shaanxi province, Xi'an, Tang dynasty (618-907) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/2000.118.1 | ok |
| original-1046 | object:cle-114684 | Virgin and Child | org:cleveland-museum-of-art | 91.1.884 | Painting | Flanders, Bruges |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1934.29 | ok |
| original-1046 | object:cle-147519 | Ballgame Palma | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Mexico, Gulf Coast, Classic Veracruz style (600-1100) |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1973.3 | ok |
| original-1046 | object:cle-119326 | Teapot | org:cleveland-museum-of-art | 91.1.884 | Silver | America |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1940.228 | ok |
| original-1046 | object:cle-142298 | Antiochus and Stratonice | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1966.13 | ok |
| original-1046 | object:cle-129300 | George III | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1952.17 | ok |
| original-1046 | object:cle-93992 | Stele with Sakyamuni and Bodhisattvas | org:cleveland-museum-of-art | 91.1.884 | Sculpture | China, Hebei province, Eastern Wei dynasty (534-550) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1914.567 | ok |
| original-1046 | object:cle-145473 | The Kiss of Peace and Justice | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1971.102 | ok |
| original-1046 | object:cle-130360 | Torso of a Kouros | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Greece, Archaic period |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1953.125 | ok |
| original-1046 | object:cle-165154 | Brahma-Shiva | org:cleveland-museum-of-art | 91.1.884 | Sculpture | South India, Tamil Nadu, Chola dynasty, late 10th - early 11th century |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/2007.155 | ok |
| original-1046 | object:cle-125101 | Figural Pendant | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Panama, Darién or Venado Beach region, Openwork style, 5th-8th Century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1946.80 | ok |
| original-1046 | object:cle-93984 | Coffin of Bakenmut | org:cleveland-museum-of-art | 91.1.884 | Funerary Equipment | Egypt, Thebes, Third Intermediate (1069–715 BCE), Dynasties 21–22 |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1914.561 | ok |
| original-1046 | object:cle-149105 | Scenes of Witchcraft: Morning | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1977.37.1 | ok |
| original-1046 | object:cle-149107 | Scenes of Witchcraft: Evening | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1977.37.3 | ok |
| original-1046 | object:cle-108541 | The Holy Family with Mary Magdalen | org:cleveland-museum-of-art | 91.1.884 | Painting | Spain |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1926.247 | ok |
| original-1046 | object:cle-102549 | Virgin and Child Enthroned with Saints Francis and Giovanni Gualberto | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Italy, Florence |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1921.1180 | ok |
| original-1046 | object:cle-108544 | Orpheus | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1926.25 | ok |
| original-1046 | object:cle-137194 | Dish with King Hormizd II or Hormizd III Hunting Lions | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Iran, Sasanian Empire (224–651 CE) |  |  | islamic | real_local | official | yes |  | https://clevelandart.org/art/1962.150 | ok |
| original-1046 | object:cle-125103 | Saint Jerome and the Lion (From the former Church of St. Peter in Erfurt) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Germany, Würzburg, late 15th Century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1946.82 | ok |
| original-1046 | object:cle-149108 | Scenes of Witchcraft: Night | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1977.37.4 | ok |
| original-1046 | object:cle-137319 | Daniel in the Lion's Den | org:cleveland-museum-of-art | 91.1.884 | Sculpture | France, Saint-Aignan-sur-Cher, 12th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1962.247 | ok |
| original-1046 | object:cle-173641 | Rest | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1915.722 | ok |
| original-1046 | object:cle-97165 | Panel from a Cassone: The Race of the Palio in the Streets of Florence | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy, Florence |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1916.801 | ok |
| original-1046 | object:cle-117824 | Plaque | org:cleveland-museum-of-art | 91.1.884 | Jewelry | Peru, North Coast, Chongoyape(?), Chavín style (900-200 BCE) |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1938.431 | ok |
| original-1046 | object:cle-145960 | Terminus, the Device of Erasmus | org:cleveland-museum-of-art | 91.1.884 | Painting | Germany |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1971.166 | ok |
| original-1046 | object:cle-170235 | The Artist's Studio | org:cleveland-museum-of-art | 91.1.884 | Painting | Austria |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2012.41 | ok |
| original-1046 | object:cle-110232 | Sarcophagus | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Italy, Rome, Roman Empire |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1928.856 | ok |
| original-1046 | object:cle-132367 | Virgin and Child Enthroned | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy, Tuscany |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1954.834 | ok |
| original-1046 | object:cle-130391 | Spring Flowers | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1953.155 | ok |
| original-1046 | object:cle-146416 | Noah: The Eve of the Deluge | org:cleveland-museum-of-art | 91.1.884 | Painting | England, 19th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1972.119 | ok |
| original-1046 | object:cle-130457 | Under the Trees (from "The Public Gardens") | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1953.212 | ok |
| original-1046 | object:cle-135007 | Wine Cup with Children at Play | org:cleveland-museum-of-art | 91.1.884 | Ceramic | China, Jiangxi province, Jingdezhen, Ming dynasty (1368-1644), Chenghua mark and period (1465-1487) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1957.61 | ok |
| original-1046 | object:cle-147010 | Standing Buddha | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Pakistan, Gandhara, Kushan period |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1972.43 | ok |
| original-1046 | object:cle-136680 | Saint Jerome | org:cleveland-museum-of-art | 91.1.884 | Painting | Spain |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1961.219 | ok |
| original-1046 | object:cle-99445 | British Manufactory; A Sketch | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1919.1018 | ok |
| original-1046 | object:cle-143775 | Terpsichore Lyran (Muse of Lyric Poetry) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Italy, 19th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1968.212 | ok |
| original-1046 | object:cle-135931 | Saint Stephen | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Germany, Würzburg, 16th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1959.43 | ok |
| original-1046 | object:cle-142734 | Flower Study of a Lily of the Valley | org:cleveland-museum-of-art | 91.1.884 | Miscellaneous | Russia, St. Petersburg |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1966.443 | ok |
| original-1046 | object:cle-125234 | Low Tide at Pourville, near Dieppe, 1882 | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1947.196 | ok |
| original-1046 | object:cle-136813 | Head Fragment | org:cleveland-museum-of-art | 91.1.884 | Jade | Mesoamerica, Mexico, Olmec |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1961.31 | ok |
| original-1046 | object:cle-131820 | The Annunciation | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands, or possibly France, 14th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1954.393 | ok |
| original-1046 | object:cle-122920 | Tea Caddy | org:cleveland-museum-of-art | 91.1.884 | Silver | England, London |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1943.179 | ok |
| original-1046 | object:cle-97166 | Virgin and Child with Angels | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy, Florence |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1916.802 | ok |
| original-1046 | object:cle-92936 | Maine Coast | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1922.1132 | ok |
| original-1046 | object:cle-142738 | Parrot on a Perch | org:cleveland-museum-of-art | 91.1.884 | Miscellaneous | Russia, St. Petersburg |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1966.447 | ok |
| original-1046 | object:cle-149106 | Scenes of Witchcraft: Day | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1977.37.2 | ok |
| original-1046 | object:cle-146147 | Black-Figure Dinos (Mixing Vessel): Warships (Int.); Heroic Scenes (Top) | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Greek, Attic |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1971.46 | ok |
| original-1046 | object:cle-148301 | The Birth and Naming of John the Baptist | org:cleveland-museum-of-art | 91.1.884 | Painting | Flanders, early 16th Century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1975.3 | ok |
| original-1046 | object:cle-143152 | Descent from the Cross | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Austria |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1967.134 | ok |
| original-1046 | object:cle-159840 | Siddhartha at the Bodhi Tree | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Pakistan, Gandhara |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1997.151 | ok |
| original-1046 | object:cle-142476 | John the Baptist | org:cleveland-museum-of-art | 91.1.884 | Painting | Flanders |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1966.238 | ok |
| original-1046 | object:cle-99443 | Jeremiah Belknap | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1919.1016 | ok |
| original-1046 | object:cle-134843 | Brush Washer | org:cleveland-museum-of-art | 91.1.884 | Ceramic | China, Henan Province, Baofeng, Qingliangsi, Northern Song dynasty (960-1127) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1957.40 | ok |
| original-1046 | object:cle-172828 | Holiday on the Hudson | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1933.2291 | ok |
| original-1046 | object:cle-125247 | Portrait of Isabella Brant | org:cleveland-museum-of-art | 91.1.884 | Painting | Flanders |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1947.207 | ok |
| original-1046 | object:cle-157016 | Statuette of a Woman: "The Stargazer" | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Western Anatolia, early Bronze Age (c. 3300–1200 BCE) |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1993.165 | ok |
| original-1046 | object:cle-147576 | Mirror with Phoenixes, Birds, Butterflies, and Floral Sprays | org:cleveland-museum-of-art | 91.1.884 | Metalwork | China, Tang dynasty (618-907) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1973.74 | ok |
| original-1046 | object:cle-148297 | The Large Tree | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1975.263 | ok |
| original-1046 | object:cle-108555 | Nymphs and a Satyr (Amor Vincit Omnia) | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1926.26 | unverified |
| original-1046 | object:cle-138393 | Panel with Royal Woman | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Guatemala or Mexico, Usumacinta River region, Maya style |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1962.32 | ok |
| original-1046 | object:cle-105967 | Statue of an Athlete | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Italy, Roman |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1924.1046 | ok |
| original-1046 | object:cle-159838 | The Sleeping Faun | org:cleveland-museum-of-art | 91.1.884 | Sculpture | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1997.15 | ok |
| original-1046 | object:cle-124040 | The Brierwood Pipe | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1944.524 | ok |
| original-1046 | object:cle-124092 | Portrait of a Woman | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1944.93 | ok |
| original-1046 | object:cle-111479 | The Miracles of Saint James the Greater | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1929.96 | ok |
| original-1046 | object:cle-93234 | On the Beach, No. 3 | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1926.1653 | ok |
| original-1046 | object:cle-128838 | Altarpiece with The Passion of Christ | org:cleveland-museum-of-art | 91.1.884 | Painting | Germany |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1951.453 | ok |
| original-1046 | object:cle-142277 | White-Ground Lekythos (Oil Vessel): Atalanta and Erotes | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Greek, Attic |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1966.114 | ok |
| original-1046 | object:cle-143381 | Front Face of a Stela (Free-standing Stone with Relief) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Mesoamerica, Guatemala, Department of the Petén, El Perú (also known as Waka'), Maya (250-900), Classic period (200-1000) |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1967.29 | ok |
| original-1046 | object:cle-302209 | Portrait of Colonel Charles Heathcote | org:cleveland-museum-of-art | 91.1.884 | Painting | England |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2017.100 | ok |
| original-1046 | object:cle-130392 | The Return of the Holy Family to Nazareth | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1953.156 | ok |
| original-1046 | object:cle-157009 | Portrait of Phagmo Drupa Dorje Gyalpo (1110–1170) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Central Tibet |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1993.160 | ok |
| original-1046 | object:cle-145408 | Seated Shakyamuni Buddha | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Northern India, Uttar Pradesh, Mathura, Kushan period |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1970.63 | ok |
| original-1046 | object:cle-110059 | Red-Figure Lekythos (Oil Vessel): Warrior Cutting Hair | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Greek, Attic |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1928.660 | ok |
| original-1046 | object:cle-99429 | Charles Apthorp | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1919.1006 | ok |
| original-1046 | object:cle-142769 | Turtle Bell Push | org:cleveland-museum-of-art | 91.1.884 | Miscellaneous | Russia, St. Petersburg |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1966.473 | ok |
| original-1046 | object:cle-156855 | Tall Clock | org:cleveland-museum-of-art | 91.1.884 | Furniture and woodwork | America, New York |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1992.70 | ok |
| original-1046 | object:cle-96303 | Head of Sekhmet | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Egypt, Thebes(?), New Kingdom (1540–1069 BCE), Dynasty 18, reign of Amenhotep III (1390–1352 BCE) |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1916.2011 | ok |
| original-1046 | object:cle-142716 | Hinds House Window | org:cleveland-museum-of-art | 91.1.884 | Glass | America, New York |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1966.432 | ok |
| original-1046 | object:cle-128074 | Café Wepler | org:cleveland-museum-of-art | 91.1.884 | Painting | France, late 19th-early 20th Century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1950.90 | ok |
| original-1046 | object:cle-163042 | Apollo, God of Light, Eloquence, Poetry, and the Fine Arts with Urania, Muse of Astronomy | org:cleveland-museum-of-art | 91.1.884 | Painting | France, late 18th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2003.6.3 | ok |
| original-1046 | object:cle-163043 | Calliope, Muse of Epic Poetry | org:cleveland-museum-of-art | 91.1.884 | Painting | France, late 18th-early 19th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2003.6.4 | ok |
| original-1046 | object:cle-121698 | Leaf from a Lectionary with St. Matthew | org:cleveland-museum-of-art | 91.1.884 | Manuscript | Byzantium, Constantinople |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1942.1512 | ok |
| original-1046 | object:cle-130150 | Fountain with Two Tritons Blowing Conch Shells | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1952.529 | ok |
| original-1046 | object:cle-124679 | The Rathskeller | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1946.164 | ok |
| original-1046 | object:cle-112316 | Arm Reliquary of the Apostles | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Germany, Lower Saxony, Hildesheim, Romanesque period, late 12th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1930.739 | ok |
| original-1046 | object:cle-118679 | Lazarus and the Rich Man | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1939.68 | ok |
| original-1046 | object:cle-127572 | The Annunciation | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1950.251 | ok |
| original-1046 | object:cle-140492 | Hours of Charles the Noble, King of Navarre (1361-1425) | org:cleveland-museum-of-art | 91.1.884 | Bound Volume | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1964.40 | ok |
| original-1046 | object:cle-109507 | Portrait of Agostino Barbarigo | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy, Venice |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1928.16 | ok |
| original-1046 | object:cle-145937 | Vase with Golden Pheasants | org:cleveland-museum-of-art | 91.1.884 | Ceramic | China, Jiangxi province, Jingdezhen kilns, Qing dynasty (1644-1911), Qianlong mark and period (1736-95) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1971.145 | ok |
| original-1046 | object:cle-145192 | Fragment of a Processional Cross | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Byzantium, Constantinople, Byzantine period |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1970.36 | ok |
| original-1046 | object:cle-141444 | Armor for Man and Horse with Völs-Colonna Arms | org:cleveland-museum-of-art | 91.1.884 | Arms and Armor | North Italy, 16th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1964.88 | unverified |
| original-1046 | object:cle-149683 | Arhat | org:cleveland-museum-of-art | 91.1.884 | Painting | Korea, Goryeo dynasty (918–1392) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1979.71 | ok |
| original-1046 | object:cle-118475 | Pendant | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Panama, International Style, 5th-8th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1939.509 | ok |
| original-1046 | object:cle-169187 | Indian Combat | org:cleveland-museum-of-art | 91.1.884 | Sculpture | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2011.110 | ok |
| original-1046 | object:cle-143898 | Ancestral Altar Tusk | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Nigeria, Benin Kingdom, Ẹdo peoples, members of the Igbesanmwan (wood and ivory carvers) guild |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1968.284 | ok |
| original-1046 | object:cle-144279 | Trident with Shiva as Half-Woman (Ardhanarishvara) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | South India, Tamil Nadu, Chola period (900-13th Century) |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1969.117 | ok |
| original-1046 | object:cle-147588 | Seated Buddha | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Japan, Heian period (794–1185) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1973.85 | ok |
| original-1046 | object:cle-99417 | Stained Glass Panel with Male Donor | org:cleveland-museum-of-art | 91.1.884 | Glass | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1919.1.1 | ok |
| original-1046 | object:cle-113164 | A Bridal Couple | org:cleveland-museum-of-art | 91.1.884 | Painting | Southern Germany, 15th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1932.179 | ok |
| original-1046 | object:cle-108743 | Pendant with the Virgin and Child | org:cleveland-museum-of-art | 91.1.884 | Enamel | Mosan, Meuse Valley, Romanesque period, 12th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1926.428 | ok |
| original-1046 | object:cle-141549 | Portrait of the Jester Calabazas | org:cleveland-museum-of-art | 91.1.884 | Painting | Spain |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1965.15 | ok |
| original-1046 | object:cle-143803 | Samson and Delilah | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1968.23 | ok |
| original-1046 | object:cle-156813 | On Bos'n's Hill | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1992.398 | ok |
| original-1046 | object:cle-115163 | Disk Pendant (akrafokɔnmu) | org:cleveland-museum-of-art | 91.1.884 | Jewelry | Africa, West Africa, Ghana, Asante Empire/Kingdom, probably Kumasi, member of the goldsmiths’ guild |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1935.310 | ok |
| original-1046 | object:cle-135173 | The Brook | org:cleveland-museum-of-art | 91.1.884 | Painting | France, late 19th-early 20th Century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.20 | ok |
| original-1046 | object:cle-123424 | Overmantel Decoration | org:cleveland-museum-of-art | 91.1.884 | Sculpture | England, 17th century (Charles II) |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1943.654 | ok |
| original-1046 | object:cle-150693 | Pine Tree | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy, 19th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1982.124 | ok |
| original-1046 | object:cle-135875 | Portrait of King Charles II of England | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1959.38 | ok |
| original-1046 | object:cle-123435 | Sophie Crouzet | org:cleveland-museum-of-art | 91.1.884 | Painting | France, late 18th-early 19th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1943.659 | ok |
| original-1046 | object:cle-136290 | Youth (from Chateau de Chaumont set) | org:cleveland-museum-of-art | 91.1.884 | Tapestry | France, Lyon(?), early 16th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1960.176.2 | ok |
| original-1046 | object:cle-122348 | A Young Man with a Chain | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1942.644 | ok |
| original-1046 | object:cle-163543 | Staff of Office | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Central Africa, Democratic Republic of the Congo, Luba |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2004.85 | ok |
| original-1046 | object:cle-141937 | Bodhisattva | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Pakistan, Gandhara, Kushan period |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1965.476 | ok |
| original-1046 | object:cle-167459 | Julius Caesar | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Italy, Florence |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2009.271 | ok |
| original-1046 | object:cle-136682 | Portrait of Catherine Grey, Lady Manners | org:cleveland-museum-of-art | 91.1.884 | Painting | England, 18th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1961.220 | ok |
| original-1046 | object:cle-124135 | Sleep and Death Cista Handle | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Etruscan |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1945.13 | ok |
| original-1046 | object:cle-143165 | Icon of the Virgin and Child | org:cleveland-museum-of-art | 91.1.884 | Textile | Egypt, Byzantine period |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1967.144 | ok |
| original-1046 | object:cle-102417 | Saint Catherine with a Kneeling Male Donor | org:cleveland-museum-of-art | 91.1.884 | Glass | France, Poitou, Melle, 15th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1921.106 | ok |
| original-1046 | object:cle-101363 | Fragment of an Inlay Headdress | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Egypt, New Kingdom (1540–1069 BCE), Dynasty 18 |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1920.1976 | ok |
| original-1046 | object:cle-125978 | Tea Bowl | org:cleveland-museum-of-art | 91.1.884 | Ceramic | China, Fujian province, Southern Song dynasty (1127-1279) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1948.206 | ok |
| original-1046 | object:cle-133111 | Agni, God of Fire | org:cleveland-museum-of-art | 91.1.884 | Sculpture | India, Uttar Pradesh |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1955.51 | ok |
| original-1046 | object:cle-136289 | The Triumph of Eternity (from Chateau de Chaumont set) | org:cleveland-museum-of-art | 91.1.884 | Tapestry | France, Lyon(?), early 16th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1960.176.1 | ok |
| original-1046 | object:cle-136922 | Virgin and Child with Saints | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1961.40 | ok |
| original-1046 | object:cle-121697 | Leaf from a Lectionary with St. Luke | org:cleveland-museum-of-art | 91.1.884 | Manuscript | Byzantium, Constantinople |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1942.1511 | ok |
| original-1046 | object:cle-136207 | Flowers in a Glass | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1960.108 | ok |
| original-1046 | object:cle-169465 | Settee | org:cleveland-museum-of-art | 91.1.884 | Wood | England, 19th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2011.3 | ok |
| original-1046 | object:cle-140437 | A Guardian of Shiva | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Southwestern India, Karnataka |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1964.369 | ok |
| original-1046 | object:cle-112307 | Finial | org:cleveland-museum-of-art | 91.1.884 | Metalwork | China, Henan province, Jincun, Warring States period (475–221 BCE) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1930.730 | ok |
| original-1046 | object:cle-122340 | Travelers in Hilly Countryside | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1942.637 | ok |
| original-1046 | object:cle-95287 | Summer | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1916.1056 | ok |
| original-1046 | object:cle-107310 | Ivory Plaque with Enthroned Mother of God ("The Stroganoff Ivory") | org:cleveland-museum-of-art | 91.1.884 | Ivory | Byzantium, Constantinople, Byzantine period |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1925.1293 | ok |
| original-1046 | object:cle-141476 | Portrait of Jean-Gabriel du Theil at the Signing of the Treaty of Vienna | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1964.89 | ok |
| original-1046 | object:cle-173965 | Lighthouse Village (also known as Cape Elizabeth) | org:cleveland-museum-of-art | 91.1.884 | Drawing | America |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1930.851 | ok |
| original-1046 | object:cle-148794 | Talatat: Portrait of Nefertiti | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Egypt, Karnak, New Kingdom (1540–1069 BCE), Dynasty 18, reign of Akhenaten (1351–1334 BCE) |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1976.4 | ok |
| original-1046 | object:cle-146976 | Section of a Coping Rail | org:cleveland-museum-of-art | 91.1.884 | Sculpture | India, Madhya Pradesh, Bharhut, Shunga period |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1972.366 | ok |
| original-1046 | object:cle-155904 | "Horned" Male | org:cleveland-museum-of-art | 91.1.884 | Sculpture | West Mexico, Colima, Comala style |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1991.20 | ok |
| original-1046 | object:cle-125901 | Torso of Amenpayom | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Egypt, Greco-Roman period (332 BCE–395 CE), Ptolemaic dynasty (305–30 BCE) |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1948.141 | ok |
| original-1046 | object:cle-137057 | Sun Bodhisattva (Nikkō Bosatsu) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Japan, Heian period (794–1185) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1961.48 | ok |
| original-1046 | object:cle-144277 | Fragment of a Floor Mosaic: Adam and Eve | org:cleveland-museum-of-art | 91.1.884 | Mosaic | early Byzantium, Northern Syria, Byzantine period, late 5th-early 6th century |  |  | islamic | real_local | official | yes |  | https://clevelandart.org/art/1969.115 | ok |
| original-1046 | object:cle-150955 | Saints Presenting a Devout Woman to the Virgin and Child | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1982.36 | ok |
| original-1046 | object:cle-162973 | Gamin | org:cleveland-museum-of-art | 91.1.884 | Sculpture | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2003.40 | ok |
| original-1046 | object:cle-150493 | Eleven-Headed Guanyin | org:cleveland-museum-of-art | 91.1.884 | Sculpture | China, late Northern Song dynasty (960-1127) - Jin dynasty (1115-1234) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1981.53 | ok |
| original-1046 | object:cle-115157 | Mask (Bwoom) | org:cleveland-museum-of-art | 91.1.884 | Mask | Africa, Central Africa, Democratic Republic of Congo, Kuba-style carver |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1935.304 | ok |
| original-1046 | object:cle-144965 | Black-Figure Neck-Amphora (Storage Vessel): Herakles and Nemean Lion (A); Dionysos, Satyrs, and Maenads (B) | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Greek, Attic |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1970.16 | ok |
| original-1046 | object:cle-131814 | The Archangel Gabriel from an Annunciation Group | org:cleveland-museum-of-art | 91.1.884 | Sculpture | France, Champagne |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1954.387 | ok |
| original-1046 | object:cle-92844 | Blessing of a Yacht on the Belon River | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2020.110 | ok |
| original-1046 | object:cle-135485 | Scenes from the Life of Buddha | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Pakistan, Gandhara, Kushan period |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1958.474 | ok |
| original-1046 | object:cle-165186 | Frogs and Lily Pads (Grenouilles et Nénuphars) Vase | org:cleveland-museum-of-art | 91.1.884 | Glass | France, 20th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2007.180 | ok |
| original-1046 | object:cle-159836 | Tiger Family | org:cleveland-museum-of-art | 91.1.884 | Painting | Korea, Joseon dynasty (1392–1910) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1997.148 | ok |
| original-1046 | object:cle-130163 | Young Woman with a Turban | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1952.542 | ok |
| original-1046 | object:cle-136509 | Silver Wine Jug, Ham, and Fruit | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1960.80 | ok |
| original-1046 | object:cle-138881 | Mural Fragment with Elite Male and Maguey Cactus Leaves | org:cleveland-museum-of-art | 91.1.884 | Painting | Central Mexico, Tlacuilapaxco apartment compound(?), Teotihuacán style, Classic Period |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1963.252 | ok |
| original-1046 | object:cle-94188 | Coffin of Nesykhonsu | org:cleveland-museum-of-art | 91.1.884 | Funerary Equipment | Egypt, Thebes, Third Intermediate (1069–715 BCE), Dynasties 21–22 |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1914.714 | ok |
| original-1046 | object:cle-161426 | Tomb Guardians | org:cleveland-museum-of-art | 91.1.884 | Ceramic | China, probably Shaanxi province, Xi'an, Tang dynasty (618-907) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/2000.118 | ok |
| original-1046 | object:cle-173164 | Muse with Violin Screen | org:cleveland-museum-of-art | 91.1.884 | Metalwork | America, Ohio, Cleveland |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2020.216 | ok |
| original-1046 | object:cle-148963 | Madeleine Lerolle and Her Daughter Yvonne | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1977.120 | ok |
| original-1046 | object:cle-148828 | Reliquary Box | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Pakistan, Gandhara, probably Swat, late Kushan period |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1976.71 | ok |
| original-1046 | object:cle-143278 | Composition with Red, Yellow, and Blue | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1967.215 | ok |
| original-1046 | object:cle-543981 | The Dutton Family in the Drawing Room of Sherborne Park, Gloucestershire | org:cleveland-museum-of-art | 91.1.884 | Painting | England |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2023.122 | ok |
| original-1046 | object:cle-147479 | Pan and Syrinx | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1973.212 | ok |
| original-1046 | object:cle-109042 | Art Lovers | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1927.208 | ok |
| original-1046 | object:cle-109295 | Madame Désiré Raoul-Rochette | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1927.437 | ok |
| original-1046 | object:cle-110565 | Fighting Horses | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1929.13 | ok |
| original-1046 | object:cle-127227 | Church Bells Ringing, Rainy Winter Night | org:cleveland-museum-of-art | 91.1.884 | Drawing | America |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1949.544 | ok |
| original-1046 | object:cle-112320 | Belt for a Lady's Dress | org:cleveland-museum-of-art | 91.1.884 | Jewelry | Italy, Siena(?) |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1930.742 | ok |
| original-1046 | object:cle-168417 | Pair of Candelabra | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Russia, Tula |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2010.2 | ok |
| original-1046 | object:cle-136459 | Serpent Headdress | org:cleveland-museum-of-art | 91.1.884 | Mask | Africa, West Africa, Guinea, possibly Baga-style maker |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1960.37 | ok |
| original-1046 | object:cle-157331 | Standing Officer Holding a Boar's Spear | org:cleveland-museum-of-art | 91.1.884 | Drawing | Netherlands, Haarlem, 16th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1994.195 | ok |
| original-1046 | object:cle-155510 | Headdress | org:cleveland-museum-of-art | 91.1.884 | Mask | Africa, West Africa, Nigeria, Ejagham-style maker |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1990.23 | ok |
| original-1046 | object:cle-161428 | Tomb Guardian with Human Face | org:cleveland-museum-of-art | 91.1.884 | Ceramic | China, probably Shaanxi province, Xi'an, Tang dynasty (618-907) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/2000.118.2 | ok |
| original-1046 | object:cle-115783 | Death of the Virgin | org:cleveland-museum-of-art | 91.1.884 | Painting | Austria, possibly Bohemia, early 15th Century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1936.496 | ok |
| original-1046 | object:cle-141168 | Panoramic View of the Alps, Les Dents du Midi | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1964.420 | ok |
| original-1046 | object:cle-122347 | Portrait of a Woman as Diana | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1942.643 | ok |
| original-1046 | object:cle-173263 | Monsieur Boileau at the Café | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1925.1409 | ok |
| original-1046 | object:cle-153383 | Jar with Dragon and Clouds Design | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Korea, Joseon dynasty (1392–1910) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1986.69 | ok |
| original-1046 | object:cle-111702 | Capriccio: A Palace with a Courtyard by the Lagoon | org:cleveland-museum-of-art | 91.1.884 | Drawing | Italy, Venice |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1930.23 | ok |
| original-1046 | object:cle-166195 | Enthroned Virgin and Child | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Spain, Burgos, 15th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2008.145 | ok |
| original-1046 | object:cle-170257 | Desk and Bookcase | org:cleveland-museum-of-art | 91.1.884 | Furniture and woodwork | America, Rhode Island, Newport, 18th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2012.43 | ok |
| original-1046 | object:cle-96263 | Portrait of Jean Terford David | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1916.1979.1 | ok |
| original-1046 | object:cle-131337 | Boy with Anchor | org:cleveland-museum-of-art | 91.1.884 | Drawing | America |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1954.128 | ok |
| original-1046 | object:cle-137195 | Rest on the Flight into Egypt | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1962.151 | ok |
| original-1046 | object:cle-111435 | Coronation of the Virgin | org:cleveland-museum-of-art | 91.1.884 | Painting | Germany |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1929.920 | ok |
| original-1046 | object:cle-140148 | Pair of Panels from a Triptych: The Archangel Michael and St. Anthony Abbot | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy, Florence |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1964.150 | ok |
| original-1046 | object:cle-147020 | Samson | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1972.50 | ok |
| original-1046 | object:cle-119614 | Study for the Nude Youth over the Prophet Daniel (recto); Figure Studies for the Sistine Ceiling (verso) | org:cleveland-museum-of-art | 91.1.884 | Drawing | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1940.465 | ok |
| original-1046 | object:cle-123431 | Invocation to Love | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1943.657 | ok |
| original-1046 | object:cle-156948 | Stele with Shakyamuni and Maitreya | org:cleveland-museum-of-art | 91.1.884 | Sculpture | China, Northern Qi dynasty (550-577) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1993.108 | ok |
| original-1046 | object:cle-100824 | Heroic Head of Pierre de Wissant, One of the Burghers of Calais | org:cleveland-museum-of-art | 91.1.884 | Sculpture | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1920.120 | ok |
| original-1046 | object:cle-96262 | Portraits of Jean Terford David and Mary Sicard David | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1916.1979 | ok |
| original-1046 | object:cle-155454 | Vessel with Ballplayer | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Mexico, Yucatán, Maya (Chocholá) style (250-900) |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1990.180 | ok |
| original-1046 | object:cle-112958 | Ceremonial Cross of Countess Gertrude | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Germany, Lower Saxony?, 11th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1931.55 | ok |
| original-1046 | object:cle-122345 | A Cottage in the Woods | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1942.641 | ok |
| original-1046 | object:cle-128394 | Portrait of a Woman | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy, 20th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1951.358 | ok |
| original-1046 | object:cle-143174 | Figure (baàthíl) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Burkina Faso, Ghana, or Côte d’Ivoire, Lobi–style artist |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1967.152 | ok |
| original-1046 | object:cle-151444 | Jar | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Korea, Joseon dynasty (1392–1910) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1983.28 | ok |
| original-1046 | object:cle-136656 | Nursing Woman with Child | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Africa, West Africa, Côte d'Ivoire, reportedly Korhogo area, Senufo-style carver |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1961.198 | ok |
| original-1046 | object:cle-135515 | May Belfort | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.54 | ok |
| original-1046 | object:cle-143206 | Portrait of Cardinal Guillaume Dubois | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1967.17 | ok |
| original-1046 | object:cle-128363 | Villerville Seen from Le Ratier | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1951.323 | ok |
| original-1046 | object:cle-134949 | Portrait of Pope Innocent X Pamphili | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1957.496 | ok |
| original-1046 | object:cle-145452 | Cupid (Amor) | org:cleveland-museum-of-art | 91.1.884 | Painting | Germany |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1971.100 | ok |
| original-1046 | object:cle-150841 | A Painter | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1982.247 | ok |
| original-1046 | object:cle-134237 | Virgin and Child with Saint Jerome and Saint Catherine of Alexandria | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy, Siena(?) |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1956.719 | ok |
| original-1046 | object:cle-160211 | Buddhist Ritual Bell | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Korea, Goryeo dynasty (918–1392) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1998.123 | ok |
| original-1046 | object:cle-164629 | Prestige stool (Kuo fo) | org:cleveland-museum-of-art | 91.1.884 | Furniture and woodwork | Africa, Central Africa, Cameroon, Bandjoun Kingdom, Bamileke makers |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2006.138 | ok |
| original-1046 | object:cle-144968 | A Home in the Wilderness | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1970.162 | ok |
| original-1046 | object:cle-134951 | Farmhouse on the Slope of a Hill | org:cleveland-museum-of-art | 91.1.884 | Drawing | Italy, Florence |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1957.498 | ok |
| original-1046 | object:cle-135238 | Paul Lafond and Alphonse Cherfils Examining a Painting | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.25 | ok |
| original-1046 | object:cle-137129 | Shiva and Parvati | org:cleveland-museum-of-art | 91.1.884 | Sculpture | South India, Tamil Nadu, Viracholapuram |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1961.94 | ok |
| original-1046 | object:cle-150083 | Seaside (July: Specimen of a Portrait) | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1980.288 | ok |
| original-1046 | object:cle-106709 | Ivory Box with Scenes of Adam and Eve | org:cleveland-museum-of-art | 91.1.884 | Ivory | Byzantium, Constantinople, Byzantine period |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1924.747 | ok |
| original-1046 | object:cle-155432 | Crocodile Pendant | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Panama, Azuero Peninsula, Parita style, 11th-16th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1990.160 | ok |
| original-1046 | object:cle-137023 | Vishnu Riding on Garuda | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Eastern India, Bihar |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1961.46 | ok |
| original-1046 | object:cle-147575 | One-Faced Linga (Ekamukhalinga) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Eastern India, Bihar, Medieval period, Pala dynasty |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1973.73 | ok |
| original-1046 | object:cle-159277 | Lidded Bowl with Iguana | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Costa Rica, Southern Nicoya region |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1995.72 | ok |
| original-1046 | object:cle-161695 | Statuette of Herakles | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Greek |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/2000.6 | ok |
| original-1046 | object:cle-139729 | Sleep | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1963.502 | ok |
| original-1046 | object:cle-127115 | Head of a Tahitian Woman | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1949.439 | ok |
| original-1046 | object:cle-123806 | Staff Head(?) | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Colombia or Panama, International style, 5th-8th Century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1944.319 | ok |
| original-1046 | object:cle-144967 | Point Judith, Rhode Island | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1970.161 | ok |
| original-1046 | object:cle-144966 | Virgin and Child with the Young Saint John the Baptist | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1970.160 | ok |
| original-1046 | object:cle-124740 | Tunic | org:cleveland-museum-of-art | 91.1.884 | Textile | Peru, South Coast, Paracas (Cavernas) style |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1946.227 | ok |
| original-1046 | object:cle-152006 | Rocky, Wooded Landscape with a Dell and Weir | org:cleveland-museum-of-art | 91.1.884 | Painting | England, 18th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1984.59 | ok |
| original-1046 | object:cle-141645 | Jonah Under the Gourd Vine | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Anatolia, late Roman-early Christian |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1965.239 | ok |
| original-1046 | object:cle-128056 | Louis XV Savonnerie Carpet with Royal Arms | org:cleveland-museum-of-art | 91.1.884 | Carpet | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1950.8 | ok |
| original-1046 | object:cle-156517 | Apollo and Daphne | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Italy, Florence |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1992.230 | ok |
| original-1046 | object:cle-160742 | Statue of Amitabha | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Korea, Unified Silla period (676-935) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1998.79 | ok |
| original-1046 | object:cle-168194 | Saint Peter of Alcántara | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Spain |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2009.81 | ok |
| original-1046 | object:cle-144961 | Green Tara | org:cleveland-museum-of-art | 91.1.884 | Painting | Central Tibet |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1970.156 | ok |
| original-1046 | object:cle-117766 | A Young Woman Buying a Pink from a Young Man | org:cleveland-museum-of-art | 91.1.884 | Drawing | Italy, Venice |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1938.387 | ok |
| original-1046 | object:cle-123432 | Bahram Gur Arrives at the House of a Merchant, text page (recto); Bahram Gur Slays a Dragon (verso), from a Shahnama (Book of Kings) of Firdausi (940–1019 or 1025), known as the Great Mongol Shahnama | org:cleveland-museum-of-art | 91.1.884 | Manuscript | Iran, Tabriz, Ilkhanid period (1256-1353) |  |  | islamic | real_local | official | yes |  | https://clevelandart.org/art/1943.658 | ok |
| original-1046 | object:cle-129221 | The Laundress | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1952.113 | ok |
| original-1046 | object:cle-135341 | At the Concert Parisien | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1958.344 | ok |
| original-1046 | object:cle-81391 | Drying the Linen, or Moonrise at the Priory | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2020.109 | ok |
| original-1046 | object:cle-131583 | The Feast of Herod (recto); Tomyris with the Head of Cyrus (verso) | org:cleveland-museum-of-art | 91.1.884 | Drawing | Flanders |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1954.2 | ok |
| original-1046 | object:cle-136390 | Aeneas Saving Anchises at the Fall of Troy | org:cleveland-museum-of-art | 91.1.884 | Drawing | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1960.26 | ok |
| original-1046 | object:cle-150996 | Durga Destroying the Buffalo Demon | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Northern India, Kashmir or Himachal Pradesh, 9th-10th Century |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1982.45 | ok |
| original-1046 | object:cle-160142 | Animal-Headed Figure Pendant | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Panama, Veraguas or Parita style, c. 1000-1550 |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1998.1 | ok |
| original-1046 | object:cle-115161 | Knife-sheath tip (sika boha) | org:cleveland-museum-of-art | 91.1.884 | Arms and Armor | Africa, West Africa, Ghana, Asante Empire/Kingdom, Kumasi or probably Kumasi, member of the goldsmiths' guild |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1935.308 | ok |
| original-1046 | object:aic-246 | Oinochoe (Pitcher) | org:art-institute-of-chicago | 91.1.884 | pitcher (vessel) |  | Greece | Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/246 | ok |
| original-1046 | object:aic-181 | Amphora (Storage Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Campania | Campania |  | real_local | official | yes |  | https://www.artic.edu/artworks/181 | ok |
| original-1046 | object:aic-158 | Pelike (Storage Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Greece | Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/158 | ok |
| original-1046 | object:aic-249663 | Vase | org:art-institute-of-chicago | 91.1.884 | vase |  | Trenton | Trenton |  | real_local | absent | yes |  | https://www.artic.edu/artworks/249663 | ok |
| original-1046 | object:aic-164 | Column-Krater (Mixing Bowl) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/164 | ok |
| original-1046 | object:aic-166 | Amphora (Storage Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/166 | ok |
| original-1046 | object:aic-253 | Hydria (Water Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Nola | Nola |  | real_local | absent | yes |  | https://www.artic.edu/artworks/253 | ok |
| original-1046 | object:aic-10637 | Tureen | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Creil | Creil |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10637 | ok |
| original-1046 | object:aic-614 | Amphoriskos (Container for Oil) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Corinth | Corinth |  | real_local | official | yes |  | https://www.artic.edu/artworks/614 | ok |
| original-1046 | object:aic-245 | Oinochoe (Pitcher) | org:art-institute-of-chicago | 91.1.884 | pitcher (vessel) |  | Greece | Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/245 | ok |
| original-1046 | object:aic-172 | Oinochoe (Pitcher) | org:art-institute-of-chicago | 91.1.884 | pitcher (vessel) |  | Etruria | Etruria |  | real_local | official | yes |  | https://www.artic.edu/artworks/172 | ok |
| original-1046 | object:aic-242 | Amphora (Storage Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Central Italy | Central Italy |  | real_local | official | yes |  | https://www.artic.edu/artworks/242 | ok |
| original-1046 | object:aic-15556 | Ceramic Architectural Decoration | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Rey | Rey |  | real_local | official | yes |  | https://www.artic.edu/artworks/15556 | ok |
| original-1046 | object:aic-6581 | Plate from the Duke of Clarence Service | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Worcester | Worcester |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6581 | ok |
| original-1046 | object:aic-162 | Hydria (Water Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/162 | ok |
| original-1046 | object:aic-52198 | Belly-Amphora (Storage Jar) | org:art-institute-of-chicago | 91.1.884 | amphora |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/52198 | ok |
| original-1046 | object:aic-317 | Lekythos (Oil Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Ancient Greece | Ancient Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/317 | ok |
| original-1046 | object:aic-10520 | Plate | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Puebla | Puebla |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10520 | ok |
| original-1046 | object:aic-9119 | Single Spout Vessel with Molded Abstract Figure | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9119 | ok |
| original-1046 | object:aic-191 | Mug | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Greece | Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/191 | ok |
| original-1046 | object:aic-205 | Bowl with Large Diamond-Shaped Area Interior with Dotted Lines and Diamonds, and Interlocking Stepped Motifs | org:art-institute-of-chicago | 91.1.884 | bowl |  | New Mexico | New Mexico |  | real_local | absent | yes |  | https://www.artic.edu/artworks/205 | ok |
| original-1046 | object:aic-161 | Skyphos (Drinking Cup) | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Cales | Cales |  | real_local | official | yes |  | https://www.artic.edu/artworks/161 | ok |
| original-1046 | object:aic-135 | Jar with Tubular Handles, Peonies, “Endless Knot,” Pendant Balls, and Pendant Lozenges | org:art-institute-of-chicago | 91.1.884 | vase |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/135 | ok |
| original-1046 | object:aic-201 | Dipper or Ladle with Interlocking Zigzag and Step-Fret Designs | org:art-institute-of-chicago | 91.1.884 | earthenware |  | New Mexico | New Mexico |  | real_local | absent | yes |  | https://www.artic.edu/artworks/201 | ok |
| original-1046 | object:aic-84551 | Bell Krater (Mixing Bowl) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/84551 | ok |
| original-1046 | object:aic-8862 | Stirrup Spout Vessel with Fineline Enthroned Warrior Motif | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8862 | ok |
| original-1046 | object:aic-8369 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Pennsylvania | Pennsylvania |  | real_local | official | yes |  | https://www.artic.edu/artworks/8369 | ok |
| original-1046 | object:aic-185 | Kylix (Drinking Cup) | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Ancient Greece | Ancient Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/185 | ok |
| original-1046 | object:aic-252 | Hydria (Water Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Greece | Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/252 | ok |
| original-1046 | object:aic-160 | Pyxis (Container for Personal Objects) | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Greece | Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/160 | ok |
| original-1046 | object:aic-454 | Statuette of a Seated Girl | org:art-institute-of-chicago | 91.1.884 | statuette |  | Athens | Athens |  | real_local | absent | yes |  | https://www.artic.edu/artworks/454 | ok |
| original-1046 | object:aic-6136 | Chocolate Pot | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Staffordshire | Staffordshire |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6136 | ok |
| original-1046 | object:aic-9058 | Blackware Jar with Single Spout | org:art-institute-of-chicago | 91.1.884 | blackware (black basaltes) |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9058 | ok |
| original-1046 | object:aic-170 | Calyx Krater (Mixing Bowl) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Basilicata | Basilicata |  | real_local | official | yes |  | https://www.artic.edu/artworks/170 | ok |
| original-1046 | object:aic-183 | Kantharos (Wine Cup) | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Apulia | Apulia |  | real_local | official | yes |  | https://www.artic.edu/artworks/183 | ok |
| original-1046 | object:aic-155 | Mastoid (Drinking Cup) | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Italy | Italy |  | real_local | official | yes |  | https://www.artic.edu/artworks/155 | ok |
| original-1046 | object:aic-282 | Miniature Pyxis (Container for Personal Objects) | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Cales | Cales |  | real_local | official | yes |  | https://www.artic.edu/artworks/282 | unverified |
| original-1046 | object:aic-15079 | Teacup, Coffee Cup, and Saucer | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Worcester | Worcester |  | real_local | absent | yes |  | https://www.artic.edu/artworks/15079 | ok |
| original-1046 | object:aic-10507 | Large Plate | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Puebla | Puebla |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10507 | ok |
| original-1046 | object:aic-84553 | Amphora (Storage Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Nola | Nola |  | real_local | official | yes |  | https://www.artic.edu/artworks/84553 | ok |
| original-1046 | object:aic-4715 | Rounded Jar Depicting Abstract Fish or Sharks | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4715 | ok |
| original-1046 | object:aic-277 | Kantharos (Wine Cup) | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Greece | Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/277 | unverified |
| original-1046 | object:aic-239 | Bowl with Bold Black-on-White Diamond and Zizgag Motifs | org:art-institute-of-chicago | 91.1.884 | bowl |  | New Mexico | New Mexico |  | real_local | absent | yes |  | https://www.artic.edu/artworks/239 | ok |
| original-1046 | object:aic-58075 | Dish with Floral and Animal Decoration | org:art-institute-of-chicago | 91.1.884 | dish (vessel) |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/58075 | ok |
| original-1046 | object:aic-72855 | Tile with a Double-Arched Prayer Niche (Mihrab) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/72855 | ok |
| original-1046 | object:aic-254 | Amphora (Storage Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Greece | Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/254 | ok |
| original-1046 | object:aic-65202 | Hydria (Water Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/65202 | ok |
| original-1046 | object:aic-108575 | Elephant Candelabrum Vase (Vase à Tête d'Eléphant) | org:art-institute-of-chicago | 91.1.884 | vase |  | Sèvres | Sèvres |  | real_local | official | yes |  | https://www.artic.edu/artworks/108575 | ok |
| original-1046 | object:aic-7934 | Platter | org:art-institute-of-chicago | 91.1.884 | vessel for serving food |  | Jingdezhen | Jingdezhen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/7934 | ok |
| original-1046 | object:aic-202468 | Teapot | org:art-institute-of-chicago | 91.1.884 | teapot |  | England | England |  | real_local | official | yes |  | https://www.artic.edu/artworks/202468 | ok |
| original-1046 | object:aic-255 | Fish Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/255 | ok |
| original-1046 | object:aic-86467 | Twelve-Point Star Tile | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/86467 | ok |
| original-1046 | object:aic-8269 | Jar | org:art-institute-of-chicago | 91.1.884 | vessel |  | Pennsylvania | Pennsylvania |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8269 | ok |
| original-1046 | object:aic-8940 | Handle Spout Jug with Quadruped Motifs | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8940 | ok |
| original-1046 | object:aic-6460 | Monk Carrying Woman | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Avon | Avon |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6460 | ok |
| original-1046 | object:aic-92287 | Eight Point Star Tile with a Phoenix | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/92287 | ok |
| original-1046 | object:aic-6691 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Marseille | Marseille |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6691 | ok |
| original-1046 | object:aic-269 | Kylix (Drinking Cup) | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Attica | Attica |  | real_local | official | yes |  | https://www.artic.edu/artworks/269 | ok |
| original-1046 | object:aic-71231 | Eight Point Star Tile with Qur'anic Inscriptions | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/71231 | ok |
| original-1046 | object:aic-3603 | Jar with Relief of Standing Figure with Crescent Headdress, Holding Ritual Objects | org:art-institute-of-chicago | 91.1.884 | blackware (black basaltes) |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/3603 | ok |
| original-1046 | object:aic-10930 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Meissen | Meissen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10930 | ok |
| original-1046 | object:aic-106111 | Star-Shaped Tile | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/106111 | ok |
| original-1046 | object:aic-68769 | Vase (Vase étrusque à rouleau) | org:art-institute-of-chicago | 91.1.884 | vase |  | Sèvres | Sèvres |  | real_local | official | yes |  | https://www.artic.edu/artworks/68769 | ok |
| original-1046 | object:aic-9090 | Jar in the Form of a Phallus | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9090 | ok |
| original-1046 | object:aic-111044 | Lekythos (Oil Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/111044 | ok |
| original-1046 | object:aic-6673 | Bottle | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Delft | Delft |  | real_local | official | yes |  | https://www.artic.edu/artworks/6673 | ok |
| original-1046 | object:aic-8746 | Abstract Portrait Vessel of a Ruler with Painted Face Resting on Feet | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8746 | ok |
| original-1046 | object:aic-10896 | Vase (Vase à Oreilles) | org:art-institute-of-chicago | 91.1.884 | vase |  | Vincennes | Vincennes |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10896 | ok |
| original-1046 | object:aic-5407 | Teapot with Symbols of England, Ireland, and Scotland | org:art-institute-of-chicago | 91.1.884 | teapot |  | Staffordshire | Staffordshire |  | real_local | absent | yes |  | https://www.artic.edu/artworks/5407 | ok |
| original-1046 | object:aic-50203 | Pyxis (Container for Personal Objects) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/50203 | ok |
| original-1046 | object:aic-18988 | Dish with a Seated Figure | org:art-institute-of-chicago | 91.1.884 | dish (vessel) |  | Iran | Iran |  | real_local | absent | yes |  | https://www.artic.edu/artworks/18988 | ok |
| original-1046 | object:aic-10645 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Creil | Creil |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10645 | ok |
| original-1046 | object:aic-6901 | Jar Shaped like an Curling Insect with Single Spout in the Form of a Human Head | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6901 | ok |
| original-1046 | object:aic-14668 | Cameo | org:art-institute-of-chicago | 91.1.884 | cameo (sculpture) |  | Burslem | Burslem |  | real_local | absent | yes |  | https://www.artic.edu/artworks/14668 | ok |
| original-1046 | object:aic-72850 | Pair of Tiles with Floral Design | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Iznik | Iznik |  | real_local | official | yes |  | https://www.artic.edu/artworks/72850 | ok |
| original-1046 | object:aic-92286 | Tile depicting Khusrau Happening upon Shirin Bathing | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Iran | Iran |  | real_local | absent | yes |  | https://www.artic.edu/artworks/92286 | ok |
| original-1046 | object:aic-55905 | Conductor for the Monkey Band | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | official | yes |  | https://www.artic.edu/artworks/55905 | ok |
| original-1046 | object:aic-1605 | Charger | org:art-institute-of-chicago | 91.1.884 | dish (vessel) |  | Spain | Spain |  | real_local | absent | yes |  | https://www.artic.edu/artworks/1605 | ok |
| original-1046 | object:aic-8864 | Tile Window Grille | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/8864 | ok |
| original-1046 | object:aic-8896 | Stirrup Spout Vessel with Fineline Bird Warrior Motifs | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8896 | ok |
| original-1046 | object:aic-9033 | Single-Handled Pedestal Jar with Geometric Motifs and Appliques on Shoulders | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9033 | ok |
| original-1046 | object:aic-102078 | Volute Krater (Mixing Bowl) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Apulia | Apulia |  | real_local | official | yes |  | https://www.artic.edu/artworks/102078 | ok |
| original-1046 | object:aic-87666 | Lekythos (Oil Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/87666 | ok |
| original-1046 | object:aic-69109 | Tankard (Hanap) with Tulips, Hyacinths, Roses, and Carnations | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Turkey | Turkey |  | real_local | official | yes |  | https://www.artic.edu/artworks/69109 | ok |
| original-1046 | object:aic-8985 | Stirrup Spout Vessel with Fineline Bird Motifs | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8985 | ok |
| original-1046 | object:aic-15010 | Boat-Shaped Dish | org:art-institute-of-chicago | 91.1.884 | dish (vessel) |  | Burslem | Burslem |  | real_local | absent | yes |  | https://www.artic.edu/artworks/15010 | ok |
| original-1046 | object:aic-641 | Oinochoe (Pitcher) | org:art-institute-of-chicago | 91.1.884 | pitcher (vessel) |  | Corinth | Corinth |  | real_local | official | yes |  | https://www.artic.edu/artworks/641 | ok |
| original-1046 | object:aic-10433 | Jar Depicting Figure in an Exotic Landscape | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Puebla | Puebla |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10433 | ok |
| original-1046 | object:aic-2583 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Jingdezhen | Jingdezhen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/2583 | ok |
| original-1046 | object:aic-40887 | Rhyton (Drinking Vessel) in the Shape of a Donkey Head | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/40887 | ok |
| original-1046 | object:aic-59815 | Amphora (Storage Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/59815 | ok |
| original-1046 | object:aic-10905 | Tankard | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Meissen | Meissen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10905 | ok |
| original-1046 | object:aic-8841 | Jar in the Form of an Abstract Figure with Modeled Head and Wide Collar | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8841 | ok |
| original-1046 | object:aic-103303 | Architectural Brick with Ogre Mask | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/103303 | ok |
| original-1046 | object:aic-10667 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Creil | Creil |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10667 | ok |
| original-1046 | object:aic-66185 | Anti-Slavery Medallion | org:art-institute-of-chicago | 91.1.884 | accessories (object genre) |  | Burslem | Burslem |  | real_local | official | yes |  | https://www.artic.edu/artworks/66185 | ok |
| original-1046 | object:aic-6585 | Soup Plate from the "Hope Service" Made for the Duke of Clarence | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Worcester | Worcester |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6585 | ok |
| original-1046 | object:aic-19146 | Trumpet Player | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Vienna | Vienna |  | real_local | absent | yes |  | https://www.artic.edu/artworks/19146 | ok |
| original-1046 | object:aic-6694 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Niderviller | Niderviller |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6694 | ok |
| original-1046 | object:aic-4736 | Bowl Depicting Abstract Plants, Probably Cactus | org:art-institute-of-chicago | 91.1.884 | bowl |  | Peruvian South Coast | Peruvian South Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4736 | ok |
| original-1046 | object:aic-9080 | Flaring Bowl with Curving Step Design on Interior Rim | org:art-institute-of-chicago | 91.1.884 | bowl |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9080 | ok |
| original-1046 | object:aic-4819 | Double Spout and Bridge Vessel Depicting Costumed Performer with Snake Headdress | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4819 | ok |
| original-1046 | object:aic-259 | Skyphos (Drinking Cup) | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Athens | Athens |  | real_local | absent | yes |  | https://www.artic.edu/artworks/259 | ok |
| original-1046 | object:aic-182 | Kantharos (Wine Cup) | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Apulia | Apulia |  | real_local | official | yes |  | https://www.artic.edu/artworks/182 | ok |
| original-1046 | object:aic-6953 | Handle Spout Vessel Depicting Seated Figure Drinking from Cup | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6953 | ok |
| original-1046 | object:aic-189715 | King Vulture | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Germany | Germany |  | real_local | official | yes |  | https://www.artic.edu/artworks/189715 | ok |
| original-1046 | object:aic-12054 | Storage Jar (Hu) with Hunting Scenes | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12054 | ok |
| original-1046 | object:aic-72127 | Stamnos (Mixing Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/72127 | ok |
| original-1046 | object:aic-10435 | Vase Depicting a Phoenixlike Bird | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Puebla | Puebla |  | real_local | official | yes |  | https://www.artic.edu/artworks/10435 | ok |
| original-1046 | object:aic-10431 | Tibor (Jar) | org:art-institute-of-chicago | 91.1.884 | tin-glazed ware |  | Puebla | Puebla |  | real_local | official | yes |  | https://www.artic.edu/artworks/10431 | ok |
| original-1046 | object:aic-8837 | Jar in the Form of a Captive with Modeled Head, Rope Encircling Neck, and Tied Hands | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8837 | ok |
| original-1046 | object:aic-28503 | Aryballos (Container for Oil) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Greece | Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/28503 | unverified |
| original-1046 | object:aic-90996 | Clock | org:art-institute-of-chicago | 91.1.884 | porcelain |  | Meissen | Meissen |  | real_local | official | yes |  | https://www.artic.edu/artworks/90996 | ok |
| original-1046 | object:aic-10703 | Tibor chocolatero (Chocolate jar) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Puebla | Puebla |  | real_local | official | yes |  | https://www.artic.edu/artworks/10703 | ok |
| original-1046 | object:aic-6986 | Bridge Vessel in the Form of a Pair of Interlocked Fish | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6986 | ok |
| original-1046 | object:aic-10912 | Wounded Leopard | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10912 | ok |
| original-1046 | object:aic-40707 | Inscribed Mina'i Bowl with an Enthroned Figure and Narrative Scenes in Three Registers | org:art-institute-of-chicago | 91.1.884 | bowl |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/40707 | ok |
| original-1046 | object:aic-6488 | Ewer | org:art-institute-of-chicago | 91.1.884 | ewer (vessel) |  | England | England |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6488 | ok |
| original-1046 | object:aic-87659 | Chous (Toy Pitcher) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/87659 | ok |
| original-1046 | object:aic-32532 | Camel and Rider | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/32532 | ok |
| original-1046 | object:aic-250 | Column-Krater (Mixing Bowl) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Greece | Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/250 | ok |
| original-1046 | object:aic-12763 | Flattened Teapot (Bianhu) | org:art-institute-of-chicago | 91.1.884 | teapot |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12763 | ok |
| original-1046 | object:aic-2728 | Soup Bowl | org:art-institute-of-chicago | 91.1.884 | bowl |  | Jingdezhen | Jingdezhen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/2728 | ok |
| original-1046 | object:aic-25853 | Wine Cistern | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Italy | Italy |  | real_local | official | yes |  | https://www.artic.edu/artworks/25853 | ok |
| original-1046 | object:aic-107668 | Sugar Caster with Cover (one of a pair) | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Meissen | Meissen |  | real_local | official | yes |  | https://www.artic.edu/artworks/107668 | ok |
| original-1046 | object:aic-6323 | Vessel in the Shape of a Bird | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Trujillo | Trujillo |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6323 | ok |
| original-1046 | object:aic-6244 | Stirrup Spout Vessel with Fineline Deer Hunt Motifs | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6244 | ok |
| original-1046 | object:aic-15012 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Burslem | Burslem |  | real_local | absent | yes |  | https://www.artic.edu/artworks/15012 | ok |
| original-1046 | object:aic-9043 | Handle Spout Vessel Depicting Rows of Beans and Dots | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9043 | ok |
| original-1046 | object:aic-10894 | Cup and Saucer | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Vincennes | Vincennes |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10894 | ok |
| original-1046 | object:aic-2532 | Cover | org:art-institute-of-chicago | 91.1.884 | porcelain |  | Junyao | Junyao |  | real_local | absent | yes |  | https://www.artic.edu/artworks/2532 | ok |
| original-1046 | object:aic-15014 | Teapot Stand | org:art-institute-of-chicago | 91.1.884 | teapot |  | Burslem | Burslem |  | real_local | absent | yes |  | https://www.artic.edu/artworks/15014 | ok |
| original-1046 | object:aic-88351 | Kylix (Drinking Cup) | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/88351 | ok |
| original-1046 | object:aic-12742 | Ritual Impersonator of the Deity Xipe Totec | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Veracruz state | Veracruz state |  | real_local | official | yes |  | https://www.artic.edu/artworks/12742 | ok |
| original-1046 | object:aic-2344 | Tea Bowl | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Jingdezhen | Jingdezhen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/2344 | ok |
| original-1046 | object:aic-21517 | Ovoid Jar with Handle | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/21517 | ok |
| original-1046 | object:aic-9137 | Handle Spout Vessel in the Form of a Cat Man | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9137 | ok |
| original-1046 | object:aic-6904 | Square Handle Spout Vessel with Form of a Bird Eating a Lizard | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6904 | ok |
| original-1046 | object:aic-6355 | Handle Spout Vessel in the Form of a Figure Holding Corn Popper and Rolled Mat | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6355 | ok |
| original-1046 | object:aic-6653 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Rouen | Rouen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6653 | ok |
| original-1046 | object:aic-177 | Stamnos (Mixing Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/177 | ok |
| original-1046 | object:aic-6851 | Handle Spout Vessel with Relief Depicting a Standing Figure, Holding Farming Tools | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6851 | ok |
| original-1046 | object:aic-102079 | Volute Krater (Mixing Bowl) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Apulia | Apulia |  | real_local | official | yes |  | https://www.artic.edu/artworks/102079 | ok |
| original-1046 | object:aic-173 | Mastoid (Drinking Cup) with Handles | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/173 | ok |
| original-1046 | object:aic-367 | Pendant Depicting Apollo | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Greece | Greece |  | real_local | absent | yes |  | https://www.artic.edu/artworks/367 | ok |
| original-1046 | object:aic-10902 | Bottle (Kendi) | org:art-institute-of-chicago | 91.1.884 | ornamental piece |  | Meissen | Meissen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10902 | ok |
| original-1046 | object:aic-16052 | Mask from an Incense Burner Portraying the Old Deity of Fire | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Valley of Mexico | Valley of Mexico |  | real_local | absent | yes |  | https://www.artic.edu/artworks/16052 | ok |
| original-1046 | object:aic-18410 | Arita Ware Kakiemon Floral-shaped Bowl | org:art-institute-of-chicago | 91.1.884 | bowl |  | Japan | Japan |  | real_local | absent | yes |  | https://www.artic.edu/artworks/18410 | ok |
| original-1046 | object:aic-34351 | Serving Bowl with Miniature Figures, Arabic Blessings, and Persian Poetry | org:art-institute-of-chicago | 91.1.884 | bowl |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/34351 | ok |
| original-1046 | object:aic-120265 | Canopic Jar of Amenhotep | org:art-institute-of-chicago | 91.1.884 | canopic jar |  | Egypt | Egypt |  | real_local | official | yes |  | https://www.artic.edu/artworks/120265 | ok |
| original-1046 | object:aic-3611 | Single Spout Blackware Vessel in the Form of a Duck | org:art-institute-of-chicago | 91.1.884 | blackware (black basaltes) |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/3611 | ok |
| original-1046 | object:aic-146696 | Music Stand for the Monkey Band | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/146696 | ok |
| original-1046 | object:aic-154503 | The Abduction of Orithyia by Boreas | org:art-institute-of-chicago | 91.1.884 | statuette |  | Italy | Italy |  | real_local | absent | yes |  | https://www.artic.edu/artworks/154503 | ok |
| original-1046 | object:aic-5462 | Goat and Bee Cream Jug | org:art-institute-of-chicago | 91.1.884 | porcelain |  | Chelsea | Chelsea |  | real_local | absent | yes |  | https://www.artic.edu/artworks/5462 | ok |
| original-1046 | object:aic-20474 | Salt Cellar | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Urbino | Urbino |  | real_local | absent | yes |  | https://www.artic.edu/artworks/20474 | ok |
| original-1046 | object:aic-2511 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/2511 | ok |
| original-1046 | object:aic-102080 | Loutrophoros (Container for Bath Water) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Apulia | Apulia |  | real_local | official | yes |  | https://www.artic.edu/artworks/102080 | ok |
| original-1046 | object:aic-10545 | Jardinière | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Puebla | Puebla |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10545 | ok |
| original-1046 | object:aic-5890 | Standing Female Holding a Child in Her Arms | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Chupícuaro | Chupícuaro |  | real_local | absent | yes |  | https://www.artic.edu/artworks/5890 | ok |
| original-1046 | object:aic-25376 | Hispano-Moresque Lusterware Plate with Griffin | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Valencia | Valencia |  | real_local | absent | yes |  | https://www.artic.edu/artworks/25376 | ok |
| original-1046 | object:aic-8972 | Stirrup Spout Vessel with Fineline Bird Motifs | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8972 | ok |
| original-1046 | object:aic-34329 | House Model | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Iran | Iran |  | real_local | absent | yes |  | https://www.artic.edu/artworks/34329 | ok |
| original-1046 | object:aic-10661 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Creil | Creil |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10661 | ok |
| original-1046 | object:aic-15074 | Teacup, Coffee Cup, and Saucer | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Worcester | Worcester |  | real_local | absent | yes |  | https://www.artic.edu/artworks/15074 | ok |
| original-1046 | object:aic-3631 | Handle Spout Vessel in the Form of a Seated Man Carrying a Jar | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/3631 | ok |
| original-1046 | object:aic-30631 | Tile Fragment with Figure in a Niche | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Persia | Persia |  | real_local | official | yes |  | https://www.artic.edu/artworks/30631 | ok |
| original-1046 | object:aic-6624 | Cruet Stand | org:art-institute-of-chicago | 91.1.884 | tin-glazed ware |  | Rouen | Rouen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6624 | ok |
| original-1046 | object:aic-6360 | Stirrup Spout Vessel Depicting Man Holding Decorated Textile | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6360 | ok |
| original-1046 | object:aic-12270 | Large Bowl with Lotus Scrolls (interior) and Overlapping Petals (exterior) | org:art-institute-of-chicago | 91.1.884 | bowl |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12270 | ok |
| original-1046 | object:aic-155964 | Stirrup-Spout Vessel with Feline and Cactus | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/155964 | ok |
| original-1046 | object:aic-8766 | Jar in the Form of a Human Head with Face Painting and Showing Teeth | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8766 | ok |
| original-1046 | object:aic-6533 | Covered Vase | org:art-institute-of-chicago | 91.1.884 | vase |  | Worcester | Worcester |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6533 | ok |
| original-1046 | object:aic-102082 | Hydria (Water Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Apulia | Apulia |  | real_local | official | yes |  | https://www.artic.edu/artworks/102082 | ok |
| original-1046 | object:aic-20392 | Tea Bowl | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/20392 | ok |
| original-1046 | object:aic-8501 | Milk Jug | org:art-institute-of-chicago | 91.1.884 | porcelain |  | Mennecy | Mennecy |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8501 | ok |
| original-1046 | object:aic-151387 | Vase with Cover | org:art-institute-of-chicago | 91.1.884 | vase |  | Delft | Delft |  | real_local | official | yes |  | https://www.artic.edu/artworks/151387 | ok |
| original-1046 | object:aic-3619 | Drinking Vessel (Kero) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/3619 | ok |
| original-1046 | object:aic-87658 | Chous (Toy Pitcher) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/87658 | ok |
| original-1046 | object:aic-69763 | Bowl with Birds | org:art-institute-of-chicago | 91.1.884 | bowl |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/69763 | ok |
| original-1046 | object:aic-86645 | Tile with Qur'anic Inscription | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/86645 | ok |
| original-1046 | object:aic-12123 | Tripod Cylindrical Jar (Lian or Zun) with Equestrians and Creatures, Bear-Shaped Feet | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12123 | ok |
| original-1046 | object:aic-22525 | Duck-Shaped Ewer with Daoist Priest | org:art-institute-of-chicago | 91.1.884 | ewer (vessel) |  | Korea | Korea |  | real_local | official | yes |  | https://www.artic.edu/artworks/22525 | ok |
| original-1046 | object:aic-147008 | Entertainer | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/147008 | ok |
| original-1046 | object:aic-35367 | Armored Guardian King (Tianwang) Trampling Demon | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/35367 | ok |
| original-1046 | object:aic-3616 | Minature Handled Bowl with Textile-like Design | org:art-institute-of-chicago | 91.1.884 | bowl |  | Southern Peru | Southern Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/3616 | ok |
| original-1046 | object:aic-6588 | Bowl | org:art-institute-of-chicago | 91.1.884 | bowl |  | Frankenthal | Frankenthal |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6588 | ok |
| original-1046 | object:aic-333 | Statuette of a Siren | org:art-institute-of-chicago | 91.1.884 | statuette |  | Greece | Greece |  | real_local | absent | yes |  | https://www.artic.edu/artworks/333 | ok |
| original-1046 | object:aic-86366 | Horse | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Japan | Japan |  | real_local | official | yes |  | https://www.artic.edu/artworks/86366 | ok |
| original-1046 | object:aic-9052 | Spout Vessel in Form of a Stack of Globular Fruits | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9052 | ok |
| original-1046 | object:aic-4813 | Double Spout Bridge Vessel Depicting Long-Necked, Crested Bird with Anthropomorphic Features | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Southern Peru | Southern Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4813 | ok |
| original-1046 | object:aic-87663 | Phiale (Shallow Bowl for Pouring Ritual Libations) | org:art-institute-of-chicago | 91.1.884 | bowl |  | Cales | Cales |  | real_local | official | yes |  | https://www.artic.edu/artworks/87663 | ok |
| original-1046 | object:aic-87669 | Lekythos (Oil Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/87669 | ok |
| original-1046 | object:aic-30186 | Bowl with Tree, Fishpond, and Animal Motifs | org:art-institute-of-chicago | 91.1.884 | bowl |  | Iran | Iran |  | real_local | absent | yes |  | https://www.artic.edu/artworks/30186 | ok |
| original-1046 | object:aic-10551 | Basket | org:art-institute-of-chicago | 91.1.884 | tableware |  | Staffordshire | Staffordshire |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10551 | ok |
| original-1046 | object:aic-10406 | Crocus Pot | org:art-institute-of-chicago | 91.1.884 | ornamental piece |  | Burslem | Burslem |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10406 | ok |
| original-1046 | object:aic-137226 | Four Tiles with a Figural Scene | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/137226 | ok |
| original-1046 | object:aic-21284 | Dish with Dragons Writhing amid Floral Scrolls | org:art-institute-of-chicago | 91.1.884 | dish (vessel) |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/21284 | ok |
| original-1046 | object:aic-48991 | Armored Guardian | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/48991 | ok |
| original-1046 | object:aic-9087 | Bowl with Sculpted Female Figure with Splayed Legs in Interior | org:art-institute-of-chicago | 91.1.884 | bowl |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9087 | ok |
| original-1046 | object:aic-10607 | Basin Depicting a Cistern, Tower and Domed Building | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Puebla | Puebla |  | real_local | official | yes |  | https://www.artic.edu/artworks/10607 | ok |
| original-1046 | object:aic-9156 | Stirrup Spout Vessel Depicting a Man Riding a Llama | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9156 | ok |
| original-1046 | object:aic-6979 | Vessel in the Form of a Human Head, Probably a Trophy Head | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6979 | ok |
| original-1046 | object:aic-10647 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Creil | Creil |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10647 | ok |
| original-1046 | object:aic-158981 | Wall Fountain and Basin | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Sceaux | Sceaux |  | real_local | official | yes |  | https://www.artic.edu/artworks/158981 | ok |
| original-1046 | object:aic-4678 | Jar in the Form of a Abstract Human Face with Modeled Facial Features | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4678 | ok |
| original-1046 | object:aic-6762 | Serving Dish (Tabaq) with Vegetal and Fish-Scale Patterns | org:art-institute-of-chicago | 91.1.884 | dish (vessel) |  | Turkey | Turkey |  | real_local | official | yes |  | https://www.artic.edu/artworks/6762 | ok |
| original-1046 | object:aic-73795 | Storyteller | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Jalisco state | Jalisco state |  | real_local | official | yes |  | https://www.artic.edu/artworks/73795 | ok |
| original-1046 | object:aic-18522 | Cup in the Shape of an Archaic Bronze Vessel with Lizards | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/18522 | ok |
| original-1046 | object:aic-5844 | Jar with Repeating Depiction of Trophy Heads | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/5844 | ok |
| original-1046 | object:aic-3476 | Hydria (Water Jar) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Apulia | Apulia |  | real_local | official | yes |  | https://www.artic.edu/artworks/3476 | ok |
| original-1046 | object:aic-4733 | Small Cup Depicting a Costumed Ritual Performer | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4733 | ok |
| original-1046 | object:aic-12476 | Foliate Dish with Crane and Deer Amid Clouds | org:art-institute-of-chicago | 91.1.884 | dish (vessel) |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12476 | ok |
| original-1046 | object:aic-50214 | Allegorical Figure Representing Africa | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/50214 | ok |
| original-1046 | object:aic-14364 | Ewe and Lamb | org:art-institute-of-chicago | 91.1.884 | porcelain |  | Bow | Bow |  | real_local | absent | yes |  | https://www.artic.edu/artworks/14364 | ok |
| original-1046 | object:aic-8092 | Tripod Bowl Depicting Head of Bird on its Interior Surface | org:art-institute-of-chicago | 91.1.884 | bowl |  | Cholula | Cholula |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8092 | ok |
| original-1046 | object:aic-5943 | Vessel in the Form of a Seated Figure Holding a Duck | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Moche Valley | Moche Valley |  | real_local | absent | yes |  | https://www.artic.edu/artworks/5943 | ok |
| original-1046 | object:aic-71227 | Cross-Shaped Tile with Qur'anic Inscriptions | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Varamin | Varamin |  | real_local | official | yes |  | https://www.artic.edu/artworks/71227 | ok |
| original-1046 | object:aic-7931 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Jingdezhen | Jingdezhen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/7931 | ok |
| original-1046 | object:aic-4718 | Cup Depicting Costumed Ritual Performer | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Nazca Valley | Nazca Valley |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4718 | ok |
| original-1046 | object:aic-147007 | Winged Beast (Tomb Figure) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/147007 | ok |
| original-1046 | object:aic-12221 | Miniature Chest with Drawers (Mingqi) | org:art-institute-of-chicago | 91.1.884 | ceramics |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12221 | ok |
| original-1046 | object:aic-22200 | Stem Cup with Florets | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/22200 | ok |
| original-1046 | object:aic-9734 | Circular Box with Peacocks, Peonies, and Auspicious Motifs | org:art-institute-of-chicago | 91.1.884 | porcelain |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9734 | ok |
| original-1046 | object:aic-8937 | Stirrup Spout Vessel with Fineline Bean Warrior Motif | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8937 | ok |
| original-1046 | object:aic-93991 | Pair of Vases (Vases à Pied de Globe) | org:art-institute-of-chicago | 91.1.884 | vase |  | Sèvres | Sèvres |  | real_local | official | yes |  | https://www.artic.edu/artworks/93991 | ok |
| original-1046 | object:aic-4772 | Bowl with Repeating Depiction of a Fish or Shark | org:art-institute-of-chicago | 91.1.884 | bowl |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4772 | ok |
| original-1046 | object:aic-185165 | Bottle with Underwater Serpents | org:art-institute-of-chicago | 91.1.884 | vessel |  | Arkansas | Arkansas |  | real_local | absent | yes |  | https://www.artic.edu/artworks/185165 | ok |
| original-1046 | object:aic-2716 | Cup | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/2716 | ok |
| original-1046 | object:aic-10676 | Bowl | org:art-institute-of-chicago | 91.1.884 | bowl |  | Puebla | Puebla |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10676 | ok |
| original-1046 | object:aic-10899 | Cup and Saucer with Portrait of Benjamin Franklin | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Sèvres | Sèvres |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10899 | ok |
| original-1046 | object:aic-6397 | Vessel in the Form of a Seated Ruler | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6397 | ok |
| original-1046 | object:aic-8249 | Mezzetino | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Germany | Germany |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8249 | ok |
| original-1046 | object:aic-146688 | Drum Beater for the Monkey Band | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | official | yes |  | https://www.artic.edu/artworks/146688 | ok |
| original-1046 | object:aic-63533 | Borghese Vase | org:art-institute-of-chicago | 91.1.884 | vase |  | Burslem | Burslem |  | real_local | absent | yes |  | https://www.artic.edu/artworks/63533 | ok |
| original-1046 | object:aic-5006 | Bowl with Medallionsof Butterflies, Peonies, Chrysanthemums, Peaches, Plums and Orchidsf Butterflies | org:art-institute-of-chicago | 91.1.884 | bowl |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/5006 | ok |
| original-1046 | object:aic-189293 | Parrot Olla | org:art-institute-of-chicago | 91.1.884 | vessel |  | Pueblo of Acoma | Pueblo of Acoma |  | real_local | official | yes |  | https://www.artic.edu/artworks/189293 | ok |
| original-1046 | object:aic-12284 | Cloud-Shaped Pillow with Peony Scroll | org:art-institute-of-chicago | 91.1.884 | stoneware |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/12284 | ok |
| original-1046 | object:aic-12198 | Attendant Holding a Teapot | org:art-institute-of-chicago | 91.1.884 | statuette |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12198 | ok |
| original-1046 | object:aic-21296 | Dish with Paired Dragons, Cloudscrolls, and Flaiming Pearl | org:art-institute-of-chicago | 91.1.884 | dish (vessel) |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/21296 | ok |
| original-1046 | object:aic-176 | Mastoid (Drinking Cup) | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Athens | Athens |  | real_local | official | yes |  | https://www.artic.edu/artworks/176 | ok |
| original-1046 | object:aic-10543 | Urn | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Puebla | Puebla |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10543 | ok |
| original-1046 | object:aic-120267 | Jar with Painted Decoration | org:art-institute-of-chicago | 91.1.884 | jars |  | Egypt | Egypt |  | real_local | official | yes |  | https://www.artic.edu/artworks/120267 | ok |
| original-1046 | object:aic-3576 | Blackware Plate with Fish Incised in Interior | org:art-institute-of-chicago | 91.1.884 | blackware (black basaltes) |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/3576 | ok |
| original-1046 | object:aic-8948 | Stirrup Vessel Depicting a Supernatural within a Shell on Shoulder | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8948 | ok |
| original-1046 | object:aic-86208 | Handle Spout Vessel Depicting Anal Sex | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/86208 | ok |
| original-1046 | object:aic-8905 | Stirrup Spout Vessel with Relief Depicting a Figure and Crab in Battle | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8905 | unverified |
| original-1046 | object:aic-50215 | Allegorical Figure Representing America | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/50215 | ok |
| original-1046 | object:aic-8016 | Portrait Vessel of a Ruler | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8016 | ok |
| original-1046 | object:aic-86395 | Centerpiece and Stand with Pair of Sugar Casters | org:art-institute-of-chicago | 91.1.884 | tableware |  | Meissen | Meissen |  | real_local | official | yes |  | https://www.artic.edu/artworks/86395 | ok |
| original-1046 | object:aic-110317 | Figure of a Woman in Ceremonial Dress | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Southern Veracruz | Southern Veracruz |  | real_local | official | yes |  | https://www.artic.edu/artworks/110317 | ok |
| original-1046 | object:aic-6683 | Pitcher | org:art-institute-of-chicago | 91.1.884 | pitcher (vessel) |  | Staffordshire | Staffordshire |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6683 | ok |
| original-1046 | object:aic-117267 | Teapot | org:art-institute-of-chicago | 91.1.884 | teapot |  | Meissen | Meissen |  | real_local | official | yes |  | https://www.artic.edu/artworks/117267 | ok |
| original-1046 | object:aic-8924 | Spout Vessel with Fineline Painting Depicting a Supernatural Wearing a Shell | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8924 | ok |
| original-1046 | object:aic-17052 | The Peep Show, or the Magic Lantern (La Curiosité ou La Lanterne Magique) | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Sèvres | Sèvres |  | real_local | official | yes |  | https://www.artic.edu/artworks/17052 | ok |
| original-1046 | object:aic-6894 | Cup in the Form of a Feline Head | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Moche Valley | Moche Valley |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6894 | ok |
| original-1046 | object:aic-64461 | Horse | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/64461 | ok |
| original-1046 | object:aic-50216 | Allegorical Figure Representing Europe | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/50216 | ok |
| original-1046 | object:aic-193348 | Vase | org:art-institute-of-chicago | 91.1.884 | vase |  | France | France |  | real_local | absent | yes |  | https://www.artic.edu/artworks/193348 | ok |
| original-1046 | object:aic-12247 | Miniature Chest (Mingqi) | org:art-institute-of-chicago | 91.1.884 | ceramics |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12247 | ok |
| original-1046 | object:aic-107789 | Ewer | org:art-institute-of-chicago | 91.1.884 | ewer (vessel) |  | France | France |  | real_local | absent | yes |  | https://www.artic.edu/artworks/107789 | ok |
| original-1046 | object:aic-104488 | Lebes (Stemmed Bowl with Lid) | org:art-institute-of-chicago | 91.1.884 | bowl |  | Etruria | Etruria |  | real_local | official | yes |  | https://www.artic.edu/artworks/104488 | ok |
| original-1046 | object:aic-6612 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Moustiers-Sainte Marie | Moustiers-Sainte Marie |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6612 | ok |
| original-1046 | object:aic-146683 | Bassoon Player for the Monkey Band | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | official | yes |  | https://www.artic.edu/artworks/146683 | ok |
| original-1046 | object:aic-21653 | Foliate Cup and Stand | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/21653 | ok |
| original-1046 | object:aic-9310 | Handle Spout Vessel in the Form of a Anthropomorphic Owl with Arms Crossed over Chest | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9310 | ok |
| original-1046 | object:aic-104988 | Architectural Panel with Deer | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Eastern Java | Eastern Java |  | real_local | absent | yes |  | https://www.artic.edu/artworks/104988 | ok |
| original-1046 | object:aic-120061 | Vase d'Arezzo | org:art-institute-of-chicago | 91.1.884 | vase |  | Sèvres | Sèvres |  | real_local | absent | yes |  | https://www.artic.edu/artworks/120061 | ok |
| original-1046 | object:aic-15586 | Beehive-Shaped Water Coupe | org:art-institute-of-chicago | 91.1.884 | ceramics |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/15586 | ok |
| original-1046 | object:aic-60005 | Double Vessel Representing a Funeral Procession | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/60005 | ok |
| original-1046 | object:aic-51585 | Jug with Bartoli Coat of Arms | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Valencia region | Valencia region |  | real_local | absent | yes |  | https://www.artic.edu/artworks/51585 | ok |
| original-1046 | object:aic-193351 | Vase | org:art-institute-of-chicago | 91.1.884 | vase |  | France | France |  | real_local | absent | yes |  | https://www.artic.edu/artworks/193351 | ok |
| original-1046 | object:aic-4750 | Miniature Flared Bowl Depicting Trophy Heads and Abstract Peppers | org:art-institute-of-chicago | 91.1.884 | bowl |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4750 | ok |
| original-1046 | object:aic-4835 | Globular Jar with Repeated Abstract Motifs in Sprial Design | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Bolivia | Bolivia |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4835 | ok |
| original-1046 | object:aic-8855 | Flaring Bowl Depicting a Deer Hunting Scene on Inner Rim | org:art-institute-of-chicago | 91.1.884 | bowl |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8855 | ok |
| original-1046 | object:aic-127355 | Figure of a River God (Fleuve) | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Vincennes | Vincennes |  | real_local | official | yes |  | https://www.artic.edu/artworks/127355 | ok |
| original-1046 | object:aic-9128 | Handle Spout Vessel in Form of a Royal Messenger with the Head of a Fox | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9128 | ok |
| original-1046 | object:aic-105793 | Figure of a Seated Female | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Western Mexico | Western Mexico |  | real_local | absent | yes |  | https://www.artic.edu/artworks/105793 | ok |
| original-1046 | object:aic-32945 | Amphora with Three Dragon-Shaped Handles | org:art-institute-of-chicago | 91.1.884 | ceramics |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/32945 | ok |
| original-1046 | object:aic-9154 | Stirrup Spout Vessel in the Form of a Woman Laying on the Back of a Llama | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9154 | ok |
| original-1046 | object:aic-4789 | Plate Depicting Head of Llama on Interior | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian South Coast | Peruvian South Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4789 | ok |
| original-1046 | object:cle-152022 | Seated Guanyin | org:cleveland-museum-of-art | 91.1.884 | Sculpture | China, late Northern Song dynasty (960-1127) - Jin dynasty (1115-1234) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1984.70 | ok |
| original-1046 | object:cle-117905 | Ancestral Commemorative Head (uhunmwun-elao) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Nigeria, Benin Kingdom, Ẹdo peoples, members of the Igun Eronmwon (royal brasscasters) guild |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1938.6 | ok |
| original-1046 | object:cle-141651 | The Good Shepherd | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Anatolia, late Roman-early Christian |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1965.241 | ok |
| original-1046 | object:cle-95259 | Greek Cavalry Men Resting in Forest | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1916.1032 | ok |
| original-1046 | object:cle-144924 | Enthroned Virgin with the Writing Christ Child | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Franco-Netherlandish, active Paris(?), 15th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1970.13 | ok |
| original-1046 | object:cle-167142 | Portrait of a Man | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2009.157 | ok |
| original-1046 | object:cle-110060 | Study for "The Romancer" (Le Conteur) | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1928.661 | ok |
| original-1046 | object:cle-123778 | Disk Pendant (akrafokɔnmu) | org:cleveland-museum-of-art | 91.1.884 | Jewelry | Africa, West Africa, Ghana, Asante Empire/ Kingdom, member of the goldsmiths’ guild |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1944.290 | ok |
| original-1046 | object:cle-140434 | Standing Figure of a Beauty | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Japan, Edo period (1615–1868) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1964.366 | ok |
| original-1046 | object:cle-113549 | Quatrilobed Plaque | org:cleveland-museum-of-art | 91.1.884 | Metalwork | France, Paris, Ile-de-France, Gothic period, early 14th century |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1932.537 | ok |
| original-1046 | object:cle-168757 | Pair of Figures | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Africa, Central Africa, Democratic Republic of Congo, probably Ngbandi-style carver |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2010.459 | ok |
| original-1046 | object:cle-168759 | Female Figure of a Pair | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Africa, Central Africa, Democratic Republic of Congo, probably Ngbandi-style carver |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2010.459.2 | ok |
| original-1046 | object:cle-154244 | Countess Széchenyi | org:cleveland-museum-of-art | 91.1.884 | Painting | Austria |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1988.57 | unverified |
| original-1046 | object:cle-122344 | Portrait of Mary Anne Jolliffe | org:cleveland-museum-of-art | 91.1.884 | Painting | England, 18th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1942.640 | ok |
| original-1046 | object:cle-141487 | Woman and Water Buffalo Rhyton | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Sasanian, Iran, 600s or Turk Shahi dynasty, Kabul, Afghanistan, 500s |  |  | islamic | real_local | official | yes |  | https://clevelandart.org/art/1964.96 | ok |
| original-1046 | object:cle-133841 | Crucifixion with the Two Thieves | org:cleveland-museum-of-art | 91.1.884 | Drawing | Italy, Verona |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1956.43 | ok |
| original-1046 | object:cle-140427 | Kneeling Prophet from the Reliquary Chasse of Saint-Germain-des-Prés | org:cleveland-museum-of-art | 91.1.884 | Sculpture | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1964.360 | ok |
| original-1046 | object:cle-153389 | David: "Oh, that I had wings like a Dove! For then would I fly away, and be at rest." Psalm 55:6 | org:cleveland-museum-of-art | 91.1.884 | Painting | England, 19th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1986.74 | ok |
| original-1046 | object:cle-136667 | Nome Gods Bearing Offerings | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Egypt, New Kingdom (1540–1069 BCE), Dynasty 18, reign of Amenhotep III (1390–1352 BCE) |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1961.205 | ok |
| original-1046 | object:cle-148849 | Red-Figure Eye Cup: Warriors (A), Musician and Youths (B) | org:cleveland-museum-of-art | 91.1.884 | Ceramic | Greek, Attic |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1976.89 | ok |
| original-1046 | object:cle-157501 | Boy Drinking | org:cleveland-museum-of-art | 91.1.884 | Painting | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1994.4 | ok |
| original-1046 | object:cle-687583 | Fata Morgana | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2025.18 | ok |
| original-1046 | object:cle-138692 | Vishnu | org:cleveland-museum-of-art | 91.1.884 | Sculpture | South India, Tamil Nadu, probably Pudokkatai, early Chola Dynasty, 10th Century |  |  | south-asia | real_local | official | yes |  | https://clevelandart.org/art/1963.104.2 | ok |
| original-1046 | object:cle-146143 | Scenes from Essays in Idleness | org:cleveland-museum-of-art | 91.1.884 | Painting | Japan, Edo period (1615–1868) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1971.43 | ok |
| original-1046 | object:cle-112856 | The Crucifixion with a Carthusian Monk | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1931.449 | ok |
| original-1046 | object:cle-151964 | Figure of a Warrior | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Central Mexico, Tetzcoco?, Aztec, Post-Classic Period |  |  | americas | real_local | official | yes |  | https://clevelandart.org/art/1984.37 | ok |
| original-1046 | object:cle-148798 | Nome Gods Bearing Offerings | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Egypt, New Kingdom (1540–1069 BCE), Dynasty 18, reign of Amenhotep III (1390–1352 BCE) |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1976.51 | ok |
| original-1046 | object:cle-173167 | Winding Yarn (Interior of a Nantucket Kitchen) | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1915.682 | ok |
| original-1046 | object:cle-108809 | Wood Interior | org:cleveland-museum-of-art | 91.1.884 | Painting | United States |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1926.488 | ok |
| original-1046 | object:cle-120827 | Portrait of Catherine Clemens and Her Son, John Marcus Clemens | org:cleveland-museum-of-art | 91.1.884 | Portrait Miniature | England, 19th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1941.552 | ok |
| original-1046 | object:cle-148772 | Figure | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Africa, West Africa, Sierra Leone, Sapi-style carver |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1976.29 | ok |
| original-1046 | object:cle-168758 | Male Figure of a Pair | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Africa, Central Africa, Democratic Republic of Congo, probably Ngbandi-style carver |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2010.459.1 | ok |
| original-1046 | object:cle-150161 | Coffee Pot | org:cleveland-museum-of-art | 91.1.884 | Silver | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74.5 | ok |
| original-1046 | object:cle-120411 | Shiva | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Cambodia, Angkor, Baphuon, early 12th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1941.25 | ok |
| original-1046 | object:cle-155822 | Nathaniel Olds | org:cleveland-museum-of-art | 91.1.884 | Painting | United States, Ohio, Cleveland |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1991.134.2 | ok |
| original-1046 | object:cle-172523 | Finial with Bird (Harpy Eagle with Royal Flycatcher Crest?) | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Isthmian Region (Colombia), Sinú (Zenú), 5th century-11th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2015.3 | ok |
| original-1046 | object:cle-128072 | Reading | org:cleveland-museum-of-art | 91.1.884 | Painting | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1950.89 | ok |
| original-1046 | object:cle-159488 | The Trinity | org:cleveland-museum-of-art | 91.1.884 | Painting | Flanders |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1996.26 | ok |
| original-1046 | object:cle-107008 | The Presentation in the Temple | org:cleveland-museum-of-art | 91.1.884 | Drawing | France |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1925.1005 | ok |
| original-1046 | object:cle-143234 | Landscape with a Windmill | org:cleveland-museum-of-art | 91.1.884 | Painting | Netherlands |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1967.19 | ok |
| original-1046 | object:cle-149379 | Set of Three Panels from a Casket with Scenes from Courtly Romances | org:cleveland-museum-of-art | 91.1.884 | Ivory | France, Lorraine?, Gothic period, 14th century |  |  | europe-classical-medieval | real_local | official | yes |  | https://clevelandart.org/art/1978.39 | unverified |
| original-1046 | object:cle-111066 | Saint Jerome in a Landscape | org:cleveland-museum-of-art | 91.1.884 | Drawing | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1929.557 | ok |
| original-1046 | object:cle-150157 | Tray | org:cleveland-museum-of-art | 91.1.884 | Silver | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74.1 | ok |
| original-1046 | object:cle-150158 | Creamer | org:cleveland-museum-of-art | 91.1.884 | Silver | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74.2 | ok |
| original-1046 | object:cle-150159 | Covered Sugar Bowl | org:cleveland-museum-of-art | 91.1.884 | Silver | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74.3 | ok |
| original-1046 | object:cle-150160 | Tea Pot | org:cleveland-museum-of-art | 91.1.884 | Silver | France, Paris |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74.4 | ok |
| original-1046 | object:cle-130937 | Allegorical Figure | org:cleveland-museum-of-art | 91.1.884 | Drawing | Italy |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/1953.626 | ok |
| original-1046 | object:cle-117894 | Idiophone/Staff (ahianmwẹn-ọrọ) | org:cleveland-museum-of-art | 91.1.884 | Sculpture | Nigeria, Benin Kingdom, Ẹdo peoples, members of the Igun Eronmwon (royal brasscasters) guild |  |  | africa | real_local | official | yes |  | https://clevelandart.org/art/1938.5 | ok |
| original-1046 | object:cle-151541 | Bodhisattva | org:cleveland-museum-of-art | 91.1.884 | Sculpture | China, Tang dynasty (618-907) |  |  | east-asia | real_local | official | yes |  | https://clevelandart.org/art/1983.86 | ok |
| original-1046 | object:cle-172482 | Insect Bell Pendant | org:cleveland-museum-of-art | 91.1.884 | Metalwork | Isthmian Region (Panama), Coclé, 5th century-12th century |  |  |  | real_local | official | no | no supported core region or AIC source geography | https://clevelandart.org/art/2015.12 | ok |
| original-1046 | object:aic-6238 | Stirrup Spout Vessel Depicting Costumed Runners | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Chicama Valley | Chicama Valley |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6238 | ok |
| original-1046 | object:aic-193350 | Shell-Form Vase | org:art-institute-of-chicago | 91.1.884 | vase |  | France | France |  | real_local | absent | yes |  | https://www.artic.edu/artworks/193350 | ok |
| original-1046 | object:aic-135834 | Amulet of Bes | org:art-institute-of-chicago | 91.1.884 | amulet |  | Egypt | Egypt |  | real_local | absent | yes |  | https://www.artic.edu/artworks/135834 | ok |
| original-1046 | object:aic-30629 | Tankard (Hanap) with Ships | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | Turkey | Turkey |  | real_local | absent | yes |  | https://www.artic.edu/artworks/30629 | unverified |
| original-1046 | object:aic-6681 | Flower Vase (one of a pair) | org:art-institute-of-chicago | 91.1.884 | vase |  | Delft | Delft |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6681 | ok |
| original-1046 | object:aic-236098 | Dish with Floral and Fruit Sprays ("Gardenia Dish") | org:art-institute-of-chicago | 91.1.884 | ceramics |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/236098 | ok |
| original-1046 | object:aic-12242 | Jar with Floral Medallions | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12242 | ok |
| original-1046 | object:aic-5932 | Stamp Depicting a Plant-like Motf | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Mexico | Mexico |  | real_local | absent | yes |  | https://www.artic.edu/artworks/5932 | ok |
| original-1046 | object:aic-9101 | Blackware Cup with Abstract Faces Carved in Panels | org:art-institute-of-chicago | 91.1.884 | blackware (black basaltes) |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9101 | ok |
| original-1046 | object:aic-7903 | Soup Bowl | org:art-institute-of-chicago | 91.1.884 | bowl |  | Jingdezhen | Jingdezhen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/7903 | ok |
| original-1046 | object:aic-65000 | Jar with Dragon Chasing Flaming Pearl | org:art-institute-of-chicago | 91.1.884 | stoneware |  | Korea | Korea |  | real_local | absent | yes |  | https://www.artic.edu/artworks/65000 | ok |
| original-1046 | object:aic-6299 | Double Vessel in the Form of a Seated Monkey with Coca Bag Around Neck | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6299 | ok |
| original-1046 | object:aic-120513 | Ballplayer Figurine | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Veracruz state | Veracruz state |  | real_local | absent | yes |  | https://www.artic.edu/artworks/120513 | ok |
| original-1046 | object:aic-7889 | Tea Bowl and Saucer | org:art-institute-of-chicago | 91.1.884 | drinking vessel |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/7889 | ok |
| original-1046 | object:aic-22183 | Charger | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Lambeth | Lambeth |  | real_local | official | yes |  | https://www.artic.edu/artworks/22183 | ok |
| original-1046 | object:aic-10604 | Basin | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Puebla | Puebla |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10604 | ok |
| original-1046 | object:aic-8933 | Stirrup Spout Vessel with Fineline Bean Warrior and Weapons Motif | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8933 | ok |
| original-1046 | object:aic-120264 | Canopic Jar of Amenhotep | org:art-institute-of-chicago | 91.1.884 | canopic jar |  | Egypt | Egypt |  | real_local | official | yes |  | https://www.artic.edu/artworks/120264 | ok |
| original-1046 | object:aic-91620 | Portrait Vessel | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Peruvian North Coast | Peruvian North Coast |  | real_local | official | yes |  | https://www.artic.edu/artworks/91620 | ok |
| original-1046 | object:aic-126981 | Gaming Set, Probably Made for the Russian Court | org:art-institute-of-chicago | 91.1.884 | porcelain |  | Vienna | Vienna |  | real_local | official | yes |  | https://www.artic.edu/artworks/126981 | ok |
| original-1046 | object:aic-12229 | Dragon-Handled Amphora 三彩双龙耳瓶 | org:art-institute-of-chicago | 91.1.884 | vase |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/12229 | ok |
| original-1046 | object:aic-10410 | Tazza | org:art-institute-of-chicago | 91.1.884 | vessel for serving food |  | Delft | Delft |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10410 | ok |
| original-1046 | object:aic-80335 | Fecundity Platter | org:art-institute-of-chicago | 91.1.884 | dish (vessel) |  | Southwark | Southwark |  | real_local | absent | yes |  | https://www.artic.edu/artworks/80335 | ok |
| original-1046 | object:aic-91377 | Vessel with Marine Beings | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian South Coast | Peruvian South Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/91377 | ok |
| original-1046 | object:aic-107680 | Medallion with Head of Medusa | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Burslem | Burslem |  | real_local | absent | yes |  | https://www.artic.edu/artworks/107680 | ok |
| original-1046 | object:aic-210033 | Tripod Vessel Depicting Monkey Hunters and Traders | org:art-institute-of-chicago | 91.1.884 | vessel |  | Honduras | Honduras |  | real_local | absent | yes |  | https://www.artic.edu/artworks/210033 | ok |
| original-1046 | object:aic-22409 | Partridge Tureen | org:art-institute-of-chicago | 91.1.884 | tableware |  | Meissen | Meissen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/22409 | ok |
| original-1046 | object:aic-17203 | Figure of a Standing Warrior | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Yucatan Peninsula | Yucatan Peninsula |  | real_local | official | yes |  | https://www.artic.edu/artworks/17203 | ok |
| original-1046 | object:aic-6309 | Frog Vessel | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Santa Valley | Santa Valley |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6309 | ok |
| original-1046 | object:aic-4697 | Jar in the Form of a Warrior Holding a Sling and Club | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4697 | ok |
| original-1046 | object:aic-21408 | Vase with Stylized Flowers and Vines | org:art-institute-of-chicago | 91.1.884 | vase |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/21408 | ok |
| original-1046 | object:aic-90582 | Inscribed Bowl with a Duck | org:art-institute-of-chicago | 91.1.884 | bowl |  | Iran | Iran |  | real_local | official | yes |  | https://www.artic.edu/artworks/90582 | ok |
| original-1046 | object:aic-4753 | Bowl Depicting Foxes Attacking Human | org:art-institute-of-chicago | 91.1.884 | bowl |  | Peruvian South Coast | Peruvian South Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4753 | ok |
| original-1046 | object:aic-18415 | Kutani-Style Sweets Tray | org:art-institute-of-chicago | 91.1.884 | stoneware |  | Japan | Japan |  | real_local | absent | yes |  | https://www.artic.edu/artworks/18415 | ok |
| original-1046 | object:aic-21280 | Jar with Figural Scenes and Poem Describing the Osmanthus and Moon | org:art-institute-of-chicago | 91.1.884 | porcelain |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/21280 | ok |
| original-1046 | object:aic-21502 | Punch Pot | org:art-institute-of-chicago | 91.1.884 | salt-glazed stoneware |  | Staffordshire | Staffordshire |  | real_local | official | yes |  | https://www.artic.edu/artworks/21502 | ok |
| original-1046 | object:aic-5888 | Cylindrical Seal with Flower-like Motif | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Tlatilco | Tlatilco |  | real_local | absent | yes |  | https://www.artic.edu/artworks/5888 | ok |
| original-1046 | object:aic-40879 | Pyxis (Container for Personal Objects) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Corinth | Corinth |  | real_local | official | yes |  | https://www.artic.edu/artworks/40879 | ok |
| original-1046 | object:aic-21644 | Covered Box with Peony Blossom | org:art-institute-of-chicago | 91.1.884 | stoneware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/21644 | ok |
| original-1046 | object:aic-91415 | Vessel with Painted Landscape | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian South Coast | Peruvian South Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/91415 | ok |
| original-1046 | object:aic-136093 | Winged Scarab Amulet | org:art-institute-of-chicago | 91.1.884 | scarab |  | Egypt | Egypt |  | real_local | official | yes |  | https://www.artic.edu/artworks/136093 | ok |
| original-1046 | object:aic-146694 | Bagpiper for the Monkey Band | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | official | yes |  | https://www.artic.edu/artworks/146694 | ok |
| original-1046 | object:aic-135714 | Vase (Cuvette Mahon) | org:art-institute-of-chicago | 91.1.884 | vase |  | Sèvres | Sèvres |  | real_local | official | yes |  | https://www.artic.edu/artworks/135714 | ok |
| original-1046 | object:aic-9084 | Flaring Bowl with Textile and Exterior Basket Patternings on Interior and Exterior Surfaces | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9084 | ok |
| original-1046 | object:aic-30184 | Bowl | org:art-institute-of-chicago | 91.1.884 | bowl |  | Soltanabad | Soltanabad |  | real_local | official | yes |  | https://www.artic.edu/artworks/30184 | unverified |
| original-1046 | object:aic-235667 | Altar Set | org:art-institute-of-chicago | 91.1.884 | ceramics |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/235667 | ok |
| original-1046 | object:aic-16160 | Tile with Floral Design | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Damascus | Damascus |  | real_local | official | yes |  | https://www.artic.edu/artworks/16160 | ok |
| original-1046 | object:aic-12786 | Pair of Tomb Chamber Doors | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/12786 | ok |
| original-1046 | object:aic-12426 | Jug | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Hungary | Hungary |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12426 | ok |
| original-1046 | object:aic-12784 | Single Spout Vessel with Bird Attached to Strap Handle | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Northern Peru | Northern Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12784 | ok |
| original-1046 | object:aic-8957 | Stirrup Spout Vessel with Raised Lobster Motifs | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8957 | ok |
| original-1046 | object:aic-87124 | Plate with Scene of the Month of April | org:art-institute-of-chicago | 91.1.884 | porcelain |  | Limoges | Limoges |  | real_local | absent | yes |  | https://www.artic.edu/artworks/87124 | ok |
| original-1046 | object:aic-12474 | Dish with Peonies and Leaves | org:art-institute-of-chicago | 91.1.884 | dish (vessel) |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12474 | ok |
| original-1046 | object:aic-9353 | Portrait Vessel of a Ruler with Feline Headdress and Facial Deformities | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9353 | ok |
| original-1046 | object:aic-12183 | Pilgrim Flask (Bian Hu) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/12183 | ok |
| original-1046 | object:aic-25401 | Plate with Isaac Blessing Jacob | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Urbino | Urbino |  | real_local | absent | yes |  | https://www.artic.edu/artworks/25401 | ok |
| original-1046 | object:aic-5025 | Aryballos (Cointainer for Oil) | org:art-institute-of-chicago | 91.1.884 | vessel |  | Ancient Greece | Ancient Greece |  | real_local | official | yes |  | https://www.artic.edu/artworks/5025 | ok |
| original-1046 | object:aic-6516 | Sauceboat | org:art-institute-of-chicago | 91.1.884 | porcelain |  | Derby | Derby |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6516 | ok |
| original-1046 | object:aic-21366 | Hexagonal Vase | org:art-institute-of-chicago | 91.1.884 | vase |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/21366 | ok |
| original-1046 | object:aic-91573 | Vessel in the Form of a Royal Messenger with Ritual Runners | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/91573 | ok |
| original-1046 | object:aic-195461 | Covered Vessel with the Principal Bird and Peccary Heads | org:art-institute-of-chicago | 91.1.884 | vessel |  | Guatemala | Guatemala |  | real_local | official | yes |  | https://www.artic.edu/artworks/195461 | ok |
| original-1046 | object:aic-4763 | Bowl with Repeated Stepped Motif | org:art-institute-of-chicago | 91.1.884 | bowl |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4763 | ok |
| original-1046 | object:aic-2837 | Vessel in the Form of a Deer Impersonator | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Santa Valley | Santa Valley |  | real_local | absent | yes |  | https://www.artic.edu/artworks/2837 | unverified |
| original-1046 | object:aic-25392 | Plate with Narcissus, Cupid, and Echo Transformed | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Urbino | Urbino |  | real_local | absent | yes |  | https://www.artic.edu/artworks/25392 | ok |
| original-1046 | object:aic-12065 | Granary (Cang) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/12065 | ok |
| original-1046 | object:aic-21531 | Ovoid Jar with Vertical Ribs and Two-Loop Handles | org:art-institute-of-chicago | 91.1.884 | stoneware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/21531 | ok |
| original-1046 | object:aic-12099 | Dragon Head Ladle | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12099 | ok |
| original-1046 | object:aic-12438 | Jug | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Austria | Austria |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12438 | ok |
| original-1046 | object:aic-51825 | "Inkstone" in the Form of a Double-Headed Turtle | org:art-institute-of-chicago | 91.1.884 | ceramics |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/51825 | ok |
| original-1046 | object:aic-6976 | Blackware Vessel in the Form of a Figure Fishing, Possibly Ai-Apec, with a Crab | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Moche Valley | Moche Valley |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6976 | ok |
| original-1046 | object:aic-68730 | Sugar Bowl and Stand | org:art-institute-of-chicago | 91.1.884 | sugar bowl |  | Vincennes | Vincennes |  | real_local | official | yes |  | https://www.artic.edu/artworks/68730 | ok |
| original-1046 | object:aic-10916 | Coffee Pot | org:art-institute-of-chicago | 91.1.884 | teaware |  | Ansbach | Ansbach |  | real_local | absent | yes |  | https://www.artic.edu/artworks/10916 | ok |
| original-1046 | object:aic-6963 | Vessel in the Form of a Fisherman in a Reed Boat | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6963 | ok |
| original-1046 | object:aic-12794 | Pillar from Tomb Chamber | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/12794 | ok |
| original-1046 | object:aic-8265 | Jar | org:art-institute-of-chicago | 91.1.884 | vessel |  | Haycock Township | Haycock Township |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8265 | ok |
| original-1046 | object:aic-68244 | Bust of Shakespeare | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Burslem | Burslem |  | real_local | absent | yes |  | https://www.artic.edu/artworks/68244 | ok |
| original-1046 | object:aic-127885 | Canopic Jar of Amenhotep | org:art-institute-of-chicago | 91.1.884 | canopic jar |  | Egypt | Egypt |  | real_local | official | yes |  | https://www.artic.edu/artworks/127885 | ok |
| original-1046 | object:aic-6382 | Spout Vessel Depicting Two Skeletal Figures in Erotic Scene Attached to Handle | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6382 | ok |
| original-1046 | object:aic-43060 | Incense Burner in the Form of a Duck | org:art-institute-of-chicago | 91.1.884 | ceramics |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/43060 | ok |
| original-1046 | object:aic-8986 | Bencharong (Five-Colored) Ware, Covered Jar | org:art-institute-of-chicago | 91.1.884 | porcelain |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8986 | ok |
| original-1046 | object:aic-184326 | Plate | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | France | France |  | real_local | absent | yes |  | https://www.artic.edu/artworks/184326 | ok |
| original-1046 | object:aic-21187 | Jar with Paired Dragons Chasing Flaming Pearls amid Stylized Clouds | org:art-institute-of-chicago | 91.1.884 | porcelain |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/21187 | ok |
| original-1046 | object:aic-135727 | Vase (Vase à oreilles) | org:art-institute-of-chicago | 91.1.884 | vase |  | Sèvres | Sèvres |  | real_local | absent | yes |  | https://www.artic.edu/artworks/135727 | ok |
| original-1046 | object:aic-9253 | Vessel in the Form of a Deer Impersonator | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Chimbote | Chimbote |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9253 | ok |
| original-1046 | object:aic-91495 | Vessel | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Cuzco | Cuzco |  | real_local | absent | yes |  | https://www.artic.edu/artworks/91495 | ok |
| original-1046 | object:aic-21891 | Flask with Fish | org:art-institute-of-chicago | 91.1.884 | stoneware |  | Korea | Korea |  | real_local | absent | yes |  | https://www.artic.edu/artworks/21891 | ok |
| original-1046 | object:aic-124832 | Mythological Scene Depicting a Deity with a Bundle | org:art-institute-of-chicago | 91.1.884 | vessel for serving drinks |  | Guatemala | Guatemala |  | real_local | absent | yes |  | https://www.artic.edu/artworks/124832 | ok |
| original-1046 | object:aic-193361 | Vase with Pinched Neck | org:art-institute-of-chicago | 91.1.884 | vase |  | France | France |  | real_local | absent | yes |  | https://www.artic.edu/artworks/193361 | ok |
| original-1046 | object:aic-25349 | Drug Jar (Albarello) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Urbania | Urbania |  | real_local | absent | yes |  | https://www.artic.edu/artworks/25349 | ok |
| original-1046 | object:aic-25335 | Drug Jar (Albarello) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Siena | Siena |  | real_local | absent | yes |  | https://www.artic.edu/artworks/25335 | ok |
| original-1046 | object:aic-8908 | Stirrup Vessel Incised with Supernatural Battle Scene | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/8908 | ok |
| original-1046 | object:aic-146878 | Bust of Louis, Dauphin of France | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Sèvres | Sèvres |  | real_local | absent | yes |  | https://www.artic.edu/artworks/146878 | ok |
| original-1046 | object:aic-6348 | Vessel in the Form of a Courtly Musician | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6348 | ok |
| original-1046 | object:aic-4805 | Collared Jar Depicting Costumed Ritual Performer Holding Checkerboard Staff | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peru | Peru |  | real_local | absent | yes |  | https://www.artic.edu/artworks/4805 | ok |
| original-1046 | object:aic-143586 | Vase | org:art-institute-of-chicago | 91.1.884 | vase |  | Hungary | Hungary |  | real_local | official | yes |  | https://www.artic.edu/artworks/143586 | ok |
| original-1046 | object:aic-25230 | Ewer | org:art-institute-of-chicago | 91.1.884 | ewer (vessel) |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/25230 | ok |
| original-1046 | object:aic-189294 | Vessel with Black-and-White Motifs | org:art-institute-of-chicago | 91.1.884 | vessel |  | Pueblo of Acoma | Pueblo of Acoma |  | real_local | official | yes |  | https://www.artic.edu/artworks/189294 | ok |
| original-1046 | object:aic-6947 | Portrait Vessel of a Man with a Cleft Lip and Tattoos | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6947 | ok |
| original-1046 | object:aic-50217 | Allegorical Figure Representing Asia | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/50217 | ok |
| original-1046 | object:aic-6666 | Plaque (one of a pair) | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Delft | Delft |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6666 | ok |
| original-1046 | object:aic-9124 | Vessel in the Form of an Arm | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian North Coast | Peruvian North Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9124 | ok |
| original-1046 | object:aic-6980 | Vessel of a Harvester | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Peruvian South Coast | Peruvian South Coast |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6980 | ok |
| original-1046 | object:aic-7925 | Oval Dish | org:art-institute-of-chicago | 91.1.884 | dish (vessel) |  | Jingdezhen | Jingdezhen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/7925 | ok |
| original-1046 | object:aic-37716 | Model of a Pigsty and Latrines | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/37716 | ok |
| original-1046 | object:aic-9028 | Torso From a Doll | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Tanágra | Tanágra |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9028 | ok |
| original-1046 | object:aic-12119 | Wellhead with Dragon Heads | org:art-institute-of-chicago | 91.1.884 | ceramics |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/12119 | ok |
| original-1046 | object:aic-146691 | Hurdy-Gurdy Player for the Monkey Band | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | official | yes |  | https://www.artic.edu/artworks/146691 | ok |
| original-1046 | object:aic-151359 | Figure of a Seated Chieftain | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Nayarit state | Nayarit state |  | real_local | official | yes |  | https://www.artic.edu/artworks/151359 | ok |
| original-1046 | object:aic-9046 | Stirrup Spout Vessel Depicting Diagonal Rows of Peanuts | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Santa Valley | Santa Valley |  | real_local | absent | yes |  | https://www.artic.edu/artworks/9046 | ok |
| original-1046 | object:aic-53517 | Bean-Shaped Pillow with Peony Scrolls | org:art-institute-of-chicago | 91.1.884 | stoneware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/53517 | ok |
| original-1046 | object:aic-180744 | Camel | org:art-institute-of-chicago | 91.1.884 | earthenware |  | China | China |  | real_local | absent | yes |  | https://www.artic.edu/artworks/180744 | ok |
| original-1046 | object:aic-102982 | Ewer and Basin (Pot a l'Eau et jatte Feuille d'Eau) | org:art-institute-of-chicago | 91.1.884 | ewer (vessel) |  | Sèvres | Sèvres |  | real_local | official | yes |  | https://www.artic.edu/artworks/102982 | ok |
| original-1046 | object:aic-111030 | Architectural Relief Depicting the Gigantomachy (Battle Between Gods and Giants) | org:art-institute-of-chicago | 91.1.884 | architectural fragment |  | Etruria | Etruria |  | real_local | official | yes |  | https://www.artic.edu/artworks/111030 | ok |
| original-1046 | object:aic-6406 | Cup Depicting Rows of Lobsters or Crayfish | org:art-institute-of-chicago | 91.1.884 | earthenware |  | Nazca Valley | Nazca Valley |  | real_local | absent | yes |  | https://www.artic.edu/artworks/6406 | ok |
| original-1046 | object:aic-133709 | Immortals Riding Dragons: Section of a Tomb Pediment | org:art-institute-of-chicago | 91.1.884 | ceramics |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/133709 | ok |
| original-1046 | object:aic-67547 | Medusa | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Etruria | Etruria |  | real_local | absent | yes |  | https://www.artic.edu/artworks/67547 | ok |
| original-1046 | object:aic-72153 | Autumn | org:art-institute-of-chicago | 91.1.884 | sculpture |  | Meissen | Meissen |  | real_local | absent | yes |  | https://www.artic.edu/artworks/72153 | ok |
| original-1046 | object:aic-135738 | Plate from the Charlotte Louise Service | org:art-institute-of-chicago | 91.1.884 | plate (general, dish) |  | Sèvres | Sèvres |  | real_local | absent | yes |  | https://www.artic.edu/artworks/135738 | ok |
| original-1046 | object:aic-73254 | Buddhist Water Sprinkler (Kundika) | org:art-institute-of-chicago | 91.1.884 | stoneware |  | China | China |  | real_local | official | yes |  | https://www.artic.edu/artworks/73254 | ok |
| original-1046 | object:aic-41665 | Figurine of Elephant and Rider | org:art-institute-of-chicago | 91.1.884 | ceramics |  | Thailand | Thailand |  | real_local | absent | yes |  | https://www.artic.edu/artworks/41665 | ok |
| new-quality-import | object:met-23354 | Miquelet Gun of Prince Abu Muslim Khan Tarkovsky, Shamkhal of Tarki (1797–1860) | org:metropolitan-museum-of-art | 91.1.884 | Firearms-Guns-Flintlock | Dagestani, Kubachi | Country of Origin, Russia, Caucasus, Dagestan, Kubachi | Russia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/23354 | blocked |
| new-quality-import | object:met-23382 | Percussion Pistol | org:metropolitan-museum-of-art | 91.1.884 | Firearms-Pistols-Percussion | Caucasian, Dagestan, probably Kubachi | Country of Origin, Dagestan | Dagestan |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/23382 | blocked |
| new-quality-import | object:met-24497 | Miquelet Pistol | org:metropolitan-museum-of-art | 91.1.884 | Firearms-Pistols-Miquelet | Caucasian, Dagestan, probably Kubachi | Country of Origin, Russia, Caucasus, Dagestan, Kubachi | Russia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/24497 | blocked |
| new-quality-import | object:met-25004 | Dagger with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Daggers | African, Sudan | Country of Origin, Sudan | Sudan | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/25004 | blocked |
| new-quality-import | object:met-25612 | Two Arrowheads | org:metropolitan-museum-of-art | 91.1.884 | Archery Equipment-Arrowheads | Egyptian, Thebes | Country of Origin, Egypt, Thebes | Egypt | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/25612 | blocked |
| new-quality-import | object:met-31158 | Jungle Knife with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Knives | Philippine, Yakan | Country of Origin, Philippines, Basilan | Philippines |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/31158 | blocked |
| new-quality-import | object:met-31750 | Knife | org:metropolitan-museum-of-art | 91.1.884 | Knives | North African (Berber) | Country of Origin, North Africa | North Africa | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/31750 | blocked |
| new-quality-import | object:met-31889 | Pair of Stirrups | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Stirrups | Nigerian | Country of Origin, Nigeria | Nigeria | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/31889 | blocked |
| new-quality-import | object:met-31893 | Pair of Prick Spurs | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | North African | Country of Origin |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/31893 | blocked |
| new-quality-import | object:met-31968 | Shirt of Mail | org:metropolitan-museum-of-art | 91.1.884 | Mail | North African | Country of Origin |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/31968 | blocked |
| new-quality-import | object:met-32273 | Cartridge Cases (gazyr) and Bag | org:metropolitan-museum-of-art | 91.1.884 | Firearms Accessories | Caucasian, Dagestan, probably Kubachi | Country of Origin, Russia, Caucasus, Dagestan, Kubachi | Russia |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/32273 | blocked |
| new-quality-import | object:met-85576 | Man's kente (prestige cloth) | org:metropolitan-museum-of-art | 91.1.884 | Textiles | Asante-Akan peoples | Ghana, Kumasi | Ghana | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/85576 | blocked |
| new-quality-import | object:met-85658 | Dress | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Womenswear |  | Made in, Egypt | Egypt | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/85658 | blocked |
| new-quality-import | object:met-85659 | Dress | org:metropolitan-museum-of-art | 91.1.884 | Main dress-Womenswear |  | Made in, Egypt | Egypt | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/85659 | blocked |
| new-quality-import | object:met-188180 | Spoon | org:metropolitan-museum-of-art | 91.1.884 | Natural Substances |  |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/188180 | blocked |
| new-quality-import | object:met-194985 | Box with cover | org:metropolitan-museum-of-art | 91.1.884 | Metalwork-Brass |  |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/194985 | blocked |
| new-quality-import | object:met-198873 | Saint John the Baptist with Five Kneeling Women | org:metropolitan-museum-of-art | 91.1.884 | Glass-Stained |  |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/198873 | blocked |
| new-quality-import | object:met-205315 | Saint Joseph and the Christ Child | org:metropolitan-museum-of-art | 91.1.884 | Sculpture-Miniature |  |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/205315 | blocked |
| new-quality-import | object:met-215301 | Fragment | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Laces |  |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/215301 | blocked |
| new-quality-import | object:met-229644 | Two joined lappets | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Laces |  |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/229644 | blocked |
| new-quality-import | object:met-229649 | Edging | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Laces |  |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/229649 | blocked |
| new-quality-import | object:met-240419 | Terracotta vase in the form of a fish | org:metropolitan-museum-of-art | 91.1.884 | Vases | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/240419 | blocked |
| new-quality-import | object:met-240817 | Terracotta vessel | org:metropolitan-museum-of-art | 91.1.884 | Vases | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/240817 | blocked |
| new-quality-import | object:met-243464 | Gold finger ring | org:metropolitan-museum-of-art | 91.1.884 | Gold and Silver | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243464 | blocked |
| new-quality-import | object:met-243560 | Gold ring with sphinx or lion-shaped scaraboid | org:metropolitan-museum-of-art | 91.1.884 | Gold and Silver | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243560 | blocked |
| new-quality-import | object:met-243561 | Gold ring with glass scarab | org:metropolitan-museum-of-art | 91.1.884 | Gold and Silver | Egyptian or Phoenician |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243561 | blocked |
| new-quality-import | object:met-243594 | Silver ring with "Men-kheper-ra" scarab | org:metropolitan-museum-of-art | 91.1.884 | Gold and Silver | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243594 | blocked |
| new-quality-import | object:met-243596 | Silver ring with scarab | org:metropolitan-museum-of-art | 91.1.884 | Gold and Silver | Egyptian or Levantine |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243596 | blocked |
| new-quality-import | object:met-243713 | Lapis lazuli heart amulet | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Stone | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243713 | blocked |
| new-quality-import | object:met-243716 | Jasper amulet in the form of a frog | org:metropolitan-museum-of-art | 91.1.884 | Gold and Silver | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243716 | blocked |
| new-quality-import | object:met-243717 | Red jasper amulet of the sun on the horizon | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Stone | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243717 | blocked |
| new-quality-import | object:met-243718 | Red jasper amulet of tyet | org:metropolitan-museum-of-art | 91.1.884 | Gold and Silver | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243718 | blocked |
| new-quality-import | object:met-243719 | Red jasper amulet of tyet | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Stone | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243719 | blocked |
| new-quality-import | object:met-243725 | Chalcedony amulet, thunderbolt | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Stone | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243725 | blocked |
| new-quality-import | object:met-243726 | Jasper amulet of headrest | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Stone | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243726 | blocked |
| new-quality-import | object:met-243727 | Pair of red jasper earrings | org:metropolitan-museum-of-art | 91.1.884 | Gold and Silver | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243727 | blocked |
| new-quality-import | object:met-243728 | Earring, slit | org:metropolitan-museum-of-art | 91.1.884 | Gold and Silver | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243728 | blocked |
| new-quality-import | object:met-243729 | Faience amulet in the form of the dwarf god Pataikos | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Faience | Egyptian, Ptolemaic |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243729 | blocked |
| new-quality-import | object:met-243730 | Faience amulet in the form of the dwarf god Pataikos | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Faience | Egyptian |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243730 | blocked |
| new-quality-import | object:met-243731 | Faience amulet in the form of the dwarf god Pataikos | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Faience | Egyptian, Ptolemaic |  |  | africa | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/243731 | blocked |
| new-quality-import | object:met-22635 | Shield Boss | org:metropolitan-museum-of-art | 91.1.884 | Shields-Parts of | Western European, Gallo-Roman (found in Vermand, France) | Country of Origin |  | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22635 | blocked |
| new-quality-import | object:met-22636 | Shield Grip | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Ironwork | Western European, Gallo-Roman (found in Vermand, France) | Country of Origin |  | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22636 | blocked |
| new-quality-import | object:met-24685 | Helmet ( Spangenhelm ) | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Byzantine or Germanic | Country of Origin |  | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24685 | blocked |
| new-quality-import | object:met-25610 | Axe Head | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | European, Italian peninsula, possibly Etruscan | Country of Origin, Italy | Italy | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/25610 | blocked |
| new-quality-import | object:met-25613 | Spear Head | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Etruscan | Country of Origin, Italy | Italy | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/25613 | blocked |
| new-quality-import | object:met-26485 | Icon Fragment | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Paintings | Byzantine or Crusader | Excavated in, Israel, near Acre | Israel | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/26485 | blocked |
| new-quality-import | object:met-27801 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/27801 | blocked |
| new-quality-import | object:met-29174 | Horse Tack Ornament | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Bits | Roman-German | Country of Origin, probably Germany | probably Germany | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29174 | blocked |
| new-quality-import | object:met-29175 | Horse Tack Ornament | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Horse Trappings | Roman-Germanic | Country of Origin, probably Germany | probably Germany | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29175 | blocked |
| new-quality-import | object:met-29176 | Horse Tack Ornament | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Horse Trappings | Roman-German | Country of Origin, probably Germany | probably Germany | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29176 | blocked |
| new-quality-import | object:met-29177 | Button, maybe for a Horse Tack | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment | possibly Roman | Country of Origin |  | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29177 | blocked |
| new-quality-import | object:met-29178 | Button, maybe for a Horse Tack | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment | possibly Roman | Country of Origin |  | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29178 | blocked |
| new-quality-import | object:met-29179 | Prick Spur | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | possibly Roman or Celtic | Country of Origin |  | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29179 | blocked |
| new-quality-import | object:met-29180 | Prick Spur | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | possibly Roman or Celtic | Country of Origin |  | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29180 | blocked |
| new-quality-import | object:met-29183 | Prick Spur | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Greek or Italic | Country of Origin, Italy | Italy | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29183 | blocked |
| new-quality-import | object:met-29191 | Prick Spur | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Gallo-Roman | Found, France, Paris | France | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29191 | blocked |
| new-quality-import | object:met-29273 | Prick Spur | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Gallo-Roman | Country of Origin, Germany | Germany | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29273 | blocked |
| new-quality-import | object:met-29343 | Snaffle Bit | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Bits | Villanovan or Etruscan | Country of Origin, Italy | Italy | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29343 | blocked |
| new-quality-import | object:met-29345 | Snaffle Bit | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Bits | Visigothic | Country of Origin, Spain | Spain |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/29345 | blocked |
| new-quality-import | object:met-29365 | Cavesson (Psálion) | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Bits | Roman or Thracian | Country of Origin, Possibly Italy | Possibly Italy | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29365 | blocked |
| new-quality-import | object:met-30350 | Primer | org:metropolitan-museum-of-art | 91.1.884 | Firearms Accessories-Flasks & Primers | Greek | Country of Origin, Greece | Greece | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/30350 | blocked |
| new-quality-import | object:met-31161 | Sword (Yatagan) with Scabbard | org:metropolitan-museum-of-art | 91.1.884 | Swords | Cretan or Southwest Greek; blade, Balkan | Country of Origin, Balkans |  | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/31161 | blocked |
| new-quality-import | object:met-32883 | Prick Spur | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Carolingian | Country of Origin |  | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/32883 | blocked |
| new-quality-import | object:met-32954 | Coin Nomisma Isaac II | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Coins and Medals | Byzantine | Country of Origin, Byzantium | Byzantium | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/32954 | blocked |
| new-quality-import | object:met-32956 | Nomisma of Alexius III (1105-1203) | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Coins and Medals | Byzantine | Country of Origin, Byzantium | Byzantium | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/32956 | blocked |
| new-quality-import | object:met-33032 | Prick Spur | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Gallo-Roman or British-Roman | Said to be found in, United Kingdom, London | United Kingdom | europe-classical-medieval | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/33032 | blocked |
| new-quality-import | object:met-33035 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33035 | blocked |
| new-quality-import | object:met-33036 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33036 | blocked |
| new-quality-import | object:met-33037 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33037 | blocked |
| new-quality-import | object:met-33038 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33038 | blocked |
| new-quality-import | object:met-33039 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin, Spain or Portugal | Spain or Portugal |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33039 | blocked |
| new-quality-import | object:met-33040 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin, Spain or Portugal | Spain or Portugal |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33040 | blocked |
| new-quality-import | object:met-33041 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin, Spain or Portugal | Spain or Portugal |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33041 | blocked |
| new-quality-import | object:met-33042 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin, Spain or Portugal | Spain or Portugal |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33042 | blocked |
| new-quality-import | object:met-33043 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33043 | blocked |
| new-quality-import | object:met-33044 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin, Spain or Portugal | Spain or Portugal |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33044 | blocked |
| new-quality-import | object:met-33045 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33045 | blocked |
| new-quality-import | object:met-33046 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33046 | blocked |
| new-quality-import | object:met-33047 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33047 | blocked |
| new-quality-import | object:met-33048 | Buckle Shank | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Buckles & Ornament | Visigothic | Country of Origin |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33048 | blocked |
| new-quality-import | object:met-24652 | Powder Horn | org:metropolitan-museum-of-art | 91.1.884 | Firearms Accessories-Powder Horns | Native American, possibly Penobscot | Country of Origin, United States | United States | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24652 | blocked |
| new-quality-import | object:met-25607 | Pair of Stirrups | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Stirrups | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/25607 | blocked |
| new-quality-import | object:met-27236 | Shield ( Adarga ) | org:metropolitan-museum-of-art | 91.1.884 | Shields | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/27236 | blocked |
| new-quality-import | object:met-29222 | Rowel Spur (Left) | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29222 | blocked |
| new-quality-import | object:met-29255 | Rowel Spur | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29255 | blocked |
| new-quality-import | object:met-29261 | Pair of Rowel Spurs | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Mexican, possibly Chihuahua | Country of Origin, Mexico, possibly Chihuahua | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29261 | blocked |
| new-quality-import | object:met-29309 | Stirrup | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Stirrups | Peruvian | Country of Origin, Peru | Peru | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29309 | blocked |
| new-quality-import | object:met-29323 | Pair of Stirrups | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Stirrups | South Mexican or Guatemalan | Country of Origin, Guatemala | Guatemala | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29323 | blocked |
| new-quality-import | object:met-29503 | Pair of Stirrups | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Stirrups | Peruvian | Country of Origin, Peru | Peru | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29503 | blocked |
| new-quality-import | object:met-29558 | Stirrup | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Stirrups | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29558 | blocked |
| new-quality-import | object:met-29603 | Pair of Stirrups | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Stirrups | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/29603 | blocked |
| new-quality-import | object:met-32230 | Pair of Rowel Spurs | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/32230 | blocked |
| new-quality-import | object:met-32231 | Pair of Rowel Spurs | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/32231 | blocked |
| new-quality-import | object:met-32362 | Stirrup | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Stirrups | Peruvian | Country of Origin, Peru | Peru | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/32362 | blocked |
| new-quality-import | object:met-32892 | Rowel Spur (Left) | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/32892 | blocked |
| new-quality-import | object:met-33009 | Medal Showing Charles III of Spain, 1778 | org:metropolitan-museum-of-art | 91.1.884 | Miscellaneous-Coins and Medals | Spanish, Mexico | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/33009 | blocked |
| new-quality-import | object:met-33534 | Pair of Rowel Spurs | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/33534 | blocked |
| new-quality-import | object:met-33535 | Pair of Rowel Spurs | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/33535 | blocked |
| new-quality-import | object:met-33553 | Ring Bit | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Bits | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/33553 | blocked |
| new-quality-import | object:met-33594 | Pair of Rowel Spurs | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/33594 | blocked |
| new-quality-import | object:met-33608 | Pair of Rowel Spurs | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/33608 | blocked |
| new-quality-import | object:met-33636 | Curb Bit | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Bits | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/33636 | blocked |
| new-quality-import | object:met-34114 | Pair of Rowel Spurs | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Spurs | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/34114 | blocked |
| new-quality-import | object:met-35176 | Powder Horn | org:metropolitan-museum-of-art | 91.1.884 | Firearms Accessories-Powder Horns | Mexican | Country of Origin, Mexico | Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/35176 | blocked |
| new-quality-import | object:met-35702 | Pair of Miquelet Pistols | org:metropolitan-museum-of-art | 91.1.884 | Firearms-Guns-Miquelet | Colonial Spanish, probably Mexico | Country of Origin, probably Mexico | probably Mexico | americas | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/35702 | blocked |
| new-quality-import | object:met-21466 | Hanging depicting a European conflict in South India | org:metropolitan-museum-of-art | 91.1.884 | Textiles-Painted and Dyed |  |  |  |  | real_local | absent | no | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/21466 | blocked |
| new-quality-import | object:met-21922 | Shield (Dhál) | org:metropolitan-museum-of-art | 91.1.884 | Shields | Indian | Country of Origin, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21922 | blocked |
| new-quality-import | object:met-22100 | Priming Flask | org:metropolitan-museum-of-art | 91.1.884 | Firearms Accessories-Flasks & Primers | Indian, probably Deccan | Country of Origin, India, probably Deccan | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22100 | blocked |
| new-quality-import | object:met-22747 | Spearhead | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Indian | Country of Origin, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22747 | blocked |
| new-quality-import | object:met-22848 | Cuirass | org:metropolitan-museum-of-art | 91.1.884 | Armor Parts-Cuirasses | Indian, Hyderabad | Country of Origin, India, Hyderabad | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22848 | blocked |
| new-quality-import | object:met-22871 | Saber with Scabbard | org:metropolitan-museum-of-art | 91.1.884 | Swords | grip, Indian; guard, scabbard, and decoration on blade, Turkish; blade, Iranian | Country of Origin, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22871 | blocked |
| new-quality-import | object:met-22872 | Dagger with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Daggers | Hilt, Indian, Mughal; blade and sheath, Turkish, Ottoman | Country of Origin, Turkey | Turkey | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22872 | blocked |
| new-quality-import | object:met-22873 | Dagger with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Daggers | Indian | Country of Origin, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22873 | blocked |
| new-quality-import | object:met-22938 | Smallsword with Scabbard | org:metropolitan-museum-of-art | 91.1.884 | Swords | Northern Indian, for the Western market | Country of Origin, Northern India | Northern India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22938 | blocked |
| new-quality-import | object:met-23725 | Priming Flask | org:metropolitan-museum-of-art | 91.1.884 | Firearms Accessories-Flasks & Primers | Indian | Country of Origin, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/23725 | blocked |
| new-quality-import | object:met-24004 | Helmet and Arm Guards | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Indian | Country of Origin, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24004 | blocked |
| new-quality-import | object:met-24006 | Shirt and Leg Defenses of Mail | org:metropolitan-museum-of-art | 91.1.884 | Mail | Iranian or Indian | Country of Origin, Iran | Iran | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24006 | blocked |
| new-quality-import | object:met-24008 | Armor of Mail and Plate | org:metropolitan-museum-of-art | 91.1.884 | Armor for Man | Indian, Sindh (now Pakistan) | Country of Origin, Pakistan, Sindh | Pakistan | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24008 | blocked |
| new-quality-import | object:met-24013 | Mail Shirt | org:metropolitan-museum-of-art | 91.1.884 | Mail | Indian or Iranian | Country of Origin, Iran | Iran | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24013 | blocked |
| new-quality-import | object:met-24029 | Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Indian, Deccan, possibly Golconda | Country of Origin, India, Andhra Pradesh, probably Golconda | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24029 | blocked |
| new-quality-import | object:met-24192 | Coat of Mail and Plate | org:metropolitan-museum-of-art | 91.1.884 | Coat of mail and plate | Indian | Country of Origin, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24192 | blocked |
| new-quality-import | object:met-24208 | Arm Guard (Dastana) | org:metropolitan-museum-of-art | 91.1.884 | Armor Parts | Indian | Country of Origin, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24208 | blocked |
| new-quality-import | object:met-24291 | Saddle, Saddle Pad, Stirrups, Rein, Stirrup Straps, Bit and Bridle, Breaststrap, Tassel, and Crupper | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Saddles | Tibetan | Country of Origin, Tibet | Tibet | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24291 | blocked |
| new-quality-import | object:met-24292 | Shield (Dhàl) | org:metropolitan-museum-of-art | 91.1.884 | Shields | Indian, probably Rajastan | Country of Origin, India, probably Rajastan | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24292 | blocked |
| new-quality-import | object:met-24297 | Dagger with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Daggers | Indian, Mughal | Country of Origin, India | India | south-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/24297 | blocked |
| new-quality-import | object:met-21975 | Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Southern Russian or Iranian | Country of Origin, Russia, Southern Russia | Russia | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21975 | blocked |
| new-quality-import | object:met-21976 | Turban Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Turkish, possibly Istanbul, in the style of Turkman armor | Country of Origin, Turkey, possibly Istanbul | Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21976 | blocked |
| new-quality-import | object:met-21977 | Turban Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Turkish or Iranian | Country of Origin, Turkey | Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21977 | blocked |
| new-quality-import | object:met-21978 | Turban Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Turkish, possibly Istanbul, in the style of Turkman armor | Country of Origin, Turkey, possibly Istanbul | Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21978 | blocked |
| new-quality-import | object:met-22012 | Turban Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Turkish, in the style of Turkman armor | Country of Origin, Turkey | Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22012 | blocked |
| new-quality-import | object:met-22013 | Turban Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Turkish, possibly Istanbul, in the style of Turkman armor | Country of Origin, Turkey, possibly Istanbul | Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22013 | blocked |
| new-quality-import | object:met-22014 | Turban Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Western Iranian, in the style of Turkman armor | Country of Origin, Iran, Western Iran | Iran | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22014 | blocked |
| new-quality-import | object:met-22211 | Field Ensign | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | possibly Turkish | Country of Origin, possibly Turkey | possibly Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22211 | blocked |
| new-quality-import | object:met-22212 | Lance Head | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | Syrian or Egyptian | Country of Origin, Egypt | Egypt | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22212 | blocked |
| new-quality-import | object:met-22214 | Helmet | org:metropolitan-museum-of-art | 91.1.884 | Helmets | Turkish | Country of Origin, Turkey | Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22214 | blocked |
| new-quality-import | object:met-22375 | Mace | org:metropolitan-museum-of-art | 91.1.884 | Shafted Weapons | probably Turkish | Country of Origin, probably Turkey | probably Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22375 | blocked |
| new-quality-import | object:met-22398 | Saddle | org:metropolitan-museum-of-art | 91.1.884 | Equestrian Equipment-Saddles | Turkish | Country of Origin, Turkey | Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22398 | blocked |
| new-quality-import | object:met-22415 | Mail Shirt | org:metropolitan-museum-of-art | 91.1.884 | Mail | Syrian or Turkish | Country of Origin, Turkey | Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22415 | blocked |
| new-quality-import | object:met-22911 | Dagger with Sheath | org:metropolitan-museum-of-art | 91.1.884 | Daggers | blade, Turkish; hilt and scabbard, European, possibly Italian | Country of Origin, possibly Italy | possibly Italy | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/22911 | blocked |
| new-quality-import | object:met-23360 | Armor for Man and Horse | org:metropolitan-museum-of-art | 91.1.884 | Armor for Horse and Man | Turkish | Country of Origin, Turkey | Turkey | islamic | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/23360 | blocked |
| new-quality-import | object:met-21811 | Blade and Mounting for a Sword (Katana) | org:metropolitan-museum-of-art | 91.1.884 | Swords | Japanese | Country of Origin, Japan | Japan | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21811 | blocked |
| new-quality-import | object:met-21813 | Fencing Shoulder and Arm Guard | org:metropolitan-museum-of-art | 91.1.884 | Fencing Equipment | Japanese | Country of Origin, Japan | Japan | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21813 | blocked |
| new-quality-import | object:met-21814 | Sword guard ( Tsuba ) Depicting Bodhidharma (達磨図鐔) | org:metropolitan-museum-of-art | 91.1.884 | Sword Furniture-Tsuba | Japanese | Country of Origin, Japan | Japan | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21814 | blocked |
| new-quality-import | object:met-21818 | Mounting for a Dagger (Tantō) | org:metropolitan-museum-of-art | 91.1.884 | Daggers | Japanese | Country of Origin, Japan | Japan | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21818 | blocked |
| new-quality-import | object:met-21821 | Blade and Mounting for a Short Sword (Wakizashi) | org:metropolitan-museum-of-art | 91.1.884 | Swords | Japanese | Country of Origin, Japan, Fukui Prefecture | Japan | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21821 | blocked |
| new-quality-import | object:met-21822 | Blade and Mounting for a Dagger (Tantō) | org:metropolitan-museum-of-art | 91.1.884 | Daggers | Japanese | Country of Origin, Japan | Japan | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21822 | blocked |
| new-quality-import | object:met-21823 | Blade and Mounting for a Double-Edged Dagger (Ken) | org:metropolitan-museum-of-art | 91.1.884 | Daggers | Japanese | Country of Origin, Japan | Japan | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21823 | blocked |
| new-quality-import | object:met-21824 | Blade and Mounting for a Dagger (Tantō) | org:metropolitan-museum-of-art | 91.1.884 | Daggers | Japanese | Country of Origin, Japan | Japan | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21824 | blocked |
| new-quality-import | object:met-21827 | Blade and Mounting for a Dagger (Tantō) | org:metropolitan-museum-of-art | 91.1.884 | Daggers | Japanese | Country of Origin, Japan | Japan | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21827 | blocked |
| new-quality-import | object:met-21829 | Blade and Mounting for a Short Sword (Wakizashi) | org:metropolitan-museum-of-art | 91.1.884 | Swords | Japanese | Country of Origin, Japan, Okayama Prefecture | Japan | east-asia | real_local | absent | yes |  | https://www.metmuseum.org/art/collection/search/21829 | blocked |

## Appendix B — Image-repair ledger

| id | provider | official image URL | local bytes |
|---|---|---|---:|
| object:cle-94136 | Cleveland Museum of Art | https://openaccess-cdn.clevelandart.org/1914.680/1914.680_web.jpg | 1638 |
| object:met-126673 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/ao/web-large/DP-27227-001.jpg | 1380 |
| object:met-141570 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/ci/web-large/2008.190.135_F.jpg | 1628 |
| object:met-24312 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-36_25_1265-001-2.jpg | 1324 |
| object:met-24467 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP160635.jpg | 1306 |
| object:met-25007 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/91.1.903_001may2014.jpg | 1100 |
| object:met-27623 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/49.48_001july2014.jpg | 1298 |
| object:met-30640 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2007_002jan2015.jpg | 1764 |
| object:met-30642 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2009_001jan2015.jpg | 1512 |
| object:met-30656 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2043_001jan2015.jpg | 1048 |
| object:met-30657 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2044_001jan2015.jpg | 1762 |
| object:met-30658 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2045_001jan2015.jpg | 1798 |
| object:met-30672 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2059ab_002jan2015.jpg | 1422 |
| object:met-30687 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2076_001jan2015.jpg | 966 |
| object:met-30688 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2077_001jan2015.jpg | 916 |
| object:met-30689 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2078_001jan2015.jpg | 1022 |
| object:met-30690 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2079_001jan2015.jpg | 948 |
| object:met-30691 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2080_001jan2015.jpg | 916 |
| object:met-30692 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2081_001jan2015.jpg | 934 |
| object:met-30704 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.1991ab_002jan2015.jpg | 1246 |
| object:rijks-ng-1978-127-11003-w | Rijksmuseum | https://iiif.micr.io/XdhiA/full/max/0/default.jpg | 1510 |
| object:rijks-ng-1978-127-11004-w | Rijksmuseum | https://iiif.micr.io/JFBMV/full/max/0/default.jpg | 1162 |
| object:cle-134843 | Cleveland Museum of Art | https://openaccess-cdn.clevelandart.org/1957.40/1957.40_web.jpg | 1566 |
| object:cle-122348 | Cleveland Museum of Art | https://openaccess-cdn.clevelandart.org/1942.644/1942.644_web.jpg | 1576 |
| object:cle-163543 | Cleveland Museum of Art | https://openaccess-cdn.clevelandart.org/2004.85/2004.85_web.jpg | 1020 |
| object:cle-125978 | Cleveland Museum of Art | https://openaccess-cdn.clevelandart.org/1948.206/1948.206_web.jpg | 1440 |
| object:cle-112320 | Cleveland Museum of Art | https://openaccess-cdn.clevelandart.org/1930.742/1930.742_web.jpg | 1192 |
| object:cle-136459 | Cleveland Museum of Art | https://openaccess-cdn.clevelandart.org/1960.37/1960.37_web.jpg | 1776 |
| object:aic-161 | Art Institute of Chicago | https://www.artic.edu/iiif/2/1bc27523-6b27-d9b1-4ea0-ec436d6fd95e/full/400,/0/default.jpg | 1626 |
| object:aic-9090 | Art Institute of Chicago | https://www.artic.edu/iiif/2/b13348c3-a27d-356d-8c1b-0b12ea91fcb4/full/400,/0/default.jpg | 1790 |
| object:aic-367 | Art Institute of Chicago | https://www.artic.edu/iiif/2/4ba70797-1116-3ca7-75c8-0336bfaba48f/full/400,/0/default.jpg | 1630 |
| object:aic-12270 | Art Institute of Chicago | https://www.artic.edu/iiif/2/6408f51f-ae13-9a38-e14c-3937e66ba52e/full/400,/0/default.jpg | 1452 |
| object:aic-3619 | Art Institute of Chicago | https://www.artic.edu/iiif/2/3459c00e-3452-7140-5158-0bc8c81a8f2b/full/400,/0/default.jpg | 1376 |
| object:aic-21653 | Art Institute of Chicago | https://www.artic.edu/iiif/2/c038b5e0-c4b7-553c-17dc-a32ac4c3ac06/full/400,/0/default.jpg | 1610 |
| object:aic-15586 | Art Institute of Chicago | https://www.artic.edu/iiif/2/81ebe940-c6a6-fcfe-3bd2-4b1e7b6d7d2f/full/400,/0/default.jpg | 1526 |
| object:cle-150157 | Cleveland Museum of Art | https://openaccess-cdn.clevelandart.org/1980.74.1/1980.74.1_web.jpg | 1226 |
| object:cle-117894 | Cleveland Museum of Art | https://openaccess-cdn.clevelandart.org/1938.5/1938.5_web.jpg | 1638 |
| object:aic-12794 | Art Institute of Chicago | https://www.artic.edu/iiif/2/95ad6d6b-941c-0070-adfe-f8e956a0c9a0/full/400,/0/default.jpg | 1396 |
| object:aic-73254 | Art Institute of Chicago | https://www.artic.edu/iiif/2/7e14f803-6b47-a882-567e-7fbff70e601d/full/400,/0/default.jpg | 1698 |
| object:met-23354 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP166301.jpg | 1038 |
| object:met-23382 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP219407.jpg | 1586 |
| object:met-24497 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP158635.jpg | 1838 |
| object:met-25004 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/91.1.893ab_003may2014.jpg | 1778 |
| object:met-25612 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-08_99_16-001.jpg | 1956 |
| object:met-31158 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.1382a_b_001_Apr2017.jpg | 3132 |
| object:met-31750 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.770_002june2014.jpg | 1164 |
| object:met-31889 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-36_25_533a_b-005.jpg | 2612 |
| object:met-31893 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-36_25_544ab-001.jpg | 2328 |
| object:met-31968 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-36_25_490-003-2-Edit.jpg | 4412 |
| object:met-32273 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP159251.jpg | 6604 |
| object:met-85576 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/ao/web-large/1972.56.1.JPG | 4298 |
| object:met-85658 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/is/web-large/CI51.112.11_F.jpg | 4132 |
| object:met-85659 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/is/web-large/CI56.6.11_F.jpg | 3046 |
| object:met-188180 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/es/web-large/DP-21041-103.jpg | 1066 |
| object:met-194985 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/es/web-large/DP137825.jpg | 4156 |
| object:met-198873 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/es/web-large/LC-41_170_10.jpg | 15038 |
| object:met-205315 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/es/web-large/DP148783.jpg | 3560 |
| object:met-215301 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/es/web-large/DP8294.jpg | 4240 |
| object:met-229644 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/es/web-large/225884.jpg | 2790 |
| object:met-229649 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/es/web-large/GT38a.jpg | 7276 |
| object:met-240419 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP-35503-001.jpg | 2880 |
| object:met-240817 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP-35499-001.jpg | 3024 |
| object:met-243464 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP-39079-001.jpg | 1720 |
| object:met-243560 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP-32787-001.jpg | 2884 |
| object:met-243561 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP-32788-001.jpg | 4084 |
| object:met-243594 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP-31265-001.jpg | 5794 |
| object:met-243596 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP-32792-001.jpg | 2844 |
| object:met-243713 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP121803.jpg | 2490 |
| object:met-243716 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP121804.jpg | 1614 |
| object:met-243717 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP121805.jpg | 1696 |
| object:met-243718 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP121806.jpg | 1752 |
| object:met-243719 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP121807.jpg | 1480 |
| object:met-243725 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/74514457.jpg | 2276 |
| object:met-243726 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP121808.jpg | 2032 |
| object:met-243727 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/74514459.jpg | 1746 |
| object:met-243728 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/74514460.jpg | 2464 |
| object:met-243729 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP121809.jpg | 2746 |
| object:met-243730 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP121810.jpg | 3202 |
| object:met-243731 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/gr/web-large/DP121811.jpg | 2974 |
| object:met-22635 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DT257906.jpg | 2966 |
| object:met-22636 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP30680.jpg | 1388 |
| object:met-24685 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DT757.jpg | 6606 |
| object:met-25610 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-08_99_14-002-Edit.jpg | 2236 |
| object:met-25613 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-08_99_21-001.jpg | 2248 |
| object:met-26485 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP156967.jpg | 2108 |
| object:met-27801 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_152_14-004.jpg | 3984 |
| object:met-29174 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_229-001.jpg | 3120 |
| object:met-29175 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_231-001.jpg | 2390 |
| object:met-29176 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_232-001.jpg | 1398 |
| object:met-29177 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_233-001.jpg | 1190 |
| object:met-29178 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_234-001.jpg | 1024 |
| object:met-29179 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_240-002.jpg | 1136 |
| object:met-29180 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_242-002.jpg | 1476 |
| object:met-29183 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_246-004.jpg | 1596 |
| object:met-29191 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_256-005.jpg | 1724 |
| object:met-29273 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_382-002.jpg | 1586 |
| object:met-29343 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_494-001.jpg | 2172 |
| object:met-29345 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_496-001.jpg | 2714 |
| object:met-29365 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_527-005.jpg | 2660 |
| object:met-30350 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.2405_001_Mar2017.jpg | 3068 |
| object:met-31161 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-36_25_1336a_b-001.jpg | 1344 |
| object:met-32883 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-23_192_2-003.jpg | 2026 |
| object:met-32954 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/22.122.1_002nov2014.jpg | 2788 |
| object:met-32956 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/22.122.3_002nov2014.jpg | 1268 |
| object:met-33032 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-21_183_4-003.jpg | 1530 |
| object:met-33035 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_1-001.jpg | 4158 |
| object:met-33036 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_2-001.jpg | 3134 |
| object:met-33037 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_3-003.jpg | 2100 |
| object:met-33038 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_4-012.jpg | 2270 |
| object:met-33039 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_5-001.jpg | 3102 |
| object:met-33040 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP30393.jpg | 5126 |
| object:met-33041 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_7-001.jpg | 2990 |
| object:met-33042 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_8-001.jpg | 4096 |
| object:met-33043 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_9-001.jpg | 2972 |
| object:met-33044 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_10-001.jpg | 3566 |
| object:met-33045 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_11-001.jpg | 3338 |
| object:met-33046 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_12-001.jpg | 3832 |
| object:met-33047 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_13-001.jpg | 2964 |
| object:met-33048 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-20_153_14-001.jpg | 4436 |
| object:met-24652 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-37_131_16ab-004.jpg | 2412 |
| object:met-25607 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/08.56.11a_007june2015.jpg | 5536 |
| object:met-27236 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-14_25_752-002-2-Edit.jpg | 4666 |
| object:met-29222 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_295-001.jpg | 3316 |
| object:met-29255 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_346-001.jpg | 3374 |
| object:met-29261 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_357_358-001.jpg | 3190 |
| object:met-29309 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_428-003.jpg | 2986 |
| object:met-29323 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-42_50_470_471-004.jpg | 4364 |
| object:met-29503 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-38_123_1_2-011.jpg | 3614 |
| object:met-29558 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-37_117-014.jpg | 4412 |
| object:met-29603 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-37_187_1_2-007.jpg | 4488 |
| object:met-32230 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-32_75_212_213-001.jpg | 3344 |
| object:met-32231 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-32_75_214_215-004.jpg | 3820 |
| object:met-32362 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-30_55-004.jpg | 3052 |
| object:met-32892 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-23_192_18-002.jpg | 2890 |
| object:met-33009 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/22.122.60_001nov2014.jpg | 4550 |
| object:met-33534 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-15_116_1_2-001.jpg | 3190 |
| object:met-33535 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-15_116_3_4-001.jpg | 2388 |
| object:met-33553 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP-12795-001.jpg | 3202 |
| object:met-33594 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-14_25_1723ab-002.jpg | 3736 |
| object:met-33608 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-14_25_1740ab-003.jpg | 3364 |
| object:met-33636 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-14_25_1791-005.jpg | 3942 |
| object:met-34114 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/29.158.515a_006mar2014.jpg | 4372 |
| object:met-35176 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/89.4.1144_002Sept2014.jpg | 2172 |
| object:met-35702 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/2011.361-362.jpg | 5002 |
| object:met-21466 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/es/web-large/DP291194.jpg | 19378 |
| object:met-21922 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/sfma02.5.4_165461.jpg | 12400 |
| object:met-22100 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP158300.jpg | 2762 |
| object:met-22747 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/AA13.jpg | 1312 |
| object:met-22848 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP219403.jpg | 3420 |
| object:met-22871 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP215265.jpg | 4144 |
| object:met-22872 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP158185.jpg | 2716 |
| object:met-22873 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP-14790-003.jpg | 2718 |
| object:met-22938 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/LC-26_145_338a_b-002.jpg | 3912 |
| object:met-23725 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP158306.jpg | 2830 |
| object:met-24004 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/36.25.68_005mar2015.jpg | 4046 |
| object:met-24006 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP147307.jpg | 5374 |
| object:met-24008 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP-38576-003.jpg | 3362 |
| object:met-24013 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP147309.jpg | 4426 |
| object:met-24029 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP152944.jpg | 2736 |
| object:met-24192 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/264309.jpg | 14182 |
| object:met-24208 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP-651-001.jpg | 3558 |
| object:met-24291 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP124301.jpg | 5772 |
| object:met-24292 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP153433.jpg | 6906 |
| object:met-24297 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/23.232.8ab_003july2014.jpg | 2138 |
| object:met-21975 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP152914.jpg | 1894 |
| object:met-21976 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP147136.jpg | 4674 |
| object:met-21977 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP147139.jpg | 4878 |
| object:met-21978 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP147281.jpg | 4080 |
| object:met-22012 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP147289.jpg | 4682 |
| object:met-22013 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP147295.jpg | 4648 |
| object:met-22014 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP219401.jpg | 3720 |
| object:met-22211 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP163318.jpg | 2374 |
| object:met-22212 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP160618.jpg | 830 |
| object:met-22214 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP151773.jpg | 3736 |
| object:met-22375 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP163743.jpg | 1980 |
| object:met-22398 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP217121.jpg | 5262 |
| object:met-22415 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP147153.jpg | 6532 |
| object:met-22911 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP157693.jpg | 2474 |
| object:met-23360 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP153624.jpg | 4442 |
| object:met-21811 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/sfsbx11s2.JPG | 2036 |
| object:met-21813 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/14.100.448.jpg | 6702 |
| object:met-21814 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/91.1.800_003jan2014.jpg | 5078 |
| object:met-21818 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP-31980-001.jpg | 1452 |
| object:met-21821 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP-31981-001.jpg | 1290 |
| object:met-21822 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP-31986-001.jpg | 1392 |
| object:met-21823 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP-31987-001.jpg | 1328 |
| object:met-21824 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP-31988-001.jpg | 1034 |
| object:met-21827 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP-31989-001.jpg | 1332 |
| object:met-21829 | The Metropolitan Museum of Art | https://images.metmuseum.org/CRDImages/aa/web-large/DP-31990-001.jpg | 1362 |

## Appendix C — Main-display exclusions (455 records)

| id | museum | accession | reason | source URL |
|---|---|---|---|---|
| object:cle-455557 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://openaccess-api.clevelandart.org/api/artworks/455557 |
| object:met-1000 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/1000 |
| object:met-1001 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/1001 |
| object:met-1002 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/1002 |
| object:met-1003 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/1003 |
| object:met-1004 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/1004 |
| object:met-1005 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/1005 |
| object:met-1006 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/1006 |
| object:met-1007 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/1007 |
| object:met-1008 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/1008 |
| object:met-1035 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/1035 |
| object:met-104368 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/104368 |
| object:met-106363 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/106363 |
| object:met-106957 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/106957 |
| object:met-109742 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/109742 |
| object:met-116529 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/116529 |
| object:met-1171 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/1171 |
| object:met-117564 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/117564 |
| object:met-123048 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/123048 |
| object:met-123076 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/123076 |
| object:met-123098 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/123098 |
| object:met-123220 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/123220 |
| object:met-123905 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/123905 |
| object:met-124296 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/124296 |
| object:met-127074 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/127074 |
| object:met-127201 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/127201 |
| object:met-127633 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/127633 |
| object:met-13965 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/13965 |
| object:met-13974 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/13974 |
| object:met-141476 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141476 |
| object:met-141478 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141478 |
| object:met-141483 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141483 |
| object:met-141484 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141484 |
| object:met-141487 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141487 |
| object:met-141494 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141494 |
| object:met-141495 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141495 |
| object:met-141553 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141553 |
| object:met-141570 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141570 |
| object:met-141576 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141576 |
| object:met-141731 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141731 |
| object:met-141762 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/141762 |
| object:met-15927 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/15927 |
| object:met-17691 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/17691 |
| object:met-17692 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/17692 |
| object:met-17693 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/17693 |
| object:met-17695 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/17695 |
| object:met-17704 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/17704 |
| object:met-202998 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/202998 |
| object:met-204272 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/204272 |
| object:met-204273 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/204273 |
| object:met-204274 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/204274 |
| object:met-204275 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/204275 |
| object:met-204277 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/204277 |
| object:met-204278 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/204278 |
| object:met-204279 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/204279 |
| object:met-204280 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/204280 |
| object:met-23017 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/23017 |
| object:met-23378 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/23378 |
| object:met-241305 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/241305 |
| object:met-241307 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/241307 |
| object:met-24312 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/24312 |
| object:met-24313 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/24313 |
| object:met-24315 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/24315 |
| object:met-26824 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/26824 |
| object:met-27387 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/27387 |
| object:met-30640 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30640 |
| object:met-30642 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30642 |
| object:met-30644 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30644 |
| object:met-30645 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30645 |
| object:met-30656 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30656 |
| object:met-30657 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30657 |
| object:met-30658 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30658 |
| object:met-30672 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30672 |
| object:met-30687 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30687 |
| object:met-30688 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30688 |
| object:met-30689 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30689 |
| object:met-30690 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30690 |
| object:met-30691 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30691 |
| object:met-30692 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30692 |
| object:met-30704 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/30704 |
| object:met-307481 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/307481 |
| object:met-311197 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/311197 |
| object:met-311950 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/311950 |
| object:met-313620 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/313620 |
| object:met-313623 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/313623 |
| object:met-313626 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/313626 |
| object:met-313628 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/313628 |
| object:met-313647 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/313647 |
| object:met-38954 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/38954 |
| object:met-444408 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/444408 |
| object:met-451094 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/451094 |
| object:met-6388 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/6388 |
| object:met-6551 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/6551 |
| object:met-81588 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/81588 |
| object:met-8262 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/8262 |
| object:met-8268 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/8268 |
| object:met-832287 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/832287 |
| object:met-923639 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/923639 |
| object:rijks-ng-1977-118-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1977-118-W |
| object:rijks-ng-1978-127-10501-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1978-127-10501-W |
| object:rijks-ng-1978-127-10502-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1978-127-10502-W |
| object:rijks-ng-1978-127-10504-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1978-127-10504-W |
| object:rijks-ng-1978-127-10751-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1978-127-10751-W |
| object:rijks-ng-1978-127-11003-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1978-127-11003-W |
| object:rijks-ng-1978-127-11004-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1978-127-11004-W |
| object:rijks-ng-1978-127-11078-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1978-127-11078-W |
| object:rijks-ng-1978-127-11079-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1978-127-11079-W |
| object:rijks-ng-1978-127-11080-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1978-127-11080-W |
| object:rijks-ng-1978-127-11084-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1978-127-11084-W |
| object:rijks-ng-1978-127-23500-w | org:rijksmuseum | 91.1.884 | official classification missing | NG-1978-127-23500-W |
| work:cle-136178 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://openaccess-api.clevelandart.org/api/artworks/136178 |
| work:met-11366 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/11366 |
| work:met-12902 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/12902 |
| work:met-12928 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/12928 |
| work:met-12929 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/12929 |
| work:met-12965 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/12965 |
| work:met-12966 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/12966 |
| work:met-13014 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/13014 |
| work:met-13020 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/13020 |
| work:met-15026 | org:metropolitan-museum-of-art | 91.1.884 | official classification missing | https://www.metmuseum.org/art/collection/search/15026 |
| work:met-334004 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/334004 |
| object:cle-107189 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1925.1188 |
| object:cle-97996 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1917.626 |
| object:cle-132047 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1954.602 |
| object:cle-145999 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1971.2 |
| object:cle-135336 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.34 |
| object:cle-150156 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74 |
| object:cle-140001 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1963.673 |
| object:cle-95272 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1916.1044 |
| object:cle-153619 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1987.147 |
| object:cle-119014 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1940.1200 |
| object:cle-136291 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1960.176.3 |
| object:cle-104769 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1923.1096 |
| object:cle-94979 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1915.534 |
| object:cle-102578 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1921.1239 |
| object:cle-92937 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1922.1133 |
| object:cle-151904 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1927.1984 |
| object:cle-110180 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1928.8 |
| object:cle-141639 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1965.233 |
| object:cle-149112 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1977.43 |
| object:cle-135299 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.31 |
| object:cle-93014 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1917.1335 |
| object:cle-135382 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.39 |
| object:cle-128391 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1951.355 |
| object:cle-140161 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1964.160 |
| object:cle-125104 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1946.83 |
| object:cle-138464 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1962.37 |
| object:cle-127571 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1950.250 |
| object:cle-109245 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1927.393 |
| object:cle-160885 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1999.173 |
| object:cle-140408 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1964.351 |
| object:cle-117032 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1937.577 |
| object:cle-135428 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.425 |
| object:cle-131819 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1954.392 |
| object:cle-150389 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1981.18 |
| object:cle-148758 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1976.2 |
| object:cle-138359 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1962.292 |
| object:cle-137259 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1962.2 |
| object:cle-98268 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1917.946 |
| object:cle-122351 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1942.647 |
| object:cle-126769 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1949.186 |
| object:cle-149410 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1978.63 |
| object:cle-135661 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1959.190 |
| object:cle-135214 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.23 |
| object:cle-97155 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1916.793 |
| object:cle-134072 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1956.578 |
| object:cle-125249 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1947.209 |
| object:cle-124089 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1944.90 |
| object:cle-136510 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1960.81 |
| object:cle-155783 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1991.110 |
| object:cle-136911 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1961.39 |
| object:cle-147017 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1972.48 |
| object:cle-143602 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1967.63 |
| object:cle-135539 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.67 |
| object:cle-149768 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1979.80 |
| object:cle-156112 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1991.45 |
| object:cle-149665 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1979.57 |
| object:cle-155665 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1991.1 |
| object:cle-122338 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1942.635 |
| object:cle-171296 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2014.12 |
| object:cle-148753 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1926.1976 |
| object:cle-106841 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1924.859 |
| object:cle-135920 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1959.42 |
| object:cle-147938 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1974.39 |
| object:cle-128392 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1951.356 |
| object:cle-128842 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1951.454 |
| object:cle-153603 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1987.136 |
| object:cle-155860 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1991.163 |
| object:cle-160289 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1998.168 |
| object:cle-135538 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.66 |
| object:cle-142792 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1966.49 |
| object:cle-103366 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1921.428 |
| object:cle-119143 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1940.129 |
| object:cle-138885 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1963.256 |
| object:cle-140078 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1963.91 |
| object:cle-129799 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1952.233 |
| object:cle-148021 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1975.101 |
| object:cle-122349 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1942.645 |
| object:cle-119132 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1940.128 |
| object:cle-98627 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1918.328 |
| object:cle-145450 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1971.1 |
| object:cle-146148 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1971.47 |
| object:cle-113202 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1932.227 |
| object:cle-172815 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1922.684 |
| object:cle-145463 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1971.101 |
| object:cle-159234 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1995.5 |
| object:cle-106088 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1924.195 |
| object:cle-115405 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1936.19 |
| object:cle-135310 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.32 |
| object:cle-152834 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1985.72 |
| object:cle-144743 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1969.53 |
| object:cle-149041 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1977.182 |
| object:cle-153765 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1987.62 |
| object:cle-129216 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1952.109 |
| object:cle-112876 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1931.462 |
| object:cle-135185 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.21 |
| object:cle-121188 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1942.1065 |
| object:cle-123168 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1943.392 |
| object:cle-141935 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1965.474 |
| object:cle-136217 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1960.117 |
| object:cle-135420 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.42 |
| object:cle-144495 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1969.2 |
| object:cle-114684 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1934.29 |
| object:cle-119326 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1940.228 |
| object:cle-142298 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1966.13 |
| object:cle-129300 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1952.17 |
| object:cle-145473 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1971.102 |
| object:cle-130360 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1953.125 |
| object:cle-125101 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1946.80 |
| object:cle-149105 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1977.37.1 |
| object:cle-149107 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1977.37.3 |
| object:cle-108541 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1926.247 |
| object:cle-102549 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1921.1180 |
| object:cle-108544 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1926.25 |
| object:cle-125103 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1946.82 |
| object:cle-149108 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1977.37.4 |
| object:cle-137319 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1962.247 |
| object:cle-173641 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1915.722 |
| object:cle-97165 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1916.801 |
| object:cle-145960 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1971.166 |
| object:cle-170235 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2012.41 |
| object:cle-132367 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1954.834 |
| object:cle-130391 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1953.155 |
| object:cle-146416 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1972.119 |
| object:cle-130457 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1953.212 |
| object:cle-136680 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1961.219 |
| object:cle-99445 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1919.1018 |
| object:cle-143775 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1968.212 |
| object:cle-135931 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1959.43 |
| object:cle-142734 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1966.443 |
| object:cle-125234 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1947.196 |
| object:cle-131820 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1954.393 |
| object:cle-122920 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1943.179 |
| object:cle-97166 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1916.802 |
| object:cle-92936 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1922.1132 |
| object:cle-142738 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1966.447 |
| object:cle-149106 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1977.37.2 |
| object:cle-148301 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1975.3 |
| object:cle-143152 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1967.134 |
| object:cle-142476 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1966.238 |
| object:cle-99443 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1919.1016 |
| object:cle-172828 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1933.2291 |
| object:cle-125247 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1947.207 |
| object:cle-157016 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1993.165 |
| object:cle-148297 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1975.263 |
| object:cle-108555 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1926.26 |
| object:cle-159838 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1997.15 |
| object:cle-124040 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1944.524 |
| object:cle-124092 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1944.93 |
| object:cle-111479 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1929.96 |
| object:cle-93234 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1926.1653 |
| object:cle-128838 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1951.453 |
| object:cle-302209 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2017.100 |
| object:cle-130392 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1953.156 |
| object:cle-99429 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1919.1006 |
| object:cle-142769 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1966.473 |
| object:cle-156855 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1992.70 |
| object:cle-142716 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1966.432 |
| object:cle-128074 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1950.90 |
| object:cle-163042 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2003.6.3 |
| object:cle-163043 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2003.6.4 |
| object:cle-130150 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1952.529 |
| object:cle-124679 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1946.164 |
| object:cle-112316 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1930.739 |
| object:cle-118679 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1939.68 |
| object:cle-127572 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1950.251 |
| object:cle-140492 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1964.40 |
| object:cle-109507 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1928.16 |
| object:cle-141444 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1964.88 |
| object:cle-118475 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1939.509 |
| object:cle-169187 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2011.110 |
| object:cle-99417 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1919.1.1 |
| object:cle-113164 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1932.179 |
| object:cle-108743 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1926.428 |
| object:cle-141549 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1965.15 |
| object:cle-143803 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1968.23 |
| object:cle-156813 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1992.398 |
| object:cle-115163 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1935.310 |
| object:cle-135173 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.20 |
| object:cle-123424 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1943.654 |
| object:cle-150693 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1982.124 |
| object:cle-135875 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1959.38 |
| object:cle-123435 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1943.659 |
| object:cle-136290 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1960.176.2 |
| object:cle-122348 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1942.644 |
| object:cle-163543 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2004.85 |
| object:cle-167459 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2009.271 |
| object:cle-136682 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1961.220 |
| object:cle-102417 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1921.106 |
| object:cle-136289 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1960.176.1 |
| object:cle-136922 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1961.40 |
| object:cle-136207 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1960.108 |
| object:cle-169465 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2011.3 |
| object:cle-122340 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1942.637 |
| object:cle-95287 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1916.1056 |
| object:cle-141476 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1964.89 |
| object:cle-173965 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1930.851 |
| object:cle-150955 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1982.36 |
| object:cle-162973 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2003.40 |
| object:cle-131814 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1954.387 |
| object:cle-92844 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2020.110 |
| object:cle-165186 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2007.180 |
| object:cle-130163 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1952.542 |
| object:cle-136509 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1960.80 |
| object:cle-173164 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2020.216 |
| object:cle-148963 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1977.120 |
| object:cle-143278 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1967.215 |
| object:cle-543981 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2023.122 |
| object:cle-147479 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1973.212 |
| object:cle-109042 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1927.208 |
| object:cle-109295 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1927.437 |
| object:cle-110565 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1929.13 |
| object:cle-127227 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1949.544 |
| object:cle-112320 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1930.742 |
| object:cle-168417 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2010.2 |
| object:cle-136459 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1960.37 |
| object:cle-157331 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1994.195 |
| object:cle-155510 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1990.23 |
| object:cle-115783 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1936.496 |
| object:cle-141168 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1964.420 |
| object:cle-122347 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1942.643 |
| object:cle-173263 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1925.1409 |
| object:cle-111702 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1930.23 |
| object:cle-166195 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2008.145 |
| object:cle-170257 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2012.43 |
| object:cle-96263 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1916.1979.1 |
| object:cle-131337 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1954.128 |
| object:cle-137195 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1962.151 |
| object:cle-111435 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1929.920 |
| object:cle-140148 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1964.150 |
| object:cle-147020 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1972.50 |
| object:cle-119614 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1940.465 |
| object:cle-123431 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1943.657 |
| object:cle-100824 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1920.120 |
| object:cle-96262 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1916.1979 |
| object:cle-112958 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1931.55 |
| object:cle-122345 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1942.641 |
| object:cle-128394 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1951.358 |
| object:cle-143174 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1967.152 |
| object:cle-136656 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1961.198 |
| object:cle-135515 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.54 |
| object:cle-143206 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1967.17 |
| object:cle-128363 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1951.323 |
| object:cle-134949 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1957.496 |
| object:cle-145452 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1971.100 |
| object:cle-150841 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1982.247 |
| object:cle-134237 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1956.719 |
| object:cle-164629 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2006.138 |
| object:cle-144968 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1970.162 |
| object:cle-134951 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1957.498 |
| object:cle-135238 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.25 |
| object:cle-150083 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1980.288 |
| object:cle-155432 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1990.160 |
| object:cle-159277 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1995.72 |
| object:cle-139729 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1963.502 |
| object:cle-127115 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1949.439 |
| object:cle-123806 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1944.319 |
| object:cle-144967 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1970.161 |
| object:cle-144966 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1970.160 |
| object:cle-152006 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1984.59 |
| object:cle-128056 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1950.8 |
| object:cle-156517 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1992.230 |
| object:cle-168194 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2009.81 |
| object:cle-117766 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1938.387 |
| object:cle-129221 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1952.113 |
| object:cle-135341 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1958.344 |
| object:cle-81391 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2020.109 |
| object:cle-131583 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1954.2 |
| object:cle-136390 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1960.26 |
| object:cle-160142 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1998.1 |
| object:cle-115161 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1935.308 |
| object:cle-95259 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1916.1032 |
| object:cle-144924 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1970.13 |
| object:cle-167142 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2009.157 |
| object:cle-110060 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1928.661 |
| object:cle-123778 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1944.290 |
| object:cle-168757 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2010.459 |
| object:cle-168759 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2010.459.2 |
| object:cle-154244 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1988.57 |
| object:cle-122344 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1942.640 |
| object:cle-133841 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1956.43 |
| object:cle-140427 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1964.360 |
| object:cle-153389 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1986.74 |
| object:cle-157501 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1994.4 |
| object:cle-687583 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2025.18 |
| object:cle-112856 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1931.449 |
| object:cle-173167 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1915.682 |
| object:cle-108809 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1926.488 |
| object:cle-120827 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1941.552 |
| object:cle-148772 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1976.29 |
| object:cle-168758 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2010.459.1 |
| object:cle-150161 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74.5 |
| object:cle-120411 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1941.25 |
| object:cle-155822 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1991.134.2 |
| object:cle-172523 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2015.3 |
| object:cle-128072 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1950.89 |
| object:cle-159488 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1996.26 |
| object:cle-107008 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1925.1005 |
| object:cle-143234 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1967.19 |
| object:cle-111066 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1929.557 |
| object:cle-150157 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74.1 |
| object:cle-150158 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74.2 |
| object:cle-150159 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74.3 |
| object:cle-150160 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1980.74.4 |
| object:cle-130937 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/1953.626 |
| object:cle-172482 | org:cleveland-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://clevelandart.org/art/2015.12 |
| object:met-23354 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/23354 |
| object:met-23382 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/23382 |
| object:met-24497 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/24497 |
| object:met-31158 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/31158 |
| object:met-32273 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/32273 |
| object:met-188180 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/188180 |
| object:met-194985 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/194985 |
| object:met-198873 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/198873 |
| object:met-205315 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/205315 |
| object:met-215301 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/215301 |
| object:met-229644 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/229644 |
| object:met-229649 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/229649 |
| object:met-27801 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/27801 |
| object:met-29345 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/29345 |
| object:met-33035 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33035 |
| object:met-33036 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33036 |
| object:met-33037 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33037 |
| object:met-33038 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33038 |
| object:met-33039 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33039 |
| object:met-33040 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33040 |
| object:met-33041 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33041 |
| object:met-33042 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33042 |
| object:met-33043 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33043 |
| object:met-33044 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33044 |
| object:met-33045 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33045 |
| object:met-33046 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33046 |
| object:met-33047 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33047 |
| object:met-33048 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/33048 |
| object:met-21466 | org:metropolitan-museum-of-art | 91.1.884 | no supported core region or AIC source geography | https://www.metmuseum.org/art/collection/search/21466 |

## Appendix D — Machine summary

```json
{
  "artifacts": 1196,
  "entities": 1244,
  "raw_relations": 1356,
  "quality_display": 741,
  "excluded_archive": 455,
  "images": {
    "real_local": 1196
  },
  "image_real": 1196,
  "descriptions": {
    "official": 592,
    "absent": 604
  },
  "quality_descriptions": {
    "official": 285,
    "absent": 456
  },
  "source_urls": {
    "ok": 839,
    "blocked": 334,
    "unverified": 23
  },
  "source_classification_missing": 81,
  "date_missing": 12,
  "material_missing": 73,
  "source_culture_missing": 459,
  "source_geography_missing": 542,
  "country_missing": 563,
  "civilization_missing": 792,
  "duplicate_accession_groups": 0,
  "museums": {
    "org:cleveland-museum-of-art": 450,
    "org:metropolitan-museum-of-art": 334,
    "org:rijksmuseum": 12,
    "org:art-institute-of-chicago": 400
  },
  "quality_museums": {
    "org:cleveland-museum-of-art": 143,
    "org:metropolitan-museum-of-art": 198,
    "org:art-institute-of-chicago": 400
  },
  "civilizations": {
    "islamic": 83,
    "east-asia": 90,
    "africa": 46,
    "europe-classical-medieval": 47,
    "south-asia": 81,
    "americas": 57,
    "unknown": 792
  },
  "quality_civilizations": {
    "islamic": 81,
    "east-asia": 65,
    "africa": 45,
    "europe-classical-medieval": 47,
    "south-asia": 61,
    "americas": 42,
    "unknown": 400
  },
  "quality_country_unknown": 191,
  "exclusion_reasons": {
    "no supported core region or AIC source geography": 374,
    "official classification missing": 81
  }
}
```

## Appendix E — Files and deployment

- Live: https://tina0116hub.github.io/atlas-of-cultural-connections/
- Code/data commit: `5fa6232`
- Report commit: `16f89ef`
- Main display: **741 artifacts / 4,365 generated edges**
- Default display: **47 artifacts / 54 edges**
- Archive: **1,196 artifacts**
- Tests: **89 OK**; validator **0 errors / 25 warnings**; production build pass.
