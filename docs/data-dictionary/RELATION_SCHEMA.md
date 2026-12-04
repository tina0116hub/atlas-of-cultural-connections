# Relation Schema

**Schema version 1.2.0** · applies to `public/data/relations/relations.json`
TypeScript source of truth: `src/types/relation.ts`
Validator: `scripts/validation/validate_data.py`

---

## 1. Principles

1. **A relation is a claim, not an edge.** It is recorded only when a source supports it, and it
   carries the grade of that support.
2. **Direction follows the evidence.** `source_id` is the actor, origin or influencer;
   `target_id` is the recipient, later work or affected place. Symmetric types are marked as such
   but still store one direction, so the pair appears once.
3. **One claim per record.** A journey and a translation are two relations, even when they involve
   the same two entities, because they will have different evidence and different dates.
4. **Grades are not decoration.** `INFERRED` exists so that plausible scholarship can be published
   honestly; it may never be presented as `VERIFIED`.

## 2. Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | yes | `rel:<slug>`, unique, lower-case ASCII |
| `source_id` | string | yes | Must exist in the entity dataset |
| `target_id` | string | yes | Must exist; must differ from `source_id` |
| `relation_type` | enum | yes | One of the 29 types in §3 |
| `description` | string \| null | yes | What the connection is, in one or two sentences |
| `description_translations` | object | yes | BCP 47 tag → string (may be `{}`) |
| `start_date` | temporal \| null | yes | Same grammar as entities (see entity schema §4) |
| `end_date` | temporal \| null | yes | |
| `date_precision` | enum \| null | yes | `day` … `millennium`, `unknown` |
| `place_id` | string \| null | yes | Where it happened, when that differs from either endpoint. Must be a `PLACE` entity |
| `evidence_note` | string \| null | yes | Why the claim is believed; required for `DISPUTED` and `INFERRED` |
| `evidence_status` | enum | yes | `VERIFIED` · `DISPUTED` · `INFERRED` |
| `confidence` | enum \| null | yes | `high` · `medium` · `low`. Required for `DISPUTED` and `INFERRED` |
| `scope_note` | string \| null | yes | The limits of the claim: region, period, population, certainty of transmission |
| `verification` | object | yes | Editorial review state, independent of the grade — see §2.1 |
| `source_records` | array | yes | Same structure as entity sources; each record carries `source_tier` |
| `license` | object \| null | yes | Licence of this description; required for publication |
| `last_updated` | ISO date | yes | `YYYY-MM-DD` |
| `editorial_status` | enum | yes | `draft` · `in-review` · `published` · `withdrawn` |
| `notes` | string \| null | yes | Internal remark; never rendered |

### 2.1 `verification`

| Field | Type | Required | Notes |
|---|---|---|---|
| `status` | enum | yes | `unreviewed` · `checked` · `rechecked` · `challenged` |
| `reviewed_by` | string \| null | yes | Initials or an ORCID-style identifier — never a personal profile |
| `reviewed_at` | ISO date \| null | yes | When the citation was checked |

`evidence_status` answers *how strong is the claim*; `verification` answers *has a human checked the
citation*. They are independent: a VERIFIED relation can be unreviewed, and an INFERRED relation can
be rechecked. A `published` relation with `status: "unreviewed"` is rejected
(`VERIFICATION_REQUIRED`).

## 3. Relation vocabulary

Closed vocabulary. Adding a type is a schema change (§8). "Symmetric" means the relation reads the
same in both directions; the record still stores exactly one direction.

| Type | Reads as | Domain → range | Symmetric |
|---|---|---|---|
| `INFLUENCED` | A influenced B | person, work, concept, object, event → person, work, concept, object | no |
| `DERIVED_FROM` | A is derived from B | work, object, concept → work, object, concept | no |
| `TRADED` | object traded to/with | object → person, place, event | no |
| `TRANSPORTED` | object carried to a place | object → place | no |
| `TRAVELLED_TO` | person travelled to a place | person → place | no |
| `LIVED_IN` | person resided in a place | person → place | no |
| `BORN_IN` | A was born in B | person → place | no |
| `DIED_IN` | person died in a place | person → place | no |
| `CORRESPONDED_WITH` | letters exchanged | person ↔ person | yes |
| `MENTORED` | A taught B | person → person | no |
| `PATRONIZED` | A supported B financially or institutionally | person → person | no |
| `COMMISSIONED` | A ordered B | person → work, object | no |
| `CREATED` | A made B | person → work, object | no |
| `TRANSLATED` | A translated B | person, work → work | no |
| `ADAPTED` | A reworks B | work → work | no |
| `COMMENTED_ON` | A commented on B | person, work → work, concept | no |
| `LOCATED_IN` | A is located in B | place, object, event, work → place | no |
| `OCCURRED_AT` | event took place at | event → place | no |
| `PARTICIPATED_IN` | A took part in B | person, object → event | no |
| `DOCUMENTED` | A records B | person, work → place, object, event | no |
| `COLLECTED` | A acquired B | person, object → object | no |
| `EXHIBITED_AT` | A was displayed at B | object, work → place | no |
| `ORIGINATES_IN` | A was made or developed in B | object, work, concept, species → place | no |
| `PRACTISED_IN` | A is documented as practised at B | concept → place | no |
| `PART_OF` | A is part of B | place, object, organisation → place, organisation | no |
| `AFFILIATED_WITH` | A acted for or belonged to B | person → organisation | no |
| `HELD_BY` | A is held by B | object, work → organisation | no |
| `SUBJECT_OF` | A is the subject of B | person, place, object, event, concept → work | no |
| `ASSOCIATED_WITH` | documented but unclassified link | any → any | yes |

`ASSOCIATED_WITH` is the escape hatch for a documented connection that the vocabulary cannot
describe. It requires an `evidence_note` explaining the link, and from schema 1.1 the validator emits
`ASSOCIATED_WITH_SPECIFIC` when a more specific type already fits the pair (for example an object and
a place should use `ORIGINATES_IN` or `TRANSPORTED`, not `ASSOCIATED_WITH`).

Domain/range compatibility **is machine-enforced** since 1.1: the validator reads
`scripts/validation/relations.py`, which a parity test compares against `RELATION_TYPE_DEFINITIONS`.
`BORN_IN` is restricted to persons; objects and works use `ORIGINATES_IN`.

## 4. Evidence grades

| Grade | Requires | Presentation |
|---|---|---|
| `VERIFIED` | ≥1 **T1/T2** source record stating the relation directly; `evidence_note` recommended | May be labelled "Verified" |
| `DISPUTED` | ≥2 source records, at least one **T1/T2**; `evidence_note` naming the positions; `confidence` | Always marked as disputed; no winner chosen |
| `INFERRED` | ≥1 source record; `evidence_note` giving the reasoning; `confidence` | Always marked as inference; never counted as verified |

A source that merely makes the relation *possible* — a shared century, a plausible route, a
similar motif — does not license `VERIFIED`. That is an inference, and it is recorded as one.

### Source tiers: what can carry a verified claim

| Tier | Kind of source | Can carry `VERIFIED`? |
|---|---|---|
| `T1` | Primary document, official museum collection record, authoritative archive | yes |
| `T2` | Peer-reviewed scholarship, scholarly monograph or critical edition | yes |
| `T3` | Vetted reference work or encyclopaedia | no — corroboration only |
| `T4` | Database or aggregator (Wikidata, union catalogue) | no — identifiers and leads only |

Wikidata is T4. It may identify an entity, supply a label and point to scholarship, but a Wikidata
statement alone never makes a relation `VERIFIED`. Wikipedia is T3 at best: useful for orientation
and for finding the citation, not itself the citation. `source_tier` describes the source;
`evidence_status` describes the claim; `verification` describes our review. All three are recorded
separately.

The validator enforces the tier rule (`EVIDENCE_TIER`): a `VERIFIED` or `DISPUTED` relation whose
sources are all T3/T4 is an error, not a warning.

### Decision procedure (use this, do not improvise)

```
Does at least one cited source state the relation explicitly?
├── yes → Do credible sources contradict it?
│         ├── no  → VERIFIED
│         └── yes → DISPUTED (cite both; name the disagreement in evidence_note)
└── no  → Is there a documented basis for inferring it?
          ├── yes → INFERRED (state the reasoning; set confidence)
          └── no  → do not record the relation
```

## 5. Anti-promotion guarantees

The rule "an inference is never shown as verified" is enforced in three places:

| Layer | Mechanism |
|---|---|
| Data | `scripts/validation/validate_data.py` requires sources per grade; rejects missing reasoning for `DISPUTED`/`INFERRED`; warns when a `VERIFIED` relation carries `low` confidence |
| Presentation | `src/utils/evidence.ts` — `mayBePresentedAsVerified` is the only sanctioned way to decide a label; it checks both the declared grade and the source count |
| Documentation | This section, the methodology and the UI legend state the rule publicly |

Nothing in the UI may compare `evidence_status === 'VERIFIED'` directly. A visual regression here
is a scholarly failure, not a styling bug.

## 6. Example records

Structure examples only — placeholders, not historical claims.

```json
{
  "id": "rel:example-person-travelled",
  "source_id": "person:example-person",
  "target_id": "place:example-place",
  "relation_type": "TRAVELLED_TO",
  "description": "One or two sentences describing the documented journey.",
  "description_translations": {},
  "start_date": "1480",
  "end_date": "1482",
  "date_precision": "year",
  "place_id": null,
  "evidence_note": "The cited edition of the travel account states the itinerary directly.",
  "evidence_status": "VERIFIED",
  "confidence": "high",
  "scope_note": "The itinerary is documented for this journey; it does not imply a permanent presence.",
  "verification": {
    "status": "checked",
    "reviewed_by": "EDITOR-01",
    "reviewed_at": "2026-01-15"
  },
  "source_records": [
    {
      "provider": "Example Library",
      "record_id": "EL-0001",
      "record_url": "https://example.org/records/EL-0001",
      "retrieved_at": "2026-01-15",
      "license": {
        "license_id": "CC0-1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "attribution_required": false,
        "attribution_text": null,
        "commercial_use": "allowed",
        "derivatives": "allowed",
        "share_alike": false,
        "verified_at": "2026-01-15",
        "notes": null
      },
      "attribution": null,
      "processing_note": "Catalogue entry normalised; no content changed.",
      "source_type": "library",
      "citation": null,
      "source_tier": "T1"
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
  "editorial_status": "published",
  "notes": null
}
```

An inference looks like this — note the grade, the reasoning and the confidence:

```json
{
  "id": "rel:example-motif-influence",
  "source_id": "work:example-work-a",
  "target_id": "work:example-work-b",
  "relation_type": "INFLUENCED",
  "description": "The later work reuses the earlier work's motif, possibly through an intermediary.",
  "description_translations": {},
  "start_date": null,
  "end_date": null,
  "date_precision": null,
  "place_id": null,
  "evidence_note": "No direct source links the two works. The motif, palette and date range suggest transmission, most plausibly through a lost intermediary; two catalogues note the similarity without asserting dependence.",
  "evidence_status": "INFERRED",
  "confidence": "low",
  "scope_note": "A stylistic comparison only; no transmission path is documented.",
  "verification": {
    "status": "unreviewed",
    "reviewed_by": null,
    "reviewed_at": null
  },
  "source_records": [],
  "license": null,
  "last_updated": "2026-01-15",
  "editorial_status": "in-review",
  "notes": ""
}
```

(The second example is intentionally **not** publishable: an inference is published only with at
least one source and a resolved licence.)

## 7. Validation codes for relations

| Code | Severity | Meaning |
|---|---|---|
| `RELATION_ID` | error | Not `rel:<slug>` |
| `RELATION_ID_DUPLICATE` | error | Duplicate id |
| `RELATION_ENDPOINT` | error | `source_id`/`target_id` does not exist |
| `RELATION_SELF_LOOP` | error | Endpoints are identical |
| `RELATION_PLACE` | error | `place_id` is not a `PLACE` entity |
| `RELATION_DOMAIN` | error | Source entity kind is not allowed for this relation type |
| `RELATION_RANGE` | error | Target entity kind is not allowed for this relation type |
| `ASSOCIATED_WITH_SPECIFIC` | warning | A more specific relation exists for this pair |
| `EVIDENCE_SOURCES` | error | Fewer sources than the grade requires |
| `EVIDENCE_TIER` | error | `VERIFIED`/`DISPUTED` with no T1/T2 source |
| `EVIDENCE_NOTE_REQUIRED` | error | `DISPUTED`/`INFERRED` without an explanation |
| `EVIDENCE_CONFIDENCE_REQUIRED` | error | `DISPUTED`/`INFERRED` without a confidence |
| `EVIDENCE_CONTRADICTION` | warning | `VERIFIED` with `low` confidence — usually an inference |
| `EVIDENCE_NOTE` | error | Wrong type for `evidence_note` |
| `VERIFICATION_STRUCTURE` / `VERIFICATION_REQUIRED` | error | Missing, malformed, or unreviewed published relation |
| `VERIFICATION_REVIEWER` | error | `reviewed_by` is not a string or null |
| `RELATION_SCOPE` | error | `scope_note` is not a string or null |
| `RELATION_UNSOURCED` | error | Published without a source |
| `LICENSE_MISSING` | error | Published without a licence |

## 8. Changing the vocabulary

1. Add the type to `RELATION_TYPES` in `src/types/relation.ts` **and** to
   `scripts/validation/vocabulary.py` (the parity test fails otherwise).
2. Add a `RELATION_TYPE_DEFINITIONS` entry: label, description, symmetry, domain, range.
3. Document it in the table in §3.
4. Bump `schema_version` if the change is not purely additive.
5. Log it in `docs/project-log/CHANGELOG.md`.

## Schema 1.2 additions

| Field/type | Meaning |
|---|---|
| `attestation` | `source-stated` (all 329), `independently-corroborated` (needs 2 sources), `inferred` |
| `SOURCE_RECORDED_COUNTRY` | OBJECT/WORK → PLACE; the museum's modern country field, not historical origin |
| `CREATED` | now accepts ORGANIZATION as maker |
