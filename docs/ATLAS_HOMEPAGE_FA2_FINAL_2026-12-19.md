# ATLAS 首页关系网络最终视觉优化报告

日期：2026-12-19（Asia/Shanghai）  
代码提交：`44b1757`（Refine homepage network composition and labels）  
线上地址：https://tina0116hub.github.io/atlas-of-cultural-connections/  
部署工作流：[Deploy ATLAS to GitHub Pages #42](https://github.com/tina0116hub/atlas-of-cultural-connections/actions/runs/50348715916) — build success / deploy success

## 先看结论

这次不是只调了一个参数，而是根据实际浏览器截图定位并处理了 4 个视觉问题：

1. 两个真实连通分量之前被 ForceAtlas2 拉在同一中心附近，节点和连线互相穿插；
2. `SAME_MUSEUM` 布局权重过低，同馆长边 p90 约 1113（布局模型单位）；
3. 标签使用固定排名，40/180/1000 档在密集区域形成文字堆叠，并且没有考虑当前视口；
4. 节点外圈用文化来源颜色，但首页没有对应图例；两个连通分量也没有在界面上解释。

修改后：

- 两个连通分量分别独立布局，再作为刚体沿对角线排布；真实关系拓扑不变，没有增加任何虚拟边；
- `SAME_MUSEUM` 布局权重由 `0.05` 提高到 `0.15`，同馆长边 p90 约 1113 → 543；
- 标签改为按当前视口、矩形碰撞、博物馆代表节点分层显示；主流标签只保留关键节点；
- 节点外圈改按真实博物馆着色，并增加节点/关系/真实连通分量图例；
- 全部 1000 个节点、4344 条关系、三馆记录、AIC 308 个无图片节点全部保留；
- 本地与线上均完成真实浏览器 57 项自动检查，无控制台错误。

修改前：

![修改前总览](ATLAS_HOMEPAGE_FA2_BEFORE.png)

修改后（线上）：

![修改后总览](ATLAS_HOMEPAGE_FA2_OVERVIEW.png)

## 1. 修改前后布局区别

### 修改前

原始布局只算一次全图 ForceAtlas2。两个连通分量在初始种子和强引力作用下几乎共享中心：

```text
分量 692（Met + Cleveland）bBox：x -1171..841，y -1011..1112
分量 308（AIC）           bBox：x -1034..1182，y -1045..749
```

两个 box 大面积重叠，AIC 的节点穿插在主网络内部，肉眼上是一张没有两个分量的“线团/环群”。同时 `SAME_MUSEUM` 权重只有 `0.05`，同馆长边的 p90 长度约 `1113`、最大约 `1926`。

### 修改后

算法仍使用 graphology ForceAtlas2、Louvain 种子、600 次迭代和 Barnes-Hut，但增加两层明确的后处理：

1. **按真实连通分量分别执行 ForceAtlas2**，保留每个分量自己的力导向几何；
2. **刚性分量排布**：两个分量的节点云分别居中，沿 45° 方向通过节点圆碰撞约束确定最小平移距离，再整体居中。分量间隙配置为 `48`（节点圆之外的额外间隙）。

最终布局：

```text
分量 692：x -1177..686，y -1168..610
分量 308：x 184..1177，y 127..1168
全图范围：x -1177..1177，y -1168..1168
```

后处理只做平移和组件内碰撞消除，不连接分量、不修改边、不改变节点归属。两个分量仍然完全不相连，这是真实数据性质：

- Met + Cleveland 分量：692 个节点；
- AIC 分量：308 个节点；
- 跨分量边：0。

最终 1000 节点布局：

```text
全图宽高：2354.46 × 2335.16
宽高比：1.008
最大 x 分箱节点数：60 / 1000
节点重叠对：0
```

不再是纵向长条，也没有把 1000 个节点平均塞进规则网格。两个分量在当前近方形画布上形成斜向的双分量构图。

![两个连通分量构图](ATLAS_HOMEPAGE_FA2_COMPONENTS.png)

## 2. 布局参数和边长度变化

ForceAtlas2 主参数沿用并通过真实浏览器验证：

```text
graphology-layout-forceatlas2
600 iterations
barnesHutOptimize: true
barnesHutTheta: 0.55
strongGravityMode: true
gravity: 0.05
scalingRatio: 10
slowDown: 7.9
edgeWeightInfluence: 1
linLogMode: false
adjustSizes: false
```

布局权重改为：

```text
SAME_CIVILIZATION：1.15
SAME_MUSEUM：0.15（原 0.05）
SAME_OBJECT_TYPE：1.00
```

这些权重只影响布局求解，不改变公开关系。全部 4344 条边仍以原类型、原语义渲染。调整同馆权重是因为 1000 条同馆关系自身构成很多长链/环；权重过低会把同馆节点拉成长距离弦线。调整后：

| 关系类型 | 修改前边长度 p90 | 修改后边长度 p90 |
|---|---:|---:|
| SAME_CIVILIZATION | 196 | 186 |
| SAME_MUSEUM | 1113 | 543 |
| SAME_OBJECT_TYPE | 128 | 118 |

Louvain 继续只用于初始空间种子。因为同馆权重变化，社区数从 45 变为 **33**，模块度约 **0.8736**；这不代表新的历史传播结论，也不是固定文明分组。

## 3. 节点、边和标签的视觉调整

### 节点

- 节点尺寸仍严格由公开关系度数决定：`10 + (28 - 10) * sqrt(degree / maxDegree)`。
- 当前度数范围 2–12，实际节点尺寸 17.35–28；最小尺寸配置仍为 10（当前数据未触发孤立节点）。
- 节点外圈改为真实来源博物馆颜色：

```text
The Metropolitan Museum of Art      金色
Cleveland Museum of Art             蓝色
Art Institute of Chicago            暖米色
```

- 在空详情面板增加“节点边框 · 博物馆”图例，避免颜色含义不明。
- AIC 的 308 个节点仍使用 AIC 占位图，不伪造图片；有图节点仍显示真实缩略图。
- 选中节点仍使用 48px 放大、4px 暖金外圈、深色标签底，确保选中名称在密集区域也可读。

### 边

- 公开关系全部保留，共 4344 条。
- 节点度、边宽和透明度仍区分关系类型；SAME_MUSEUM 处于最低视觉权重，SAME_OBJECT_TYPE 次之，SAME_CIVILIZATION 较高。
- 没有删除或隐藏关系来制造“更干净”的图。
- 图的环和部分交叉来自真实拓扑（同类型分组、同馆链），本次没有通过删除边、伪造边或边捆绑来掩盖。

### 标签

原实现按全局度数排名固定显示：

```text
全景 4 个
0.8 倍 40 个
1.4 倍 180 个
2.5 倍 1000 个
```

在真实浏览器中，固定显示 40/180/1000 个标签会在密集区域产生大面积文字重叠。

新实现：

- 标签只在当前视口内选点；
- 使用 Canvas 文本测量估算实际标签宽度，并按矩形碰撞逐个选择；
- 选中节点永远优先显示；
- 标签更新在缩放/平移后做 120ms 防抖；
- 全景保留全局代表性与三馆代表节点：当前 4 个标签来自 Met、Cleveland、Cleveland、AIC；
- 层级阈值从 `[4, 40, 180]` 调整为 `[4, 40, 400]`，高缩放时再递增到全部候选；
- 实测：

| 缩放 | 可见标签数 |
|---:|---:|
| 0.282（初始总览） | 4 |
| 0.7 | 15 |
| 1.7 | 15 |
| 2.5 | 16 |

实际截图中不再出现原 180 个标签堆叠成文字云的情况；标签数量受视口和碰撞控制，而不是简单按全局排名无限加标签。

## 4. 图例与视觉解释

在右侧空详情面板新增：

1. **真实连通分量**：Cleveland + Met 692 / AIC 308，直接显示真实分量数；
2. **节点边框 · 博物馆**：三馆颜色和数量；
3. **关系类型**：原三种关系颜色和线型。

这样用户不用猜测颜色和分组含义。图例只陈述真实关系/分量，不把 Louvain 社区包装成历史传播结论。

## 5. 交互与筛选

本地构建版和线上版均用真实 Chrome 鼠标/滚轮/拖拽事件测试：

- 页面初始自动 fit；
- 滚轮缩放；
- 拖拽平移；
- “适配画布”按钮；
- 点击真实节点 `object:cle-98823`；
- 11 个邻居高亮、12 条关联边聚焦；
- 右侧详情显示“Amitabha Triad”等真实馆藏信息；
- 点击空白清空选中并恢复“选择一件文物”；
- 搜索、博物馆筛选、关系类型筛选、清除全部筛选；
- 清空搜索后恢复 1000 节点；
- 博物馆筛选 AIC 后为 308 个节点；
- 关闭 SAME_OBJECT_TYPE 后剩余 1725 条关系；
- 清除全部筛选后恢复 1000 节点、4344 关系；
- 刷新后使用缓存；
- 清缓存后两次独立布局的最大位置漂移为 0。

## 6. 真实浏览器验证结果

验证脚本：`scripts/verification/verify_homepage_network.mjs`  
使用方式：`APP_URL=... CDP_PORT=9222 node scripts/verification/verify_homepage_network.mjs`

本地构建版：**57/57 检查通过**。  
线上 GitHub Pages：**57/57 检查通过**。

线上实测：

```text
URL：https://tina0116hub.github.io/atlas-of-cultural-connections/
节点：1000
边：4344
连通分量：2
分量大小：692 / 308
默认隐藏节点：0
默认隐藏关系：0
孤立节点：0
重叠对：0
AIC 占位节点：308
社区数：33
模块度：0.8735622239892349
布局时间：1324 ms（线上单次）
初始 zoom：0.2822322668106293
初始标签：4
可见标签（0.7 倍）：15
可见标签（1.7 倍）：15
控制台错误：0
页面异常：0
```

真实鼠标点击结果：

```json
{
  "selected": ["object:cle-98823"],
  "selectedLabel": true,
  "neighbours": 11,
  "focusEdges": 12,
  "detailName": true,
  "detailRelations": true
}
```

真实滚轮/拖拽/适配结果：

```text
滚轮：zoom 0.3140 -> 0.3881
拖拽：pan 变化并保持
适配：zoom 回到约 0.271
缓存刷新：cached=true，节点仍为 1000
```

## 7. 测试、构建和部署

```text
Python 测试：92 tests passed
TypeScript：npm run typecheck passed
构建：npm run build passed
构建产物：
  graph-layout.worker-*.js  约 106.22 kB
  index-*.js                约 372.90 kB
  cytoscape.esm-*.js        约 451.14 kB
```

部署：

- 代码提交：`44b1757`
- GitHub Actions #42：https://github.com/tina0116hub/atlas-of-cultural-connections/actions/runs/50348715916
- build：success
- deploy：success
- 线上页面已用浏览器实际打开并执行 57 项检查。

## 8. 改动文件

- `src/features/workbench/WorkbenchPage.tsx`
  - 新增真实连通分量图例、馆藏颜色图例、关系类型图例；
  - 更新相关 i18n 文案；
  - 保留现有搜索、筛选、详情和复位逻辑。
- `src/features/workbench/ArtifactGraph.tsx`
  - 按真实连通分量执行 ForceAtlas2 后的位置应用；
  - 标签视口过滤、矩形碰撞、缩放/平移防抖；
  - 选中标签优先；
  - 节点外圈改按博物馆颜色；
  - 选中标签深色背景和层级；
  - 博物馆数据字段供验证脚本检查。
- `src/features/workbench/Workbench.module.css`
  - 图例标题、文字、节点圆点和 count 排版；
  - 空详情面板的图例区域。
- `src/features/workbench/artifacts.ts`
  - 新增三馆颜色常量与 `museumColor()`。
- `src/features/workbench/graph-layout-shared.ts`
  - 布局版本升级到 `atlas-homepage-fa2-v3`；
  - 同馆布局权重 `0.05 -> 0.15`；
  - 新增加组件间隙常量、标签阈值、组件大小元数据。
- `src/features/workbench/graph-layout.ts`
  - 连通分量拆分布局；
  - 分量刚性排布和节点级间隙；
  - 最终碰撞检查；
  - 返回 `componentSizes`。
- `src/features/workbench/i18n.tsx`
  - 新增“节点边框”和“真实连通分量”文案。
- `scripts/verification/verify_homepage_network.mjs`
  - 真实浏览器 57 项验收脚本。

## 9. 仍存在的问题与限制

1. **两个分量是真实拓扑，不是视觉缺陷**：AIC 308 件与 Met+Cleveland 692 件之间没有公开关系边；没有伪造跨分量边。两个分量在画布上仍完全分离。
2. **真实关系带来大量环**：SAME_OBJECT_TYPE 2619 条、SAME_MUSEUM 1000 条本身包含大量环状结构；节点布局会形成局部环群。删除或隐藏这些边会违反本次要求。
3. **不能完全消除边交叉**：4344 条边在有限画布上必然有交叉；已通过分量分离、同馆长边缩短和视觉权重降低噪音，但没有通过删边或边捆绑伪造简洁。
4. **标签是选择性的**：当前 0.7/1.7 倍缩放各显示约 15 个标签，2.5 倍显示 16 个。它优先保证可读性，不是每个节点都有标签；选中节点始终可见。若需要所有标签同时显示，需要更大的画布或单独的标签显示模式。
5. **AIC 节点整体偏小**：AIC 最大度数为 8，而 Met/Cleveland 最大为 12；节点尺寸严格按真实度数，因此 AIC 节点平均略小。这是数据分布，不是着色或截断。
6. **两侧面板占用画布宽度**：详情面板和筛选栏仍然保留，默认画布为 788×786（1440×900 视口）。如果允许折叠空详情面板，整体网络还能更大，但本次没有改变现有导航/面板结构。
7. **性能数值随机器和浏览器波动**：线上第一次布局实测 1.3–1.6 秒；缓存后刷新不再重新布局；首次加载 692 张缩略图仍需要网络加载。
8. **两个分量的视觉面积自然不等**：692 节点主分量大于 308 节点 AIC 分量；AIC 完整显示在右下并保留真实分量间隙，没有用非等比拉伸或虚拟边伪造等大。AIC 的节点度数上限为 8，也使其节点平均尺寸低于 Met/Cleveland 的 12 度上限。

## 10. 截图

- 修改前：[ATLAS_HOMEPAGE_FA2_BEFORE.png](ATLAS_HOMEPAGE_FA2_BEFORE.png)
- 修改后完整总览：[ATLAS_HOMEPAGE_FA2_OVERVIEW.png](ATLAS_HOMEPAGE_FA2_OVERVIEW.png)
- 双分量构图（画布区域真实截图）：[ATLAS_HOMEPAGE_FA2_COMPONENTS.png](ATLAS_HOMEPAGE_FA2_COMPONENTS.png)
- 中景缩放：[ATLAS_HOMEPAGE_FA2_MEDIUM.png](ATLAS_HOMEPAGE_FA2_MEDIUM.png)
- 局部放大：[ATLAS_HOMEPAGE_FA2_LOCAL.png](ATLAS_HOMEPAGE_FA2_LOCAL.png)
- 节点点击、邻居高亮与详情：[ATLAS_HOMEPAGE_FA2_SELECTED.png](ATLAS_HOMEPAGE_FA2_SELECTED.png)
