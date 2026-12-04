# Export scripts (planned)

**Purpose.** Build the publishable dataset in `public/data/` from reviewed staging files, and
regenerate the manifest.

**Planned behaviour**

1. Read validated staging records.
2. Keep only `editorial_status: "published"` records.
3. Write `entities/entities.json`, `relations/relations.json`, `collections/collections.json`.
4. Write `geography/places.geojson` from `PLACE` entities with coordinates.
5. Regenerate `manifest.json`: versions, `generated_at`, **counts computed from the output**, note.
6. Re-run `scripts/validation/validate_data.py` and fail the export if it reports an error.

**Rules**

- Counts in the manifest are computed, never typed by hand.
- Withdrawn records are excluded from every export.
- Export output is deterministic: same input, same bytes (stable ordering, no timestamps beyond
  `generated_at`).
- The command must be safe to run repeatedly.

**Status.** Not implemented; the manifest contract is defined and enforced by the validator.
