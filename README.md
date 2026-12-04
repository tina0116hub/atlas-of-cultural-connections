# ATLAS OF CULTURAL CONNECTIONS

**世界文化交流图谱**

### A Digital Atlas of Humanity's Shared History

> Explore the Connections That Shaped Our World.

A source-first digital-humanities platform for studying cultural exchange: the people who
travelled, the objects that moved, the texts that were translated, and the ideas that were
argued over. The atlas is a **static site** — no server runtime, no database, no API keys —
designed to be published openly and cited by researchers.

---

## Project status

| | |
|---|---|
| Phase | **Phase 03 — multi-source cultural pilot** |
| Site | Cinematic dark-first front end; six module routes; responsive from 390 px |
| Connection graph | **Multi-source pilot network** (264 entities, 376 relations) plus a separate demo mode |
| Data model | Schema `1.2.0` · dataset `0.5.0` |
| Pilot data | **264 entities / 376 relations** from Met, Cleveland Museum of Art and Rijksmuseum; human review pending |
| Validation | Python 3.12 validator + 76 tests, wired into CI-able npm scripts |

This repository does not ship invented content. The published pilot is built only from Met Open
Access object records (T1); every entity and relation carries its source, and the graph’s demo mode
is kept separate from the published dataset. The homepage reads its counts from
`public/data/manifest.json`.

![The published database](docs/assets/phase-03/01-database-desktop.png)

*The Database at 1440×900: 219 published records, filtered by kind, region, topic and century.*

## Quick start

Requirements: **Node.js ≥ 20.19** (tested on 24.21) and **npm 11**. Python **3.12+** is only
needed for the data scripts.

```bash
npm install          # installs from the project-local cache configured in .npmrc
npm run dev          # http://localhost:5173
npm run build        # type-check (tsc -b) then build to dist/
npm run preview      # serve the production build locally
npm run validate:data
npm test
```

`npm run build` is the gate used in this phase: it fails on any TypeScript error and emits a
hashed, static bundle in `dist/`.

> **Python note.** `npm run validate:data` and `npm test` call `python`. That interpreter must
> be 3.12 or newer. If `python` on your machine points to an older version, run the scripts
> with an explicit interpreter:
> `py -3.12 scripts/validation/validate_data.py` or
> `/path/to/python3.12 -m unittest discover -s tests -p "test_*.py"`.

## Technology

| Layer | Choice | Version |
|---|---|---|
| UI | React | 19.1.1 |
| Language | TypeScript (strict) | 5.9.3 |
| Build | Vite | 7.1.12 |
| Routing | React Router (data router) | 7.9.4 |
| Graph | Cytoscape.js (lazy-loaded) | 3.35.0 |
| Icons | Lucide React | 0.544.0 |
| Styling | CSS Modules + design tokens | — |
| Data | JSON under `public/data/`, no runtime backend | schema 1.1.0 |
| Data tooling | Python (standard library only) | 3.12+ |

Deliberately **not** used: Next.js, any server framework, any analytics or tracking script, any
CSS framework, any state-management library. Leaflet and ECharts remain planned for the map and
chart modules; Cytoscape.js is installed but **only** loaded on `/connections`, in its own chunk.
The homepage bundle is ~99 kB gzipped; the graph adds ~145 kB gzip of Cytoscape plus a 13 kB page
chunk, fetched only when that route is opened.

## Routes

| Path | State |
|---|---|
| `/` | Homepage — implemented |
| `/connections` | Interactive graph prototype — implemented |
| `/explore` · `/database` · `/museum` · `/timeline` · `/research` | Module statements in the shared design language — content modules not built yet |

## Project structure

```
ATLAS-OF-CULTURAL-CONNECTIONS/
├── public/
│   ├── data/                  # the published dataset (JSON, static, fetchable)
│   │   ├── manifest.json      # versions, counts, file paths — the only entry point
│   │   ├── entities/          # entity records
│   │   ├── relations/         # relation records
│   │   ├── geography/         # GeoJSON places and routes
│   │   └── collections/       # exhibitions, collections and tours
│   ├── images/  icons/  fonts/
├── src/
│   ├── app/                   # App root, router, site identity, module copy
│   ├── components/            # layout, navigation, maps (hero map), charts, network, timeline, cards
│   ├── pages/                 # home, connections, module statements, 404, error
│   ├── features/              # connections (implemented), database panel, explore/timeline/museum/research
│   ├── data/                  # typed loaders for the JSON layer
│   ├── hooks/                 # theme and manifest hooks
│   ├── types/                 # the data model (single source of truth)
│   ├── styles/                # design tokens, base styles, utilities
│   └── utils/                 # localisation, evidence presentation rules
├── scripts/
│   ├── acquisition/           # probes, harvesters and recorded API evidence
│   ├── cleaning/              # normalisation, de-duplication, entity matching
│   ├── data/                  # acquisition, normalisation, coverage (Phase 03)
│   ├── validation/            # schema + governance validator (implemented)
│   ├── export/                # manifest generation and world-map asset build
│   └── dev/                   # screenshot harness (DevTools protocol)
├── docs/                      # architecture, design, schemas, sources, method, project log
├── tests/                     # validator test suite and synthetic fixtures
├── .npmrc                     # project-local npm cache
└── README.md
```

`public/images/world-map.svg` is generated by `scripts/export/build-world-map.mjs` from public-domain
Natural Earth data; do not edit it by hand.

## Data model in one page

Eight entity kinds — `PERSON`, `PLACE`, `OBJECT`, `EVENT`, `WORK`, `CONCEPT`, `ORGANIZATION`, `SPECIES` — connected by typed,
**evidence-graded** relations.

Every relation carries `evidence_status`:

| Grade | Meaning | Minimum sources |
|---|---|---|
| `VERIFIED` | A cited source states the relation directly, checked by an editor | 1 |
| `DISPUTED` | Credible sources disagree; both positions are named | 2 |
| `INFERRED` | A research inference, not established fact | 1 + confidence + reasoning |

`INFERRED` is never rendered, counted or exported as `VERIFIED`. That rule is enforced in
`src/utils/evidence.ts` (presentation) and `scripts/validation/validate_data.py` (data).

Every record also keeps its own provenance — provider, provider's record id and URL, retrieval
date, licence as read at the source, attribution and a processing note — and its own licence.
Text, media and machine-readable data are licensed separately; nothing inherits a platform-wide
licence.

Full specifications: [entity schema](docs/data-dictionary/ENTITY_SCHEMA.md) ·
[relation schema](docs/data-dictionary/RELATION_SCHEMA.md) ·
[methodology](docs/research-methods/METHODOLOGY.md).

## Documentation

| Document | Purpose |
|---|---|
| [TECHNICAL_ARCHITECTURE.md](docs/architecture/TECHNICAL_ARCHITECTURE.md) | Layers, data pipeline, deployment, planned dependencies |
| [SCHEMA_V1_1.md](docs/architecture/SCHEMA_V1_1.md) | The implemented data model, plus its implementation record and deviations |
| [CONNECTION_GRAPH.md](docs/architecture/CONNECTION_GRAPH.md) | Graph data shape, filtering, expansion, performance, accessibility |
| [DESIGN_SYSTEM.md](docs/design/DESIGN_SYSTEM.md) | Palette, typography, components, motion, graph visual language |
| [ENTITY_SCHEMA.md](docs/data-dictionary/ENTITY_SCHEMA.md) | Every field of an entity record |
| [RELATION_SCHEMA.md](docs/data-dictionary/RELATION_SCHEMA.md) | Every field of a relation record, relation vocabulary, evidence rules |
| [DATA_SOURCE_REGISTER.md](docs/data-sources/DATA_SOURCE_REGISTER.md) | How external data is registered, licensed and credited — including the four sources tested in Phase 02A |
| [API_PROBE_REPORT_2026-12.md](docs/data-sources/API_PROBE_REPORT_2026-12.md) | What Wikidata, the Met and Commons actually returned: fields, licences, rate limits |
| [PILOT_TEA_CANDIDATES.md](docs/data-sources/PILOT_TEA_CANDIDATES.md) | 20 entities and 25 graded relations for "The Journey of Tea", with sources and open questions |
| [METHODOLOGY.md](docs/research-methods/METHODOLOGY.md) | Collection, entity matching, relation judgement, evidence grading |
| [CHANGELOG.md](docs/project-log/CHANGELOG.md) | What changed, phase by phase |
| [DECISIONS.md](docs/project-log/DECISIONS.md) | Why the stack and data rules look like this |
| [PHASE_02C_REPORT.md](docs/reports/PHASE_02C_REPORT.md) | Schema 1.1 review and implementation, graph refinement, verified test/build results |
| [PHASE_02C_REMEDIATION.md](docs/reports/PHASE_02C_REMEDIATION.md) | Audit fixes, schema 1.2 migration and first-batch gap |
| [PHASE_03_ACQUISITION_REPORT.md](docs/reports/PHASE_03_ACQUISITION_REPORT.md) | First multi-source batch: sources, counts, workflow |
| [PHASE_03_DATA_QUALITY_REPORT.md](docs/reports/PHASE_03_DATA_QUALITY_REPORT.md) | Validation, duplicates, licences and preservation of the Met core |
| [PHASE_03_RELATION_EVIDENCE_REPORT.md](docs/reports/PHASE_03_RELATION_EVIDENCE_REPORT.md) | What the 376 relations do and do not claim |
| [PHASE_03_SOURCE_AUDIT.md](docs/reports/PHASE_03_SOURCE_AUDIT.md) | Actual source probes, including blocked/keyed services |
| [PHASE_03_REPORT.md](docs/reports/PHASE_03_REPORT.md) | The first published dataset: sources, counts, gaps and verification |
| [GLOBAL_COVERAGE_MATRIX.md](docs/data/GLOBAL_COVERAGE_MATRIX.md) | Generated region/topic/century coverage and gaps |
| [SOURCE_AUDIT.md](docs/data/SOURCE_AUDIT.md) | Six sources probed, what was usable, what was excluded and why |
| [DATA_PIPELINE.md](docs/data/DATA_PIPELINE.md) | Acquisition → validation → publication, with commands and counts |
| [DATA_DICTIONARY.md](docs/data/DATA_DICTIONARY.md) | How the published files fill schema 1.1 |
| [EVIDENCE_AND_LICENSE_POLICY.md](docs/data/EVIDENCE_AND_LICENSE_POLICY.md) | Tiers, grades, image licences and known limits |
| [ENTITY_AND_RELATION_GUIDE.md](docs/data/ENTITY_AND_RELATION_GUIDE.md) | Rules for adding the next record |

## Deploying

`npm run build` produces a folder of static files. Copy `dist/` to any static host
(GitHub Pages, Netlify, Cloudflare Pages, an institutional web space). Two things to configure:

1. **SPA fallback** — serve `index.html` for unknown paths, so deep links work.
2. **Base path** — `vite.config.ts` sets `base: '/'`. If you host under a sub-path, change it and
   set the router `basename` to match, then rebuild.

There is no build-time secret, no runtime environment variable and no server component, so a
deployment cannot leak a key — there is none.

## Working with the data

```bash
# validate the shipped dataset (schema + governance + manifest consistency)
npm run validate:data

# run the validator test suite (rules, not data)
npm test
```

Adding a record means, in order: register the source, write the record with full provenance,
run the validator, have a second person review the evidence grade, then export and rebuild.

## Documentation screenshots

```bash
npm run build
# serve dist/ on :4173 (any static server)
node scripts/dev/capture-screenshots.mjs \
  --chrome "C:/path/to/chrome.exe" \
  --base http://127.0.0.1:4173 \
  --out docs/assets
```

The harness drives headless Chrome over the DevTools protocol, so 390 px layouts are real rather
than a clamped window, and waits for fonts, layout and the graph canvas before capturing. It writes
`home-dark`, `home-light`, `home-mobile`, `connections-dark`, `connections-inspector` and
`connections-mobile`.

```bash
node scripts/dev/check-interactions.mjs --chrome "C:/path/to/chrome.exe" --base http://127.0.0.1:4173
```

This exercises the graph filters, list view, deep link, inspector, mobile navigation and theme toggle
against the built site and prints a pass/fail line for each check.

## Contributing

This is a long-running scholarly project. Before adding data, read
[the methodology](docs/research-methods/METHODOLOGY.md) and
[the source register rules](docs/data-sources/DATA_SOURCE_REGISTER.md). Contributions that add
unsourced claims, or that upgrade an inference to "verified" without a source, are rejected by
policy and by tooling.

## Rights

The atlas's own text and code are not yet released under a public licence; that decision is
recorded as ADR-006 in [DECISIONS.md](docs/project-log/DECISIONS.md). Third-party data, images
and quotations keep the licence recorded in their own `license` block and must never be assumed
to share the site's licence.

## Troubleshooting

- **`npm install` fails with `EPERM` on a machine-wide cache path** — `.npmrc` already redirects
  the cache to `./.npm-cache`. Make sure you run npm from the project root.
- **`npm install` fails in a locked-down or sandboxed environment with `spawn EPERM`** — some
  package lifecycle scripts are blocked there. `npm install --ignore-scripts` still yields a
  working toolchain: Vite 7 ships its native binaries as optional dependencies.
- **`npm run build` fails with `spawn EPERM` inside a restricted sandbox** — esbuild needs to
  start a helper process. Run the build in a normal shell.
- **`npm run build` fails with `Access is denied` on an `esbuild-*` temp file** — the OS temp
  directory is not writable or cannot delete. Point the build at a project-local temp folder:
  `$env:TEMP = "$PWD/.cache/tmp"; $env:TMP = $env:TEMP; npm run build` (PowerShell) or
  `TEMP=$PWD/.cache/tmp TMP=$PWD/.cache/tmp npm run build` (POSIX).
- **The graph is blank** — Cytoscape is loaded on demand; check the network tab for
  `cytoscape.esm-*.js` and the console for a chunk load error.
- **Python scripts fail with a syntax error** — the interpreter is older than 3.12. See the
  Python note above.
