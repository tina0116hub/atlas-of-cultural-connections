# INTERACTIVE 3D EARTH HOMEPAGE — IMPLEMENTATION REPORT

**Project:** ATLAS OF CULTURAL CONNECTIONS  
**Date:** 2026-12-05  
**Live site:** https://tina0116hub.github.io/atlas-of-cultural-connections/  
**Data unchanged:** 273 entities / 386 relations / 0 collections · schema 1.2.0 · atlas 0.6.0

---

## 1. Technical feasibility

The upgrade was implemented directly in the existing Vite + React + TypeScript
architecture.

- **Three.js 0.180.0** is used directly; no React Three Fiber or Drei was added.
- `three` and `OrbitControls` are dynamically imported only after a WebGL capability
  check, so they form a separate lazy chunk and never enter the initial page bundle.
- Earth textures are stored locally under `public/images/earth/`; the homepage does not
  depend on a runtime texture CDN.
- No public data, schema, relation, source, evidence or review status was changed.
- The homepage layout and brand typography remain intact; the Earth is the new visual
  centre on the right, with the editorial title and introduction on the left.

Build result:

```text
index (initial)          326.77 kB / 105.51 kB gzip
three.module (lazy)      704.89 kB / 181.19 kB gzip
OrbitControls (lazy)      19.18 kB / 4.36 kB gzip
```

The Three.js chunk is intentionally lazy. If WebGL is unavailable, the Three.js chunk
is not requested.

---

## 2. What the user sees

- A real 3D Earth, not a flat image, with:
  - NASA/Three.js Earth diffuse, normal and specular maps;
  - a separately rotating cloud layer;
  - a soft atmospheric rim;
  - a restrained star field;
  - six gold place markers.
- The initial view is oriented toward Asia, so the Silk Road nodes are visible.
- Slow automatic rotation, paused on pointer interaction and resumed after a short delay.
- Drag to rotate; scroll wheel to zoom; mobile touch drag/pinch through OrbitControls.
- Six place chips provide a keyboard/accessible alternative and an immediate panel path.
- Marker hover shows the place name; marker click opens the sourced panel.
- The Earth is decorative only where it does not encode data; markers and the single
  documented connection are separate, explicit overlays.

---

## 3. Coordinates and place data

The six displayed coordinates are **presentation-only** and live in
`src/data/earth-places.ts`; they are not added to `public/data`, so the published entity
records and schema are untouched.

| Place | Entity ID | Latitude | Longitude | Source |
|---|---|---:|---:|---|
| Chang’an | `place:changan` | 34.25833 | 108.92861 | [GeoNames 1790630](https://www.geonames.org/1790630/xian.html) |
| Dunhuang | `place:dunhuang` | 40.16667 | 94.68333 | [GeoNames 1529531](https://www.geonames.org/1529531/dunhuang.html) |
| Kashgar | `place:kashgar` | 39.46722 | 75.98667 | [GeoNames 1280849](https://www.geonames.org/1280849/kashgar.html) |
| Samarkand | `place:samarkand` | 39.65456 | 66.96445 | [GeoNames 1216265](https://www.geonames.org/1216265/samarkand.html) |
| Merv | `place:merv` | 37.66778 | 62.17306 | [GeoNames 13590609](https://www.geonames.org/13590609/merv.html) |
| Baghdad | `place:baghdad` | 33.34058 | 44.40088 | [GeoNames 98182](https://www.geonames.org/98182/baghdad.html) |

Each panel states that the point is a modern gazetteer location, not an exact
archaeological footprint. For example, Xi’an is the modern city point for the Chang’an
area; Merv uses the ancient ruin point.

Entities, descriptions, dates and source records are loaded from the published JSON
through `loadEntities()` when a marker is selected. The panel therefore cannot drift from
the database record.

---

## 4. Place information panel

For each marker the panel includes:

- place name, coordinate note and date label;
- the published entity description and editorial region;
- a clear “Linked objects: none in the current graph” statement rather than an invented
  object relation;
- related records from the existing relation data, with relation labels and links to
  Database records;
- the coordinate source (GeoNames) and the entity’s published source records;
- links to `/silk-road` and `/database?entity=…`.

Example panel: **Samarkand** showed `Located In` → Uzbekistan, `Associated With` →
Dunhuang and Sogdian merchant network, the GeoNames note, the UW Silk Road Seattle
source, and links to Silk Road and the database record.

---

## 5. Historical connections

Only one line is drawn:

```text
place:samarkand  ↔  place:dunhuang
relation: rel:phase08-samarkand-dunhuang
type: ASSOCIATED_WITH
```

It is rendered as a **dashed teal arc**, and the page labels it as a documented
Sogdian-network association — **not a route**. No other place-to-place lines are drawn.
The existing data does not support drawing Chang’an–Samarkand or a continuous overland
route, so none is shown.

The place markers themselves are nodes, not claims of political control, origin or
travel itineraries.

---

## 6. Fallback and reduced motion

### WebGL unavailable

Verified with Chrome launched with WebGL disabled:

- the 3D renderer and Three.js chunk are not used;
- a static Earth texture fallback appears;
- the six place chips remain usable and open the same sourced panel;
- no console errors.

### `prefers-reduced-motion`

The Earth uses no automatic rotation when reduced motion is requested. The global motion
layer also removes page/hero/network animations and leaves the content visible. The 3D
object remains available for user-controlled exploration.

---

## 7. Verification

| Check | Result |
|---|---|
| `tsc -b` | passed |
| `npm run build` | passed, exit 0 |
| Python tests | **76 / 76 passed** |
| Data validator | **273 / 386 / 0, 0 errors / 25 warnings** |
| `public` ↔ `dist` hashes | manifest, entities, relations unchanged |
| WebGL live test | canvas `data-status="live"`, real canvas present |
| WebGL unavailable | static fallback present, six chips, no errors |
| Marker click | direct canvas click opened **Dunhuang** panel |
| Place-chip click | opened **Samarkand** panel with related records and source |
| Drag/zoom | pointer drag and wheel events exercised with no errors |
| Mobile 390 px | canvas present, no horizontal overflow |
| Reduced motion | `motion-reduced`, no page/hero animations; Earth remains live |
| All eight routes | correct h1, no console errors, no overflow |
| Existing topic/Museum interactions | still pass |
| Images/textures | local; 0 failed texture requests in live test |

The mobile hero title was adjusted after inspection so “CONNECTIONS” fits within a 390 px
viewport without clipping.

---

## 8. Deployment

The 3D upgrade is a code and asset change only; no data was modified.

Deployment uses the existing GitHub Actions → GitHub Pages workflow:

- Commit: `36f01d8` — “Add interactive Three.js Earth homepage”
- Actions run: `47489346166`
- Build: **success**
- Deploy: **success**
- Live topic/homepage verified with a WebGL browser: `canvas=true`,
  `data-status="live"`, no console errors and no failed texture requests.

**Live URL:** https://tina0116hub.github.io/atlas-of-cultural-connections/

---

## 9. Remaining limitations

- Three.js is a deliberate 705 kB lazy chunk; it is not part of the initial bundle, but
  it still downloads when the homepage globe initializes.
- The globe uses modern gazetteer points, not archaeological boundaries.
- Only six nodes and one documented association are shown. This is a visual entry to the
  Silk Road topic, not a complete geographic history.
- No trade route, road geometry or travel itinerary is drawn.
- The place panel explicitly reports that no museum object is linked to these six places
  in the current graph; the 29 Silk Road-tagged objects remain available in Database.
- WebGL rendering quality is reduced on mobile (segment count, star count, DPR).

No Phase 09 or further feature expansion was started.
