# 文化来源一级分类说明

Date: 2026-12-14

## Fields

- `source_culture`: original official museum culture label, unchanged.
- `culture_display_zh`: cleaned Chinese display label; uncertain/question/language-mistranslated strings are replaced by a broad clear group, not the official source.
- `culture_group_zh`: higher-level Chinese culture-source group used by the filter.
- `未标注`: 348 records with no official culture.

## Counts

| Item | Count |
|---|---:|
| Original specific culture labels | **288** |
| Mapped higher-level groups (non-empty labels) | **74** |
| Filter options including 未标注 | **75** |
| Records grouped under 埃及 | **32** |
| Records grouped under 日本 | **21** |
| Labels assigned to 埃及 | **13** |
| Labels assigned to 日本 | **6** |
| Ambiguous labels left as literal filter entries | **0** |
| Records with no official culture / 未标注 | **348** |
| Total records | **1,000** |

`culture_group_zh` is assigned once per artifact; group counts sum to 1,000 with no duplicate counting.

## Consolidation rules

- Country and period/place variants merge when the source clearly refers to the same country or broad region:
  - Egyptian/Thebes/Ptolemaic → **埃及**
  - Japanese periods → **日本**
  - West African countries → **西非**
  - Central African countries → **中非**
  - Panama/Isthmian Region (Panama) → **巴拿马**
  - Costa Rica → **哥斯达黎加**
  - Isthmian Region (Colombia) → **哥伦比亚**
- Distinct historical/cultural entities remain separate:
  - 拜占庭帝国
  - 奥斯曼帝国
  - 莫卧儿帝国
  - 萨珊王朝 / 阿契美尼德王朝 / 帕提亚
  - 西哥特 / 法兰克 / 佛兰德斯
  - 印加 / 莫切 / 纳斯卡 / 奇穆
  - 阿兹特克 / 玛雅 / 奥尔梅克
  - 伊斯兰世界
  - 高加索
  - 高卢-罗马
- Mixed or multi-country labels are not forced into one modern country. They use broad groups:
  - Turkish or Iranian → **西亚**
  - Syrian or Turkish → **西亚**
  - Southern Cambodia or Vietnam → **东南亚**
  - German or Italian, Greek or Italic → **欧洲**
  - Franco-Netherlandish → **西欧**
  - Syrian or Egyptian → **东地中海**
  - Indian, Sindh → **南亚**
  - Mixed-component objects → **跨文化/混合**
- “Colombia or Panama” remains **地峡地区** because it genuinely spans two countries.
- “Tibet” remains **西藏**; “China” remains **中国**; they are not silently merged.

## Display cleanup

All remaining literal uncertainty markers were removed from `culture_display_zh`, including:

- “可能”
- “possibly” / “probably”
- “？”
- machine-mistranslated “语” endings such as “土耳其语”“希腊语”“西班牙语”

Examples:

| Original source label | Clean display |
|---|---|
| `blade, Turkish; hilt and scabbard, European, possibly Italian` | 刀身土耳其；刀柄与刀鞘欧洲 |
| `grip, Indian; guard, scabbard, and decoration on blade, Turkish; blade, Iranian` | 刀柄印度；护手、刀鞘与刀身装饰土耳其；刀身伊朗 |
| `German or Italian` | 欧洲 |
| `Greek or Italic` | 欧洲 |
| `Spanish, Mexico` | 西班牙 |
| `Netherlands, or possibly France, 14th century` | 荷兰 |
| `Southern Cambodia or Vietnam` | 东南亚 |

The original `source_culture` is retained in the data; only the auxiliary display is cleaned.

## Sorting

The filter uses `Intl.Collator('zh-Hans-CN', { usage: 'sort' })` (Chinese collation, pinyin order) and forces `未标注` to the end. The sort is deterministic.

## Files

- `mappings/culture_groups.csv`
- `data/processed/culture_groups.csv`
- `data/processed/culture_group_summary.json`
- `data/processed/artifacts.csv` (`culture_display_zh`, `culture_group_zh`)
- `data/processed/nodes.json`
- `src/features/workbench/cultureGroups.ts`
- `src/features/workbench/cultureDisplayOverrides.ts`
