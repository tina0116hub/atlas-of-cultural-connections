# Data Source Register

**Status (2026-12-01).** Three sources have been **tested for real** (Phase 02A) and are registered
below with their actual conditions. **No external record has been ingested into `public/data`
yet**; the published dataset remains empty. Test evidence:
[API probe report](API_PROBE_REPORT_2026-12.md) ·
[Pilot candidates](PILOT_TEA_CANDIDATES.md).

---

## 1. Why a register

The atlas is only as trustworthy as its provenance. A register entry answers, for every external
source: *who supplied this, which record is it, when did we look, what may we do with it, and whom
must we credit?*

Because licences differ **within** a single platform — open metadata next to all-rights-reserved
images is common — a register entry is per dataset **and per rights category**, and every record in
the dataset still carries its own licence. A register entry never grants rights to records it does
not explicitly cover.

## 2. Required fields per source record

These are exactly the fields stored in `source_records[]` in the data model
(see [ENTITY_SCHEMA.md §8](../data-dictionary/ENTITY_SCHEMA.md#8-source_records)).

| Field | Required | What goes in it |
|---|---|---|
| `provider` | yes | Institution, database or publication, in its own name |
| `record_id` | yes | The provider's identifier, never an atlas id |
| `record_url` | yes (may be `null`, raises a warning) | Stable URL to the record, not the search page |
| `retrieved_at` | yes | Date a human last opened and checked the record |
| `license.license_id` | yes | SPDX-style id or `UNKNOWN` while unresolved |
| `license.license_url` | yes (may be `null`) | The licence deed or terms page actually read |
| `license.attribution_required` | yes | Whether credit is a condition of reuse |
| `license.attribution_text` | yes (may be `null`) | The exact credit line required |
| `license.verified_at` | yes (may be `null`) | Date the licence was checked |
| `attribution` | yes (may be `null`) | Credit as it will be displayed |
| `processing_note` | yes (may be `null`) | What was changed: normalised, translated, merged, trimmed |
| `source_type` | yes | `museum` · `library` · `archive` · `gazetteer` · `encyclopedia` · `scholarly-article` · `dataset` · `fieldwork` · `other` |
| `citation` | yes (may be `null`) | Human-readable citation when the source supplies one |
| `source_tier` | yes | `T1` primary/official record · `T2` scholarship · `T3` vetted reference work · `T4` database/aggregator. Only T1/T2 can carry a `VERIFIED` relation. |

## 3. Registration procedure

1. **Identify the record**, not just the platform. Open the exact page and copy the identifier.
2. **Read the rights statement for that record.** Record the licence id and the URL you read —
   not the platform's general terms.
3. **Check whether the image is covered.** Text and image licences frequently differ; register
   the image separately in `media[].license`.
4. **Capture the credit line verbatim** in `license.attribution_text` and, if it is what will be
   shown, in `attribution`.
5. **Write the processing note** while the work is fresh: what was normalised, what was dropped,
   what was translated by whom.
6. **Add the row to §5**, so a human can see the whole corpus of sources in one place.
7. **Run `npm run validate:data`.** A missing provenance field is an error, not a warning.

## 4. Licence policy

| Situation | Decision |
|---|---|
| Licence is explicit and permits reuse | Record it, including attribution requirements |
| Licence is explicit but non-commercial only | Usable for a non-commercial atlas; mark `commercial_use: "prohibited"` and keep it out of any future commercial edition |
| Licence differs across records of one platform | Register per record; do not generalise |
| Licence unclear | `UNKNOWN` in the *source* record; the record may exist as `draft`, not `published` |
| No licence, only "all rights reserved" | Facts may be cited; text and images are not reused. Quote briefly with citation, or paraphrase and cite |
| Public domain | `PD`; still record the holding institution for verification |
| Rights unverifiable after reasonable effort | Do not publish; note why in `processing_note` and keep the record `in-review` |

The atlas's own text is licensed separately from every source. `license` on an entity describes
our text; it never describes what a source permits.

## 5. Registered sources

Registration status: **tested, not yet ingested**. A row here means the source has been called and
its rights terms read; it does not mean its records may be republished wholesale.

| # | Provider | Dataset / record scope | Rights category | Licence | Retrieved | Status |
|---|---|---|---|---|---|---|
| S1 | **Wikidata** (`www.wikidata.org`, `query.wikidata.org`) | Item labels, descriptions, statements, sitelinks, identifiers | Structured data (item JSON) | **CC0 1.0** | 2026-12-01 | Tested — approved as **identifier / finding-aid layer only** |
| S2 | **The Metropolitan Museum of Art** (`collectionapi.metmuseum.org`, v1.1) | Object records and images for Open Access works | Metadata + images of public-domain works | **CC0 1.0** (Open Access), only where `isPublicDomain` is `true` | 2026-12-01 | Tested — approved for object records and PD images, per object |
| S3 | **Wikimedia Commons** (`commons.wikimedia.org`) | Historical images, maps, portraits | Media files | **Per file** (CC0 / PD / CC BY / CC BY-SA observed) | 2026-12-01 | Tested — approved with per-file licence review |
| S4 | **Wikipedia** (English, REST summary) | Prose used to confirm that a fact is stated | Article text | **CC BY-SA 4.0** | 2026-12-01 | Tested — **verification aid only**, not a scholarly source |

### 5.1 Conditions attached to each registered source

**S1 · Wikidata** — tier `T4`

- Item data is CC0: reusable without attribution. Record `provider: "Wikidata"`, `record_id: <QID>`,
  `record_url: https://www.wikidata.org/wiki/<QID>`.
- **Images are not covered.** `P18` points at Commons; the file licence applies.
- **A Wikidata statement is not evidence.** 57% of the statements harvested in the pilot carried no
  reference. `VERIFIED` requires a read T1/T2 source; Wikidata alone yields `INFERRED` at most.
- `P31` may be absent (the tea item has only `P279`). Typing must not depend on `P31` alone.
- **Rate limit is real**: HTTP 429 with `Retry-After` (4 s and 42 s observed). Batch with
  `wbgetentities` (up to 50 IDs), cache responses, back off on 429, never crawl in parallel.

**S2 · The Met** — tier `T1` for the official collection record; `T3` for interpretive catalogue prose

- The **v1 search endpoint is retired** (HTTP 410 since 2026-10-01). Use `v1.1/search` with
  `offset`/`limit`; `/objects/{id}` is unchanged.
- `isPublicDomain=true` **is ignored by the search endpoint**; check `isPublicDomain` on each object.
- `rightsAndReproduction` was empty on every sampled record — do not use it as the rights signal.
- Metadata for Open Access records is CC0. Images are CC0 **only** where `isPublicDomain` is true;
  images of in-copyright works are not open even though their metadata is included.
- Documented limit 80 requests/second; no key required.
- `culture` is a museum attribution, not a place or findspot. Do not map it silently to coordinates.

**S3 · Wikimedia Commons** — tier `T4` for the file page; the underlying institution may be `T1`

- Every file has its own licence. Store `LicenseShortName`, `LicenseUrl`, `AttributionRequired`,
  `Artist`, `Credit` **per file**; never inherit a licence from the category or the platform.
- `Credit` often names the holding institution and must be preserved verbatim.
- `extmetadata` values contain HTML; strip and normalise before storage.
- Category sampling is noisy; select files editorially (curated categories or targeted search).

**S4 · Wikipedia** — tier `T3`

- Text is CC BY-SA 4.0. Paraphrase and cite; do not copy prose into descriptions.
- Treated as a **tertiary** source: enough to confirm that a fact is stated, not to settle it.
  Every pilot relation resting on it is flagged for upgrade in
  [PILOT_TEA_CANDIDATES.md](PILOT_TEA_CANDIDATES.md).

### 5.2 Sources deliberately not used

- Any API requiring a key, an account or a paid plan (not tested, not registered).
- The Met Open Access policy page itself returned HTTP 429 to automated requests; the same terms were
  read on `metmuseum.github.io` instead and are the basis of S2's entry.

## 6. Candidate source categories for later phases

Phase 02A tested the three categories that matter most (museum API, media repository, identifier
hub). Still to explore, **without assuming permission**:

- **National library authority files** for person names and dates — often CC0, useful for entity
  matching against Wikidata.
- **Historical gazetteers** for coordinates and place hierarchies that respect historical polities,
  which Wikidata does not.
- **Peer-reviewed reference works and scholarship** for relations — the missing tier in the current
  pilot.
- **Public-domain digitised editions** for primary-source quotations.
- **Other museum APIs** with per-object rights statements (Rijksmuseum, Smithsonian Open Access,
  Europeana), each to be tested individually.

## 7. Attribution and display

- Every published record renders its `source_records` with provider, identifier, retrieval date
  and licence.
- Where `license.attribution_required` is `true`, `attribution_text` must appear wherever the
  material is shown, including machine-readable exports.
- Exports (`scripts/export/`) must carry the same attribution fields; a dataset without them is
  not exportable.
- Removing or weakening an attribution is treated as a data error and blocks publication.

## 8. Corrections, takedowns and rights disputes

1. **Correction** — fix the record, set `last_updated`, and note the change in
   `docs/project-log/CHANGELOG.md`.
2. **Rights complaint** — withdraw the record from the dataset (`editorial_status: "withdrawn"`),
   rebuild, and respond to the complainant before any reinstatement.
3. **Withdrawn records** are removed from published exports and are not counted in the manifest.
4. **Never silently delete provenance.** If a record is withdrawn, its source history remains in
   version control as the audit trail.

## 9. Checklist before adding a source

- [ ] The exact record page is open and its identifier copied.
- [ ] The licence for the text was read on that page.
- [ ] The licence for any image was read separately.
- [ ] The required credit line is copied verbatim.
- [ ] `retrieved_at` and `license.verified_at` are today's date.
- [ ] The processing note describes every transformation.
- [ ] The register table row exists.
- [ ] `npm run validate:data` passes.
