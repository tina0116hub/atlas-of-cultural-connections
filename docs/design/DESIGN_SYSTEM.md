# Design System

**ATLAS OF CULTURAL CONNECTIONS — visual language, v0.3**
Dark is the primary mode; light is its paper-and-ink translation. This document is the reference for
every page: tokens live in `src/styles/tokens.css`, components in `src/components/` and
`src/features/`, and nothing in a component should hard-code a colour, size or duration.

Reference screenshots: [home (dark)](../assets/home-dark.png) ·
[home (light)](../assets/home-light.png) ·
[home (mobile)](../assets/home-mobile.png) ·
[graph](../assets/connections-dark.png) ·
[inspector](../assets/connections-inspector.png) ·
[graph mobile](../assets/connections-mobile.png).

---

## 1. Principles

1. **Museum, not dashboard.** Generous margins, a serif display face, few borders, no floating
   card grids. Data density belongs inside the graph and tables, not on every page.
2. **Dark first.** The default palette is deep ink with warm parchment type and a low-saturation
   gold. Light mode is a deliberate second palette, not an inversion.
3. **One accent, used sparingly.** Gold marks attention: links, active states, a single rule, the
   selected node. Teal is reserved for the map and for place-like data.
4. **Type carries the hierarchy.** Size, measure and white space do the work; boxes and shadows are
   the exception (`--shadow-soft` appears on the inspector and floating panels only).
5. **Motion explains, never decorates.** Fades and short translations; the hero map draws once.
6. **Nothing external at runtime.** System fonts, a local SVG world map, local data. No font CDN, no
   tile server, no analytics.

## 2. Colour

### Dark (primary)

| Token | Value | Use |
|---|---|---|
| `--color-bg` | `#070e12` | Page |
| `--color-bg-deep` | `#04090c` | Footer, deepest surfaces |
| `--color-surface` | `#0c171d` | Panels, inputs |
| `--color-surface-raised` | `#101f27` | Raised panels |
| `--color-surface-muted` | `#0a141a` | Graph canvas |
| `--color-ink` | `#f1eada` | Headings, primary text |
| `--color-ink-soft` | `#c8c0ad` | Body |
| `--color-ink-faint` | `#99a19b` | Labels, metadata |
| `--color-line` | `rgb(226 210 178 / 14%)` | Hairlines |
| `--color-line-strong` | `rgb(226 210 178 / 28%)` | Controls, emphasis rules |
| `--color-accent` | `#c6a165` | Accent |
| `--color-accent-strong` | `#e2c28c` | Links, active states |
| `--color-teal` | `#5fb2aa` | Map dots, place accents |

### Light (secondary)

| Token | Value |
|---|---|
| `--color-bg` | `#f5f0e6` |
| `--color-surface` | `#fbf7ef` |
| `--color-ink` | `#101a1f` |
| `--color-ink-soft` | `#3d4a50` |
| `--color-ink-faint` | `#5a666c` |
| `--color-accent` | `#8e5a1e` |
| `--color-accent-strong` | `#6e4312` |
| `--color-teal` | `#1d6a65` |

### Data colours

Evidence: `--color-verified #86be97`, `--color-disputed #dcaf6b`, `--color-inferred #b3a4d8`
(light-mode equivalents are darker and are defined in the same file).

Entity kinds: `--viz-person`, `--viz-place`, `--viz-object`, `--viz-event`, `--viz-work`, `--viz-organization`, `--viz-species`,
`--viz-concept` — read from CSS at runtime by the graph adapter, so the canvas follows the theme.

**Contrast.** Body text uses ink on bg (≥ 12:1 dark, ≥ 9:1 light). Muted metadata (`ink-faint`) is
checked against its surface at ≥ 4.5:1. The tiny all-caps labels are decorative context, never the
only carrier of meaning.

## 3. Typography

| Role | Token | Face |
|---|---|---|
| Display / headings | `--font-display` | Iowan Old Style → Palatino → Georgia → Songti SC |
| UI / body | `--font-sans` | system-ui → Segoe UI → Roboto → Noto Sans → Microsoft YaHei |
| Numerals / code | `--font-mono` | ui-monospace → Cascadia Mono → Consolas |

Scale (clamped): `--text-xs 12` · `sm 14` · `base 16` · `md 18` · `lg 20–26` · `xl 26–36` ·
`2xl 32–48` · `3xl 42–72` · `display 46–108` px.

Rules:

- Headings use the serif, weight **500**, `text-wrap: balance`, line-height `1.04`.
- Body measure is capped at `--measure` (60ch); the homepage lead at 34rem.
- Eyebrows: 0.66–0.75rem, 600 weight, 0.18–0.22em tracking, uppercase, `ink-faint` or accent.
- Chinese text is set in the same display face with wide tracking (0.3–0.42em) and marked
  `lang="zh-Hans"`.
- No webfonts: the fallback stack is the design, which keeps the site fast, licence-clean and
  consistent with the reader's own Chinese fonts.

## 4. Space, radius, elevation

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px (`--space-1…10`).
- Section rhythm: `clamp(4rem, 7vw, 6.5rem)` vertical, separated by a single hairline — not by cards.
- Radius: `sm 3` (chips/inputs), `md 6` (panels), `lg 12` (graph, inspector), `pill` (buttons).
- Elevation: one soft shadow for floating panels; the graph and editorial sections sit flat on the
  page.

## 5. Texture and background

- Page background: two very large radial gradients (gold at top-left, jade at top-right) over the
  ink base. They are almost invisible and give the flat colour depth.
- Hero: the local Natural Earth silhouette, tinted through a CSS **mask** (`--map-tint`), overlaid by
  a vignette so type stays legible. This is the only "image" on the homepage.
- No noise overlays, no glassmorphism beyond the sticky header's backdrop blur, no neon.

## 6. Components

| Component | File | Notes |
|---|---|---|
| Header | `components/layout/SiteHeader` | Sticky, blurred, six nav links, theme toggle, mobile sheet |
| Footer | `components/layout/SiteFooter` | Identity, module index, status, compact legal line |
| Theme toggle | `components/navigation/ThemeToggle` | Two-state pill; persists to `localStorage`; inline bootstrap prevents flash |
| Hero map | `components/maps/WorldMapBackdrop` | Masked SVG + projected arcs and city dots; decorative only |
| Module page | `pages/ModulePage` | Kicker, display title, editorial lead, numbered capabilities, status aside |
| Graph | `features/connections/*` | Toolbar, legend, canvas, inspector, list view |
| Badges | `features/connections/EvidenceBadge` | Colour **and** the grade word |

Button hierarchy: **primary** (gold fill, ink text), **secondary** (hairline border, ink text),
**tertiary** (text with a hairline underline). One primary action per view.

## 7. Motion

| Token | Value | Use |
|---|---|---|
| `--duration-fast` | 160 ms | Hover, focus, colour |
| `--duration-base` | 320 ms | Panels, mobile sheet |
| `--duration-slow` | 700 ms | Hero map draw-in |
| `--ease-out` | `cubic-bezier(.16,1,.3,1)` | Entrances |
| `--ease-in-out` | `cubic-bezier(.65,0,.35,1)` | Layout changes |

- Hero arcs fade in once, staggered by 0.35 s, and drift slowly; city dots fade in with a 60 ms
  stagger.
- Hover raises buttons by 1 px and warms the border; nothing scales.
- `prefers-reduced-motion` collapses every animation and transition to 0.001 ms.

## 8. Page patterns

1. **Editorial hero** (home): full-bleed map, display title, lead + two actions, three facts.
2. **Sectioned narrative** (home, below the hero): a large claim on the left, supporting prose on the
   right, hairline dividers, one inline link.
3. **Module statement** (Explore, Database, Museum, Timeline, Research): kicker, title, italic lead,
   status chip, body + numbered capabilities, sticky status aside.
4. **Tool page** (Connections): compact header with demo notice and counts, then a three-column
   workspace — filters/legend, canvas, inspector — collapsing to one column on mobile.

## 9. Graph visual language

| Entity kind | Shape | Colour |
|---|---|---|
| Person | ellipse | gold |
| Place | rounded rectangle | jade |
| Object | diamond | terracotta |
| Event | hexagon | violet |
| Work | rectangle | blue |
| Concept | tag | pale gold |
| Organization | octagon | slate blue |
| Species | triangle | sage green |

| Evidence | Line | Colour |
|---|---|---|
| Verified | solid | sage |
| Disputed | dashed | amber |
| Inferred | dotted | lavender |

- Shape and colour both encode the kind; line style and colour both encode the grade, so neither
  meaning depends on colour vision alone.
- Relation labels are on by default (toolbar toggle) and appear on zoom past 1.35× or on a selected
  edge. When a node is selected they are suppressed: the inspector lists its connections, and the
  canvas would otherwise become a wall of rotated text.
- Selected node: 4 px gold border, neighbours 2.5 px, everything else dimmed to 35 %.
- The inspector repeats the same badges and lists every incident connection with direction, grade
  and year; its empty state carries the legend, so the key is visible without scrolling the rail.

## 10. Accessibility

- Skip link, semantic landmarks, visible focus rings (2 px accent, 3 px offset).
- Mobile sheet closes on route change and on `Escape`; body scroll is locked while open.
- The graph canvas is `role="img"` with a label; the **List** view provides the same filtered
  entities and connections as tables, and is the keyboard/screen-reader path.
- Selection changes are announced through a polite live region.
- Colour is never the sole carrier: evidence has line style + text badge; entity kind has shape +
  label.
- Text meets AA at its used size in both palettes; motion respects the OS setting.

## 11. Assets and provenance

| Asset | Source | Licence |
|---|---|---|
| `public/images/world-map.svg` | Natural Earth 1:110m land, naturalearthdata.com | Public domain |
| `public/icons/favicon.svg` | hand-written for this project | project asset |
| Icons | `lucide-react` (inline SVG, tree-shaken) | ISC |
| Typefaces | system fonts only | n/a |

The map is generated by `scripts/export/build-world-map.mjs` (equirectangular, lat 84…−58), which
prints the viewBox consumed by `src/components/maps/world-projection.ts`. Never edit the SVG by hand.

## 12. Screenshot workflow

```bash
# 1. build and serve
npm run build
node -e "…"           # any static server on :4173
# 2. capture real desktop + mobile sizes (Chrome DevTools Protocol)
node scripts/dev/capture-screenshots.mjs --chrome "<path to chrome.exe>" \
  --base http://127.0.0.1:4173 --out docs/assets
```

The harness sets device metrics (1440×900, 390×844 at 2×), waits for fonts, layout and the graph
canvas, and writes the six images referenced at the top of this document. `?theme=light` is
supported by the app for exactly this purpose.
