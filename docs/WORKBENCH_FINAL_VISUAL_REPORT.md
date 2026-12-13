# ATLAS Workbench — Final Visual Readability Pass

**Date:** 2026-12-13  
**Scope:** graph readability only. No artifact, relation, classification, image or detail-panel data was added or changed.

## Changes

1. **Default graph remains 47 artifacts.**
2. **Names are hidden by default.**
   - Removed the previous zoom-based rule that turned every name on when zoomed past 1.55.
   - Names now appear only on hover or selection.
   - Directly connected neighbours are highlighted by border/opacity, but their names are not all printed at once.
   - Long names use a wider 120 px wrap width and remain bottom-centred.
3. **Relation labels only on hover or selected edge.**
   - Selecting a node highlights its incident edges, but those incident edges no longer print labels.
   - Hovering an edge or clicking an edge shows `relation type · value`.
   - The selected-edge class is separate from the node-focused edge class.
4. **Quieter default lines.**
   - Same-museum edges remain off by default and available through the relation toggle/legend.
   - Same-object-type lines use opacity `0.34` and width `1.0` instead of the generic line weight.
   - Same-function `0.32`, shared-theme `0.38`, same-museum `0.20`.
   - No raw relation is deleted; only the default drawing is quieter.
5. **Right inspector unchanged.**
   - Image, metadata, accession, source link and museum link are untouched.
6. **Existing controls untouched.**
   - Search, all filters, zoom, drag, fit, language toggle, show-all and clear-all remain.

## Verification

| Check | Result |
|---|---|
| Artifacts | **1,046** (unchanged) |
| Raw relations | **1,206** (unchanged) |
| Default graph | **47 artifacts / 118 edges** |
| Default node names | hidden |
| Zoomed node names | still hidden unless hover/selected |
| Hover/selected node label | shown |
| Long-label wrapping | 120 px, wrap enabled |
| Node-selected incident edge labels | hidden |
| Hover/selected edge label | shown as `type · value` |
| Right inspector | unchanged |
| TypeScript | pass |
| Data validator | **0 errors / 25 warnings** |
| Python tests | **86 OK** |
| Production build | pass |
| GitHub Pages base path | pass |
| Live console errors | none |

## Deployment

- Live URL: https://tina0116hub.github.io/atlas-of-cultural-connections/
- Live commit: **`9fabee2`**
- Live state verified: **47 artifacts / 118 edges**, 3 canvases, no browser console errors.
