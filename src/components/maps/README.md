# Maps components

## Implemented (Phase 02B)

- `WorldMapBackdrop` — the homepage hero map: a tinted CSS mask of the local SVG, plus projected
  trade arcs and city dots as an inline SVG. Decorative (`aria-hidden`), no interaction, no tiles.
- `world-projection.ts` — equirectangular projection shared with the build script; the constants
  must match `scripts/export/build-world-map.mjs` (viewBox `0 0 1000 394`, lat 84…−58).

## Planned (map module)

- `MapCanvas` — interactive map with attribution and an accessible fallback list of places.
- `PlaceMarkers` — clusters driven by `public/data/geography/places.geojson`.
- `RouteLayer` — itineraries and trade routes.
- `PeriodSlider` — filters features by `start_date`/`end_date`.

**Rules**

- No tile provider that requires an API key. Attribution must be visible and must match the
  provider's terms.
- Interactive map components must be lazy-loaded and must never enter the initial bundle. The hero
  backdrop is an exception only because it is a 43 kB static SVG rendered as a mask.
- Every map view needs a non-map equivalent (list or table) for keyboard and screen-reader users.
- The hero map is decorative: it encodes no data and claims no historical relationship.
