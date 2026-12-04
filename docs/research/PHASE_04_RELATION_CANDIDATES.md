# Phase 04 relation candidates

**13 candidates** · 11 A · 2 B · 0 independently corroborated · all `human_review_pending`
**Nothing here is published.** Candidate IDs are prefixed `candidate:`.

## Table

| # | Candidate relation | Type | Source/page | Short quote | Grade |
|---|---|---|---|---|---|
| P1 | Papermaking → China (origin) | `ORIGINATES_IN` | Bellingradt/Gehbald p. 7 | “The invention took place in China.” | A |
| P2 | Papermaking → Korean kingdom | `PRACTISED_IN` | p. 8 | “...paper and the art of paper making had traveled to the Korean kingdom and Japan.” | A |
| P3 | Papermaking → Japan | `PRACTISED_IN` | p. 8 | same sentence | A |
| P4 | Papermaking → Samarkand/Central Asia | `PRACTISED_IN` | p. 8 | “...transfer ... via commercial and cultural connections ... around Samarkand beginning around 650 CE.” | A |
| P5 | Papermaking → Baghdad | `PRACTISED_IN` | p. 9 | “...first paper mill in Baghdad (founded in 794 CE)” | A |
| P6 | Paper → North Africa | `TRANSPORTED` | p. 9 | “Muslim Arab merchants ... introducing paper to the African continent...” | **B** |
| P7 | Papermaking → Iberian Peninsula | `PRACTISED_IN` | p. 9 | “A European ‘paper age’ began in the early 13th century in the Iberian Peninsula and Italy.” | **B** |
| P8 | Islamic papermaking → European papermaking | `INFLUENCED` | p. 9 | “...European paper regime was instigated by Muslim North Africa’s ... infrastructure...” | A |
| P9 | Paper → the Americas | `TRANSPORTED` | pp. 9–10 | “Paper made of rags arrived ... with the European colonizers.” | A |
| T1 | *Camellia sinensis* → southeast China | `ORIGINATES_IN` | V&A opening | “...first discovered and cultivated in southeast China over 3000 years ago.” | A |
| T2 | Tea bricks → Tibet/Nepal/Himalayas | `TRANSPORTED` | V&A tea-brick section | “...compressed into bricks to be transported ... to Tibet, Nepal and across the Himalayas.” | A |
| T3 | Tea → Europe by sea | `TRANSPORTED` | V&A maritime-trade section | “The Portuguese, Dutch and British were the first to export tea ... by sea.” | A |
| T4 | Chinese ewer → English pear-shaped teapot | `INFLUENCED` | V&A Chinese-ewer section | “...pear shape is thought to have been inspired from the form of Chinese ewers.” | A |

## Why each type

- **`ORIGINATES_IN` (P1, T1):** used only for a historical origin claim (papermaking, tea plant), not
  for a modern country field; both sources state the origin.
- **`PRACTISED_IN` (P2–P5, P7):** used where the source says papermaking was present/produced at a
  place. It does not claim a route. P7 is B because “paper age” is broader than a documented workshop.
- **`TRANSPORTED` (P6, P9, T2, T3):** used for physical movement of a material/object. P6 is B because
  it is a generic material and no cargo is named. T2 is a specific object type (bricks); T3 is a
  commodity-level export, not a named shipment.
- **`INFLUENCED` (P8, T4):** used where the source states direction and causal language. P8 says the
  European regime was “instigated” by North African infrastructure; T4 says the pear shape is “thought
  to have been inspired” by Chinese ewers. Neither is based on visual similarity alone.

## Why `TRADED` is absent

No source passage used here names a transaction, price, contract, merchant or specific cargo. The
Bellingradt/Gehbald article discusses trade and commodities, but a `TRADED` relation requires a
documented exchange, not a general trade context. The V&A article names companies and sea export, but
not a sale. `TRANSPORTED` is the more accurate existing type for “moved by sea/overland”; it does not
imply a sale.

## Grade meaning

- **A** = the opened source directly states the relation.
- **B** = the source supports part of the claim, but the endpoint is generic or the type overclaims.
- **C** = none in this batch.
- **`attestation`** = `source-stated` for all 13. None is `independently-corroborated`; none is
  `inferred`.
- **Human review** = pending for all 13. Automated checks do not equal review.

## Most review-worthy

1. **P5 Baghdad 794** — exact year/site; strongest paper case.
2. **P4 Samarkand around 650** — directly relevant and explicitly replaces the Talas story; needs
   specialist corroboration.
3. **P1 China origin** — broad but source-stated; needs a primary/archaeological check.
4. **P8 Islamic → Europe** — important for the graph; reviewer must decide if `INFLUENCED` is too broad.
5. **P2/P3 Korea/Japan** — useful, but the source sentence is general.
6. **T2/T3/T4** — strongest tea cases; T4 must retain the hedge “thought to have been”.

## Files

- `data/staging/phase-04/entities.json`
- `data/staging/phase-04/relations.json`
- `data/staging/phase-04/sources.json`
- `data/staging/phase-04/controversies.json`
- `data/staging/phase-04/coverage.json`
- `data/staging/phase-04/validation-report.json`
