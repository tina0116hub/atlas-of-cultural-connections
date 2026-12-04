# Cards components

**Scope.** Shared, presentational record summaries:

- `EntityCard` — name, type, dates, and the licence/attribution line.
- `RelationCard` — both endpoints, relation type, and a visible evidence badge.
- `CollectionCard` — exhibition or collection summary.

**Rules**

- Cards are for real records, not for empty placeholders used to fill a layout.
- A relation card may not display "Verified" unless
  `mayBePresentedAsVerified()` in `src/utils/evidence.ts` returns true.
- Date rendering must respect `date_precision` and `date_certainty`.
- No card may embed a source's full text or an unlicensed image.
