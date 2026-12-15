# FINAL_RELEASE_AUDIT.md

**项目：** ATLAS OF CULTURAL CONNECTIONS  
**审计日期：** 2026-12-16  
**线上地址：** https://tina0116hub.github.io/atlas-of-cultural-connections/  
**本地/远程基线：** `42f231638b5876577803c86e8c6ad00c5b618bce`（`main`，审计开始时本地与远程一致）  
**生产线代码基线：** 仍是 `42f2316`；本轮没有修改网站生产代码或数据。  
**测试更新提交：** `5173a34`  
**本报告提交：** 本报告所在 commit（最终 hash 以最终回复/`git rev-parse HEAD` 为准）  

**最终结论：CONDITIONAL PASS（有条件通过）**  
核心功能、数据和构建链已通过本轮实际验证，可以用于 Pre 现场演示；但存在必须向老师说明的非阻断限制，尤其是 AIC 图片政策、图像筛选隐藏 AIC、当前单工作台路由，以及部分描述/许可口径的历史不一致。

---

## 1. Git 与线上版本

### 审计开始时

| 项目 | 结果 | 证据 |
|---|---|---|
| 分支 | `main` | `git branch --show-current` |
| 本地 HEAD | `42f231638b5876577803c86e8c6ad00c5b618bce` | `git rev-parse HEAD` |
| 远程 `origin/main` | 同一 commit | `git ls-remote origin refs/heads/main` |
| 最近成功 Actions | run 38，commit `42f2316`，success | GitHub Actions API |
| 线上 HTML | 可访问；`index-D4KxH5PT.js` / `index-B1ayTOPx.css` | 本轮 `curl` |
| 本地初始 dist | `index-BzQaN5bl.js` / `index-D85e28Bp.css` | 审计开始时 dist |

审计开始时工作区不干净：1 个已修改脚本、77 个未跟踪文件（报告文件不计入该 77 个）。见第 7 节。

### 本轮 QA 变更

- 更新了 4 个测试文件，使测试预期与最终 1,000 条数据一致；
- 没有建设新的网站功能；
- 没有修改 `public/data`、`data/processed` 或三馆来源；
- 没有恢复 AIC 图片；
- 临时浏览器测试 hook 已移除，最终生产 build 不含测试 hook；
- 最终提交后触发 GitHub Actions 重新构建/部署，最终线上 commit 以最终部署完成后的 `origin/main` 为准。

---

## 2. 12 项旧测试失败的逐项处理

**初始结果：** `python -m unittest discover -s tests -p "test_*.py"`  
`89 tests, 10 failures, 2 errors`。

所有 12 项均逐项检查；没有删除、跳过或屏蔽失败测试。更新的是过时的数据/目录预期，保留了各项测试的验证目的。

| # | 原测试 | 原测试想验证什么 | 失败直接原因 | 判断 | 处理结果 |
|---:|---|---|---|---|---|
| 1 | `test_goya_has_full_name` | Goya 人物节点不应使用短名 | `person:goya` 在当前最终数据中不存在，`next()` 抛 `StopIteration` | 旧测试预期过时；最终数据为对象目录，无 PERSON 节点 | 改为断言不存在短名 `person:goya`；若出现 Goya 名称必须含完整名。通过 |
| 2 | `test_liberties_placeholder_end_date_is_gone` | Liberty 旧占位年份不应存在 | `org:liberty-and-co` 已不在最终 1,000 条对象目录，`next()` 抛 `StopIteration` | 旧上下文实体被移除；不是日期数据问题 | 改为断言 Liberty 不在 published IDs，并扫描全部节点不得含 `2050` 占位。通过 |
| 3 | `test_at_least_three_sources` | 至少三家来源，且来源被显式验证 | 旧测试硬编码 `Rijksmuseum`；最终三馆是 Met / Cleveland / AIC | 旧版 Rijks 试点已退出正式数据 | 改为断言 Met、Cleveland、AIC 三家；通过 |
| 4 | `test_met_core_preserved` | 旧 Met 核心数据不应丢失 | 旧测试期待 365；当前 Met 有 250 OBJECT + 13 PLACE + 1 ORGANIZATION = 264 | 旧阶段核心规模已变更 | 改为断言 250 个 Met OBJECT、264 个 Met 相关实体；通过 |
| 5 | `test_demo_data_is_not_in_the_published_dataset` | demo 数据不得混入正式数据 | 旧测试还额外要求 `place:samarkand` 存在；最终三馆对象表无此节点 | Phase 08 节点已不在当前正式目录 | 保留“demo IDs 不存在”的主断言，去掉旧 Samarkand 必须有断言，并明确断言其不存在；通过 |
| 6 | `test_no_organisation_is_modelled_as_a_person` | 机构不得被建模成人物 | 旧测试要求 `org:liberty-and-co`、`org:union-porcelain-works` 存在；当前已移除 | 旧上下文节点被移除，当前只有 3 个博物馆 ORGANIZATION | 保留“不得有 person:liberty/union”的断言，并断言旧 org 也不存在；通过 |
| 7 | `test_all_artifacts_have_local_image_derivatives` | 有图对象应有本地缩略图 | 308 条 AIC 记录按当前政策没有公开 media；旧测试要求 1,000 条全有 | 旧预期未反映 AIC 政策 | 改为只检查 media-bearing 的 692 个对象（100% 有本地文件），同时另检查 AIC 没有公开 media；通过 |
| 8 | `test_collar_source_fields_and_image` | 对象字段和图片来源 | 旧测试要求 URL 含 `%E2%80%93`；真实官方 URL 未做该编码 | 旧断言过度依赖 URL 编码形式 | 保留字段、来源和缩略图检查，改为断言官方 Met 图片 URL 前缀+本地文件存在；通过 |
| 9 | `test_counts_match_manifest` | manifest 与文件计数一致 | 旧测试期待 1,196 个 artifacts；当前正式目录是 1,000 | 旧版本规模 | 改为 1,000，同时保留 manifest 实体/关系计数校验；通过 |
| 10 | `test_earring_source_fields_and_image` | 空 source_culture 的表示与地理字段 | 当前空值是 `""`，旧测试期待 `None` | 数据序列化表示差异，非业务数据错误 | 改为断言空值；保留 Uzbekistan 地理和本地图片检查；通过 |
| 11 | `test_no_empty_artifact_names_or_media_urls` | 名称与媒体字段不应为空 | 当前 AIC 记录按政策 `media=[]`，旧测试要求每条都有 media | 旧预期未反映 AIC 图片政策 | 对 AIC 断言无 media 且保留 source/accession/classification；对非 AIC 保留有 media 断言；通过 |
| 12 | `test_quality_subset_is_within_agreed_range` | 质量子集应处于约定范围 | 旧逻辑用 `civilization` + AIC place 作为质量条件；最终 `civilization` 全部为空且 AIC 无 media，算出 0 | 旧质量定义过时 | 改为最终口径：1,000 条元数据完整记录，其中 692 条有图；692 仍在 500–800 范围内；通过 |

### 最终测试结果

```text
Ran 89 tests in 0.635s
OK
```

- 测试总数：**89**
- 结果：**全部通过**
- 无删除、无 skip、无只改断言而不保留原验证目的。

---

## 3. 数据验证器

命令：

```text
python scripts/validation/validate_data.py
```

结果：

```text
OK - 1016 entities, 1086 relations, 0 collections - 0 error(s), 13 warning(s)
```

13 个 warning 均为 `PLACE_UNGEOREFERENCED`：13 个 PLACE 实体没有坐标。它们不是对象数量或许可错误。

---

## 4. TypeScript 检查

```text
npx tsc --noEmit -p tsconfig.app.json
```

结果：通过，无输出。

正式构建中的 `tsc -b` 也通过。

---

## 5. 构建与线上部署一致性

### 5.1 审计开始时的差异

- 本地 HEAD / 远程 main / Action commit：`42f2316`
- 线上产物：`index-D4KxH5PT.js` / `index-B1ayTOPx.css`
- 本地初始产物：`index-BzQaN5bl.js` / `index-D85e28Bp.css`
- 线上 JS 已包含“仅显示有图文物”等最新行为字符串，说明不是旧页面内容；但 hash 不一致。

### 5.2 已定位的真实原因

主要原因是 **Vite CSS Modules 的 scoped class 名包含文件路径 hash**，进而改变 CSS 和 JS 内容 hash，而不是单纯“部署失败”。

实际对比 CSS：

| 环境 | `_workbench_*_1` class |
|---|---|
| 本机工作区 | `_workbench_zqtra_1` |
| 线上 Actions checkout | `_workbench_182pg_1` |
| 临时干净路径构建 | `_workbench_14vnc_1` |

证据：

- 当前本地源码使用 CSS Modules；生产构建产物中的 class 名会按模块路径生成；
- 本机路径为 Windows 工作区；Actions 是 Ubuntu runner 的 checkout 路径；
- 同一个 HEAD 在临时不同绝对路径构建时，CSS class hash 再次变化，CSS/JS 文件 hash 也随之变化；
- 此外，Actions 设置 `VITE_BASE_PATH=/atlas-of-cultural-connections/`，本地初始 dist 使用 `/`；base 也会改变 JS 内的 `BASE_URL`。

所以：

- **不能把本地 dist 与线上 hash 不一致直接解释为代码不同**；
- 也不能声称两边 byte-for-byte 相同；
- 在相同源码、相同 base 下，不同绝对路径仍会产生不同 CSS/JS hash，这是已观察到的环境差异。

### 5.3 本轮执行的环境

- 本机 Node：**v24.21.0**
- 本机 npm：**11.19.0**
- Actions：Node **20**，`npm ci`，Linux
- 正式构建命令：`VITE_BASE_PATH=/atlas-of-cultural-connections/ npm run build`
- 本轮在临时干净源码副本（`git archive HEAD`）中构建过；该副本有独立绝对路径，产物 hash 与本地工作区和线上均不同，进一步确认路径依赖。
- **限制：**没有拿到全新 Node 20 的本地依赖环境；因此没有把 Node 版本本身作为已证实的单一原因。已证实的是 CSS Modules 路径 hash + base path 差异。

### 5.4 最终版本

本轮修复的测试文件不影响网站生产内容；最终生产 build 已重新执行成功，可交付的最终站点仍是 `42f2316` 对应的生产代码。最终 QA 报告/test commit 后的部署以 Actions 推送结果为准。

---

## 6. 网站端到端功能验收

### 6.1 工具与限制

本机没有 Playwright/Puppeteer。使用 **Microsoft Edge headless（Chromium 159）+ Chrome DevTools Protocol** 进行真实浏览器操作；没有把源码检查冒充浏览器测试。

测试覆盖：

- 直接导航、浏览器后退/重载；
- 页面初始渲染；
- 数据量、搜索、筛选、关系、详情、AIC 占位；
- 浏览器 console/exception、网络响应状态；
- 路由直达。

### 6.2 结果

| 检查 | 结果 |
|---|---|
| 首页 | 正常渲染；title `ATLAS｜跨文化文物关系图谱` |
| 首页默认 | `120/1000`；`120 文物 · 108 关系` |
| 默认可见节点 | **120**，其中 120 个有图，0 个占位符 |
| 首页 canvas | 3 个 Cytoscape canvas，正常初始化 |
| Show all | `1000/1000`；`1000 文物 · 4344 关系` |
| Show all 可见节点 | 1000；692 个有图，308 个 AIC 占位 |
| 数据 stats | 1,000 artifacts；4,344 relations；3 museums |
| 搜索英文 `Amitabha Triad` | 1 条 |
| 搜索中文 `阿弥陀佛三尊` | 1 条 |
| 国家 `中国` | 1 条（有图子集）；显示“仅显示有图文物” |
| 国家 `日本` | 10 条 |
| 国家 `伊朗` | 19 条 |
| 文化来源 `埃及` | 32 条；`32 文物 · 91 关系` |
| 清除国家筛选 | 恢复默认 `120/1000`、`120 文物 · 108 关系` |
| 关系图谱 | 三类关系在 `showAll` 下 725 + 1000 + 2619 = 4344 |
| 关系跳转 | 可复现 Amitabha Triad → SAME_OBJECT_TYPE → Virupa → 详情“维鲁巴” |
| 默认活跃关系 | 2 类（`SAME_CIVILIZATION`、`SAME_OBJECT_TYPE`）；`SAME_MUSEUM` 默认不画 |
| 详情 | 点击 canvas 单节点可打开详情；标题、年份、材质、来源、按钮正常 |
| AIC 详情 | `马` 详情保留；无实际图，出现 `AIC 图片因授权审查暂不公开` 提示；有文字占位 |
| 直接 `/explore` | 页面 200，React 路由重定向到 `/atlas-of-cultural-connections`（工作台首页） |
| `/database` | 同样重定向到工作台 |
| `/connections` | 同样重定向到工作台 |
| `/museum` | 同样重定向到工作台 |
| `/timeline` | 同样重定向到工作台 |
| `/research` | 同样重定向到工作台 |
| `/silk-road` | 同样重定向到工作台 |
| 浏览器 console errors | **0**（最终 E2E） |
| 关键网络 404/500 | **0**（最终 E2E） |
| 图片加载异常 | 默认 120 个可见图全部有 src；全量 692 个公开 media；AIC 308 有占位，无 broken image |
| 持续切换/刷新 | 未出现崩溃或空白详情 |

> 路由说明：当前实现不是六个独立模块页面。`src/app/router.tsx` 明确是单 Workbench，旧路径统一 `Navigate` 到 `/`。所以这些地址“可访问、可刷新、无崩溃”，但它们是重定向而不是独立内容页。若老师按旧 README 期待六个页面，这是需要提前说明的范围差异。

### 6.3 发现的设计性预期，不应误报为 Bug

1. **AIC 308 无公开图片**：按当前政策故意隐藏；不是图片加载失败。
2. **中国/法国在无 `showAll` 时只显示 1 条**：筛选视图只显示有图对象；中国 37 条中 36 条 AIC，法国 6 条中 5 条 AIC；点击“显示全部”可查看其余记录。AIC 仍以占位符出现。
3. **关系默认不显示 `SAME_MUSEUM`**：`DEFAULT_KINDS` 故意排除；点击“显示全部”后打开全部三类。
4. **`/explore` 等路由指向工作台**：当前站点是单 Workbench，不是旧六模块站点。
5. **AIC 详情无实际照片**：使用 AIC 占位符和明确说明，不是 broken image。

---

## 7. 工作区与数据加工链条

### 7.1 当前工作区

审计过程中：

- 开始：1 个已修改文件、77 个未跟踪文件；
- 本轮 QA 更新 4 个测试文件并提交为 `5173a34`；
- 新增本报告；
- 未删除或移动任何用户未跟踪数据。

仍存在：

- 旧修改 `scripts/first_version/build_data_dictionary.py`（不属于本轮 QA；未修改）；
- 大量历史 PDF、PNG、审计材料、海报、打印文件未跟踪；
- 关键脚本仍未跟踪：`scripts/verification/build_culture_groups.py`、`translate_display_labels.py`、`apply_display_labels.py`、`withhold_aic_images.py`、`scripts/workbench/build_review_round2.py` 等；
- 这些未跟踪脚本参与过验证、图像政策或显示层加工，影响“从当前 HEAD 直接复现”。

### 7.2 数据链条事实

- 正式对象输入：`data/processed/artifacts.csv` 1,000 条。
- 最终 raw：`data/verification/raw/{met,cleveland,aic}` 分别 **250 / 442 / 308** 个官方 JSON，与 artifacts ID 一一对应。
- 独立数据验证器：0 errors / 13 warnings。
- `data/processed/artifacts.json`、`nodes.json`、`edges.json` 当前 1,000 / 1,000 / 4,344。
- `public/data/entities` 1016、`relations` 1086。
- `data/processed/excluded_records.csv` 为空；最终未排除记录。
- **复现判断：**原始最终 API 响应已保存，最终统计与关系可由脚本重建；但完整采集到 1,000 条的单一 run log 和部分关键脚本未纳入 HEAD，因此不是“从干净提交一条命令完整恢复”的状态。

### 7.3 数据质量/来源矛盾（未擅自修改）

这些不是本轮测试失败，但必须向老师如实说明：

1. **AIC metadata/license 口径**：AIC raw `info.license_text` 区分 description CC-BY 与其他数据 CC0；但 `artifacts.metadata_license` 全部写 `CC0-1.0`，`source_manifest` 写 AIC API terms，public source records 也写 CC0。存在冲突，本轮不擅自更改授权结论。
2. **description 纯度**：最终 1,000 条 description 非空；但 Met raw `objectDescription` 0/250、AIC raw description 103/308，Cleveland tombstone 442/442。Met/AIC 很多描述是来源字段拼接/项目展示文本，`field_evidence` 却标记为 `retained_official_source_text`。讲解时称“项目展示描述/来源字段组合”，不要称为 1,000 条官方 description。
3. **AIC 图片**：`Public Domain (AIC)` 是项目记录的图像标签；不能表述为 CC0。当前 public AIC media 为 0，308 条仍保留。
4. **中文题名**：官方中文题名 0；1,000 条 `title_zh` 是机器辅助，人工审定 0。
5. **文化来源**：288 个来源标签，74 个一级中文组（另有未标注）；348 条无官方 culture；文化组是项目编辑映射，不是馆方文明分类。
6. **`/explore` 等路由**：重定向到单 Workbench；README 旧模块描述不代表当前站点。
7. **AIC 图片隐藏导致国家筛选数量与按钮计数不一致**：例如中国按钮总数 37，但默认有图视图仅 1 条；`showAll` 才是 37 条。
8. **构建 hash**：由于 CSS Modules 路径 hash + base，环境间无法逐字节一致；不能把数字一致当版本一致，反之亦然。

---

## 8. 修复与未解决

### 本轮已修复

- 12 项测试预期全部更新到最终 1,000 条数据与当前 AIC 政策；
- 测试没有删除/跳过；最终 89 项全通过；
- 修正测试中过时的 Rijksmuseum、365 Met、Samarkand、旧 PERSON/ORG、AIC 本地图、1196 条、旧 URL 编码、旧质量子集预期；
- 清除了旧 QA 中使用的临时 Cytoscape 测试 hook，最终生产 build 不含该 hook；
- 确认并解释构建 hash 差异。

### 仍未解决/必须说明

- AIC 308 条无公开图片；如需显示 AIC 实际图，需新的授权/政策决定，不在本轮擅自恢复。
- 默认/筛选视图只显示有图对象（692），因此 AIC-only 或 AIC 主导的国家/搜索会显示较少结果；`showAll` 才显示 1,000。
- 生产数据中的 description 官方性、AIC metadata license 口径存在历史矛盾，未擅自修改。
- `/explore` 等地址是重定向，不是独立页面。
- 当前工作区不干净，关键加工脚本未跟踪；未擅自清理或提交无关文件。
- 本机 Node 24/Actions Node 20 差异和绝对路径导致 hash 不可逐字节复现；已定位主要路径 hash 机制，但未声称完全解决环境一致性问题。

---

## 9. 是否达到 Pre 现场展示标准

**CONDITIONAL PASS。**

**可以展示的核心能力：**

- 首页与静态数据加载正常；
- 1,000 条正式数据、三馆分布 250/442/308；
- 默认 120 条有图概览；
- 显示全部 1,000 条/4,344 条关系；
- 搜索、国家/文化/类型筛选、关系过滤、详情、官方链接；
- 关系跳转（含 Amitabha Triad → Virupa）；
- AIC 308 条元数据完整保留，占位和说明可见；
- 控制台错误 0，关键网络错误 0；
- 89 项测试、数据验证器、TypeScript、构建均通过。

**必须在展示前向老师说明的限制：**

1. 三馆中 AIC 308 条目前没有公开图片；网站当前用占位符，不能用图片证明 AIC 视觉内容。
2. 图片筛选/默认视图只展示有图子集；中国、法国等 AIC 主导国家在未点 Show all 时只显示 1 条。
3. 关系是共同属性分组，不是历史传播证明；`SAME_CIVILIZATION` 实际是同一文化来源。
4. `/explore` 等历史路由会回到工作台，当前只有一个单页 Workbench。
5. 中文名称为机器辅助；AIC metadata license 和 description 官方性有历史文档矛盾；若老师深问需如实说明。
6. 现场不要声称“当前测试全部自然通过”而不提测试预期已按最终数据更新；应说明更新了旧版本测试预期，未删除/跳过测试。

**不建议声称：**“所有 1,000 条都有图片”“所有描述都是馆方官方描述”“AIC 图片是 CC0”“当前有六个独立页面”。

---

## 10. 执行命令记录

```text
git branch --show-current
git rev-parse HEAD
git status --porcelain
git ls-remote origin refs/heads/main
python -m unittest discover -s tests -p "test_*.py"
python scripts/validation/validate_data.py
npx tsc --noEmit -p tsconfig.app.json
VITE_BASE_PATH=/atlas-of-cultural-connections/ npm run build
```

浏览器测试使用本地生产构建 + Microsoft Edge headless Chromium + CDP；未使用 Playwright（本机未安装）。
