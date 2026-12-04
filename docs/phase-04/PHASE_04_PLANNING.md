# Phase 04 planning — Cultural Connections & Research Layer

**Status**: read-only planning audit, 2026-12-04. No dataset, manifest, page or code was modified.
**Current data**: 264 entities / 376 relations / 0 collections, schema 1.2.0, atlas 0.5.0.
**Current status**: machine-checked museum-derived pilot · human review pending.

This report separates **facts inspected in the repository**, **recommendations**, and **unverified
research questions**. No historical source was opened during this audit, so every historical chain
below is a candidate, not a record.

---

## 1. Current relationship architecture

### 1.1 What is actually in the published data

| Fact | Evidence |
|---|---|
| 264 entities, 376 relations, 0 collections | `public/data/manifest.json`; `docs/data/coverage.json` |
| Three providers | Met 215 entity sources, Cleveland 36 source records, Rijksmuseum 13 source records |
| Relations used | `HELD_BY` 226, `SOURCE_RECORDED_COUNTRY` 131, `CREATED` 19 |
| Relation grades | `VERIFIED` 376; `DISPUTED` 0; `INFERRED` 0 |
| Attestation | `source-stated` 376 |
| Reviewers | `automated-qa:met-import`, `automated-qa:phase03-import`; no human |
| Regions | 12; 27 century buckets; 16 PLACE records without coordinates |
| Source tiers | T1 376; T2/T3/T4 0 |

The 376 relations are **collection facts**: current holder, museum-recorded modern country, and
named maker. None is a trade, translation, migration or influence relation. This is also stated in
`docs/reports/PHASE_03_RELATION_EVIDENCE_REPORT.md`.

### 1.2 Relation vocabulary

`src/types/relation.ts:19` defines **30 relation types**:
`INFLUENCED`, `DERIVED_FROM`, `TRADED`, `TRANSPORTED`, `TRAVELLED_TO`, `LIVED_IN`, `BORN_IN`,
`DIED_IN`, `CORRESPONDED_WITH`, `MENTORED`, `PATRONIZED`, `COMMISSIONED`, `CREATED`, `TRANSLATED`,
`ADAPTED`, `COMMENTED_ON`, `LOCATED_IN`, `OCCURRED_AT`, `PARTICIPATED_IN`, `DOCUMENTED`, `COLLECTED`,
`EXHIBITED_AT`, `ORIGINATES_IN`, `PRACTISED_IN`, `PART_OF`, `AFFILIATED_WITH`, `HELD_BY`,
`SUBJECT_OF`, `SOURCE_RECORDED_COUNTRY`, `ASSOCIATED_WITH`.

Only 3 are used in data; **27 are defined but unused**. `ORIGINATES_IN` is defined but has zero
records after schema 1.2 replaced its former use with `SOURCE_RECORDED_COUNTRY`.

Missing from the vocabulary:

- `MIGRATED_TO` — no type for long-term relocation of a person or organisation.
- `TRANSMITTED` / `TRANSMITTED_TO` — no generic transmission type.
- `TRADED_WITH`, `TRANSLATED_INTO` — these are semantic duplicates of `TRADED` and `TRANSLATED`;
  adding them would be vocabulary bloat, not new capability.

### 1.3 Domain/range rules

`src/types/relation.ts` and `scripts/validation/relations.py` enforce domain/range. Relevant rules:

| Type | Domain → range | Line |
|---|---|---|
| `TRADED` | OBJECT → PERSON/PLACE/EVENT | `relation.ts:84`; `relations.py:26` |
| `TRANSLATED` | PERSON/WORK → WORK | `relation.ts:162`; `relations.py:40` |
| `INFLUENCED` | PERSON/WORK/CONCEPT/OBJECT/EVENT → PERSON/WORK/CONCEPT/OBJECT | `relation.ts:69`; `relations.py:18` |
| `TRANSPORTED` | OBJECT → PLACE | `relation.ts:91`; `relations.py:30` |
| `PRACTISED_IN` | CONCEPT → PLACE | `relation.ts:233`; `relations.py:59` |
| `PART_OF` | PLACE/OBJECT/ORGANIZATION → PLACE/ORGANIZATION | `relation.ts:241`; `relations.py:60` |
| `MIGRATED_TO` | **absent** | — |

`INFLUENCED` is deliberately broad; it is the type most likely to be abused for “these objects look
similar”. `TRADED` treats the target as person/place/event, which is workable for “object traded at a
place/event” but does not identify a counterparty as an entity; the description must say exactly
what the record supports.

### 1.4 Validation and evidence

`scripts/validation/validate_data.py` enforces:

- `EVIDENCE_TIER` (`:935`): `VERIFIED`/`DISPUTED` need at least one T1/T2 source.
- `ATTESTATION_SOURCES` (`:438`): `independently-corroborated` needs two distinct source records.
- `VERIFICATION_REQUIRED` (`:507`): a published relation cannot be `unreviewed`.
- Domain/range via `relations.py`.

But the gate **does not distinguish human from automated review**: any string in
`reviewed_by` passes, and `checked` is accepted. All current relations are `source-stated`, not
`independently-corroborated`; `DISPUTED` and `INFERRED` are unused.

### 1.5 Graph and interface

- Edge colour is the only channel for evidence: `src/features/connections/graph-adapter.ts:196`
  selects `edge[evidence="..."]` and colours it; `graph-config.ts:40` defines the three visual
  grades.
- Because all 376 relations are `VERIFIED`, every edge looks the same at a glance. The graph has no
  visual distinction between museum ownership, recorded country, attribution and cultural exchange.
- `ConnectionsPage.tsx:181` only offers relation types that occur; the toolbar counts data-bearing
  types. The current screenshot `docs/assets/phase-03/03-connections-published.png` shows a
  three-hub collection network.
- The inspector shows relation type, grade, attestation, licence, scope and source
  (`DetailPanel.tsx`), but the canvas does not say “this is a collection fact, not an exchange”.

---

## 2. Proposed vocabulary and evidence policy

### 2.1 Minimal vocabulary decision (recommendation)

**Keep the existing 30 types; add exactly one: `MIGRATED_TO`.** Do not add `TRANSMITTED`,
`TRADED_WITH` or `TRANSLATED_INTO`.

| Proposed action | Type | Domain → range | Why |
|---|---|---|---|
| Add | `MIGRATED_TO` | PERSON, ORGANIZATION → PLACE | Long-term relocation is not `TRAVELLED_TO` (journey) or `LIVED_IN` (residence); it is a distinct historical claim |
| Keep, reserve | `ORIGINATES_IN` | OBJECT/WORK/CONCEPT/SPECIES → PLACE | Only for a source-supported historical origin; never for modern country fields |
| Keep | `TRADED` | OBJECT → PERSON/PLACE/EVENT | Object transfer; target must be documented, not inferred from ownership |
| Keep | `TRANSLATED` | PERSON/WORK → WORK | Translation; use the work/edition and translator, not a language label |
| Keep | `INFLUENCED` | as defined | Only with an explicit `scope_note` and a source arguing direction/mechanism |
| Keep | `TRANSPORTED` | OBJECT → PLACE | Physical movement along a route; not equivalent to trade |
| Keep | `PRACTISED_IN` | CONCEPT → PLACE | Practice/belief/technique at a place and period |
| Keep | `PART_OF` | as defined | Structural containment, **not** cultural exchange |
| Reject | `TRANSMITTED` | — | Too generic; force a specific type (`TRANSLATED`, `PRACTISED_IN`, `INFLUENCED`, `DERIVED_FROM`) |
| Reject | `TRADED_WITH` | — | Duplicate of `TRADED`; direction is already explicit |
| Reject | `TRANSLATED_INTO` | — | Duplicate of `TRANSLATED`; target is the translated work |

`MIGRATED_TO` requires a schema 1.3 migration (type + domain/range in TS and Python + validator +
tests). It should not be added until a first source-backed case exists; until then it remains a
proposal, not a published type.

### 2.2 Evidence policy per type

| Type | Claim | Minimum source | Direction/time | Uncertainty | Human-review gate |
|---|---|---|---|---|---|
| `TRADED` | An object changed hands through a documented exchange/sale/gift | T1 transaction/archive or T2 trade history; museum ownership alone is **not** evidence | Direction object → place/person/event; date or period required | `DISPUTED` if sources disagree on transaction; `INFERRED` only for a reasoned route | Named reviewer; source page/folio; quote; date; scope |
| `TRANSLATED` | A specific text was translated into another language by a documented agent | T1 colophon/edition or T2 translation history | Person/work → translated work; date; source/target language | Translator attribution can be `DISPUTED`; inferred translations rejected | Reviewer must see edition/colophon; source language named |
| `INFLUENCED` | A source argues that A shaped B’s form/method/content | T2 art-historical, philological or history-of-science argument; visual similarity alone is **not** evidence | A → B; period; mechanism/scope | Default `INFERRED` unless source explicitly claims; `DISPUTED` if scholarship disagrees | Two independent sources for “corroborated”; scope note mandatory |
| `MIGRATED_TO` | A person/organisation moved and settled long-term | T1 biography/archive or T2 migration history | Person/org → place; dates | Distinguish from travel/exile/temporary residence; `DISPUTED` if dates/place contested | Reviewer must see the source and the distinction from `TRAVELLED_TO` |
| `TRANSPORTED` | An object was physically carried from one place to another | T1 shipping/provenance record or T2 transport history | Object → place; date/route | Not equivalent to trade; route may be inferred | Route and carrier named; no “likely route” as VERIFIED |
| `PRACTISED_IN` | A practice/technique/belief is documented at a place and period | T2 archaeological/historical study or T1 contemporaneous record | Concept → place; period required | `DISPUTED` if dates/place contested | Reviewer checks period and concept definition |
| `PART_OF` | Structural containment (place/object/organisation) | T1 catalogue/administrative record | No historical exchange claim | Usually factual; no inference | Reviewer confirms it is not being used as exchange |
| `HELD_BY` | Current holder | T1 collection record | Object/work → organisation | Current only; no provenance history | Never presented as exchange |
| `SOURCE_RECORDED_COUNTRY` | Museum’s modern country field | T1 museum record | Object/work → modern place | Not origin/findspot | Never labelled “origin” |

### 2.3 Common evidence rules

1. **Museum ownership is not transmission.** `HELD_BY` must never be counted as cultural exchange.
2. **Modern country is not origin.** `SOURCE_RECORDED_COUNTRY` is a bibliographic label.
3. **Shared culture/period/visual style is not influence.** `INFLUENCED` requires an argument.
4. **A source must state the relation**, not merely the existence of both endpoints.
5. **Attestation is separate from grade**:
   `source-stated` < `independently-corroborated`; `inferred` is a third, explicit status.
6. **Human review** requires a named reviewer, date, source page/folio, a short quotation or precise
   paraphrase, a direction and a period. Automated QA is recorded as automated, never as human.
7. **No relation is human-reviewed** until the reviewer has opened the source. The 376 current
   relations are source-stated and automated-QA checked only.

---

## 3. Three research themes

All regions and periods below are **planning hypotheses**, not verified claims. Candidate entities
are descriptive, not published records; no dates are asserted as fact.

### 3.1 The Silk Road and Eurasian cultural exchange

**Questions**

- Which objects, techniques and motifs moved across Central Asia, and through whose agency?
- How did Sogdian, Chinese, Persian and Abbasid networks connect, and what changed in transit?
- Can we distinguish a documented route from a later scholarly reconstruction?

**Candidate entities / chains**

- Places: Chang’an, Samarkand, Merv, Baghdad, Dunhuang, the Tarim oases (candidate `PLACE` records,
  historical names and validity to be sourced).
- Objects: silk and textile fragments, ceramics, metalwork, manuscripts (existing museum records
  can anchor objects; they do not prove movement).
- People/organisations: Sogdian merchants, Buddhist monks, caravanserai institutions, translation
  workshops (candidate `PERSON`/`ORGANIZATION`).
- Concepts: silk production, paper, Buddhist practice (candidate `CONCEPT` with `concept_kind`).

**Regions/periods**: East Asia, Central Asia, West Asia, South Asia; broadly the first millennium
CE through the Mongol period — exact boundaries to be set by sources.

**Potential authoritative open sources** (candidate; none opened in this audit):

- Met Heilbrunn Timeline of Art History essays on Central Asia/Silk Road (T2 museum scholarship).
- UNESCO Silk Roads programme publications (T2/T3; check licence).
- Peer-reviewed Silk Road archaeology and Sogdian studies; museum excavation catalogues (T1/T2).
- Rijksmuseum/Met object records for object anchors only.

**Realistic claims**: object-level provenance/transport when a catalogue or excavation report states
it; technique transmission when a technical study documents it. **Risks**: “the Silk Road” is a modern
umbrella; routes are reconstructed; merchant agency is often invisible; avoid a single-route story.

### 3.2 The global movement of tea

**Questions**

- How did *Camellia sinensis* cultivation and tea practice move from East Asia?
- Which institutions and routes carried tea, and how did vessels/consumption change?
- When does “tea” become a global commodity, and what is documented vs inferred?

**Candidate entities / chains**

- Species: *Camellia sinensis* (candidate `SPECIES`).
- Concept: tea practice/preparation (candidate `CONCEPT`, `concept_kind: practice`).
- Places: producing regions in China/India, Guangzhou, Nagasaki, Amsterdam, London (candidate).
- Objects: tea caddy/teapot/cup records, including existing Met/Cleveland tea objects as anchors.
- Organisations: East India companies, porcelain manufacturers, merchant houses (candidate; source
  needed).

**Regions/periods**: East Asia, South/Southeast Asia, Europe, North America; early modern to 19th
century — to be sourced.

**Potential sources**: museum tea-collection catalogues, company archives (VOC/EIC), trade-history
monographs, material-culture studies; Met/Cleveland object records for anchors.

**Realistic claims**: object-level trade/provenance where a transaction or shipping record exists;
consumption change where archaeology/documentation supports it. **Risks**: national origin stories,
“tea spread from China” as a vague claim, tea-set typologies overinterpreted as influence.

### 3.3 The spread of knowledge and technology

**Questions**

- How did papermaking, printing, astronomical instruments and medical texts move?
- Who translated what, for whom, and what was transformed in translation?
- Which claims are documented transmission vs later diffusionist narrative?

**Candidate entities / chains**

- Concepts: papermaking, printing, astrolabe, geometry, medicine (candidate `CONCEPT`).
- Places: Chang’an, Samarkand, Baghdad, Toledo, Venice, Cairo (candidate historical places).
- Works: translated treatises, astronomical tables, medical compendia (candidate `WORK`).
- People: translators, patrons, instrument makers (candidate `PERSON`).
- Organisations: House of Wisdom, translation workshops, universities (candidate `ORGANIZATION`).

**Regions/periods**: East Asia, Central Asia, West Asia, North Africa, Europe; broadly 8th–15th
centuries — to be sourced.

**Potential sources**: history-of-science journals, critical editions/colophons, museum instrument
catalogues, Met Heilbrunn essays; T1 colophons where available.

**Realistic claims**: a named translation with a colophon; an instrument with a dated inscription;
a technical treatise with a documented route. **Risks**: diffusionist “from China to Europe”
narratives; lost intermediaries; invention vs transmission.

---

## 4. Three candidate relationship chains

**All three are proposals. No entity or relation below has been published. Source status is about
accessibility of a candidate, not about the truth of the claim.**

### Chain A — Silk Road object movement (candidate)

| Step | Proposed relation | Source needed | Status |
|---|---|---|---|
| A1 | `(candidate silk textile) —TRANSPORTED→ Samarkand` | T1 excavation/provenance record or T2 trade/archaeology study naming the object and route | **Source not found** |
| A2 | `(candidate silk textile) —TRADED→ (documented merchant/place/event)` | A transaction document or trade history naming this object/agent | **Source not found** |
| A3 | `(candidate motif/work) —INFLUENCED→ (candidate work)` | T2 art-historical argument with direction and mechanism, not visual similarity | **Source not found** |

Object anchor: an existing Met/Cleveland silk or textile record can be inspected as a candidate, but
its current `HELD_BY` relation is not evidence of movement.

### Chain B — Tea (candidate)

| Step | Proposed relation | Source needed | Status |
|---|---|---|---|
| B1 | `candidate:species-camellia-sinensis —ORIGINATES_IN→ candidate:place` | Botanical/historical study of domestication and earliest cultivation | **Candidate source requiring verification** |
| B2 | `candidate:concept-tea-practice —PRACTISED_IN→ candidate:place` | T2 history/archaeology of tea practice with a period | **Candidate source requiring verification** |
| B3 | `candidate:tea-caddy (existing object anchor) —TRANSPORTED/TRADED→ Europe` | Shipping/company archive or trade-history source naming the object/route | **Source not found** |
| B4 | `candidate:tea-ware —INFLUENCED→ candidate:tea-ware` | Material-culture study arguing formal influence | **Source not found** |

Existing anchor: a Met tea-caddy record (e.g. `object:met-8262` in the current dataset) is a real
object record with a `HELD_BY` relation; its museum page was **not re-opened in this audit**, and the
record does not by itself prove tea’s movement.

### Chain C — Knowledge/technology (candidate)

| Step | Proposed relation | Source needed | Status |
|---|---|---|---|
| C1 | `candidate:concept-papermaking —ORIGINATES_IN→ China` | T1/T2 history of papermaking with a specific attestation | **Source not found** |
| C2 | `candidate:concept-papermaking —PRACTISED_IN→ Samarkand/Baghdad` | T2 study naming place and period | **Source not found** |
| C3 | `candidate:work-translation —TRANSLATED→ candidate:work` | Colophon/edition naming translator, source and target language | **Candidate source requiring verification** |
| C4 | `candidate:concept-astrolabe —INFLUENCED→ candidate:work` | History-of-science argument, not instrument similarity | **Source not found** |

Existing anchor: the Met astrolabe `object:met-444408` is a real object record; it currently has
only `HELD_BY`, `SOURCE_RECORDED_COUNTRY` and `CREATED`. It does not support a transmission chain.

**Decision rule for all three:** do not create any relation until a reviewer has opened a source that
states *that relation*, recorded the page/folio and quote, and set `attestation` and `scope_note`.

---

## 5. Graph and interface recommendations

### 5.1 Facts about the current interface

- Edge colour is bound to `evidence` (`graph-adapter.ts:196`); with 376/376 `VERIFIED`, the graph has
  no visual distinction between ownership, attribution, recorded country and exchange.
- Relation labels are hidden at overview zoom; type appears on hover/selection
  (`graph-adapter.ts:190`, `:220`).
- The toolbar only lists relation types present (`ConnectionsPage.tsx:181`), so it will not show
  `TRADED` etc. until such relations exist — good, but it also means a visitor cannot see that the
  vocabulary exists.
- The inspector displays grade, attestation, licence, reviewer and source; the canvas does not label
  the relation family.

### 5.2 Recommendations

1. **Derive a relation family map** (no schema change yet):
   - `COLLECTION`: `HELD_BY`, `SOURCE_RECORDED_COUNTRY`
   - `ATTRIBUTION`: `CREATED`, `COMMISSIONED`
   - `EXCHANGE`: `TRADED`, `TRANSPORTED`, `TRANSLATED`, `INFLUENCED`, `MIGRATED_TO`,
     `PRACTISED_IN`
   - `STRUCTURAL`: `PART_OF`, `LOCATED_IN`, `OCCURRED_AT`
2. **Add a view switch**: `Exchange network` / `Collection network` / `All relations`. Default to
   Exchange; if empty, show an honest empty state (“No exchange relation has passed review yet”)
   rather than a dense ownership graph.
3. **Separate visual channels**:
   - family: muted grey (collection), gold/teal (exchange), dotted grey (structural);
   - evidence/attestation: solid (source-stated), dashed (disputed), dotted (inferred), plus a
     badge in the inspector;
   - do not reuse colour for both family and grade in the same view.
4. **Inspector**: a short “What this edge claims” block, source quote/page, `attestation`, named
   reviewer (or “automated QA”), and a clear “collection fact / exchange claim” label.
5. **Source filter**: add `provider` to the graph filters, matching Database; otherwise Met will
   remain the visual centre by volume.
6. **Legend**: explain the four families and the three attestation states in words, not colour alone.
7. **Accessibility**: List view already mirrors the graph; add family and attestation columns to it.
8. Preserve the current dark, editorial identity; the change is semantic hierarchy, not a redesign.

### 5.3 What not to do

- Do not colour `HELD_BY` like trade.
- Do not draw a line between two objects because they share a museum, culture, medium or century.
- Do not pre-populate the graph with “candidate” edges; candidates belong in staging.

---

## 6. Prioritized implementation roadmap

| Priority | Work | Dependency | Acceptance |
|---|---|---|---|
| **P0** | Adopt the evidence policy; nominate human reviewers; freeze the 376 relations as source-stated collection facts | none | policy signed; reviewer fields no longer automated for new records |
| **P1** | Build 3 theme pilots: 10–15 source-backed relations, staged, with T2 citations; publish only after review | P0; source access | each relation has a source page/folio, quote, direction, period, attestation |
| **P2** | Decide `MIGRATED_TO` (schema 1.3) with a single real use case; add domain/range/tests; do not add the rejected synonyms | P1 demonstrates a migration case | migration/test report; no silent change |
| **P3** | Graph family switch, exchange/collection split, inspector quote, source/provider filter | P1 data; P2 optional | browser check: collection vs exchange cannot be confused; empty state honest |
| **P4** | Coordinates and a sourced map layer for places with gazetteer provenance; then timeline | P1/P3 | no invented points; timeline uses precision/uncertainty |
| **P5** | Scale to 40–80 reviewed exchange relations across ≥6 regions; retire the “pilot” label only after review | P1–P4 | coverage report; human review counts |

**Stop conditions**: no source → no relation; no reviewer → not published; no page/folio → not
`VERIFIED`; shared metadata → no edge.

---

## 7. Unverified questions and limits

- No historical source was opened for this audit; all chain statuses above are candidate/not found.
- The three theme scopes and periods are hypotheses, not verified chronologies.
- The Phase 03 source availability is recorded in `docs/reports/PHASE_03_SOURCE_AUDIT.md`; sources
  were not re-probed today. AIC was blocked; Smithsonian/Europeana need keys.
- No human review exists; all 376 relations are automated-QA `source-stated`.
- 16 PLACE records lack coordinates; no map or timeline exists.
- The graph currently has no exchange relation, so any “cultural network” visual would be a
  collection graph; the UI must say so.

## 8. What was actually inspected

| Artifact | Use |
|---|---|
| `src/types/relation.ts` | 30 types; domain/range; definitions at lines 69, 84, 91, 162, 233, 241 |
| `scripts/validation/relations.py` | mirrored domain/range; lines 18–60 |
| `scripts/validation/validate_data.py` | tier rule `:935`, attestation `:438`, review gate `:507` |
| `src/features/connections/graph-adapter.ts` | evidence-only edge styling; `:196` |
| `src/features/connections/graph-config.ts` | three evidence visuals; `:40` |
| `src/pages/ConnectionsPage.tsx` | available relation filter `:181`; pilot status `:244` |
| `public/data/manifest.json` | 264 entities / 376 relations / 0 collections |
| `docs/data/coverage.json` | 12 regions, 27 centuries, relation distribution |
| `docs/reports/PHASE_03_RELATION_EVIDENCE_REPORT.md` | no exchange relation; 376 source-stated |
| `tests/test_multisource.py` | guards against manufactured exchange relation |

No file under `public/data/` and no manifest value was changed.
