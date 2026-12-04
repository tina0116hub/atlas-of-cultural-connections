# Connections module

**Status: implemented as an interaction prototype (Phase 02B)** on clearly labelled demo data.
Architecture and data shape: [`docs/architecture/CONNECTION_GRAPH.md`](../../../docs/architecture/CONNECTION_GRAPH.md).

**Route.** `/connections` — canvas, filters, inspector and a keyboard-accessible list view.
Selection is deep-linkable: `?node=place:samarkand` / `?edge=rel:…`.

**Files**

| File | Role |
|---|---|
| `ConnectionGraph.tsx` | Cytoscape lifecycle, zoom, selection classes, imperative zoom/fit handle |
| `GraphToolbar.tsx` | Search, kind/relation/evidence/period filters, visible counts |
| `GraphLegend.tsx` | Entity shapes and evidence line styles |
| `DetailPanel.tsx` | Inspector for the selected node or edge |
| `GraphListView.tsx` | Table alternative to the canvas |
| `graph-adapter.ts` | Elements, stylesheet, palette read from CSS, layout options |
| `graph-config.ts` | Entity/evidence visuals, eras, labels |
| `graph-filters.ts` | Pure visibility, neighbourhood and expansion functions |
| `demo/demo-graph.ts` | 35 demo entities, 50 demo edges — **not published data** |

**Rules**

- The demo dataset never moves into `public/data`, and its counts are never mixed with the
  manifest's published counts.
- Filters must never hide the evidence grade; `INFERRED` stays visually distinct (dotted + colour)
  even when filtered to one relation type.
- Edge labels appear on hover/selection/zoom; there is no state in which an inference is drawn like
  a verified connection.
