# DYNAMIC VISUAL ENHANCEMENT REPORT

**Project:** ATLAS OF CULTURAL CONNECTIONS  
**Date:** 2026-12-05  
**Scope:** visual motion and interaction polish only  
**Frozen content:** 273 entities / 386 relations / 0 collections · schema 1.2.0 · atlas 0.6.0  
**Live site:** https://tina0116hub.github.io/atlas-of-cultural-connections/

---

## 1. What changed

The site now has a restrained “Living Digital Atlas” motion layer. It is CSS/SVG/Canvas
only, with no new runtime dependency, no sound and no data changes.

### Shared motion foundation

- New `src/hooks/usePageMotion.ts`:
  - progressive scroll reveal through `IntersectionObserver`;
  - route-arrival animation on the main content;
  - MutationObserver support for dataset-backed cards that appear after the first render;
  - scroll fallback so jumping to the bottom of a page cannot leave skipped sections hidden;
  - detects `prefers-reduced-motion: reduce` and reveals everything immediately.
- New `src/styles/motion.css`:
  - `motion-ready` / `is-revealed` classes;
  - soft opacity + 0.9rem translate reveal;
  - subtle page-arrival fade;
  - global hover transitions for links and buttons;
  - reduced-motion overrides.
- `AppLayout` now runs the hook and keys the main content by route, giving each page a
  natural arrival transition without remounting the header/footer.

Content is visible by default. The reveal classes are applied only after JavaScript runs,
so a failed script does not hide the site.

---

## 2. Home

### Hero light network

`WorldMapBackdrop` now includes a decorative, non-geographic SVG network:

- 14 faint dotted links;
- 12 low-opacity nodes;
- slow dash drift (38 s) and very slow node glow (9 s);
- no city labels, coordinates or historical route claims;
- reduced opacity on mobile; hidden complexity for reduced motion.

The existing world silhouette remains the ground; the network is a visual texture, not a
data map.

### Hero reveal

The kicker, display title, lead text and facts enter in a single staggered sequence
(80–420 ms delays). The title is the dominant element; nothing on the page moves at once.

### Section reveal

The premise, portals, theme index, record types, evidence section and closing section now
use `data-reveal` and enter as they reach the viewport.

---

## 3. Connections

- Cytoscape edge transitions were added (`opacity`, `width`, `line-color`, 220 ms).
- Selected relation edges receive a restrained opacity pulse (~850 ms cycle, 90 ms update
  interval), only while an edge/node is focused.
- Existing selected-node dimming remains: unrelated nodes drop to 35% and unrelated edges
  to 7%.
- The pulse is skipped for `prefers-reduced-motion` and for widths below 720 px.
- No graph layout, filter, list/graph switch or data source was changed.

The observed graph still contains 273 pilot entities and 386 relations; no new exchange
edges were added.

---

## 4. Museum

- The selected-object feature remounts on object change (`key={selected.id}`), so the
  detail panel gets a natural 520 ms fade/rise transition.
- Object cards are revealed in sequence with a 45 ms stagger (capped after 10 cards).
- Card images have a 520 ms hover scale/opacity transition; the feature image has a
  slower 640 ms transition.
- Curated paths, controls and the reading note are reveal targets.
- Existing credits, licence text, image fallback and selection URLs remain intact.

---

## 5. Timeline

- Each century group reveals with a 55 ms stagger.
- The century rail draws itself once from top to bottom (1.4 s).
- Summary, controls, undated band and detail panel are reveal targets.
- The line draw is disabled under reduced motion; groups remain visible immediately.

The timeline’s data ordering and unknown-date band are unchanged.

---

## 6. Other pages and global interaction

- Explore: browse, topics, regions/featured and note sections reveal.
- Database: filter bar and workspace reveal.
- Connections: header, workspace and guide reveal.
- Silk Road: all six content sections reveal.
- Research: intro, research map, both themes and method reveal.
- Hover feedback was added globally for links/buttons, while existing card, nav and image
  hover styles remain the primary treatment.
- No page content, route, filter, query parameter or API behavior changed.

---

## 7. Motion design rules followed

- One movement vocabulary: fade + small vertical rise, slow network drift, selected-edge
  pulse. No neon, no bouncing, no continuous full-page motion.
- Stagger is used only for lists/cards and is capped.
- Transform/opacity are the animated properties; no layout animation.
- The hero network is non-geographic and non-interactive.
- Mobile reduces network opacity and hides a subset of links.
- `prefers-reduced-motion` disables hero entrances, network drift, graph pulse, page
  arrival and reveal transitions; all content stays visible.
- No audio and no autoplay media.

---

## 8. Verification

### Static and data checks

| Check | Result |
|---|---|
| `tsc -b` | passed |
| `npm run build` | passed (3.12 s) |
| Python tests | **76 / 76 passed** |
| Data validator | **0 errors / 25 existing warnings** |
| `public` ↔ `dist` hashes | manifest, entities, relations all match |
| Data modified | **none** |

Build sizes: index 310.74 kB (99.86 gzip); Connections 56.91 kB (16.75 gzip);
Cytoscape 451.14 kB (144.51 gzip).

### Browser checks

| Check | Result |
|---|---|
| Routes `/`, `/explore`, `/database`, `/connections`, `/museum`, `/timeline`, `/research`, `/silk-road` | all render correct h1 |
| Console errors | **0** |
| Desktop 1440 px overflow | none |
| Mobile 390 px overflow | none on Home/Museum |
| Home network | 14 lines / 12 nodes |
| Hero animation | active under normal motion |
| Museum cards | 226; reveal reaches 231/231 reveal targets after scrolling |
| Timeline | 26 groups; reveal reaches 30/30 targets |
| Page reveal | Home 6/6; Museum 231/231; Timeline 30/30 after scroll |
| Reduced motion | `motion-ready=false`, `motion-reduced=true`; title/kicker/network animations `none`; reveal opacity `1` |
| Existing interactions | search, kind/region/topic filters, Museum object selection, Timeline selection, Connections source filter and list, Research details and topic counts still pass |

A transient npm PowerShell assertion appeared once after a successful build; the build was
rerun independently and exited **0**. The final report uses the clean rerun.

---

## 9. Deployment

- Commit: `abbec8c` — “Add reduced-motion-safe living atlas motion layer”
- GitHub Actions run: `47486131454`
- Build: **success**
- Deploy: **success**
- Live site: https://tina0116hub.github.io/atlas-of-cultural-connections/

The deployed version is the frozen content plus the motion layer. No public data,
manifest counts, schema, evidence status or candidate relation state changed.

---

## 10. Remaining limitations

- Reveal animation depends on JavaScript; without JS the content is fully visible, but
  the transition is absent.
- The graph pulse is limited to focused edges; this is deliberate for performance and
  restraint, not a full edge-flow animation.
- The abstract hero network is decorative, not a geographic map.
- No count-up animation was added to data figures; the current static counts remain the
  clearer treatment for an evidence-first interface.
- Original museum images remain remote CDN assets; `SafeImage` handles missing images.
- The existing 25 data warnings (coordinates, T3 orientation places, one association
  specificity warning) are unaffected by this visual phase.

No Phase 09 or further feature expansion was started.
