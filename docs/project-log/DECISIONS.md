# Architecture and Product Decisions

Lightweight decision records. Each entry states the decision, the reason, and what would make us
revisit it. New entries are appended; superseded ones are marked, not deleted.

---

## ADR-001 — Vite + React 19 + TypeScript, statically built

**Decision.** The site is a client-rendered single-page application built by Vite 7, written in
strict TypeScript 5.9, using React 19.1.

**Why.** The deliverable must be a folder of static files that any institution can host. Vite
produces exactly that, with a fast dev loop and no server component. TypeScript is non-negotiable
because the data model is the product: a mistyped field is a scholarly error, not a cosmetic bug.

**Revisit if.** Build times or bundle size become a problem at scale, or a host requires an
unusual module format.

---

## ADR-002 — No Next.js, no SSR, no server runtime

**Decision.** No server-side rendering, no API routes, no server framework of any kind.

**Why.** There is no user-specific content, no session and no write path. SSR would add a runtime,
a deployment surface and a class of secrets to manage, in exchange for benefits the atlas does not
need yet. Entity pages can be prerendered at build time later if search visibility requires it.

**Revisit if.** Individual records need to be indexable by search engines or shareable with rich
previews. The solution then is build-time prerendering of static routes — not a server.

---

## ADR-003 — JSON in `public/data` as the storage format

**Decision.** The dataset is plain JSON, versioned in the repository, served as static files, and
described by a manifest.

**Why.** JSON is readable without this codebase, diffable in review, exportable to researchers and
sufficient for a first phase. It keeps the data independent of the interface, which is the point
of a digital-humanities dataset.

**Trade-offs.** Every change requires a rebuild; there is no query language and no write API.
Large datasets will eventually need per-module files and indexing rather than one file per kind.

**Revisit if.** The dataset outgrows client-side loading, or contributors need a real editorial
interface. A static build can also read SQLite at build time without changing the hosting model.

---

## ADR-004 — Map library deferred; Leaflet is the current default

**Decision.** Do not install a map library in Phase 01. When the geography module starts, evaluate
Leaflet 1.9.4 + react-leaflet 5.0.0 against MapLibre GL.

**Why.** Choosing a map engine now would lock in tile sources before the data model for routes and
periods exists. Leaflet is the smaller, simpler default and works with key-free OpenStreetMap
raster tiles, which satisfies the no-API-key constraint. MapLibre becomes preferable if the atlas
needs vector styling, 3D or client-side tile filtering.

**Constraint.** No tile provider requiring a key or a paid plan may be used. A self-hosted or
public raster tile service is required; attribution and usage policy must be recorded in the
source register.

**Decision deadline.** Before the first line of map code.

---

## ADR-005 — Three evidence grades, with a hard no-promotion rule

**Decision.** Relations carry exactly `VERIFIED`, `DISPUTED` or `INFERRED`, each with a minimum
source count and required reasoning. Presentation may never upgrade a grade.

**Why.** The atlas's credibility depends on distinguishing a documented connection from a
plausible one. A two-value model (true/false) forces scholars to either hide inferences or
overstate them; a graded model lets the atlas publish reasoning honestly. Enforcing the rule in
data validation *and* in one presentation helper prevents a well-meaning UI change from
accidentally laundering an inference.

**Revisit if.** A richer provenance model is needed (for example per-statement confidence or
multiple independent witness counts). That would extend, not replace, the three grades.

---

## ADR-006 — The atlas's own content licence is not yet chosen

**Decision.** Ship `"license": "UNLICENSED"` in `package.json` and require a `license` object on
every published record, while leaving the project-wide content licence undecided.

**Why.** Choosing a content licence is an institutional decision with consequences for reuse and
for third-party material mixed into descriptions. It should not be defaulted by a scaffolding
step. Crucially, third-party rights are tracked **per record** from day one, so a later decision
does not have to unpick a false assumption of uniform licensing.

**Revisit by.** The end of Phase 02, with a written decision recorded here and in the README.

---

## ADR-007 — Browser history routing, with static-host fallback

**Decision.** Use `createBrowserRouter` (HTML5 history) at the domain root, and require the host
to serve `index.html` for unknown paths.

**Why.** Clean, citable URLs matter for a scholarly resource; `/entity/person/…` is quotable in a
footnote in a way that `/#/entity/…` is not. The fallback rule is a one-line configuration on
every mainstream static host.

**Trade-offs.** Opening `dist/index.html` directly from disk will not work for deep links, and
sub-path hosting requires changing `base` and the router basename together.

**Revisit if.** Hosting moves somewhere that cannot rewrite URLs; then switch to hash routing
deliberately, in one commit, and document the link-format change.

---

## ADR-008 — Publish an empty, valid dataset in Phase 01

**Decision.** Ship `0` entities, `0` relations and `0` collections, and say so on the front page.

**Why.** The alternative — a handful of hastily assembled records — would set a precedent that
data quality is negotiable, and the brief explicitly forbids inventing material to look complete.
An empty but schema-valid dataset proves the pipeline works and keeps the promise visible.

**Consequence.** Progress is measured by validated records and reviewed sources, not by counts.

---

## ADR-009 — npm cache and logs inside the project

**Decision.** `.npmrc` sets `cache=.npm-cache` and `logs-dir=.npm-cache/_logs`; both are ignored by
git.

**Why.** The machine-wide npm cache may be unwritable (permissions, corporate policy, sandboxes),
which turns a routine `npm install` into an unexplained `EPERM`. A project-local cache makes
installs reproducible and self-contained, at the cost of disk space inside the project.

**Note.** Some package lifecycle scripts can be blocked in restricted environments; Vite 7's
native binaries arrive as optional dependencies, so `npm install --ignore-scripts` still produces a
working toolchain. This is documented in the README troubleshooting section.

---

## ADR-010 — Standard-library-only Python 3.12 validation

**Decision.** Validation and tests use only the Python standard library — no `jsonschema`, no
`pytest`, no `pandas`.

**Why.** The validator must run on any contributor's machine and in CI without a dependency
install step. The rules are specific to this project (provenance completeness, evidence grades,
manifest consistency), so a generic schema library would cover perhaps a third of them and add a
version to manage.

**Trade-offs.** Hand-written checks need tests, which is why the suite exists; and the Python
vocabularies duplicate the TypeScript unions, which is why the parity test exists.

---

## ADR-011 — Design tokens plus CSS Modules, no CSS framework

**Decision.** Global tokens and base styles, scoped CSS Modules per component, three global
utilities.

**Why.** The visual identity (parchment, ink, ochre; serif display over a system sans) is specific
and small. A utility framework would add a dependency, a build step and a class-name vocabulary
that has to be relearned by future maintainers, for no benefit at this size.

**Revisit if.** The component count grows past a few dozen and shared patterns start repeating; a
small component library built on the same tokens would then be the next step, not a framework.

---

## ADR-012 — TypeScript unions are the vocabulary; Python mirrors them under test

**Decision.** Closed vocabularies live as `as const` arrays in `src/types/`, with `Record`-typed
presentation metadata. Python keeps a mirror in `scripts/validation/vocabulary.py`, and
`tests/test_vocabulary_parity.py` parses the TypeScript sources and fails on any divergence.

**Why.** The Node toolchain should not be required to validate data, and the Python toolchain
should not be required to compile the UI. Duplication is the pragmatic cost; a test removes the
drift risk that usually makes duplication unacceptable.

**Revisit if.** The vocabularies grow large or acquire structure that is awkward to parse; at that
point, generate a JSON vocabulary consumed by both sides.

---

## ADR-013 — Wikidata is an identifier and finding-aid layer, never evidence

**Decision.** Wikidata items supply identifiers, labels, descriptions, sitelinks and cross-references.
A Wikidata statement alone can never make a relation `VERIFIED`; it can support an `INFERRED` claim
at most.

**Why.** In the Phase 02A harvest, 67 of 117 relevant statements (57%) carried **no reference at
all**. Treating an aggregator's unreferenced assertion as a source would let the atlas launder
uncertainty into apparent authority — exactly the failure mode the evidence grades exist to prevent.
Wikidata also models unevenly: the tea item has no `P31` at all, and "China" resolves to a cultural
region while its places point at the modern state.

**Cost.** More work per relation: a readable source must be found and cited. That is the point.

**Revisit if.** Wikidata statements gain reliable reference coverage *and* the project decides that a
structured database with citations counts as a secondary source. Even then, the citation should be
to the referenced work, not to Wikidata.

---

## ADR-014 — The Met: v1.1 endpoints, and rights checked per object

**Decision.** Target `/public/collection/v1.1/search` (offset/limit pagination) and
`/public/collection/v1/objects/{id}`. Read `isPublicDomain` from each object record; never rely on a
search parameter or on the empty `rightsAndReproduction` field.

**Why.** The v1 search endpoint was retired on 2026-10-01 and returns HTTP 410 with a pointer to
v1.1. Testing also showed that `isPublicDomain=true` in the v1.1 search is silently ignored (identical
totals and IDs), while `rightsAndReproduction` was empty on every sampled object. Both shortcuts would
have produced incorrect rights assumptions.

**Also decided.** `culture` is stored as a museum attribution, not mapped to coordinates or a place.
The pilot's Yixing teapot carries `culture: "China"` but is not a Jingdezhen product; conflating the
two would fabricate a relation.

**Revisit if.** The Met restores filtering, adds a rights field that is actually populated, or
publishes a licence field per image.

---

## ADR-015 — Places use a modern geographic frame; historical polities are not merged

**Decision.** `PLACE` records are keyed to modern geographic entities (China as a cultural region
`Q29520` for prose-level "China"; India `Q668`; Japan `Q17`), with the frame stated in the record.
Historical polities (Qing, British India) are **not** aliased onto them.

**Why.** The atlas needs stable, citable georeferences now. Wikidata's containment statements point at
modern states, while a 1793 event belongs to a Qing polity that is a different item. Merging them
would silently rewrite history; ignoring them would make the map impossible.

**Consequence.** "China" in a 1793 relation is a geographic frame, not a political claim; records must
say so. A temporal dimension for place identity is a candidate for schema 1.1 (see pilot issues F5).

**Revisit if.** A historical-gazetteer source (with periodised boundaries) becomes available.

---

## ADR-016 — Tertiary sources confirm, they do not settle

**Decision.** Encyclopaedia text (Wikipedia summaries) may be cited to confirm that a relation is
stated, and the relation may be graded `VERIFIED` with its source tier recorded — but every such
relation is flagged for upgrade to scholarly literature. `DISPUTED` is only available when two read
sources actually conflict.

**Why.** Refusing all tertiary confirmation would have forced obvious facts (Boston Tea Party in
Boston) into `INFERRED`, which misleads in the other direction. Accepting tertiary confirmation
silently would let an encyclopaedia become the atlas's scholarly foundation. Flagging the tier keeps
both errors visible.

**Consequence.** Of the pilot's 19 `VERIFIED` relations, 15 rest on tier-B text and are marked for
upgrade in `PILOT_TEA_CANDIDATES.md`. No `DISPUTED` relation exists yet, because no topic had two
conflicting read sources.

**Revisit if.** A `source_tier` field is added to the schema (pilot issue F7), at which point the
distinction becomes machine-readable rather than editorial.

---

## ADR-017 — Dark-first palette, self-hosted assets, no external visual dependencies

**Decision.** The site defaults to the ink palette, with a parchment light palette behind an explicit
`data-theme`. The world map is a build-time-generated SVG from public-domain Natural Earth data; fonts
are system fonts; there are no tile servers, font CDNs or tracking scripts.

**Why.** A digital museum should look deliberate in its default state, and the atlas must remain
deployable as a static bundle with no keys and no third-party requests. A local map also removes the
"tiles require a key or a paid plan" problem that blocked the Phase 01 map decision, and a system font
stack avoids a licensing question and a render-blocking download.

**Consequences.** The map is a stylised silhouette, not a cartographic tool; it is decorative and
`aria-hidden`. Real geography arrives with the reviewed dataset in Phase 03, possibly still with a
local GeoJSON rather than tiles.

---

## ADR-018 — Cytoscape.js for the connection graph, loaded on demand

**Decision.** Use Cytoscape.js 3.35 directly (no React wrapper), imported dynamically from the graph
component so it lands in its own chunk.

**Why.** It is the mature, framework-agnostic option, has the canvas performance the atlas will need,
and needs no plugin for a force layout at this scale. A React wrapper would add a dependency and an
abstraction over an API we already control. Dynamic import keeps ~145 kB gzip out of the homepage.

**Cost.** The library is the single largest dependency in the project; the graph page's own chunk is
43 kB and the canvas chunk 451 kB (145 kB gzip). Acceptable while it is lazy-loaded, and documented in
the architecture notes.

**Revisit if.** A graph of thousands of nodes needs WebGL (Sigma.js) or server-side layout.

---

## ADR-019 — The demo graph is quarantined and labelled as demo

**Decision.** The prototype's 33 entities and 45 connections live in
`src/features/connections/demo/`, are marked `ILLUSTRATIVE DEMO` in the file, in the page banner, on
the canvas watermark and in the inspector, and are never written to `public/data` or counted in the
manifest.

**Why.** An impressive graph is the easiest place to accidentally present invented relationships as
research. The atlas's whole credibility rests on not doing that. The demo therefore carries real
*shapes* (typed nodes, graded edges) with simplified, unreviewed content — and says so everywhere.

**Consequence.** The "Published records: 0" figure sits beside the demo counts on the same page, so a
reader cannot mistake one for the other.

---

## ADR-020 — Selection is deep-linkable

**Decision.** `?node=<id>` and `?edge=<id>` restore selection; selecting updates the URL with
`replace`.

**Why.** A graph view is worth citing ("look at Samarkand's neighbours"), and a shareable state is
also the cheapest way to test the inspector and capture documentation screenshots. It costs one
`useSearchParams` hook and keeps the router as the source of truth.

**Consequence.** Filter state is still not in the URL; that is the next increment if researchers ask
for citable filtered views.

---

## ADR-021 — Schema v1.1 direction: two new entity types, source tiers, explicit review

**Decision.** Propose schema 1.1 with `ORGANIZATION` and `SPECIES` entity types (rejecting `LANGUAGE`
and `TECHNOLOGY` as `CONCEPT` subtypes), a `source_tier` on source records, a `verification` field on
relations, and six relation types that remove the load from `ASSOCIATED_WITH`. Keep exactly three
evidence grades.

**Why.** Phase 02A's F1–F10 showed that organisations, species, cultural attribution, holders and
historical polities cannot be modelled honestly today, and that the current grades conflate claim
strength with source quality. Adding a fourth grade would make the vocabulary worse; source tier and
review state are different axes and belong in fields.

**Status.** Superseded by ADR-022, which implemented the migration in Phase 02C. The text below is
kept as the record of the original proposal.

**Why not then.** The published dataset was empty, so there was no pressure to migrate records — but
changing the model, the validator, the Python vocabularies and the graph together is a focused piece
of work that should not be rushed alongside a visual redesign.

---

## ADR-022 — Schema v1.1 implemented in the runtime, validator and documentation

**Decision.** Execute the v1.1 migration in one pass: eight entity types, `cultural_context`,
`repository`, `place_kind`/validity, `concept_kind`, `source_tier`, relation `verification` and
`scope_note`, six new relation types, machine-enforced domain/range and the T1/T2 rule for
`VERIFIED`. Bump the dataset schema to 1.1.0 and the application to 0.4.0.

**Why.** The proposal in ADR-021 was reviewed against the pilot data and accepted. Implementing it
immediately prevents the next data phase from writing records the validator cannot express, and
lets the graph demonstrate organization and species nodes instead of pretending the model covers
them.

**Deviations accepted during implementation.** Type-specific fields stay on every record as `null`
(no discriminated union); `DISPUTED` additionally requires a T1/T2 source; published relations must
be reviewed; `cultural_context.source_record_index` remains an index and is documented as fragile.
See `docs/architecture/SCHEMA_V1_1.md` §10.

**Consequences.** Schema 1.0.0 records (there are none) would need the new keys; the graph's
palette and legend now cover eight kinds; the validator can reject a `BORN_IN` object, a repository
on a person and a Wikidata-only `VERIFIED` claim.

**Status.** Implemented in Phase 02C. ADR-021 is superseded.
