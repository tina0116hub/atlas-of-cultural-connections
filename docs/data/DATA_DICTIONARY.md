# Data dictionary — pilot dataset (schema 1.2.0)

The authoritative field definitions are
[ENTITY_SCHEMA.md](../data-dictionary/ENTITY_SCHEMA.md) and
This page describes how the Phase 02C pilot files fill them.
files fill them.

## Files

| File | Contents |
|---|---|
| `public/data/manifest.json` | `atlas_version` 0.4.0, `schema_version` 1.2.0, counts 264/376, paths |
| `public/data/entities/entities.json` | 264 pilot entities |
| `public/data/relations/relations.json` | 376 pilot relations |
| `public/data/collections/collections.json` | still empty |
| `public/data/geography/places.geojson` | still empty (no coordinates yet) |

## Entity fields as used

| Field | Phase 03 usage |
|---|---|
| `id` | `object:met-<objectID>`, `work:met-<objectID>`, `person:<slug>[-<birth>]`, `place:<country-slug>`, `org:metropolitan-museum-of-art` |
| `name` | Met `title`; artist display name; normalised country; institution name |
| `name_translations` | `{}` — no translated names were verified in this phase |
| `description` | Factual sentence built only from Met fields; states museum date, country/culture, medium, accession |
| `start_date` / `end_date` | Four-digit years, `-` prefix for BCE; artist dates when the museum supplies them |
| `date_precision` | `year` |
| `date_certainty` | `approximate` for ranges/“ca.”, otherwise `exact`; `null` where no date |
| `date_note` | The museum's original date string |
| `coordinates` | always `null` — not invented |
| `cultural_context` | Met `culture` (or `null`), note explains attribution vs place, `source_record_index: 0` |
| `repository` | OBJECT/WORK only: `organization_id: org:metropolitan-museum-of-art`, accession number |
| `place_kind` | `region` for country records; `null` elsewhere |
| `valid_from` / `valid_to` | `null` — the dataset does not model historical polity validity yet |
| `concept_kind` | `null` — no CONCEPT records yet |
| `external_identifiers` | Met object id, Wikidata URL, ULAN URL when supplied |
| `media[]` | One CC0 image per object, with credit, licence and nested source record |
| `source_records[]` | Exactly one T1 Met object record (organisation: Met About page) |
| `license` | CC-BY-4.0 for atlas text |
| `editorial_status` | `published` for all 264 (UI: pilot, human review pending) |
| `keywords` | `met`, `object`/`work`, `topic:<slug>`, `region:<slug>`, `source:met` |

### Keyword tag convention

Topics and regions are not extra schema fields. They are stored in `keywords` as colon-prefixed
tags (`topic:silk-road`, `region:east-asia`). This keeps schema 1.1 unchanged and lets the site
filter without a migration. The tags are **editorial**, derived from the harvest query and
metadata keywords; they are not claims of cultural influence.

## Relation fields as used

| Field | Phase 03 usage |
|---|---|
| `id` | `rel:met-<objectID>-<relation>` |
| `relation_type` | `CREATED`, `HELD_BY`, `SOURCE_RECORDED_COUNTRY` only |
| `source_id` / `target_id` | Validated to exist; no self-loops |
| `description` | One factual sentence naming both endpoints |
| `start_date` / `end_date` | Copied from the object record |
| `evidence_status` | `VERIFIED` + `source-stated` for all 376 |
| `confidence` | `high` for CREATED/HELD_BY, `medium` for SOURCE_RECORDED_COUNTRY |
| `scope_note` | Limits the claim (museum attribution, current holder, modern country) |
| `verification` | `checked` / `automated-qa:met-import` / 2026-12-03 |
| `source_records[]` | The same T1 Met object record |

## Counts

| Dimension | Count |
|---|---:|
| Entities | 264 |
| OBJECT | 202 |
| WORK | 24 |
| PERSON | 17 |
| PLACE | 16 |
| ORGANIZATION | 5 |
| EVENT / CONCEPT / SPECIES | 0 |
| Relations | 376 |
| Images | 226 (CC0 / PD) |

## Schema 1.2 additions

| Field | Meaning |
|---|---|
| `creator_attribution` | Anonymous/group maker label kept on the object; never a PERSON record |
| `editorial_region` | Browse region with `basis` (`museum-country`, `culture-attribution`, `manual`, `unclassified`); not a place or origin |
| `attestation` | `source-stated` (all 376) vs `independently-corroborated` vs `inferred` |
| `SOURCE_RECORDED_COUNTRY` | The museum's modern country field; not a historical origin or findspot |

Review queue (2026-12-03): 35 entries (16 places without coordinates, 7 persons without ULAN, 5 unclassified, 8 anonymous-maker attributions; reasons overlap).
