# Phase 04 — Consolidated Report
## Paper, Tea and Cultural Connections: Source Verification Pilot

**Date:** 2026-12-04  
**Status:** candidate research only, **not published**  
**Public data:** 264 entities / 376 relations / 0 collections · schema 1.2.0 · **unchanged**  
**Candidate data:** 18 entities · 13 relations · 2 sources  
**Review status:** all 13 relations `human_review_pending`

> This is the single consolidated file. It replaces the need to send the four separate research notes,
> the quality report and the seven staging files. The machine-readable consolidation is
> `data/staging/phase-04/phase-04-candidates.json`.

---

## 1. Result in one paragraph

Two sources were actually opened: Bellingradt & Gehbald’s 2025 article on global paper regimes
(pp. 8–10 read in full) and the V&A’s “Teapot design through time.” From them I built **13 candidate
relations** — **11 A** (the opened source directly states the relation) and **2 B** (partial/generic
support) — plus **18 candidate entities**. None is independently corroborated, none is inferred, and
none is human-reviewed. The paper source explicitly calls the Talas-captives story “outdated”; no
Talas relation was created. Nothing was written to `public/data`.

---

## 2. Sources actually opened

### Source A — Bellingradt & Gehbald (2025)

**Citation:** Daniel Bellingradt and Agnes Gehbald, “Paper Regimes of the Publishing World: A Bird’s
Eye View on the Materiality of Global Book History,” *Globalgeschichte / Global History* 3, no. 2
(2025): 1–28. DOI `10.13173/GG.3.2.001`. Open Access, **CC BY-SA 4.0**.  
**URL:** https://www.hist.unibe.ch/e11168/e51695/e1785329/e1785332/GEHBALDBELLINGRADT2025PaperRegimes_ger.pdf  
**Access:** PDF downloaded and opened; **pp. 8–10 read in full**. T2 peer-reviewed synthesis.

Key statements:

- “The invention took place in China.” (p. 7)
- “By the seventh century CE, paper and the art of paper making had traveled to the Korean kingdom and
  Japan.” (p. 8)
- Asian paper regimes were established through “trading networks of merchants,” Buddhist monks and
  migrant technologies. (p. 8)
- Paper use was established in the Arab world by about the eighth century; the transfer was primarily
  via **Samarkand**, through commercial and cultural connections from about **650 CE**. (p. 8)
- “In an outdated version of this story, Muslim Arab armies conquered Central Asia in the eighth
  century and captured the technology in Samarkand.” (p. 8)
- “the first paper mill in Baghdad (founded in 794 CE)” (p. 9)
- Muslim merchants introduced paper to Africa in the eighth century. (p. 9)
- Arab-style paper reached Europe via trade by the eleventh century; a European “paper age” began in
  Iberia and Italy in the early thirteenth century. (p. 9)
- The European paper regime was “instigated” by Muslim North Africa’s paper-production infrastructure.
  (p. 9)
- Rag paper arrived in the Americas with European colonizers at the end of the fifteenth/beginning of
  the sixteenth century. (pp. 9–10)

**Limits:** it is a synthesis citing Bloom and Hansen; it gives no named object, cargo, merchant,
workshop or route. The “outdated” judgment about Talas is the authors’ historiographical position, not
a new primary-source edition.

### Source B — V&A

**Citation:** Victoria and Albert Museum, “Teapot design through time,” V&A Stories, last updated
**3 November 2025**, https://www.vam.ac.uk/articles/teapots-through-time/. No byline. T2 curatorial
essay.

Key statements:

- The tea plant was “first discovered and cultivated in southeast China over 3000 years ago.”
- From the seventh century, fermented black tea leaves were compressed into bricks and transported to
  Tibet, Nepal and across the Himalayas; the “tea horse road” developed.
- Europeans encountered tea in the first half of the seventeenth century; Portuguese, Dutch and
  British traders exported tea from China and Japan by sea.
- The Dutch and British East India Companies became dominant trading powers.
- Chinese porcelain and Japanese Kakiemon wares shaped European tea wares.
- The pear-shaped English teapot is “thought to have been inspired from the form of Chinese ewers.”

**Limits:** no named author, no footnotes, no object-level provenance. It supports broad tea/design
claims, not a specific object’s route.

### Independence

- The two sources are independent institutions and cover different commodities.
- **No paper claim is independently corroborated. No tea claim is independently corroborated.**
- All 13 relations are `source-stated`; zero `independently-corroborated`; zero `inferred`.

---

## 3. Talas / 751 controversy

**Claim:** after the Battle of Talas (751), captured Chinese papermakers were taken to Samarkand and
introduced papermaking there.

**What the opened source says:** Bellingradt/Gehbald call the conquest/captured-technology version
**“outdated”** and place the transfer around Samarkand from about **650 CE** via commercial and
cultural connections (p. 8). They do not describe captured craftsmen.

**Decision:**

- **No Talas/Samarkand relation was created.**
- The battle date is not treated as evidence of a craft transfer.
- The Samarkand practice relation (P4) stands on the source’s commercial/cultural transfer statement,
  not on the captive story.
- This remains a T2 synthesis judgment; specialist literature is still needed.

---

## 4. Paper movement — short thematic draft

**Title:** *From Mulberry to Rag: Paper, Knowledge and the Making of a Eurasian Medium*

**Core questions:** How did papermaking move from China into Central Asia? What changed in the craft?
Was transmission carried by trade, religion, migration, or several at once? Where does evidence stop?

**Source-stated outline:**

1. Paper invented in China; first production in the early second century BCE (p. 2).
2. Paper and papermaking in Korea/Japan by the seventh century (p. 8).
3. Transfer in the Samarkand region via commercial/cultural connections from about 650 CE (p. 8).
4. First Baghdad paper mill in 794 CE (p. 9).
5. Paper introduced to Africa in the eighth century (p. 9).
6. Arab-style paper in Europe via trade by the eleventh century; paper age in Iberia/Italy early
   thirteenth century (p. 9).
7. Rag paper in the Americas with European colonizers, late fifteenth/early sixteenth century
   (pp. 9–10).

**Do not draw** a single China→Samarkand→Baghdad→Iberia arrow: the source gives regional attestations,
not a proven itinerary.

**Key unresolved:** no named cargo, merchant, workshop or route; “paper age” in Iberia is broader than
a documented mill; the Talas alternative is not established.

---

## 5. Tea movement — short thematic draft

**Title:** *Tea, Bricks and Porcelain: A Drink That Travelled*

**Core questions:** Where does the V&A place tea’s domestication? How were tea bricks moved across the
Himalayas? When did maritime export to Europe begin? How did East Asian wares shape European teapots?

**Source-stated outline:**

1. *Camellia sinensis* discovered/cultivated in southeast China “over 3000 years ago.”
2. From the seventh century, tea bricks transported to Tibet, Nepal and across the Himalayas via the
   “tea horse road.”
3. First half of the seventeenth century: Portuguese, Dutch and British export tea from China/Japan by
   sea; Dutch/British East India Companies become dominant.
4. Chinese porcelain, Japanese Kakiemon and Chinese ewer forms shape European tea wares; the pear-shaped
   English teapot is “thought to have been inspired” by Chinese ewers.

**Do not infer** a specific V&A object’s trade route. The article gives broad commodity and design
claims, not object provenance.

**Key unresolved:** no named ship/cargo/merchant; no second source; the design influence is explicitly
hedged; no coordinates.

---

## 6. Candidate relations — all 13

Legend: **A** = opened source directly states the relation; **B** = partial/generic support. All are
`source-stated` and `human_review_pending`.

| ID | Relation | Type | Source/page | Short evidence | Grade |
|---|---|---|---|---|---|
| P1 | Papermaking → China | `ORIGINATES_IN` | B/G p. 7 | “The invention took place in China.” | A |
| P2 | Papermaking → Korean kingdom | `PRACTISED_IN` | p. 8 | paper/art travelled there by 7th c. | A |
| P3 | Papermaking → Japan | `PRACTISED_IN` | p. 8 | paper/art travelled there by 7th c. | A |
| P4 | Papermaking → Samarkand/Central Asia | `PRACTISED_IN` | p. 8 | transfer via commercial/cultural connections around 650 CE | A |
| P5 | Papermaking → Baghdad | `PRACTISED_IN` | p. 9 | first paper mill founded 794 CE | A |
| P6 | Paper → North Africa | `TRANSPORTED` | p. 9 | merchants introduced paper in 8th c. | **B** |
| P7 | Papermaking → Iberian Peninsula | `PRACTISED_IN` | p. 9 | European “paper age” early 13th c. | **B** |
| P8 | Islamic papermaking → European papermaking | `INFLUENCED` | p. 9 | European regime “instigated” by North African infrastructure | A |
| P9 | Paper → Americas | `TRANSPORTED` | pp. 9–10 | rag paper arrived with European colonizers | A |
| T1 | *Camellia sinensis* → southeast China | `ORIGINATES_IN` | V&A opening | tea plant first cultivated there | A |
| T2 | Tea bricks → Tibet/Nepal/Himalayas | `TRANSPORTED` | V&A tea-brick section | bricks carried across the Himalayas | A |
| T3 | Tea → Europe by sea | `TRANSPORTED` | V&A maritime section | Portuguese/Dutch/British exported by sea | A |
| T4 | Chinese ewer → English pear-shaped teapot | `INFLUENCED` | V&A ewer section | pear shape “thought to have been inspired” | A |

### Why these types

- `ORIGINATES_IN`: historical origin of a concept/species, not a modern country field.
- `PRACTISED_IN`: papermaking present/produced at a place; no route inferred.
- `TRANSPORTED`: physical movement of a material/object; not a sale.
- `INFLUENCED`: source states a direction/causal relation; not visual similarity.
- `TRADED` is **not used**: no source passage names a transaction, price, contract or specific cargo.

P6 and P7 are deliberately B: P6 is a generic material with no cargo; P7 uses “paper age,” which is
broader than a documented workshop.

---

## 7. Candidate entities (18)

**Paper:** `concept-papermaking`, `concept-islamic-papermaking`, `concept-european-papermaking`,
`object-paper`, `place-korea`, `place-japan`, `place-samarkand`, `place-baghdad`,
`place-north-africa`, `place-iberian-peninsula`, `place-americas`.

**Tea:** `species-camellia-sinensis`, `object-tea-bricks`, `object-tea`, `place-himalayan-region`,
`place-europe`, `object-chinese-ewer`, `object-european-teapot`.

Existing `place:china` is referenced by P1/T1 and is **not modified**. No coordinates were invented.
Full descriptions are in `phase-04-candidates.json` and `data/staging/phase-04/entities.json`.

---

## 8. Validation, tests and isolation

- **22 automated checks, 0 failures** (`validation-report.json`).
- 18 entity IDs and 13 relation IDs unique; all endpoints exist.
- Domain/range valid for all four types used.
- All required fields, source IDs, pages and quotes present; every quote **≤25 words**.
- All relations `source-stated`, `human_review_pending`.
- No excluded types (`MIGRATED_TO`, `TRANSMITTED`, `TRADED_WITH`, `TRANSLATED_INTO`).
- No duplicate relation tuple.
- Talas controversy has `relation_created: false`.
- **Original Python tests: 76 / 76 passed.**
- **Public data unchanged:** 264 entities / 376 relations / 0 collections; schema 1.2.0.
- No candidate ID exists in `public/data`; no promote command was run.

What automation did **not** do: verify historical truth, inspect primary archives, confirm a second
source, or perform human review.

---

## 9. Graph readiness — checked, not changed

Current code:

- `src/features/connections/graph-adapter.ts:196` styles edges by `evidence` only.
- `src/features/connections/graph-config.ts:40` defines only VERIFIED/DISPUTED/INFERRED visuals.
- `src/pages/ConnectionsPage.tsx:181` builds filters from relation types present in the data.

Current public graph is 100% collection facts. The 13 candidates are not public, so an Exchange view
would currently be empty. Recommended future work:

- Add `Exchange / Collection / All` switch.
- Derive relation families in `graph-config.ts`.
- Use family for edge colour and attestation for line style.
- Show an honest empty state for Exchange.
- Do not fill Exchange with `HELD_BY` or `SOURCE_RECORDED_COUNTRY`.

No UI change was made in this phase.

---

## 10. Unresolved problems

1. **No independent corroboration** for any of the 13 relations; A means source-stated only.
2. Bellingradt/Gehbald is a **T2 synthesis**, not a primary archive; it cites Bloom/Hansen.
3. V&A is a **curatorial essay** with no byline or footnotes.
4. No named object, cargo, merchant, ship, workshop or route.
5. Region-level places (Central Asia, Europe, Americas) may be too coarse.
6. P7 “paper age” may be use rather than manufacture; keep B.
7. T4 design influence is explicitly hedged (“thought to have been”).
8. No coordinates; no map.
9. The Talas question is resolved only at the level of one T2 synthesis calling the old story
   “outdated”; specialist literature is still needed.

---

## 11. Recommendation

**Yes, send the 11 A candidates to human review**, in this order:

1. **P5 Baghdad 794** — strongest, dated paper relation.
2. **P4 Samarkand around 650** — key to replacing the Talas story; needs specialist check.
3. **P1 China origin** — foundational; needs primary/archaeological verification.
4. **P8 Islamic → European papermaking** — decide whether `INFLUENCED` is too broad.
5. **P2/P3 Korea/Japan** — country-level; check specialist sources.
6. **T2/T3/T4** — tea cases; keep T4’s hedge.

**Do not promote P6/P7 yet.** They are B and need city/workshop evidence. **Do not create a Talas
relation.**

---

## 12. Files

If you need only **one** file, send this report. If a machine-readable companion is required, send:

- **Consolidated report:** `docs/reports/PHASE_04_CONSOLIDATED_REPORT.md`
- **Consolidated data:** `data/staging/phase-04/phase-04-candidates.json`

The original separate files remain in the repository for auditability, but are not needed for
submission.
