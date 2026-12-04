# Phase 02C 报告 — Schema v1.1 落地、图谱优化与阶段验收

**日期**：2026-12-02
**版本**：应用 `0.4.0` · 数据 schema `1.1.0` · 数据发布 `0.2.0`
**结论**：Schema v1.1 已在类型、词表、校验器、数据集与文档中正式落地；图谱与首页完成精修；构建、51 项规则测试、11 项浏览器交互检查全部通过。正式数据仍为 0 条，这是本阶段的刻意状态。

---

## 1. 修改前的项目状态

Phase 02B 结束时：

| 项目 | 状态 |
|---|---|
| 首页 | 深色编辑式首屏、世界地图、三入口、六类实体 |
| `/connections` | Cytoscape 演示图谱，33 实体 / 45 关系 / 9 个初始种子 |
| 数据模型 | 运行时 schema **1.0.0**；`SCHEMA_V1_1.md` 只是设计提案 |
| 关系 | 23 种；`BORN_IN` 允许 OBJECT；`ASSOCIATED_WITH` 承担过多语义 |
| 证据 | 3 个等级，但无来源等级、无评审状态 |
| 校验器 | Python 3.12，32 项测试；无 domain/range 检查，无 tier 规则 |
| 正式数据 | 0 实体 / 0 关系 / 0 集合 |
| 应用版本 | 0.3.0 |

本阶段开始时检查了工作区：**没有 Git 仓库**（`no git repository`），因此无法提供 diff/commit，改为逐文件核对；未因此中断。

---

## 2. Schema v1.1 审查结果

### 2.1 实体类型

**接受 8 类**：`PERSON`、`PLACE`、`OBJECT`、`EVENT`、`WORK`、`CONCEPT`、`ORGANIZATION`、`SPECIES`。

- `ORGANIZATION` 与 `PLACE` 不重叠：前者有 agency（可被 `AFFILIATED_WITH`、`HELD_BY`、`PART_OF` 指向），后者有领土与坐标。历史政权（如清朝）保留为 `PLACE` + `place_kind: "polity"`，因为 `LOCATED_IN`、`OCCURRED_AT` 仍然成立；公司、修道院、大学、行会、博物馆才是 `ORGANIZATION`。
- `SPECIES` 与 `OBJECT` 不重叠：物种是分类学实体（`Camellia sinensis`、`Bombyx mori`），物件是人工制品；物种可 `ORIGINATES_IN`，物件不会。
- **拒绝** `LANGUAGE`、`TECHNOLOGY`：它们是 `CONCEPT` 的子类，加类型会复制字段和关系规则。改用 `concept_kind`（`practice` / `belief` / `technique` / `language` / `motif` / `scientific-idea` / `unknown`），前端可通过图例、筛选和详情面板识别并展示。
- `CONCEPT` 的外延仍然较宽，但 `concept_kind` 必填，且校验器强制；这是有意的“一个类型 + 一个受控子字段”。

### 2.2 关系类型

最终 **29 种**。新增 6 种，全部有明确的起点/终点：

| 类型 | 方向 | 语义 | 解决的原问题 |
|---|---|---|---|
| `ORIGINATES_IN` | OBJECT/WORK/CONCEPT/SPECIES → PLACE | 在某地制作、发展或首次出现 | `BORN_IN` 被滥用于物件（F3）；产地与出生混同 |
| `PRACTISED_IN` | CONCEPT → PLACE | 某实践/信仰/技术在特定时期于某地流行 | 宗教、技艺、语言传播无类型可用（F6） |
| `PART_OF` | PLACE/OBJECT/ORGANIZATION → PLACE/ORGANIZATION | 行政/地理隶属、组合件、 parent body | “属于”只能靠 `LOCATED_IN` 或 `ASSOCIATED_WITH` |
| `AFFILIATED_WITH` | PERSON → ORGANIZATION | 受雇、代表、隶属 | 东印度公司、修道院、大学无人物关系（F1） |
| `HELD_BY` | OBJECT/WORK → ORGANIZATION | 收藏/保管 | `repository` 与创作地混同（F9） |
| `SUBJECT_OF` | PERSON/PLACE/OBJECT/EVENT/CONCEPT → WORK | 某作品的主题 | 茶书、地方志、画作无法表达“关于” |

语义重叠的处理：

- `BORN_IN` 仅限 `PERSON`；物件/作品一律 `ORIGINATES_IN`（机器强制）。
- `PART_OF` 与 `LOCATED_IN`：前者是整体—部分/隶属，后者是空间位于；`PLACE → PLACE` 二者都可，但语义不同，校验器不强行二选一。
- `HELD_BY` 与 `COLLECTED`/`EXHIBITED_AT`：收藏（现任持有者）、征集（历史行为）、展出（事件性展示）分开。
- `AFFILIATED_WITH` 与 `MENTORED`/`PATRONIZED`：后者是具体人物关系，前者是人与机构。
- `SUBJECT_OF` 与 `COMMENTED_ON`/`DOCUMENTED`：主题、评注、目击记录分开。
- `ASSOCIATED_WITH` 保留为兜底，但要求 `evidence_note`；当配对存在更具体类型时发 `ASSOCIATED_WITH_SPECIFIC` 警告（F6）。

六类文化联系的可表达性：

- **贸易**：`TRADED`、`TRANSPORTED`、`ORIGINATES_IN`
- **迁徙**：`TRAVELLED_TO`、`LIVED_IN`、`BORN_IN`/`DIED_IN`
- **宗教传播**：`PRACTISED_IN`、`INFLUENCED`、`TRANSLATED`
- **艺术交流**：`INFLUENCED`、`ADAPTED`、`COMMISSIONED`、`SUBJECT_OF`
- **知识传播**：`TRANSLATED`、`COMMENTED_ON`、`DERIVED_FROM`、`DOCUMENTED`
- **语言传播**：`CONCEPT(concept_kind: language)` + `PRACTISED_IN` / `INFLUENCED`

历史事实与研究推断的区分不靠关系类型，而靠 `evidence_status` + `source_tier` + `confidence` + `verification`，四者独立记录。

### 2.3 关键字段

- `cultural_context` 必填对象：`label`、`note`、`source_record_index`。它是**来源的文化归属**，不写入 `coordinates`，不自动生成地点关系；索引越界为错误，标注但无来源为警告。
- `repository`：`organization_id`、`place_id`、`accession_number`、`note`。只允许 `OBJECT`/`WORK`，两个 id 必须分别解析为 `ORGANIZATION`/`PLACE`；与创作地严格分开。
- `place_kind` + `valid_from`/`valid_to`：`settlement`、`region`、`polity`、`site`、`route`、`unknown`。历史地点因此可记录不同时期的名称/归属/有效期，而不会把清朝、文化区域和现代国家合并成同一个 `China`。
- `source_tier`：T1 原始/官方记录、T2 学术出版、T3 权威参考、T4 数据库/聚合器。每一条来源记录必填。
- `verification`：`status`（unreviewed/checked/rechecked/challenged）、`reviewed_by`、`reviewed_at`。已发布关系若 `unreviewed` 直接报错。
- `concept_kind`：`CONCEPT` 必填。
- 证据等级仍是三级；`source_tier` 与 `evidence_status` 是不同概念，前者描述来源，后者描述主张。
- `VERIFIED` 必须有至少一条 T1/T2 来源（机器强制 `EVIDENCE_TIER`）；`DISPUTED` 需 ≥2 条来源且至少一条 T1/T2。
- 许可信息：来源记录、媒体、记录自身各自持有 `license` 块；图片许可与作品版权状态分开，不因“作品公共领域”而推定“图片文件公共领域”。
- 来源记录：provider、record_id、record_url、retrieved_at、license、attribution、processing_note、source_type、citation、**source_tier**。

来源政策写入文档并进入校验：

- Wikidata = **T4**：可用于实体标识、标签和线索，不能单独构成重要历史事实的充分证据。
- Wikipedia = **T3**：可辅助核验和发现引用，不直接作为高等级证据。
- Met 官方藏品记录 = **T1**（解释性图录文字按 T3 处理）；Commons 文件页 = T4，但其上游机构可能是 T1。

### 2.4 实施中修改提案的地方

1. 类型专属字段在每条记录上都存在、无关时为 `null`，不改成 discriminated union；校验器强制“该有的必须有、不该有的警告”。理由：保持单一接口、空值政策与校验器简单；代价是文档噪音。
2. `DISPUTED` 额外要求至少一条 T1/T2（提案只要求 ≥2 条来源），否则两份参考书就能“制造争议”。
3. 已发布关系必须已评审（`VERIFICATION_REQUIRED`），把 `verification` 从描述字段升级为发布闸门。
4. `cultural_context.source_record_index` 仍是整数索引而非来源 id；已做范围校验，并在文档中明确记录其脆弱性。
5. 未增加第四级证据，未增加 `LANGUAGE`/`TECHNOLOGY` 类型；提案的两项核心判断保持不变。

完整记录见 [`SCHEMA_V1_1.md` §10](../architecture/SCHEMA_V1_1.md) 与 ADR-022。

---

## 3. 最终实体类型与关系类型

### 实体（8）

`PERSON` · `PLACE` · `OBJECT` · `EVENT` · `WORK` · `CONCEPT` · `ORGANIZATION` · `SPECIES`

ID 前缀：`person:` · `place:` · `object:` · `event:` · `work:` · `concept:` · `org:` · `species:`。

### 关系（29）

原有 23：`INFLUENCED`、`DERIVED_FROM`、`TRADED`、`TRANSPORTED`、`TRAVELLED_TO`、`LIVED_IN`、`BORN_IN`、`DIED_IN`、`CORRESPONDED_WITH`、`MENTORED`、`PATRONIZED`、`COMMISSIONED`、`CREATED`、`TRANSLATED`、`ADAPTED`、`COMMENTED_ON`、`LOCATED_IN`、`OCCURRED_AT`、`PARTICIPATED_IN`、`DOCUMENTED`、`COLLECTED`、`EXHIBITED_AT`、`ASSOCIATED_WITH`

新增 6：`ORIGINATES_IN`、`PRACTISED_IN`、`PART_OF`、`AFFILIATED_WITH`、`HELD_BY`、`SUBJECT_OF`

Domain/range 表在 `scripts/validation/relations.py`，由 `tests/test_vocabulary_parity.py` 与 TypeScript 定义逐项比对。

---

## 4. 新增与修改的字段

| 对象 | 字段 | 变化 |
|---|---|---|
| 所有实体 | `cultural_context` | 新增，必填对象 |
| | `repository` | 新增，可为 null；仅 OBJECT/WORK 有效 |
| | `place_kind` | 新增；PLACE 必填 |
| | `valid_from` / `valid_to` | 新增；PLACE 身份有效期 |
| | `concept_kind` | 新增；CONCEPT 必填 |
| 所有来源记录 | `source_tier` | 新增，必填 T1–T4 |
| 所有关系 | `scope_note` | 新增，必填键 |
| | `verification` | 新增，必填对象 |
| | `relation_type` | 词表 23 → 29 |
| 数据集 | `schema_version` | 1.0.0 → 1.1.0（manifest + 三个数据文件 + places.geojson） |
| Manifest | `atlas_version` | 0.1.0 → 0.2.0 |

没有删除任何 1.0.0 字段，因此不存在“旧字段无替代”的问题。

---

## 5. 验证器与测试的实际结果

### 新增/强化的校验规则

- 实体：新字段必填与类型、`PLACE_KIND_REQUIRED`、`CONCEPT_KIND_REQUIRED`、`REPOSITORY_DOMAIN/ORGANIZATION/PLACE`、`CULTURE_SOURCE/UNSOURCED`、`PLACE_VALIDITY_DOMAIN`、`FIELD_DATE_ORDER`（validity）、`ENTITY_SOURCE_TIER` 警告。
- 关系：`RELATION_DOMAIN`、`RELATION_RANGE`（由 `relations.py` 驱动）、`ASSOCIATED_WITH_SPECIFIC` 警告、`EVIDENCE_TIER`、`VERIFICATION_STRUCTURE/REQUIRED/REVIEWER`、`RELATION_SCOPE`。
- Manifest：`MANIFEST_SCHEMA_MISMATCH`（各数据集与 manifest 的 schema 版本不一致为错误）、`SCHEMA_VERSION_STALE` 警告；`check_schema_versions()` 为纯函数，便于测试。

### 测试结果（实际输出）

```
Ran 51 tests in 0.012s
OK
```

覆盖：结构、ID 前缀、证据等级、来源数量、来源身份、许可、时间顺序、重复 ID、关系端点/自环、place 端点、manifest 计数/文件/日期，以及 19 项 v1.1 新规则（其中包括 ORGANIZATION 正向用例、ORIGINATES_IN 正向用例、BORN_IN 拒绝 OBJECT、AFFILIATED_WITH 拒绝 PLACE 目标、T3/T4 不能 VERIFIED、已发布未评审报错、schema 版本不一致报错）。

测试夹具已同步到 1.1.0（新增字段、T2 来源、`verification`），仍为纯合成数据，文件头明确标注不可发布。

```
$ python scripts/validation/validate_data.py --stats
OK - 0 entities, 0 relations, 0 collections - 0 error(s), 0 warning(s)
```

正式数据集为空，因此上述是“空集合法”的验证，不是“数据正确”的证明；v1.1 规则由夹具与负向测试证明。

---

## 6. 关系图谱的视觉修改

针对截图暴露的问题逐项处理：

1. **画布空间**：页头从“标题 + 引言 + 大横幅 + 四列统计”压缩为“标题 + 一行元信息 + 一行引言 + 演示胶囊”；画布高度改为 `clamp(26rem, calc(100svh - 22rem), 48rem)`，1440×900 下画布约 548 px，节点不再被视口底部截断。左右栏收窄到 14 rem / 18 rem。
2. **节点可读性**：节点描边 1.5 → 2 px，underlay 不透明度 0.14 → 0.20；被弱化节点从 18% 提到 **35%**，选中状态仍清楚但不“消失”。八类节点保持形状 + 颜色双编码（新增 octagon / triangle）。
3. **连线**：线宽 1.8、整体不透明度 0.78 → 0.85；关联边在选中时保留高亮，非关联边变淡；箭头继续表示方向。
4. **关系标签“可发现”**：新增工具栏开关 **Show relation labels**，默认开启；缩放 > 1.35 也显示。选中节点时自动隐藏边标签——此时右侧详情已逐条列出关系类型，画布再铺满旋转文字只会变成噪音。这是对“不能只有 hover 才能理解”和“不要连线重叠”两条要求的折中。
5. **图例位置**：从左侧滚动栏移到 Inspector 空状态，首屏即可见，不再需要滚动筛选栏。图例覆盖 8 类实体、3 种证据线型，并说明“shape + colour”“line style + colour”双编码。
6. **演示数据扩展**：加入 `ORGANIZATION`（House of Wisdom）与 `SPECIES`（Silkworm）及 5 条边，演示 schema 1.1 的新类型与新关系（`AFFILIATED_WITH`、`HELD_BY`、`PART_OF`、`ORIGINATES_IN`）。演示数据仍全部隔离在 `src/features/connections/demo/`，页面三处标注 illustrative demo。
7. **缺陷修复**：新增物种边最初指向不存在的 `place:china`，Cytoscape 抛 “nonexistent target” 导致整图加载失败；已改为 `place:chang-an` 并在 note 中说明，同时读到真实控制台错误后确认修复。另移除了 wheelSensitivity 警告并补上路由 `HydrateFallback`。

### 交互实测（无头 Chrome，真实构建，`scripts/dev/check-interactions.mjs`）

```
graph canvas present          PASS
demo notice visible           PASS
initial filter counts         PASS  9 of 35 entities · 8 of 50 connections
entity filter changes counts  PASS  9/35 → 8/35, 8/50 → 6/50
list view renders tables      PASS  tables=2 rows=14
deep link selects node        PASS  Samarkand
inspector lists connections   PASS  Connections 6
selection is in URL           PASS  ?theme=dark&node=place:samarkand
mobile menu opens with links  PASS  expanded=true, links=6
mobile menu closes on Escape  PASS
theme toggle changes palette  PASS  dark → light

11/11 checks passed
```

未覆盖的交互：画布内的鼠标拖拽/滚轮缩放无法在无头脚本中可靠模拟；已用缩放按钮、fit、深链与筛选间接验证，并在报告中如实标注。

---

## 7. 首页视觉修改

保留既有视觉语言（深色墨底、暖白、低饱和金/青绿、全幅地图、编辑式排版），只做小范围精修：

- 引言从 14 px 提到 16 px，行高 1.72；右侧 SCOPE/METHOD/RELEASE 的值从 14 px 提到 13.2 px，改善 1440×900 下的阅读。
- 实体网格从 3 列改为 **4 列**（八类正好两行），60 rem 以下回到 2 列、40 rem 以下 1 列；分隔线规则同步改为 `4n/2n`。
- 文案从 “Six kinds” 改为 “Eight kinds”；页脚 Schema 状态改为 v1.1.0，模块页侧栏同步。
- 未加入任何没有数据支持的全球统计；RELEASE 仍显示 0 / 0 / 0。

1440×900 检查：标题、地图、弧线、双语副标题、CTA 与右栏事实在首屏内完整呈现；地图弧线与节点清晰，标题在陆块上仍可读。390×844：标题换行正常，导航收进抽屉，首屏内容无横向溢出。浅色主题保持纸感，地图与文字对比成立。

---

## 8. 截图清单

全部来自实际运行的 `dist`（本地静态服务 `127.0.0.1:4173`），由 `scripts/dev/capture-screenshots.mjs --preset phase-02c` 通过 Chrome DevTools 协议生成，未使用设计稿或合成图。

| 文件 | 尺寸 | 内容 |
|---|---|---|
| `docs/assets/phase-02c/01-home-desktop.png` | 1440×900 | 首页桌面首屏 |
| `docs/assets/phase-02c/02-home-full.png` | 1440×4362 | 首页完整页面 |
| `docs/assets/phase-02c/03-connections-desktop.png` | 1440×900 | Connections 桌面 |
| `docs/assets/phase-02c/04-connections-inspector.png` | 1440×900 | 选中 Samarkand 并显示详情 |
| `docs/assets/phase-02c/05-connections-mobile.png` | 390×844 @2x | Connections 移动端 |
| `docs/assets/phase-02c/06-home-light.png` | 1440×900 | 浅色主题首页 |

2026-12-02 最终一轮截图全部成功；无“因环境无法生成”的项。

---

## 9. npm build 结果

```
vite v7.1.12 building for production...
✓ 1737 modules transformed.
dist/index.html                             2.43 kB │ gzip:   1.16 kB
dist/assets/ConnectionsPage-Dh7GHAmD.css   15.87 kB │ gzip:   3.03 kB
dist/assets/index-CYzn30wc.css             29.96 kB │ gzip:   6.63 kB
dist/assets/graph-adapter-DoTCKrJO.js       3.92 kB │ gzip:   1.61 kB
dist/assets/ConnectionsPage-DJeXu5zO.js    45.48 kB │ gzip:  13.38 kB
dist/assets/index-BIAbk5KG.js             306.96 kB │ gzip:  98.88 kB
dist/assets/cytoscape.esm-rWXsOL3w.js     451.14 kB │ gzip: 144.51 kB
✓ built in 2.09s
```

`tsc -b`（strict、`noUncheckedIndexedAccess`）无输出，退出码 0。Cytoscape 仍是独立懒加载 chunk，首页不加载图谱代码。

---

## 10. Python 测试结果

- 解释器：项目捆绑 Python 3.12.14（系统 PATH 上的 3.6.6 不满足要求）。
- 结果：**51 / 51 通过**，0.012 s。
- 数据校验：0 实体、0 关系、0 集合，0 错误、0 警告。
- 词表一致性：实体类型、关系类型、ID 前缀、证据最少来源数、domain/range 均与 TypeScript 逐项一致。

---

## 11. 安全检查结果

| 检查 | 结果 |
|---|---|
| 硬编码密钥（src/scripts/public） | 0 命中 |
| `.env` / 私钥文件 | 无 |
| `src/` 内运行时外部 URL | 0（地图、字体、图标全部本地） |
| 新增运行时 API 依赖 | 无；依赖仍是 React、Router、Cytoscape、lucide |
| 演示数据与正式数据 | demo 35/50 全在 `src/features/connections/demo/`；`public/data` 仍 0/0/0 |
| 演示数据标识 | 页面横幅、画布角标、Inspector 说明三处 |
| 许可字段 | 图片、来源、记录分开记录；文档与校验器均要求 |
| 系统权限/ACL | 未修改 |

---

## 12. 仍然存在的问题

### 已完成

Schema 1.1 全链路、8 类实体、29 种关系、domain/range、tier 规则、评审闸门、图谱视觉与标签控制、首页精修、六张验收截图、报告与 ADR/CHANGELOG。

### 部分完成

- **关系标签**：默认显示 + 选中抑制已解决“只能 hover”的问题，但高密度下仍可能重叠；无标签避让/边捆绑。
- **图例**：覆盖全部 8 类，但只显示当前演示数据中出现的类型；若数据没有某类，图例不会列出。
- **Schema 文档示例**：第二个关系示例故意不可发布（无来源的 INFERRED），用于演示反例，容易被误读为“合法记录”。
- **数据字典**：已同步 1.1，但 `cultural_context.source_record_index` 的脆弱性只能靠文档警示。

### 未完成（按设计）

- 正式数据采集（0 条）；Phase 02A 的 20 个茶实体/25 条关系尚未按 1.1 重新评级入库。
- 无独立 JSON Schema 文件：契约由 TypeScript 类型 + Python 校验器 + 数据集文件共同定义。
- 图谱聚类、边捆绑、>200 节点性能、键盘画布操作、筛选状态写入 URL 均未实现（List 视图已提供键盘等价路径）。
- Explore / Database / Museum / Timeline / Research 模块仍为说明页。

### 环境限制

- 系统临时目录不可写导致 esbuild 失败，构建时必须把 `TEMP/TMP` 指到项目内 `.cache/tmp`；已写入 README 排障。
- 无 Git 仓库，无法提供 commit diff；所有变更以文件为准。
- 无头 Chrome 需要 `--no-sandbox` 才能在本机启动；画布内的真实鼠标拖拽/滚轮未被自动化覆盖。
- 系统 Python 3.6.6 不可用，测试使用捆绑 3.12.14。

---

## 13. 下一阶段建议

1. **先重评级，再采数据**：按 1.1 的 tier 规则重审 Phase 02A 的 25 条关系；凡仅靠 Wikipedia/Wikidata 的，降为 `INFERRED` 或补 T1/T2。
2. **Phase 03 采集**：150–250 条记录，硬性覆盖 ≥4 个文明区域、≥12 个世纪；茶保留现有 20 条候选，不扩张为全站中心。
3. **发布闸门**：所有 published 关系必须 `verification.status != unreviewed`；来源逐条填 `source_tier`；图片许可单独核对。
4. **工程**：给来源记录加稳定 id，替换 `cultural_context.source_record_index`；为 v1.1 生成 JSON Schema 供外部校验；图谱加聚类/边捆绑与 URL 化筛选。
5. **验收**：Phase 03 结束时重复本阶段的四项硬指标（build、tests、validator、浏览器交互），并把截图放进 `docs/assets/phase-03/`。
