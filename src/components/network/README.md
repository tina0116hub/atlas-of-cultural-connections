# Network components

**Scope.** Relationship graph rendering for `src/features/connections`:

- `ConnectionGraph` — Cytoscape.js canvas with node colouring by entity type.
- Edge styling that encodes `evidence_status` (solid verified, dashed disputed, dotted inferred)
  plus a text label, so the grade survives greyscale and colour-blind viewing.
- `GraphLegend`, `GraphFilters`, and a node inspector that links to entity pages.

**Rules**

- An `INFERRED` edge must never be rendered in the same style as a `VERIFIED` one.
- Graph views need a text alternative: an adjacency table with the same filters.
- Planned library: Cytoscape.js 3.35.0, lazy-loaded.
