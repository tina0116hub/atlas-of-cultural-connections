# ATLAS 首页改版报告：1000 件文物全量 ForceAtlas2 网络

> **历史版本。** 本文记录 2026-12-18 的首轮全量改造；之后的视觉优化、双分量构图、标签与图例改动请以 [最终视觉优化报告](ATLAS_HOMEPAGE_FA2_FINAL_2026-12-19.md) 为准。本文中的截图路径可能已经被最终版本截图替换。

**日期：** 2026-12-18  
**代码提交：** `478641f`（Render the full 1000-object homepage with ForceAtlas2）  
**线上页面：** https://tina0116hub.github.io/atlas-of-cultural-connections/  
**部署工作流：** https://github.com/tina0116hub/atlas-of-cultural-connections/actions/runs/50253198347  
**工作流结果：** build / deploy 均成功（success）

![首页全量网络](ATLAS_HOMEPAGE_FA2_OVERVIEW.png)

![点击节点后的详情与高亮](ATLAS_HOMEPAGE_FA2_SELECTED.png)

---

## 1. 原来 120 件的限制

原首页使用 `WorkbenchPage.tsx` 中的 `representativeIds` 与 `showAll` 状态：默认只保留 120 件有代表性、有图片的文物，用户点击「显示全部」后才进入完整数据视图。完整数据视图仍使用按文明分组的规则网格位置，所以 1000 件时形成纵向堆叠。

本次直接移除了：

- `representativeIds` 的 120 件抽样逻辑；
- `showAll` 状态和「显示全部 / 返回精选」按钮；
- `focusedView`、`sourceArtifacts` 以及 `imageOnlyNote` 的默认图片过滤分支；
- 「仅显示有图文物」提示；
- 默认排除 `SAME_MUSEUM` 关系的逻辑。

当前首页直接以正式数据全量加载：**1000 个文物节点、4344 条发布关系**，三种关系类型默认全部可见，不再需要用户点击「显示全部」。筛选、搜索和关系类型 chip 仍可临时隐藏部分内容。

## 2. 最终布局算法与参数

布局使用 **graphology-layout-forceatlas2**（Gephi ForceAtlas2 算法的 JavaScript 实现），在 Web Worker 中计算：

- 图模型：`1000` 个文物节点；平行关系在布局图中合并权重，渲染时仍保留全部 `4344` 条关系。
- 种子：对公开图运行确定性的 **Louvain 社区发现**，用社区作为 ForceAtlas2 初始空间种子；社区数量由数据决定，不固定。最终识别出 `45` 个社区，模块度 `0.8842`。
- 迭代：`600` 次。
- ForceAtlas2 关键参数：`barnesHutOptimize: true`、`barnesHutTheta: 0.55`、`strongGravityMode: true`、`gravity: 0.05`、`scalingRatio: 10`、`slowDown: 7.9`、`edgeWeightInfluence: 1`、`linLogMode: false`、`adjustSizes: false`。这些设置来自 `forceAtlas2.inferSettings`，并启用 Barnes-Hut 以处理 1000 节点。
- 仅用于布局的关系权重：`SAME_CIVILIZATION: 1.15`、`SAME_OBJECT_TYPE: 1.0`、`SAME_MUSEUM: 0.05`。**这是布局求解的权重，不是删除、改写或新增关系；所有关系仍以原类型、原含义渲染。** 降低同馆关系的布局权重，是为了避免 1000 条同馆链把整个图拉成长链；同馆线和其它线仍全部显示。
- 布局后做一次确定性的碰撞消除（不增删边），保证节点圆与圆之间没有布局级重叠。
- 随机性：Louvain 使用固定 RNG 种子，节点种子和碰撞消除均为确定性；相同输入得到稳定结果。

## 3. 1000 件是否全部成功加载

是。真实构建页面及线上页面的实际统计：

| 项目 | 结果 |
|---|---:|
| 正式文物记录 | 1000 |
| Met | 250 |
| Cleveland | 442 |
| Art Institute of Chicago | 308 |
| 默认网络节点 | 1000 |
| 默认网络关系 | 4344 |
| SAME_CIVILIZATION | 725 |
| SAME_MUSEUM | 1000 |
| SAME_OBJECT_TYPE | 2619 |
| 无图片 AIC 节点 | 308（以占位节点保留） |
| 有图片的 Met + Cleveland 节点 | 692 |
| 孤立节点 | 0 |
| 连通分量 | 2 个：692（Met + Cleveland）与 308（AIC） |

当前发布关系本身把 AIC 308 件与另外两馆分开：没有跨分量边。本次没有为了视觉连接两个分量而伪造关系。页面仍把两个分量作为同一个 **1000 件文物网络** 一起布局和展示。

## 4. 节点大小如何计算

使用公开关系的无权重度数 `degree`（Met + Cleveland + AIC 的全部正式关系）：

```text
size = 10 + (28 - 10) * sqrt(degree / maxDegree)
```

- 当前 `degree` 范围：`2–12`。
- 公式下限/上限配置：`10 / 28`。
- 当前真实数据下的实际尺寸范围：`17.35–28`。
- 度数越大节点越大；`sqrt` 使高低度数差距可见，但避免高度连接节点占据过大面积。
- 节点详情、关系数量、数据字段和博物馆信息均未改写。

## 5. 群落如何识别

社区由**Louvain 社区发现**从公开图结构计算，不用固定文明数量，也不把社区当作历史交流结论：

- 输入：合并平行关系后的公开网络；
- 输出：`45` 个社区，模块度 `0.8842`；
- 用途：仅作为 ForceAtlas2 的初始种子，最终位置由关系吸引/排斥决定；
- 社区不是固定文明分类，也不添加任何历史传播、影响或交流边；
- 最终标签仍按节点度数排序（顶部 4/40/180/全部，随缩放分级），不代表价值判断。

## 6. 孤立节点处理

当前正式派生图的 1000 个节点中，**没有度数为 0 的孤立节点**；最小度数为 2。设计仍保留通用规则：

- 每个正式文物都会生成节点，不因无图片隐藏；
- 不因无关联边删除节点；
- 节点尺寸为孤立节点保留最小尺寸 `10`（当前数据未触发）；
- 布局、碰撞消除和渲染都遍历全部节点，不按图片或度数做过滤。

## 7. 性能

- 首次布局在 Web Worker 中完成，真实 1000 节点/4344 边，Chrome headless 实测 `layoutMs` 约 `1.5–1.9 s`；
- 布局完成后坐标写入 `localStorage`（key 带数据指纹与版本）；刷新后 `cached: true`，不再运行 ForceAtlas2；
- 布局计算期间主线程不被阻塞；canvas 在布局完成前隐藏，完成后再 fit；
- 布局停止后没有持续物理模拟；
- 主包约 `369 kB`（gzip `118 kB`）；布局核心单独约 `104 kB`，Cytoscape 仍按现有方式懒加载；
- 1000 节点、4344 边下实测：初始 fit、滚轮缩放、拖动、点击、空白恢复、适配画布均正常，无控制台错误；
- 节点图片继续使用现有本地缩略图；AIC 308 条记录继续使用占位节点，不改变 AIC 图片审查策略。

## 8. 自动化测试

### 数据/图完整性（Python）

```text
92 tests passed
```

新增 `tests/test_homepage_network.py`，使用真实公开 JSON 重建派生图并验证：

- 1000 件文物，Met 250 / Cleveland 442 / AIC 308；
- 4344 条关系，725 / 1000 / 2619；
- 0 个孤立节点；
- 2 个连通分量，大小 692 和 308；
- 最小/最大度数为 2 / 12。

### 构建与类型检查

```text
npm run typecheck     passed
npm run build         passed
```

### 真实浏览器验收（Chrome DevTools Protocol）

本地构建版本和线上版本均使用真实 1000 件数据检查：

| 检查 | 结果 |
|---|---|
| 节点/关系 | 1000 / 4344 |
| Met / Cleveland / AIC | 250 / 442 / 308 |
| 默认全量 | 1000 节点、4344 关系 |
| 布局重叠对 | 0 |
| 位置数量 | 1000 |
| 节点尺寸 | 17.35–28；与度数公式单调一致 |
| 全景标签 | 4 个 |
| 缩放标签 | 0.8 → 40；1.4 → 180；2.5 → 1000（+选中节点） |
| 布局范围 | 宽度约 2353，高度约 2157；最大 x 分箱 63/1000，不是纵向单列 |
| 点击节点 | `object:cle-98823` 被选中；11 个邻居、12 条焦点边；详情显示名称和关联 |
| 点击空白 | 选中数为 0，详情恢复空状态 |
| 滚轮缩放 | 5 次滚轮事件后 zoom 0.282 → 0.349 |
| 拖动平移 | pan 变化并保持新位置 |
| 适配画布 | zoom 恢复到约 0.284 |
| 刷新缓存 | `cached: true`，标签数 4 |
| 控制台/页面异常 | 无 |

线上最终检查：`https://tina0116hub.github.io/atlas-of-cultural-connections/` 加载 1000 节点、4344 关系，`layoutMs ≈ 1858`，`cached: false`，控制台无错误。

## 9. 部署

- 线上地址：https://tina0116hub.github.io/atlas-of-cultural-connections/
- 代码提交：`478641f`
- GitHub Actions：[Deploy ATLAS to GitHub Pages #40](https://github.com/tina0116hub/atlas-of-cultural-connections/actions/runs/50253198347)
- 结果：build success / deploy success
- 线上页面已实际打开检查，1000 节点与 4344 关系都能加载。

## 10. 修改范围

只修改首页关系网络的展示和必要布局计算：

- `src/features/workbench/WorkbenchPage.tsx`：移除 120 件抽样、`showAll` 和默认图片过滤，默认全量。
- `src/features/workbench/ArtifactGraph.tsx`：ForceAtlas2 预设位置、Worker/缓存、度数尺寸、分级标签、碰撞后渲染、保留点击高亮和详情。
- `src/features/workbench/graph-layout*.ts`：ForceAtlas2、Louvain、确定性种子、碰撞消除、度数尺寸、缓存指纹。
- `src/features/workbench/ArtifactGraph.module.css`：加载态 canvas 淡入。
- `package.json` / `package-lock.json`：增加 graphology 的 ForceAtlas2 与 Louvain 实现。
- `tests/test_homepage_network.py`：真实 1000 件数据完整性测试。

未修改其他页面、数据库、文物元数据、关系类型/含义、网站主题、导航结构或已经验收的功能。
