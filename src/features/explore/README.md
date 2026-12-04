# Explore module (planned)

**Purpose.** The entry point into the collection: a faceted browser over entities, with a map and
timeline view of the same result set.

**Planned routes**

- `/explore` — filters (entity type, period, region, relation type) held in the query string.
- `/entity/:type/:id` — entity page: description, sources, licences, and every relation it
  participates in, each with its evidence grade.

**Dependencies.** `src/components/maps`, `src/components/timeline`, `src/components/cards`.

**Not built yet.** The directory exists to fix module boundaries before code is written.
