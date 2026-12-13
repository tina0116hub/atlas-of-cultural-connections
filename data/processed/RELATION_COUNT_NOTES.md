# Relation count: backend vs frontend

Date: 2026-12-14

## Backend

`data/processed/edges.json` contains **4,344** verified common-attribute edges:

- `SAME_CIVILIZATION`: **725**
- `SAME_MUSEUM`: **1,000**
- `SAME_OBJECT_TYPE`: **2,619**

## Original frontend discrepancy

The previous frontend expansion showed **3,719** relations:

- `SAME_CIVILIZATION`: 725
- `SAME_MUSEUM`: 1,000
- `SAME_OBJECT_TYPE`: 1,994

Difference: **625**, entirely in `SAME_OBJECT_TYPE`.

Cause: the frontend grouped objects by its **13-category editorial display classifier**
(`painting`, `sculpture`, `vessel`, etc.), while the backend used the **official
museum classification** (`Painting`, `earthenware`, `Metalwork`, etc.). Larger
editorial groups with a three-neighbour display cap produced fewer representative
edges. It was a display projection difference, not a deletion from `edges.json`.

## Fix

The frontend `SAME_OBJECT_TYPE` grouping now uses the official
`taxonomy.source_classification` value, with the broad display classifier only as
a fallback. The backend `edges.json` is unchanged.

After rebuilding, the frontend full-expansion count is expected to match the
backend at **4,344**. The default overview remains capped at 120 representative
artifacts; users can still expand to 1,000.

No relation was deleted or rewritten to make the numbers match.
