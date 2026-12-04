# Connection Graph — Prototype Notes

**Module 03 · implemented 2026-12-02 · runs on illustrative demo data**
Code: `src/features/connections/` · Page: `src/pages/ConnectionsPage.tsx` · Route: `/connections`

---

## 1. What this module is

A working interaction prototype of the atlas graph: entities as typed nodes, documented
relationships as evidence-graded edges, filters, progressive expansion and an inspector. It exists
to prove the interaction model and the data shape **before** real records are ingested.

It is deliberately isolated from the published dataset:

- demo data lives in `src/features/connections/demo/demo-graph.ts`, never in `public/data`;
- every screen carries an "Illustrative demo — not published data" notice, plus a watermark on the
  canvas;
- the page's own counts (35 entities, 50 connections, 9 seeds) are computed from the demo file and
  are never mixed with the manifest's published-record counts (currently 0);
- the inspector repeats that the selected record is demo material.

## 2. Data structures

```ts
interface DemoNode {
  id: string;                 // 'person:ibn-battuta'
  label: string;
  type: EntityType;           // PERSON | PLACE | OBJECT | EVENT | WORK | CONCEPT
  region: string;             // display + keyword search
  startYear: number;          // signed; BCE is negative
  endYear: number | null;
  summary: string;            // one sentence, shown in the inspector
  seed?: boolean;             // visible on first load
}

interface DemoEdge {
  id: string;                 // 'rel:ibn-battuta-travelled-cairo'
  source: string;
  target: string;
  relation: RelationType;     // the 23-type published vocabulary
  evidence: EvidenceStatus;   // VERIFIED | DISPUTED | INFERRED
  year: number | null;
  note: string;               // why the connection is claimed
}
```

Design choices:

- **The demo reuses the published vocabularies** (`EntityType`, `RelationType`, `EvidenceStatus`)
  rather than inventing a lighter graph schema. When real records arrive, the adapter changes, not
  the UI.
- **No sources or licences in the demo** — that is precisely why it cannot be published. A real
  record would carry `source_records`, `license`, `external_identifiers` and `last_updated`.
- **Evidence grades are demonstration values.** The three INFERRED edges and one DISPUTED edge exist
  to exercise the visuals, not to comment on the state of scholarship.

## 3. Filtering

Filters are pure functions in `graph-filters.ts`; the canvas never computes them.

| Filter | Semantics |
|---|---|
| Entity kind | Node visible only if its type is enabled |
| Search | Case-insensitive match on label or region |
| Period | Node visible if its `[startYear, endYear]` overlaps the era window; edge visible if its `year` falls inside (undated edges survive every period) |
| Relation type | Edge visible only for the selected type (or all) |
| Evidence | Edge visible only for enabled grades |
| Expansion | A node must also be in the expanded set |

An edge is visible only when **both endpoints are visible** and it passes its own filters. This
prevents dangling lines and keeps the visible count honest.

## 4. Progressive expansion

- **Seeds**: nine connected entities open first (`chang-an`, `samarkand`, `baghdad`, `calicut`,
  `malacca`, `venice`, `silk`, `porcelain`, `ibn-battuta`). They were chosen to form **one connected
  component** — an earlier disconnected seed set forced the initial fit to zoom out until labels
  were unreadable.
- **Expand**: double-clicking a node (or the inspector's button) adds the node and its direct
  neighbours to the expanded set. The layout is computed once for all 35 nodes; revealing a
  neighbourhood keeps positions stable, so the graph never jumps.
- **Why not start with everything**: expansion is the strategy that will scale to thousands of
  nodes. Starting fully expanded would teach the wrong interaction and hide the performance design.

## 5. Rendering and performance

- **Cytoscape.js 3.35**, canvas renderer, imported dynamically. It is a separate chunk
  (`cytoscape.esm-*.js`, 451 kB raw / **144.5 kB gzip**) fetched only when `/connections` mounts; the
  homepage bundle never includes it.
- The page itself is a lazy route chunk (`ConnectionsPage-*.js`, 43 kB / 12.9 kB gzip), so the demo
  data and graph UI are not part of the initial load.
- One `Core` instance per mount; filters and selection toggle CSS-like classes instead of rebuilding
  elements.
- Relation labels are **on by default** (toolbar toggle) and also appear on zoom (> 1.35) or edge
  selection. With a node selected they are suppressed: the inspector already lists its connections,
  and keeping every rotated label on the canvas made the hub unreadable. The legend moved into the
  inspector's empty state so it is visible without scrolling the filter rail.
- Layout: `cose` with a single deterministic run (`randomize: false`), `nodeRepulsion 150000`,
  `idealEdgeLength 65`, `numOverlap 24`; a custom fit after visibility is applied.
- **Scaling plan** (not yet needed at 35 nodes): cap visible nodes (~150) with a "refine filters"
  message, cluster by region/period, switch to `hideEdgesOnViewport` and `textureOnViewport` on large
  graphs, and precompute positions server-side at export time.

## 6. Interactions

| Action | Result |
|---|---|
| Click node | Select; inspector shows type, region, dates, summary, every connection; neighbourhood highlighted, rest dimmed |
| Double-click node | Expand its neighbours |
| Click edge | Select; inspector shows relation type, grade, year, note, endpoints |
| Hover edge | Highlight and reveal its label; cursor becomes a pointer |
| Drag / scroll | Pan / zoom (0.25–2.5×) |
| Toolbar − / + / fit | Zoom out, zoom in, fit visible elements |
| Entity-kind chips | Toggle node kinds |
| Relation / evidence / period selects | Filter edges |
| Search | Filter nodes by label or region |
| Reset filters | Restore the default filter set (expansion is kept) |
| Graph / List | Switch to the accessible table view |
| Back (inspector) | Return to the previously selected node (10-step history) |
| Deep link | `?node=place:samarkand` or `?edge=rel:...` restores selection; selecting updates the URL |

## 7. Accessibility

- The canvas is `role="img"` with a descriptive label; it is not keyboard-navigable.
- The **List** view is the keyboard path: entities and connections tables with the same filters, and
  rows that open the inspector.
- Selection is announced via a visually hidden `role="status"` region.
- Evidence is never colour-only: the badge spells out the grade, and line style differs.
- The mobile layout stacks the inspector below the canvas and collapses filters behind a button.

## 8. Verification performed

- Graph renders 35 nodes / 50 edges; nine seeds visible on load; expansion reveals neighbours.
- Filters verified during development (type chips, relation select, evidence chips, period select,
  search) — the visible counts in the toolbar reflect the filtered sets.
- Deep link `?node=place:samarkand` expands and selects the node (covered by the inspector
  screenshot).
- Theme switch updates canvas colours through a `MutationObserver` on `data-theme`.
- Desktop 1440×1000 and mobile 390×844 captures in `docs/assets/`.
- Build: separate chunks, no graph code in the homepage bundle.

## 9. Limits and next steps

1. **No real data yet.** The adapter must map `AtlasEntity`/`AtlasRelation` to the same node/edge
   shape, including `license` and `source_records` in the inspector.
2. **Layout is not stable across reloads** beyond the deterministic `cose` seed; a saved layout or
   pinned positions will be needed for shared views.
3. **No edge bundling** — dense hubs will need it above ~500 edges.
4. **No clustering** by region or period.
5. **No keyboard panning** on the canvas; the list view compensates but a richer a11y mode (focusable
   node list synced to the canvas) is the real fix.
6. **Demo grades are illustrative**; when real relations arrive, `evidence_status` must come from
   the record and `mayBePresentedAsVerified()` must gate the "Verified" label.

## 10. File map

```
src/features/connections/
├── ConnectionGraph.tsx        canvas lifecycle, zoom, selection classes, imperative handle
├── GraphToolbar.tsx           search, kind/relation/evidence/period filters, counts
├── GraphLegend.tsx            entity shapes + evidence line styles
├── DetailPanel.tsx            inspector for node or edge
├── GraphListView.tsx          accessible table alternative
├── EvidenceBadge.tsx          shared grade badge
├── graph-adapter.ts           elements, stylesheet, palette from CSS, layout options
├── graph-config.ts            entity/evidence visuals, eras, labels
├── graph-filters.ts           pure visibility, neighbourhood, expansion
└── demo/demo-graph.ts         35 nodes, 50 edges, explicit demo notice
```
