# Museum module (planned)

**Purpose.** Curated exhibitions: an argument built from objects, documents, places and
connections, presented as a narrative rather than a search result.

**Planned routes**

- `/museum` — exhibition index.
- `/museum/:collectionId` — exhibition with ordered sections, object captions and full credits.

**Data.** `public/data/collections/collections.json`, whose records reference entities and
relations by id (no duplicated content).

**Rules**

- Every image carries its own `license` and credit; an open text description does not open the
  image.
- Each section names the relations it relies on, with their evidence grades visible.
- No exhibition ships without a completed source register entry for every object shown.
