# Technical Architecture

**ATLAS OF CULTURAL CONNECTIONS** — Phase 01 baseline
Version 0.6.0 · schema 1.2.0 · last revised 2026-12-02

---

## 1. Goals and constraints

The architecture is shaped by four non-negotiable constraints taken from the project brief:

1. **Static, publicly deployable.** The deliverable is a folder of files. No always-on backend,
   no database server, no build-time secret.
2. **No keys in the browser.** Nothing in the bundle may require an API key or token. This rules
   out tile providers and search services that need credentials.
3. **Data outlives the interface.** The dataset is the product; the site is one view of it. Data
   is plain JSON with a documented, versioned schema that can be read without this codebase.
4. **Evidence is visible.** A relation's evidence grade is a first-class field, not a caption.
   The interface cannot promote an inference to a fact.

Consequences: content changes require a rebuild; there is no admin UI and no write API in
Phase 01. That is intentional — an editorial workflow on top of version control is safer than
an unauthenticated CMS.

## 2. System context

```
        ┌──────────────────────┐        ┌─────────────────────────┐
        │  Data work (offline) │        │  Static host / CDN      │
        │  Python 3.12 scripts │        │  (any, no runtime)      │
        └──────────┬───────────┘        └────────────┬────────────┘
                   │ writes                           │ serves
                   ▼                                  ▼
        public/data/*.json  ────────────────►  dist/ (bundled SPA)
        public/images/*                          │
                                                 ▼
                                        Browser: React 19 + Router
                                        fetch('/data/manifest.json')
```

There is no application server, no API layer, no authentication and no personal data flow. The
only network requests the site makes are for its own static assets.

## 3. Layers

| Layer | Location | Responsibility | Depends on |
|---|---|---|---|
| Identity | `src/app/site-config.ts` | Name, subtitle, tagline, phase, version | — |
| Routing | `src/app/router.tsx` | Route table, layout, 404 and error boundaries | React Router |
| Data model | `src/types/` | Types and closed vocabularies for entities, relations, collections | — |
| Data access | `src/data/loadDataset.ts` | Fetch + JSON parsing + typed errors, `BASE_URL`-aware | Data model |
| Data files | `public/data/` | The published dataset and manifest | — |
| Presentation rules | `src/utils/` | Localisation fallback, evidence-grade presentation | Data model |
| UI | `src/components/`, `src/pages/`, `src/features/` | Layout, pages, module-specific components | All of the above |
| Design system | `src/styles/` | Tokens, base styles, utilities; components use CSS Modules | — |
| Governance | `scripts/validation/`, `docs/` | Validation, source register, methodology | Data model |

Rules of thumb: a page never fetches a file directly — it uses `src/data`; a component never
compares an `evidence_status` string — it uses `src/utils/evidence.ts`; no component hard-codes a
colour or spacing value — it uses a token.

## 4. Data pipeline

```
acquisition ──► cleaning ──► validation ──► export ──► public/data ──► build ──► dist
 (record)       (normalise)   (this phase)   (manifest)   (JSON)        (vite)   (static)
```

| Stage | Directory | Phase 01 state |
|---|---|---|
| Acquisition | `scripts/acquisition/` | Placeholder; procedure documented in the source register |
| Cleaning | `scripts/cleaning/` | Placeholder; entity-matching rules documented in the methodology |
| Validation | `scripts/validation/` | **Implemented** — schema, provenance, evidence and manifest checks |
| Export | `scripts/export/` | Placeholder; the manifest format is defined and validated |

Validation is the enforceable gate. It checks structure, referential integrity, provenance
completeness, licence resolution, the evidence contract and manifest/count consistency, and
exits non-zero on any error so it can be wired into CI unchanged.

`npm run validate:data` is designed to be the first step of any deploy pipeline: build the site
only if the data is valid.

### Manifest contract

`public/data/manifest.json` is the only file the application reads at startup. It declares
`atlas_version`, `schema_version`, `generated_at`, record counts, the paths of every dataset file
and a human-readable status note. The interface derives all counts from it. A missing or
malformed manifest is handled as a visible error state, never silently ignored.

## 5. Routing and rendering

- **Client-rendered SPA.** React 19 with `createBrowserRouter` (React Router 7.9). Routes are
  declared in one table; unknown paths hit a real 404 page, not a redirect.
- **History mode** gives clean URLs (`/explore`, `/entity/person/al-biruni`) at the cost of a host
  rewrite rule. A static host must serve `index.html` for unknown paths.
- **Error boundaries** are attached at the route level. Production builds do not print internal
  error details; development builds do.
- **No SSR and no prerendering** in Phase 01. If search-engine visibility of individual records
  becomes a requirement, prerender the entity routes at build time rather than adopting a server
  framework — the data is static, so this stays a build-time concern.
- **No global state library.** Each module owns its data fetching; shared state, if it becomes
  necessary, will be URL state first (filters in the query string) because it is shareable and
  survives reloads.

## 6. Styling

- **Design tokens** in `src/styles/tokens.css`: colour, type scale, spacing, radii, shadows.
  Light and dark palettes are both defined; `prefers-color-scheme` selects one. Text colours are
  chosen to meet WCAG AA at their used sizes.
- **Base styles** reset the browser and set the type system: a serif display face and a system
  sans stack. No web fonts are downloaded, which removes a third-party request and a licensing
  question in one step.
- **CSS Modules** for anything scoped to a component or page; three global utilities only
  (`.container`, `.visually-hidden`, `.skip-link`).
- **Responsive by content, not by device.** Breakpoints are expressed in `rem` and chosen where
  a grid actually needs to change (single column → 2 → 3 for the five-part overview; 1 → 2 for
  the evidence legend).

## 7. Accessibility and internationalisation

- Semantic landmarks (`header`, `main`, `footer`), a skip link, visible focus rings, and
  `prefers-reduced-motion` honoured globally.
- Live regions announce asynchronous data status (`aria-busy`, `aria-live="polite"`).
- Chinese names are marked `lang="zh-Hans"` so screen readers switch voice.
- Text content is stored per language in `LocalizedText` maps; `pickLocalized` falls back
  explicitly and returns `null` rather than inventing text. Interface strings are English in
  Phase 01; the type system already supports adding a UI localisation layer without changing the
  data model.

## 8. Performance

Phase 01 bundle (production, gzipped): **~91 kB JS, ~3.6 kB CSS**. React and Router dominate;
Lucide icons tree-shake to the five that are used.

Planned measures as modules land:

- Lazy-load each visualization module with `React.lazy` + route-level code splitting, so the map
  library is never downloaded by a visitor who only reads an entity page.
- Load `public/data` per module (`entities.json`, then relations on demand) rather than one large
  payload.
- Prefer rendering GeoJSON with a canvas renderer for large place sets.
- Set `chunkSizeWarningLimit` to 700 kB to catch a visualization library accidentally entering
  the initial chunk; revisit once the map and network modules exist.

## 9. Security and privacy

- **No secrets anywhere.** There is no `.env` requirement, no key, no token and no third-party
  script. A search of the repository for key-shaped strings is part of the phase checklist.
- **No tracking, no cookies, no external fonts.** The only requests are same-origin assets.
- **No user input reaches the server**, because there is no server. Search and filtering run in
  the browser.
- **DOM safety.** React escapes text by default; `dangerouslySetInnerHTML` is not used. If
  rich-text descriptions are added later, they must be sanitised at export time and rendered
  through an allow-list, not trusted from source JSON.
- **Deployment headers.** A static host should send a Content-Security-Policy limiting
  `default-src` to `'self'` (plus the tile host once the map exists), `X-Content-Type-Options:
  nosniff` and a Referrer-Policy. No CSP meta tag is embedded in `index.html` so hosts can set
  their own.
- **Provenance is treated as data, not decoration.** Source URLs are rendered as text and are
  never used to build executable markup.

## 10. Deployment

`npm run build` → `dist/`. Requirements:

| Concern | Setting |
|---|---|
| Base path | `base: '/'` in `vite.config.ts`; change for sub-path hosting and match the router |
| SPA fallback | Serve `index.html` for unmatched paths (Netlify `_redirects`, Pages `404.html`, nginx `try_files`) |
| Caching | Hashed assets are immutable; `index.html` and `public/data/*.json` should be revalidated |
| HTTPS | Required for a public site; no mixed content is possible because there are no external hosts |

No environment variables are read at build time, so the same commit produces the same bundle on
any machine.

## 11. Visualisation dependencies

**Update (Phase 02B):** `cytoscape@3.35.0` is **installed** and used by `/connections`. It is imported
dynamically, so it lands in its own 451 kB chunk (144.5 kB gzip) and never touches the homepage
bundle. The graph module's architecture is documented in
[CONNECTION_GRAPH.md](CONNECTION_GRAPH.md).

The remaining packages are pinned, verified against the npm registry and **intentionally not
installed yet**. Each is added immediately before the module that needs it, so the initial bundle
stays small and the dependency decision stays revisitable.

| Package | Version | Module | Rationale |
|---|---|---|---|
| `leaflet` | 1.9.4 | Historical geography | Raster tiles from OpenStreetMap need no key; smallest viable map core |
| `react-leaflet` | 5.0.0 | Historical geography | React 19-compatible bindings; v5 requires React 19, which matches |
| `echarts` | 5.6.0 | Data visualisation | Timeline and aggregate charts; canvas renderer handles large series |

Install command when a module starts:

```bash
npm install --save-exact leaflet@1.9.4 react-leaflet@5.0.0 echarts@5.6.0
```

**Map decision record.** Leaflet is the default: it is smaller, simpler and works with
key-free raster tiles. MapLibre becomes the better choice only if the project needs vector
styling, 3D terrain or client-side tile filtering. The decision is deferred to the geography
module (ADR-004) and must be made before any map code is written. The hero map is *not* that
decision: it is a decorative, build-time SVG with no tile service (ADR-017).

## 12. Testing strategy

| Level | Tool | Phase 01 |
|---|---|---|
| Data rules | Python `unittest` (`tests/`) | 32 tests: schema, provenance, evidence contract, manifest, vocabulary parity |
| Type safety | `tsc -b` in the build | Enforced on every build |
| Component behaviour | Not installed yet | Add Vitest + Testing Library with the first interactive module |
| Visual check | Manual, headless screenshots at 390 / 780 / 1440 px | Performed for Phase 01 |

The parity tests are a deliberate anti-drift device: the Python vocabularies mirror the
TypeScript unions, and a test fails when the two diverge.

## 13. Risks and open questions

| Risk | Mitigation |
|---|---|
| Data model churn once real records arrive | Schema is versioned (`1.0.0`), validator reports unknown fields, changes require a documented migration |
| A visualization library bloating the initial bundle | Lazy routes plus an explicit chunk-size budget |
| Licences differing per record within one platform | Licence is stored per record, never per provider |
| Contested heritage presented as settled | DISPUTED grade requires ≥2 sources and a note naming both positions |
| Attribution lost during cleaning | `attribution` and `processing_note` are required fields on every source record |
| Solo maintenance over two weeks | Small dependency surface, standard tooling, no custom build steps |
