# Evidence and licence policy — Phase 03

This document states the rules the published pilot actually follows. Where the pilot falls short,
the gap is named rather than papered over.

## Source tiers

| Tier | Definition | Used in this pilot |
|---|---|---|
| T1 | Primary document, official museum collection record, authoritative archive | **yes** — every record |
| T2 | Peer-reviewed scholarship, scholarly monograph, research institution | no |
| T3 | Vetted reference work or encyclopaedia | no |
| T4 | Database or aggregator (Wikidata, union catalogue) | identifiers only |

A `VERIFIED` relation requires at least one T1/T2 source. The validator rejects a tier-less
`VERIFIED` or `DISPUTED` relation (`EVIDENCE_TIER`).

## Evidence status

| Grade | Requirement in this pilot | Count |
|---|---|---:|
| `VERIFIED` | A T1 source states the claim directly | 376 |
| `DISPUTED` | Not used; no two independent sources were compared | 0 |
| `INFERRED` | Not used; no relation was guessed from metadata | 0 |

| Attestation | Meaning | Count |
|---|---|---:|
| `source-stated` | The cited record states it; this is not independent corroboration | 376 |
| `independently-corroborated` | At least two independent sources; not used yet | 0 |
| `inferred` | Project reasoning; not used yet | 0 |

Every relation has an `evidence_note`, a `scope_note` limiting the claim, and
`verification.status: "checked"` with `reviewed_by: "automated-qa:met-import"`.

**Honest limitation:** the QA pass was automated and performed by the project agent. It checked
required fields, endpoints, tiers and licences for every record, and spot-checked object pages, but
it is **not** independent human scholarly review. The 49 new-batch records and the 35 earlier queue entries in
`data/review/queue.json` and the whole dataset remain open to that review.

## What the records claim — and do not claim

- `CREATED` records the **museum's attribution**, not an independent reassessment. Scope note:
  “Attribution as recorded by the museum; it is not an independent scholarly reassessment.”
- `HELD_BY` records the **current holder at the retrieval date**. It says nothing about earlier
  provenance, looting, sale or transfer.
- `ORIGINATES_IN` records the **modern country label** supplied by the museum. It is not a findspot,
  a historical polity, or a claim that the object was made by a member of that culture.
- `cultural_context` records the museum's cultural attribution; it is never converted into a place
  or coordinates.
- The pilot contains no claim of trade, translation or influence: those need their own sources.

## Licences

| Object | Licence | Notes |
|---|---|---|
| Met object metadata | CC0-1.0 | Open Access metadata |
| Met image | CC0-1.0, checked per object through `isPublicDomain` | only public-domain images published |
| Atlas text (descriptions, relations) | CC-BY-4.0 | attribution: ATLAS OF CULTURAL CONNECTIONS |
| Met About page (organisation source) | UNKNOWN | institutional fact, not relicensed |

Image licence is stored on each `media[]` entry and is **not** inferred from the object's public
domain status. Every image carries `credit`, `license_id`, `license_url` and its own
`source_record`.

## Coordinates and dates

- No coordinates were invented. The 16 country records therefore have `coordinates: null` and the
  validator emits `PLACE_UNGEOREFERENCED` warnings (16). This is preferable to a fake point.
- Dates are the museum's `objectBeginDate`/`objectEndDate`, rendered as four-digit years with a
  leading minus for BCE. `date_certainty` is `approximate` when the museum date is a range or says
  "ca."/“probably”. The original `objectDate` string is preserved in `date_note`.

## Deletion / correction

If a source record is found to be wrong, the entity and its relations must be withdrawn from
`public/data/`, the reason recorded in `data/rejected/`, and the manifest regenerated. No record is
silently edited.
