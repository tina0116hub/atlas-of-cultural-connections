# Entity Schema

**Schema version 1.2.0** · applies to `public/data/entities/entities.json`
TypeScript source of truth: `src/types/entity.ts`, `src/types/common.ts`
Validator: `scripts/validation/validate_data.py`

---

## 1. Principles

1. **Core keys are always present.** A field with no value is `null`, never omitted. This keeps
   records comparable, diffs readable and validation unambiguous. Arrays that are empty are `[]`.
2. **Nothing is asserted without provenance.** A record may be sparse, but every statement it does
   make must trace to a `source_records` entry.
3. **A licence per record.** There is no project-wide or provider-wide licence. The record's own
   `license` covers the atlas's text; each media item and each source carries its own.
4. **Dating is described, not guessed.** `start_date` / `end_date` are strings with a stated
   precision and certainty. A year is never presented as a day.
5. **Identifiers are stable and human-readable.** `<type-prefix>:<slug>` in lower-case ASCII.

## 2. Identifier conventions

| Entity type | Prefix | Example |
|---|---|---|
| `PERSON` | `person:` | `person:example-person` |
| `PLACE` | `place:` | `place:example-place` |
| `OBJECT` | `object:` | `object:example-object` |
| `EVENT` | `event:` | `event:example-event` |
| `WORK` | `work:` | `work:example-work` |
| `CONCEPT` | `concept:` | `concept:example-concept` |
| `ORGANIZATION` | `org:` | `org:example-company` |
| `SPECIES` | `species:` | `species:example-plant` |

Rules: lower-case letters, digits and single hyphens; no spaces, no diacritics, no dates; the
prefix must match `entity_type`. IDs are opaque once published — renaming an ID breaks relations
and citations, so it requires a migration note in the changelog.

## 3. Top-level fields

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | yes | See §2. |
| `entity_type` | enum | yes | `PERSON` · `PLACE` · `OBJECT` · `EVENT` · `WORK` · `CONCEPT` · `ORGANIZATION` · `SPECIES` |
| `name` | string | yes | Preferred English form. Non-empty. |
| `name_translations` | object | yes | BCP 47 tag → string. May be `{}`. |
| `description` | string \| null | yes | 1–4 sentences, English. Required for published records. |
| `description_translations` | object | yes | BCP 47 tag → string. May be `{}`. |
| `start_date` | temporal \| null | yes | See §4. |
| `end_date` | temporal \| null | yes | See §4. |
| `date_precision` | enum \| null | yes | Shared precision for the pair; `day`…`millennium`, `unknown`. |
| `date_certainty` | enum \| null | yes | `exact` · `approximate` · `disputed` · `unknown` |
| `date_note` | string \| null | yes | Why the date is what it is (e.g. floruit, colophon, reign). |
| `coordinates` | object \| null | yes | See §5. A `PLACE` without coordinates produces a validation warning. |
| `cultural_context` | object | yes | See §5.1. Cultural attribution; never a substitute for a place. |
| `repository` | object \| null | yes | See §5.1. Holder of an object or work; null otherwise. |
| `place_kind` | enum \| null | yes | See §5.2. Required for `PLACE`. |
| `valid_from` | temporal \| null | yes | See §5.2. Validity of a place identity, not the record's dates. |
| `valid_to` | temporal \| null | yes | See §5.2. |
| `concept_kind` | enum \| null | yes | See §5.3. Required for `CONCEPT`. |
| `external_identifiers` | array | yes | See §6. May be `[]`. |
| `media` | array | yes | See §7. May be `[]`. |
| `source_records` | array | yes | See §8. Required for publication. |
| `license` | object \| null | yes | See §9. Required for publication. |
| `last_updated` | ISO date | yes | `YYYY-MM-DD`; the date this record last changed. |
| `editorial_status` | enum | yes | `draft` · `in-review` · `published` · `withdrawn` |
| `keywords` | string[] | yes | Lower-case search terms. May be `[]`. |
| `notes` | string \| null | yes | Internal curatorial remark. Never rendered publicly. |

Unknown top-level fields are a validation **warning**, not an error: they signal schema drift and
must be either adopted into the schema (with a version bump) or removed.

## 4. Dates

`start_date` and `end_date` accept:

| Form | Meaning | Example |
|---|---|---|
| `YYYY` | a year | `1450` |
| `-YYYY` | a BCE year (negative, extended format) | `-0044` |
| `YYYY-MM` | a month | `1450-06` |
| `YYYY-MM-DD` | a day | `1450-06-12` |
| `A/B` | an interval with coarse bounds | `0700/0800` |
| `../B` | open start | `../1500` |
| `A/..` | open end | `1500/..` |

`date_precision` states how the value should be read. If only a year is known, the precision is
`year` even when the value could be written with a placeholder day. `date_certainty` distinguishes
a documented date (`exact`) from a scholarly consensus (`approximate`) or an active disagreement
(`disputed`).

Both values are validated for format, and when both are single dates the validator rejects
`start_date` later than `end_date` (`FIELD_DATE_ORDER`).

## 5. `coordinates`

| Field | Type | Required | Notes |
|---|---|---|---|
| `latitude` | number | yes | −90 … 90, WGS 84 |
| `longitude` | number | yes | −180 … 180, WGS 84 |
| `precision` | enum | yes | `exact` · `site` · `settlement` · `region` · `approximate` |
| `note` | string \| null | yes | e.g. "coordinates of the modern town, not the ancient mound" |

Coordinates must be traceable to a source: either a gazetteer entry recorded in
`source_records`, or an explicit `note` explaining the derivation. Estimates are declared with
`precision: "approximate"`, never presented as surveyed points.

## 5.1 Cultural context and repository

```json
"cultural_context": {
  "label": "China",
  "note": "Museum attribution of tradition, not a findspot.",
  "source_record_index": 0
},
"repository": {
  "organization_id": "org:metropolitan-museum-of-art",
  "place_id": "place:new-york",
  "accession_number": "1982.362a, b",
  "note": "Accession number as given by the holder."
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `cultural_context.label` | string \| null | yes | The culture or tradition as the source names it (e.g. "China", "Ottoman court workshop") |
| `cultural_context.note` | string \| null | yes | What the attribution does and does not claim |
| `cultural_context.source_record_index` | integer \| null | yes | Index into `source_records`; `null` only while unsourced (validator warning) |
| `repository.organization_id` | string \| null | yes | Must resolve to an `ORGANIZATION` entity |
| `repository.place_id` | string \| null | yes | Must resolve to a `PLACE` entity |
| `repository.accession_number` | string \| null | yes | As given by the holder |
| `repository.note` | string \| null | yes | |

`cultural_context` is an attribution, **not a location**: it never populates `coordinates` and never
creates a place relation automatically. `repository` is where an object or work is held now; it is
not where it was made (that is `ORIGINATES_IN`). The validator rejects a repository on any kind other
than `OBJECT` or `WORK`.

## 5.2 `PLACE` kind and validity

| Field | Type | Required | Notes |
|---|---|---|---|
| `place_kind` | enum | yes for `PLACE` | `settlement` · `region` · `polity` · `site` · `route` · `unknown` |
| `valid_from` | temporal \| null | yes | When this place identity begins (e.g. a polity's foundation) |
| `valid_to` | temporal \| null | yes | When it ends (e.g. annexation) |

A `PLACE` record without `place_kind` is an error (`PLACE_KIND_REQUIRED`); the fields are `null` on
other kinds, and setting them elsewhere raises a warning. Validity dates describe the **identity**,
not the historical events recorded in `start_date`/`end_date`: this is how "China in 1793" (a
polity), "China as a cultural region" and "the People's Republic" stay distinct records instead of
silently merging.

## 5.3 `CONCEPT` kind

| Field | Type | Required | Notes |
|---|---|---|---|
| `concept_kind` | enum | yes for `CONCEPT` | `practice` · `belief` · `technique` · `language` · `motif` · `scientific-idea` · `unknown` |

Languages and technologies are `CONCEPT` records with a kind, not separate entity types. This is the
deliberate alternative to adding `LANGUAGE` and `TECHNOLOGY` types: the relations and fields are the
same, and the vocabulary stays small.

## 6. `external_identifiers[]`

| Field | Type | Required |
|---|---|---|
| `scheme` | string | yes — e.g. `wikidata`, `viaf`, `geonames`, `getty-ulan` |
| `value` | string | yes |
| `url` | string \| null | yes |

An identifier is recorded only if it was resolved, not guessed. Multiple schemes are allowed and
encouraged for entity matching; the identifier is a *link*, never a substitute for a source.

## 7. `media[]`

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | yes | Unique within the record |
| `media_type` | enum | yes | `image` · `audio` · `video` · `document` · `iiif` · `3d` |
| `url` | string | yes | Same-origin path under `/images/` or an external URL permitted by its licence |
| `thumbnail_url` | string \| null | yes | |
| `caption` | object | yes | BCP 47 tag → string (may be `{}`) |
| `credit` | string \| null | yes | Photographer, illustrator or holding institution, as required |
| `license` | object | yes | See §9 — **never** inherited from the entity |
| `source_record` | object \| null | yes | Provenance for the image itself |
| `is_primary` | boolean | yes | At most one `true` per record |

## 8. `source_records[]`

Each entry is one external record that supports something in this entity.

| Field | Type | Required | Notes |
|---|---|---|---|
| `provider` | string | yes | Institution or platform name |
| `record_id` | string | yes | The provider's own identifier, not an atlas ID |
| `record_url` | string \| null | yes | Absence raises a warning: readers cannot verify |
| `retrieved_at` | ISO date | yes | When a human last checked it |
| `license` | object | yes | The licence **as read at that time**, per record |
| `attribution` | string \| null | yes | Exact credit line required by the source |
| `processing_note` | string \| null | yes | Normalised, translated, merged, truncated… |
| `source_type` | enum | yes | `museum` · `library` · `archive` · `gazetteer` · `encyclopedia` · `scholarly-article` · `dataset` · `fieldwork` · `other` |
| `citation` | string \| null | yes | Human-readable citation, if the source specifies one |
| `source_tier` | enum | yes | `T1` primary/official record · `T2` scholarship · `T3` reference work · `T4` database/aggregator. **T1/T2 alone can carry a VERIFIED relation.** |

## 9. `license`

| Field | Type | Required | Notes |
|---|---|---|---|
| `license_id` | string | yes | SPDX-style, e.g. `CC-BY-4.0`, `CC0-1.0`, `PD`, `UNKNOWN` |
| `license_url` | string \| null | yes | |
| `attribution_required` | boolean | yes | |
| `attribution_text` | string \| null | yes | Ready-to-publish credit |
| `commercial_use` | enum | yes | `allowed` · `prohibited` · `unknown` |
| `derivatives` | enum | yes | `allowed` · `prohibited` · `unknown` |
| `share_alike` | boolean | yes | |
| `verified_at` | ISO date \| null | yes | When the licence page was read |
| `notes` | string \| null | yes | e.g. "licence varies by object; checked item by item" |

`UNKNOWN` is an honest value on a *source* record while rights are being investigated. It is
**not** acceptable on the record's own `license` once `editorial_status` is `published`
(validator code `LICENSE_UNRESOLVED`).

## 10. Publication rules

A record may be `published` only when all of the following hold:

1. `license` is present and its `license_id` is resolved (not `UNKNOWN`/`TBD`/empty).
2. `source_records` contains at least one entry.
3. `description` is a non-empty string.
4. `id`, `entity_type`, `name`, `last_updated` are valid.
5. For `PLACE`, `place_kind` is set; for `CONCEPT`, `concept_kind` is set.

Anything else stays `draft` or `in-review` and is not exported into `public/data`.

A published entity whose sources are all T3/T4 is allowed but raises `ENTITY_SOURCE_TIER`: the record
rests on reference works or databases and needs scholarly support before it can anchor verified
relations.

## 11. Validation codes for entities

| Code | Severity | Meaning |
|---|---|---|
| `FIELD_MISSING` | error | A core key is absent |
| `FIELD_UNKNOWN` | warning | Field is not in schema 1.1.0 |
| `FIELD_ENUM` | error | Value outside a closed vocabulary |
| `FIELD_DATE` / `FIELD_DATE_ORDER` | error | Malformed or impossible date |
| `FIELD_TEMPORAL` | error | Unparseable temporal string |
| `ENTITY_ID` / `ENTITY_ID_PREFIX` | error | Identifier convention violated |
| `ENTITY_ID_DUPLICATE` | error | Two records share an id |
| `ENTITY_NAME` | error | Empty name |
| `GEO_LATITUDE` / `GEO_LONGITUDE` | error | Coordinates out of range |
| `SOURCE_IDENTITY` | error | Empty provider or record id |
| `SOURCE_NO_URL` | warning | Source has no URL |
| `LICENSE_MISSING` / `LICENSE_UNRESOLVED` | error | Publication without cleared rights |
| `ENTITY_UNSOURCED` | error | Published without a source |
| `ENTITY_SOURCE_TIER` | warning | Published entity cites no T1/T2 source |
| `PLACE_KIND_REQUIRED` | error | A `PLACE` record has no `place_kind` |
| `PLACE_KIND_DOMAIN` / `CONCEPT_KIND_DOMAIN` | warning | Kind field set on the wrong entity type |
| `CONCEPT_KIND_REQUIRED` | error | A `CONCEPT` record has no `concept_kind` |
| `PLACE_VALIDITY_DOMAIN` | warning | Validity dates set on a non-`PLACE` record |
| `CULTURE_STRUCTURE` / `CULTURE_FIELD` | error | Malformed `cultural_context` |
| `CULTURE_SOURCE` | error | `source_record_index` outside `source_records` |
| `CULTURE_UNSOURCED` | warning | Cultural attribution has no source |
| `REPOSITORY_STRUCTURE` / `REPOSITORY_FIELD` | error | Malformed `repository` |
| `REPOSITORY_DOMAIN` | error | Repository on a kind other than `OBJECT`/`WORK` |
| `REPOSITORY_ORGANIZATION` / `REPOSITORY_PLACE` | error | Holder id does not resolve |
| `PLACE_UNGEOREFERENCED` | warning | A place that cannot be mapped |

## 12. Illustrative record

The following is a **structure example**, not historical data: the identifiers and values are
placeholders. Copy it when writing a real record, and replace every field with sourced
information.

```json
{
  "id": "person:example-person",
  "entity_type": "PERSON",
  "name": "Example Person",
  "name_translations": { "zh-Hans": "示例人物" },
  "description": "One to four sentences stating what this person is known for, in English.",
  "description_translations": {},
  "start_date": "1450",
  "end_date": "1510",
  "date_precision": "year",
  "date_certainty": "approximate",
  "date_note": "Working dates from a scholarly biographical entry.",
  "coordinates": null,
  "cultural_context": { "label": null, "note": null, "source_record_index": null },
  "repository": null,
  "place_kind": null,
  "valid_from": null,
  "valid_to": null,
  "concept_kind": null,
  "external_identifiers": [{ "scheme": "wikidata", "value": "Q000000", "url": null }],
  "media": [],
  "source_records": [
    {
      "provider": "Example Reference Work",
      "record_id": "ERW-12345",
      "record_url": "https://example.org/records/ERW-12345",
      "retrieved_at": "2026-01-15",
      "license": {
        "license_id": "CC-BY-4.0",
        "license_url": "https://creativecommons.org/licenses/by/4.0/",
        "attribution_required": true,
        "attribution_text": "Example Reference Work, CC BY 4.0",
        "commercial_use": "allowed",
        "derivatives": "allowed",
        "share_alike": false,
        "verified_at": "2026-01-15",
        "notes": null
      },
      "attribution": "Example Reference Work",
      "processing_note": "Biographical dates normalised to year precision.",
      "source_type": "encyclopedia",
      "citation": null,
      "source_tier": "T3"
    }
  ],
  "license": {
    "license_id": "CC-BY-4.0",
    "license_url": "https://creativecommons.org/licenses/by/4.0/",
    "attribution_required": true,
    "attribution_text": "ATLAS OF CULTURAL CONNECTIONS, CC BY 4.0",
    "commercial_use": "allowed",
    "derivatives": "allowed",
    "share_alike": false,
    "verified_at": "2026-01-15",
    "notes": null
  },
  "last_updated": "2026-01-15",
  "editorial_status": "draft",
  "keywords": ["example"],
  "notes": "Internal remark, never rendered."
}
```

## 13. Changing the schema

A schema change is a versioned event:

1. Discuss the need in `docs/project-log/DECISIONS.md` if it is structural.
2. Update `src/types/`, the Python vocabulary (`scripts/validation/vocabulary.py`), the validator
   rules and these documents in the same commit.
3. Bump `schema_version` in `public/data/manifest.json` and every dataset file.
4. Regenerate or migrate existing records; never leave the dataset unvalidated.
5. Record the change in `docs/project-log/CHANGELOG.md`.

`tests/test_vocabulary_parity.py` fails if the TypeScript and Python vocabularies diverge, which
is the safety net for step 2.

## Schema 1.2 fields

| Field | Type | Notes |
|---|---|---|
| `creator_attribution` | object \| null | `label`, `role`, `note`, `source_record_index`; anonymous/group maker, never a PERSON |
| `editorial_region` | object | `region`, `basis`, `note`; browse region, not a place/origin |
