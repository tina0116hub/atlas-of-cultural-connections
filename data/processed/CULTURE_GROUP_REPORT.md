# 文化来源一级分类说明

Date: 2026-12-14

## Fields

- `source_culture`: original official museum culture label, unchanged.
- `culture_display_zh`: existing specific Chinese display translation, unchanged.
- `culture_group_zh`: new higher-level Chinese culture-source group used by the filter.
- `未标注`: 348 records with no official culture.

## Counts

| Item | Count |
|---|---:|
| Original specific culture labels | **288** |
| Mapped higher-level groups (non-empty labels) | **84** |
| Filter options including 未标注 | **85** |
| Records grouped under 埃及 | **32** |
| Records grouped under 日本 | **21** |
| Labels assigned to 埃及 | **13** |
| Labels assigned to 日本 | **6** |
| Safely unmerged labels kept at their specific level | **18** |
| Records with no official culture / 未标注 | **348** |
| Total records | **1,000** |

`culture_group_zh` is assigned once per artifact; group counts sum to 1,000 with no duplicate counting.

## Regional consolidation

- All West African labels, including Ghana/Nigeria/Burkina Faso/Côte d'Ivoire/Guinea/Sierra Leone, are grouped as **西非**.
- Central African labels are grouped as **中非**; East African as **东非**; North African/Berber as **北非**.
- Panama labels, including Isthmian Region (Panama), are grouped as **巴拿马**.
- Costa Rica is **哥斯达黎加**; Isthmian Region (Colombia) is **哥伦比亚**.
- The genuinely ambiguous “Colombia or Panama” label is kept as **地峡地区**, not forced into either country.
- Flanders/Flemish variants are grouped as **佛兰德斯**.
- Benin Edo labels are **西非**, not Japan.

## Grouping rules

- Country and period/place variants merge only when the source labels clearly refer to the same country or broad region, e.g. Egyptian/Thebes/Ptolemaic → 埃及; Japanese/Edo/Meiji → 日本.
- Distinct historical or cultural entities are kept separate, including:
  - 拜占庭帝国
  - 奥斯曼帝国
  - 莫卧儿帝国
  - 萨珊王朝 / 阿契美尼德王朝 / 帕提亚
  - 西哥特 / 法兰克
  - 印加 / 莫切 / 纳斯卡 / 奇穆
  - 阿兹特克 / 玛雅 / 奥尔梅克
  - 伊斯兰世界
- Uncertain or mixed labels with multiple possible countries/cultures are not forced into a modern country. They remain at their specific `culture_display_zh` value.
- The 18 remaining unmerged labels are genuinely mixed, uncertain, or multi-country, such as:
  - “Turkish or Iranian”
  - “German or Italian”
  - “Southern Cambodia or Vietnam”
  - “Greek or Italic”
  - “Netherlands, or possibly France”
  - “Spanish, Mexico”
  - “Colonial Spanish, probably Mexico”

## Sorting

The filter uses `Intl.Collator('zh-Hans-CN', { usage: 'sort' })` (Chinese collation, pinyin order) and forces `未标注` to the end. The sort is deterministic and independent of record count, data order, or refresh.

## Files

- `mappings/culture_groups.csv`
- `data/processed/culture_groups.csv`
- `data/processed/culture_group_summary.json`
- `data/processed/artifacts.csv` (`culture_display_zh`, `culture_group_zh`)
- `data/processed/nodes.json`
- `src/features/workbench/cultureGroups.ts`
