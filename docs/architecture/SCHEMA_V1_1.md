# Schema v1.1 — Design and Implementation Record

**Status: implemented in Phase 02C (2026-12-02).** The runtime, validator, Python vocabularies,
TypeScript types and dataset files are all on schema **1.1.0**. The published dataset is still empty,
so no record migration was required — only the model, the validator, the manifest and the
documentation moved together. Section 10 records what changed during implementation and why.

Source of the issues: Phase 02A's [pilot report](../data-sources/PILOT_TEA_CANDIDATES.md#6-data-model-issues-found)
(F1–F10) and the graph prototype's need to express real connections without stretching
`ASSOCIATED_WITH`.

---

## 1. Design rules for this revision

1. **Add a type only when a real, recurring record cannot be modelled otherwise.** Two types qualify
   (organisation, species); two do not (language, technology).
2. **Prefer a field over a type, and a relation over a field.**
3. **Do not add a fourth evidence grade.** The three grades describe the claim; source quality and
   editorial review are different axes and get their own fields.
4. **Nothing in 1.0.0 is removed without a named replacement.**
5. **Every addition must be enforceable** in `scripts/validation/validate_data.py` or explicitly
   marked editorial-only.

## 2. Entity types

| Type | Decision | Reason |
|---|---|---|
| `PERSON`, `PLACE`, `OBJECT`, `EVENT`, `WORK`, `CONCEPT` | keep | Working as designed |
| `ORGANIZATION` | **add** | The East India Company, monastic universities, guilds, museums and trading companies are actors in most exchange stories. Without the type they are either omitted (pilot F1) or smuggled in as `PERSON`, which is false. |
| `SPECIES` | **add** | *Camellia sinensis*, *Bombyx mori*, coffee, sugar cane and horses are moved, cultivated and contested. They need taxonomy identifiers that a `CONCEPT` record cannot honestly carry (pilot F2). |
| `LANGUAGE` | **reject** | A language behaves like a concept in this atlas (it spreads, is written, is translated). Model as `CONCEPT` with `concept_kind: "language"` and an ISO 639 identifier in `external_identifiers`. A separate type would duplicate every field and every relation rule. |
| `TECHNOLOGY` | **reject** | Same argument: `CONCEPT` with `concept_kind: "technique"` (papermaking, printing, navigation). |

New id prefixes: `org:` and `species:`.

## 3. New and changed fields

### 3.1 All entities — cultural context

```json
"cultural_context": {
  "label": "China",
  "note": "Museum attribution of tradition, not a findspot.",
  "source_record_index": 0
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `label` | string \| null | yes | Free text: a culture, tradition or style as the source names it |
| `note` | string \| null | yes | What the attribution does and does not claim |
| `source_record_index` | integer \| null | yes | Index into `source_records`, so the attribution is attributable |

Rationale: the Met gives `culture: "China"` for an object with no `country` and no findspot (pilot
F8). Today that value has nowhere to live except `coordinates`/place relations, where it silently
becomes a geographic claim.

### 3.2 `OBJECT` and `WORK` — holder

```json
"repository": {
  "organization_id": "org:metropolitan-museum-of-art",
  "place_id": "place:new-york",
  "accession_number": "1982.362a, b",
  "note": "Accession number as given by the holding institution."
}
```

| Field | Type | Required |
|---|---|---|
| `organization_id` | string \| null | yes |
| `place_id` | string \| null | yes |
| `accession_number` | string \| null | yes |
| `note` | string \| null | yes |

Rationale: pilot F9. A museum object needs a holder, not an invented `LOCATED_IN` relation to a city.

### 3.3 `PLACE` — kind and validity

| Field | Type | Required | Notes |
|---|---|---|---|
| `place_kind` | enum | yes | `settlement` · `region` · `polity` · `site` · `route` · `unknown` |
| `valid_from` | temporal \| null | yes | For polities and renamed cities: when this identity begins |
| `valid_to` | temporal \| null | yes | When it ends |

Rationale: pilot F5. "China" in 1793 (Qing polity), "China" as `Q29520` (cultural region) and
"China" as `Q148` (People's Republic) are three different referents. `place_kind: "polity"` plus a
validity window lets a record say which one it means, instead of silently merging them.

### 3.4 `CONCEPT` — kind

| Field | Type | Required | Notes |
|---|---|---|---|
| `concept_kind` | enum | yes | `practice` · `belief` · `technique` · `language` · `motif` · `scientific-idea` · `unknown` |

### 3.5 Source records — quality tier

| Field | Type | Required | Notes |
|---|---|---|---|
| `source_tier` | enum | yes | `T1` primary document · `T2` secondary scholarship or museum catalogue · `T3` reference work/encyclopaedia · `T4` database or aggregator |

Rationale: pilot F7. The atlas currently cannot distinguish "a museum catalogue says so" from "an
unreferenced Wikidata statement says so" except in prose.

### 3.6 Relations — verification and scope

```json
"verification": {
  "status": "unreviewed",
  "reviewed_by": null,
  "reviewed_at": null
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `verification.status` | enum | yes | `unreviewed` · `checked` · `rechecked` · `challenged` |
| `verification.reviewed_by` | string \| null | yes | Initials or ORCID-style identifier; never a full personal profile |
| `verification.reviewed_at` | ISO date \| null | yes | |
| `scope_note` | string \| null | yes | The limits of the claim: region, period, population, certainty of transmission |

Rationale: pilot F7 and the v1.0 conflation of claim strength with editorial review. `evidence_status`
answers *how strong is the claim*; `verification` answers *has a human checked the citation*. The two
must not be inferred from each other.

### 3.7 Relation vocabulary

| New type | Reads as | Domain → range | Replaces |
|---|---|---|---|
| `ORIGINATES_IN` | A was made or first developed in B | object, work, concept, species → place | `BORN_IN` for non-persons |
| `PRACTISED_IN` | A is documented as practised at B | concept → place | part of `ASSOCIATED_WITH` |
| `PART_OF` | A is part of B | place, object, organization → place, organization | part of `LOCATED_IN`, `ASSOCIATED_WITH` |
| `AFFILIATED_WITH` | A acted for or belonged to B | person → organization | new (no equivalent) |
| `HELD_BY` | A is held by B | object, work → organization | `COLLECTED` misuse |
| `SUBJECT_OF` | A is the subject of work B | concept, place, event, person → work | part of `ASSOCIATED_WITH` |

`BORN_IN` is retained **for persons only**; the validator rejects it for objects and directs the
editor to `ORIGINATES_IN`. `ASSOCIATED_WITH` survives as the documented fallback, but from v1.1 the
validator emits a warning when a more specific type exists for that domain/range pair.

Count: 23 → 29 relation types. This is the only vocabulary growth in the proposal; each addition is
tied to a pilot relation that could not be expressed honestly.

## 4. Evidence policy change

| Grade | v1.0 requirement | v1.1 requirement |
|---|---|---|
| `VERIFIED` | ≥1 source record; source states the relation | ≥1 **T1 or T2** source that states it; T3/T4 may corroborate but cannot carry the grade |
| `DISPUTED` | ≥2 sources; both positions named | ≥2 sources, at least one T1/T2, positions named |
| `INFERRED` | ≥1 source; reasoning + confidence | unchanged |

Consequence: the Phase 02A pilot's 15 relations resting on a single encyclopaedia entry (tier T3)
would become `INFERRED` with a `verification.status: "unreviewed"` note until a scholarly source is
added. That is the honest reading of the current evidence, and it is exactly the upgrade path §8
schedules.

## 5. What v1.1 deliberately does not add

- **No fourth evidence grade.** A grade is a claim about the world; review state and source tier are
  about our process. They belong in fields, not in the grade.
- **No statement-level reification.** Every relation is still one row; qualifiers remain fields.
- **No time-varying coordinates** or historical boundary polygons. `place_kind` + validity dates are
  the minimum needed to stop conflating polities; full historical GIS is a separate project.
- **No language/technology types.**
- **No per-field provenance.** `source_records` stays at record level; splitting provenance per field
  would multiply the validation surface for a benefit no pilot record needed.

## 6. Impact

| Area | Change |
|---|---|
| `src/types/` | Two entity unions, six relation types, new optional-but-required-key fields, `source_tier`, `verification` |
| `scripts/validation/vocabulary.py` | Mirror the new unions; parity test enforces it |
| Validator | Domain/range table (finally machine-checked), `BORN_IN` restriction, `ASSOCIATED_WITH` warning, tier rules for `VERIFIED`, repository referential integrity |
| Graph | Two more node shapes/colours; legend; filters; demo data may adopt organisation/species nodes in Phase 03 |
| Homepage | Entity-kind grid grows from six to eight; copy updated |
| Pilot | Re-grade 15 relations from `VERIFIED` to `INFERRED` until tier T1/T2 sources are added |
| Exports | `schema_version: "1.1.0"` in every dataset file and the manifest |

Because the published dataset is empty, the blast radius is the code and documentation, not data.

## 7. Validation rules to add

| Code | Severity | Rule |
|---|---|---|
| `ENTITY_ID_PREFIX` | error (existing) | Extended to `org:` and `species:` |
| `RELATION_DOMAIN_RANGE` | error | Relation type must accept the endpoint types (table read from a new `scripts/validation/relations.py`, mirrored by a parity test) |
| `BORN_IN_DOMAIN` | error | `BORN_IN` only for persons |
| `ASSOCIATED_WITH_SPECIFIC` | warning | A more specific type exists for this pair |
| `EVIDENCE_TIER` | error | `VERIFIED` needs ≥1 T1/T2 source; `DISPUTED` needs ≥1 of two |
| `VERIFICATION_REQUIRED` | warning | Published record with `verification.status: "unreviewed"` |
| `REPOSITORY_REF` | error | `repository.organization_id` / `place_id` must resolve |
| `PLACE_KIND` | error | Missing or invalid `place_kind` |
| `CULTURE_SOURCE` | warning | `cultural_context` without a source index |

## 8. Migration plan

The dataset is empty, so this is a code-and-document migration:

1. **Approve** this document (and ADR-021) before touching code.
2. Update `src/types/` (entity, relation, common), `scripts/validation/vocabulary.py` and the
   validator in one commit; bump the parity tests first so they fail, then make them pass.
3. Add `scripts/validation/relations.py` with the domain/range table and a parity test against
   `src/types/relation.ts`.
4. Bump `schema_version` to `1.1.0` in `public/data/manifest.json` and the three dataset files.
5. Update the homepage entity grid, graph legend, module copy and the two schema documents.
6. Re-grade the Phase 02A pilot rows and record the change in the changelog.
7. Only then ingest records, under the new tier rules.

Rollback: revert the commit; the empty dataset means there is no data to un-migrate.

## 9. Open questions

- **Organisation granularity.** Is the Met one organisation, or one per department? Proposal: one
  organisation, departments as `notes` until a real need appears.
- **Polity vs place.** Should the Qing state be a `PLACE` with `place_kind: "polity"`, or an
  `ORGANIZATION`? Proposal: `PLACE` — it has territory and a capital, and `LOCATED_IN` remains
  meaningful.
- **Species records and exchange.** A species entity is only worth creating when the atlas records
  its movement (tea, coffee, sugar, silk); otherwise the taxon belongs in `external_identifiers`.
- **Tier assignment discipline.** Who assigns T1/T2 in practice? Proposal: the reviewer, recorded in
  `verification.reviewed_by`, with the tier living on the source record.

## 10. Implementation record (Phase 02C)

The plan in §8 was executed in one pass. What actually shipped:

| Area | Implementation |
|---|---|
| Entity types | `ORGANIZATION` (`org:`) and `SPECIES` (`species:`) added to the TypeScript union, the Python vocabulary, the identifier regex, the graph palette and the homepage grid (now eight kinds) |
| `cultural_context` | Required object on every entity: `label`, `note`, `source_record_index`; index range-checked |
| `repository` | Object or null; only valid on `OBJECT`/`WORK`; organisation and place ids must resolve |
| `place_kind` + validity | Required for `PLACE`; `valid_from`/`valid_to` are temporal and order-checked; warnings when set on other kinds |
| `concept_kind` | Required for `CONCEPT`; seven values including `language` and `scientific-idea` |
| `source_tier` | Required on every source record; T1–T4; `EVIDENCE_TIER` blocks `VERIFIED`/`DISPUTED` with no T1/T2 |
| `verification` | Required on every relation: `status`, `reviewed_by`, `reviewed_at`; published + `unreviewed` is an error |
| `scope_note` | Required key on relations (string or null) |
| Relation vocabulary | 29 types; six added; `BORN_IN` narrowed to `PERSON` |
| Domain/range | `scripts/validation/relations.py` is read by the validator; a parity test compares it with `RELATION_TYPE_DEFINITIONS` |
| `ASSOCIATED_WITH` | Still allowed, but `ASSOCIATED_WITH_SPECIFIC` warns when a precise type fits the pair |
| Versions | Manifest and three dataset files at `1.1.0`; manifest `atlas_version` `0.2.0`; app `0.4.0` |

### Deviations from the proposal, and why

1. **`cultural_context.source_record_index` was kept as an integer index**, not a source id, because
   source records have no stable id of their own. The validator bounds-checks it; if sources are
   reordered the index must be updated, which is recorded here as a known weakness rather than
   hidden. A future revision may give source records ids.
2. **Type-specific fields are present on every record as `null`** rather than split into a
   discriminated union. This keeps the single-record interface, the null policy and the validator
   simple; the cost is four keys that are `null` on most kinds. The validator enforces the correct
   kind, so the cost is documentation noise, not ambiguity.
3. **`DISPUTED` now additionally requires at least one T1/T2 source** (the proposal only said ≥2
   sources). Without it, two reference works could manufacture a dispute out of nothing.
4. **Published relations must be reviewed.** The proposal described `verification` as a field; the
   validator makes it a publication gate, because an unchecked citation is exactly the failure the
   field exists to prevent.
5. **No fourth evidence grade, no `LANGUAGE`/`TECHNOLOGY` types.** Both proposal decisions held
   during implementation.

### Rollback

Revert the Phase 02C commit. The published dataset is empty, so there is no data to un-migrate.
