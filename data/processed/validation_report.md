# Formal catalogue rebuild report

Date: 2026-12-14

## Counts

- Input verified records: **1000**
- Retained: **1000**
- Excluded: **0**
- Duplicate IDs: **0**
- Duplicate museum+accession: **0**
- Target: 1,000; not padded beyond real records

## Retained by source

- Cleveland Museum of Art: 442
- Art Institute of Chicago: 308
- The Metropolitan Museum of Art: 250

## Substantive-field distribution

- 5 official substantive fields: 851
- 6 official substantive fields: 149

All retained records have at least **2** official substantive fields.

## Core coverage (retained)

- Name: 1000 / 1000
- Accession: 1000 / 1000
- Museum: 1000 / 1000
- Official URL: 1000 / 1000
- Image URL: 1000 / 1000
- Date start/end: 1000 / 1000
- Culture: 652 / 1000
- Geography: 497 / 1000
- Material: 1000 / 1000
- Object type: 1000 / 1000
- Description: 1000 / 1000
- Image licence: 1000 / 1000

## Image-licence distribution

- CC0-1.0: 442
- Public Domain (AIC): 308
- Public Domain (The Met Open Access): 250

## Relations

- SAME_OBJECT_TYPE: 2619
- SAME_MUSEUM: 1000
- SAME_CIVILIZATION: 725

SAME_FUNCTION: 0 (removed).

## Excluded reasons

- none

## Website sync

- public objects: 1,000
- public entities including context: 1016
- public source-stated relations: 1086
- no deployment in this step

## Final schema/build checks

- Python 3.12 validator: **0 errors, 13 warnings** (13 ungeoreferenced PLACE nodes).
- TypeScript 	sc -b: passed.
- Vite build: not completed in this environment (spawn EPERM); no deployment.


## Chinese display labels

- Official Chinese titles supplied by the museums: **0 / 1,000**
- Machine-assisted Chinese titles: **1,000 / 1,000**
- Human-verified Chinese titles: **0 / 1,000**
- Titles left in English for lack of a reliable translation: **0**
- Unique English titles translated: **833**
- Official source culture labels: **288 distinct labels**
- Records with a Chinese culture label: **652 / 1,000**
- Records with no official culture (displayed as 未标注): **348**

The Chinese title is auxiliary: `name` remains the official museum title, `original_title` is retained,
and `title_zh_source=translated` plus `title_zh_review=machine-assisted; human review pending`
make clear it is not an official Chinese title.

## Backend/frontend relation count

- Backend edges.json: **4,344** (725 + 1,000 + 2,619).
- Original frontend expansion: **3,719** (725 + 1,000 + 1,994).
- Difference **625** was entirely SAME_OBJECT_TYPE because the UI used its 13-category editorial classifier instead of the official source classification.
- Fixed in the UI: SAME_OBJECT_TYPE now uses taxonomy.source_classification; backend data unchanged.
- Default overview remains 120; full expansion remains available.

## Culture source grouping

- Original source_culture labels: 288
- Higher-level Chinese culture groups: 74 (plus 未标注)
- Egyptian group: 13 source labels / 32 records
- Japanese group: 6 source labels / 21 records
- Ambiguous labels left as literal filter entries: 0
- Records with no official culture: 348
- The filter uses culture_group_zh; details retain the specific culture_display_zh.
- Sorting uses Chinese collation (pinyin), with 未标注 last.
