# Methodology

How the atlas decides what to record, how it identifies entities, how it judges a connection and
how it grades the evidence behind it. This document is the scholarly contract; the validator is
its enforceable subset.

---

## 1. Scope

The atlas studies **cultural exchange**: the movement and transformation of people, objects,
works and ideas between communities, and the traces that movement left. "Exchange" includes
trade, translation, pilgrimage, conquest, collecting, correspondence and imitation — including
asymmetric and coercive forms. The atlas does not attempt a universal history; it records
connections that are *documented* and *consequential*.

**In scope**

- Long-distance and cross-cultural movement with a traceable source.
- Translation, adaptation and commentary across languages.
- Objects whose provenance crosses cultural boundaries.
- Places and routes that structured contact.
- Concepts and techniques with documented transmission.

**Out of scope (Phase 01 policy)**

- Typological similarity without a documented link (recorded only as `INFERRED`, with reasoning).
- Speculative voyages, lost continents, nationalist origin narratives.
- Genealogies of mythical figures as historical persons.
- Any claim whose only support is another unsourced website.

## 2. What makes a record eligible

An entity enters the dataset when all four conditions hold:

1. **Identifiable** — it has a name that a reader can look up, and ideally an external identifier.
2. **Locatable in time** — at least a century-level date, or an explicit statement that the date
   is unknown (`date_precision: "unknown"`).
3. **Documented** — at least one citable source, with provenance recorded per the source register.
4. **Relevant** — its connection to another culture is what makes it interesting to the atlas, not
   merely its fame.

A record that is famous but isolated may be included as a `PLACE` or `PERSON` in support of a
relation; node-only records with no relations are allowed but are not a priority.

## 3. Entity matching

The same historical person may appear under several names, spellings, scripts and dates. Matching
is a documented judgement, never an automatic merge.

**Rules, in priority order**

1. **External identifier match** — same authority (VIAF, Wikidata, a national library) is strong
   evidence of identity.
2. **Name + date + place agreement** — two of the three, with compatible dates, justify a match.
3. **Name alone never justifies a merge**, especially for common names or translated forms.
4. **Different roles in different sources do not prevent a match**; different centuries do.
5. **When uncertain, keep two records** and record the ambiguity in `notes`. A false merge is
   worse than a duplicate: it silently fabricates a biography.

**Process**

- Candidate records are compared side by side in `scripts/cleaning/` outputs.
- A merge records the surviving id and lists the merged identifiers in `external_identifiers`.
- A split records the new ids and a note explaining why the previous match was wrong.
- Every merge or split is logged in `CHANGELOG.md` with the affected ids.

## 4. Dating conventions

- Prefer the source's explicit dates; otherwise a scholarly consensus, marked `approximate`.
- **Never invent a day.** If a source gives a year, the record carries a year and
  `date_precision: "year"`.
- `floruit` is recorded as `start_date`/`end_date` with `date_certainty: "approximate"` and a
  `date_note` saying "floruit".
- BCE dates use the extended negative form (`-0044`) and are stated as BCE in prose.
- Reigning rulers: use reign dates and say so; do not convert regnal years silently.
- Calendrical systems other than the proleptic Gregorian are not yet modelled; if a source uses
  one, the conversion is noted in `date_note`.

## 5. Judging a relation

A relation is recorded when a source supports a *specific* connection of a *specific* type.

**Evidence hierarchy** (rough, not mechanical)

1. Primary documents: letters, inventories, colophons, travel accounts, catalogues.
2. Contemporaneous secondary records: chronicles, gazetteers, museum accession records.
3. Modern scholarship with citations.
4. Reference works and encyclopaedias (useful for orientation, weaker as sole support).
5. Unsourced websites — never sufficient.

**Before recording, ask**

- Does the source state *this* relation, or only that the two entities existed?
- Is the direction right (who influenced whom, who travelled where)?
- Is the connection specific enough for the chosen type, or is `ASSOCIATED_WITH` the honest choice?
- Is there a competing account? Then the grade is `DISPUTED`, not `VERIFIED`.
- Would a specialist call this an inference? Then it is `INFERRED`, however plausible.

**Similarity is not transmission.** Shared motifs, parallel techniques and comparable institutions
are starting points for research, not evidence of contact. They are recorded as `INFERRED` only
with an explicit reasoning note, and never as `VERIFIED`.

## 6. Evidence grading

The three grades and their requirements are defined in
[RELATION_SCHEMA.md §4](../data-dictionary/RELATION_SCHEMA.md#4-evidence-grades). Operationally:

| Question | Outcome |
|---|---|
| Does one source state it directly, and do credible sources agree? | `VERIFIED` |
| Do credible sources disagree? | `DISPUTED` — cite both, name the disagreement |
| Is the link a reasoned inference from documented facts? | `INFERRED` — state the reasoning, set `confidence` |
| Would recording it require inventing a fact? | Do not record it |

**Confidence** describes the strength of the claim *within its grade*: `high` for an inference
most specialists would accept, `low` for one that is merely possible. A `VERIFIED` relation with
`low` confidence is a contradiction and is flagged by the validator.

**Source tier is a separate question from grade.** Since schema 1.1 every source record carries a
tier (T1 primary/official record, T2 scholarship, T3 vetted reference work, T4 database/aggregator).
`VERIFIED` and `DISPUTED` require at least one T1/T2 source; T3/T4 may corroborate but cannot carry
the grade. Wikidata is T4: it identifies entities and points to scholarship, it does not itself
verify a historical connection. Wikipedia is T3 at best. The validator rejects a tier-less
`VERIFIED` relation (`EVIDENCE_TIER`), so the policy is not merely editorial.

**Review is recorded, not assumed.** Every relation carries `verification.status`
(`unreviewed` · `checked` · `rechecked` · `challenged`) plus the reviewer and date. A published
relation with `unreviewed` status fails validation.

**Promotion requires evidence, not consensus.** An `INFERRED` relation becomes `VERIFIED` only
when a source stating it is added to `source_records` and the note is updated. Editorial
enthusiasm is not a source.

## 7. Writing descriptions

- English is the working language; translations live in `*_translations` keyed by BCP 47 tag.
- One to four sentences: who or what, when, where, and why it matters for cultural exchange.
- State uncertainty explicitly ("probably", "according to X") rather than smoothing it away.
- Do not use the description to smuggle in a relation that has not been recorded and graded.
- Names in other scripts are welcome in translations; transliteration follows the cited source.
- No rhetorical inflation. "Important" is not a description.

## 8. Review workflow

```
draft → in-review → published
                 ↘ withdrawn
```

1. **Draft** — record created, sources entered, description written.
2. **In review** — a second person checks: sources actually say what is claimed; the grade is
   defensible; dates and places are consistent; licences are resolved.
3. **Published** — exported into `public/data`; counted in the manifest; appears in the interface.
4. **Withdrawn** — rights problem or factual error; removed from exports, history preserved.

Self-review is not review. For a single-maintainer phase, the reviewer role may be filled by a
second reading after a delay, and this limitation is stated openly in the project log rather than
hidden.

## 9. Corrections

- Every factual correction updates `last_updated` and is listed in `CHANGELOG.md`.
- A correction that changes an evidence grade is recorded as such, with the reason.
- Downward revisions (VERIFIED → DISPUTED) are normal scholarly work and are not suppressed.
- Readers can report errors; reports are triaged like any other source claim.

## 10. Reproducibility

- Data lives in version control; every published count can be recomputed from the JSON.
- `npm run validate:data` must pass on every commit that touches `public/data`.
- `scripts/acquisition/` records retrieval dates; a re-run should be comparable.
- Manual transformations must be described in `processing_note`, because they are the step that
  cannot be re-run automatically.

## 11. Limitations, stated plainly

- **Coverage is uneven.** Digitised, English-language and well-catalogued material is
  over-represented; oral, non-script and non-institutional traditions are under-represented. The
  atlas does not claim representativeness.
- **Translation loses nuance.** Descriptions in English are interpretations, not neutral text.
- **Museum provenance is contested.** Colonial-era collections often carry incomplete chains of
  custody; the atlas records what the holding institution states and does not launder it into
  "exchange".
- **Entity matching is fallible.** Authority files disagree; the atlas prefers duplicates to false
  merges.
- **Grades are judgements.** `VERIFIED` means "a cited source states it", not "it is true".
- **Absence is not evidence.** A missing relation means the atlas has not documented it, not that
  it did not happen.

## 12. Ethics

- Do not present living communities' heritage as a curiosity or as someone else's possession.
- Name the holding institution and the colonial context where it is relevant.
- Do not reproduce sacred or restricted material without a rights statement that allows it.
- Quote sparingly and cite precisely; the atlas is a finding aid, not an anthology.
- Where a community disputes an interpretation, record the dispute (`DISPUTED`) rather than
  adjudicating it.
