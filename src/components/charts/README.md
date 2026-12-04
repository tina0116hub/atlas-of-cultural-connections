# Charts components

**Scope (Phase 02+).** Statistical views over the dataset:

- Temporal distribution of entities and relations.
- Aggregate counts by relation type, region or century.
- Confidence and evidence-grade breakdowns.

**Rules**

- Charts summarise the published dataset only; no illustrative numbers.
- Counts must include the evidence grade in the label or legend — an aggregate that mixes
  `VERIFIED` and `INFERRED` without saying so misrepresents the data.
- Planned library: ECharts 5.6.0, imported per chart and lazy-loaded behind a route.
- Provide a data table fallback for every chart.
