# Phase 04A papermaking research report

**Theme** The Spread of Knowledge: Papermaking Across Eurasia
**Date** 2026-12-04 · **Status** candidate research only · **Review** human_review_pending
**Public data** 264 entities / 376 relations / 0 collections · schema 1.2.0 · **unchanged**

## 1. Sources actually accessed and verified

| ID | Source | Access result | Evidence used? |
|---|---|---|---|
| A | Jonathan M. Bloom, “Papermaking: The Historical Diffusion of an Ancient Technique,” in *Mobilities of Knowledge*, Knowledge and Space 10 (Springer, 2017), pp. 51–66, DOI 10.1007/978-3-319-44654-7_3 | **Opened full text** in headless Chrome (Springer Nature Link HTML; 52,131 characters read) | **Yes** — all 8 relations |
| B | “Paper i. Paper in the Iranian World Prior to Printing,” *Encyclopaedia Iranica* | **Blocked**: web_fetch returned title only; Chrome reached a Cloudflare security-verification page. No author, date, body or page read. | **No** |
| C | “The Silk Road: Arts and Crafts — Paper-making,” UNESCO knowledge-bank PDF | **Blocked**: URL returned an HTML anti-bot/redirect page, not a PDF. No text read. | **No** |

**Actual verified sources: 1.** Two priority sources failed access and are not paraphrased or cited as
evidence. A Semantic Scholar metadata page for Bloom was also seen, but it duplicates Source A and is
not an independent source; it is not counted.

### Why this matters

The brief asked for comparison of Bloom, Iranica and UNESCO. Only Bloom could be opened. I therefore
cannot report Iranica’s argument or UNESCO’s wording as verified findings. The Talas controversy is
kept unresolved rather than reconstructed from the brief.

## 2. Reliability, support and limits of Source A

### What Bloom supports

- **China origin:** “Paper was invented in China in the centuries before Christ and carried by Buddhist
  monks throughout East and Central Asia (Tsien, 1985), where Muslim Arabs encountered it in the eighth
  century CE.” (Section “The Early Diffusion of Papermaking”, para. 1.)
- **Central Asian adaptation:** the process using “linen and cotton rags, old ropes, and other textile
  waste” “was adopted in the harsher and drier climates of Central Asia (Hoernle, 1903), where it was
  used not only by the Buddhists who had introduced paper to the region but also by local merchants and
  bureaucrats.” (Same section, para. 3.)
- **Baghdad:** “By the late eighth century paper was being manufactured in Baghdad, the capital of the
  Abbasid caliphate in central Iraq...” (Section “The Replacement of Papyrus and Parchment”, para. 1.)
- **Syria:** “Paper was introduced to Syria ca. 800...” (Same paragraph.)
- **Egypt:** “By the middle of the ninth century ... Egyptians began to produce more paper than
  papyrus.” (Same section, paragraph on papal stockpiling.)
- **Iberia:** “...rags were used in the Iberian Peninsula for papermaking by the twelfth century.”
  (Section “Raw Material Used for Papermaking”, paragraph on Iberian rags.)
- **Islamic → Mediterranean Europe:** “Muslims carried paper and papermaking to the Mediterranean
  region, and European Christians there learned how to make it by the twelfth century.” (Section “The
  Early Diffusion of Papermaking”, para. 1; expanded in “Cultural Geographies of Papermaking”.)

### What it does not support

- It does **not** mention the Battle of Talas, 751, captive Chinese papermakers, or Samarkand. A
  full-text search of the opened chapter for “Talas”, “Samarkand”, “751”, “prisoner” and “captive”
  returned **no hits**.
- It names no specific object, cargo, merchant, workshop, route or date for the China→Central Asia
  movement.
- It does not name the Buddhist monks who “carried” paper.
- It does not establish a Samarkand→Baghdad→Iberia chain.

### Reliability

Bloom’s chapter is a **T2 scholarly synthesis** in an edited Open Access volume. It is stronger than a
T3 museum chronology, but it is not a primary edition, excavation report or manuscript study. The
online HTML is unpaginated; printed pages are 51–66, but individual quotations cannot be assigned to a
printed page from this access. The exact chapter licence and peer-review process were not independently
verified.

## 3. Historical outline supported by the opened source

This is **Bloom’s synthesis**, not a confirmed route:

1. Papermaking developed in China (broadly “centuries before Christ”).
2. Paper and papermaking were carried through East and Central Asia by Buddhist monks.
3. In Central Asia, papermakers adapted to local materials (rags/textile waste); paper was used by
   Buddhists, merchants and bureaucrats.
4. Muslim Arabs encountered paper in Central Asia in the eighth century.
5. Paper was manufactured in Baghdad by the late eighth century; paper was introduced to Syria
   ca. 800.
6. Egyptian paper production exceeded papyrus by the mid-ninth century; ninth-century geographers noted
   paper mills outside Damascus.
7. Rags were used for papermaking in the Iberian Peninsula by the twelfth century; European Christians
   in the Mediterranean learned papermaking by the twelfth century.

**Do not turn this outline into a single line on a map.** Bloom gives no route, no named intermediary,
and no dated chain of cities. The sequence is a set of regional attestations, not a proven itinerary.

## 4. The Talas / 751 / Samarkand controversy

### Claim under test

“After the Battle of Talas in 751, captured Chinese papermakers were taken to Samarkand and introduced
papermaking to the Islamic world.”

### What the opened sources establish

- Bloom: paper was known in Central Asia in the eighth century and manufactured in Baghdad by the late
  eighth century. **No Talas, no captives, no Samarkand.**
- The chapter neither confirms nor refutes the captive story; it is silent.
- No opened source identifies a transfer of craftsmen or a Samarkand workshop.

### What could not be verified

- **Iranica**: blocked. The brief’s statement that Iranica challenges the story is recorded as a
  research question, not as a verified quotation. I cannot compare its argument or cite a page.
- **UNESCO**: blocked. No text read.

### Decision

**No relation is created for Talas/Samarkand.** The battle date alone would not prove a craft
transfer, and the only full source opened does not support the story. The controversy is stored in
`controversies.json` with `relation_created: false`.

## 5. Candidate entities

12 candidates (target 8–15), all `human_review_pending`, all outside `public/data`:

| ID | Type | Name | Region/scope |
|---|---|---|---|
| `candidate:concept-papermaking` | CONCEPT | Papermaking (technique) | Eurasia |
| `candidate:object-paper` | OBJECT | Paper (material) | generic |
| `candidate:concept-islamic-papermaking` | CONCEPT | Papermaking in the Islamic world | Iraq/Syria/Egypt/Mediterranean |
| `candidate:concept-european-papermaking` | CONCEPT | Papermaking in Mediterranean Europe | Mediterranean Europe |
| `candidate:place-central-asia` | PLACE | Central Asia | Central Asia |
| `candidate:place-baghdad` | PLACE | Baghdad | Iraq |
| `candidate:place-damascus` | PLACE | Damascus | Syria |
| `candidate:place-egypt` | PLACE | Egypt | North Africa |
| `candidate:place-iberian-peninsula` | PLACE | Iberian Peninsula | Europe |
| `candidate:place-mediterranean-europe` | PLACE | Mediterranean Europe | Europe |
| `candidate:place-samarkand` | PLACE | Samarkand | controversy only |
| `candidate:place-talas` | PLACE | Talas | controversy only |

Existing `place:china` is referenced by the origin relation but **not modified**. No coordinates are
invented; the two controversy places have no source and no relation.

## 6. Candidate relations

8 relations (target 6–10); 7 A, 1 B, 0 C. All are `source-stated` and `human_review_pending`.

| ID | Relation | Time | Grade |
|---|---|---|---|
| R1 | `candidate:concept-papermaking` `ORIGINATES_IN` `place:china` | centuries before Christ | A |
| R2 | `candidate:object-paper` `TRANSPORTED` `candidate:place-central-asia` | not stated | **B** |
| R3 | `candidate:concept-papermaking` `PRACTISED_IN` `candidate:place-central-asia` | after late 7th c, adoption undated | A |
| R4 | `candidate:concept-papermaking` `PRACTISED_IN` `candidate:place-baghdad` | late 8th c | A |
| R5 | `candidate:concept-papermaking` `PRACTISED_IN` `candidate:place-damascus` | 9th c | A |
| R6 | `candidate:concept-papermaking` `PRACTISED_IN` `candidate:place-egypt` | mid-9th c | A |
| R7 | `candidate:concept-papermaking` `PRACTISED_IN` `candidate:place-iberian-peninsula` | 12th c | A |
| R8 | `candidate:concept-islamic-papermaking` `INFLUENCED` `candidate:concept-european-papermaking` | 8th–12th c | A |

R2 is deliberately **B**: the source says paper was “carried” by monks, not that a specific object,
cargo or route moved. Publishing it as A would overstate the source.

## 7. Each relation’s evidence and location

All quotations from Bloom 2017; section names as in the HTML.

| ID | Source location | Quote | What it supports |
|---|---|---|---|
| R1 | “The Early Diffusion of Papermaking”, para. 1 | “Paper was invented in China in the centuries before Christ...” | Chinese origin, broad |
| R2 | Same, para. 1 | “...carried by Buddhist monks throughout East and Central Asia...” | generic movement of paper/papermaking |
| R3 | Same, para. 3 | “...a process that was adopted in ... Central Asia ... used by the Buddhists ... merchants and bureaucrats.” | regional practice |
| R4 | “The Replacement of Papyrus and Parchment”, para. 1 | “By the late eighth century paper was being manufactured in Baghdad...” | city manufacture |
| R5 | “Paper Mills”, Damascus paragraph | “...ninth-century geographers note the existence of paper mills outside the walls of Damascus...” | mill existence |
| R6 | “The Replacement of Papyrus and Parchment”, papal paragraph | “...Egyptians began to produce more paper than papyrus.” | Egyptian production |
| R7 | “Raw Material Used for Papermaking”, Iberian paragraph | “...rags were used in the Iberian Peninsula for papermaking by the twelfth century.” | regional practice |
| R8 | “The Early Diffusion of Papermaking”, para. 1; “Cultural Geographies of Papermaking” | “Muslims carried paper and papermaking to the Mediterranean region, and European Christians there learned how to make it by the twelfth century.” | direction + learning |

No page numbers are claimed: the online HTML is unpaginated. Printed range is pp. 51–66.

## 8. Unresolved questions

- Where exactly in Central Asia was papermaking practised, and when?
- Who were the Buddhist carriers, and what evidence names them?
- Was the technique transmitted as craft migration, text, sample paper, or local reinvention?
- Which Baghdad workshop and foundation date?
- How did papermaking reach Egypt and Iberia: same Islamic network, separate routes, or local
  development?
- What does Iranica actually argue? (blocked)
- What does UNESCO actually say? (blocked)
- How should “Central Asia” and “Mediterranean Europe” be modelled: region-level PLACE or polity/city
  entities?
- Is `INFLUENCED` the right type for a tradition-level “carried/learned” claim, or should it be
  `PRACTISED_IN` plus a separate knowledge-transmission relation?

## 9. Why relations were not established

- **Talas/Samarkand:** no opened source states the capture or transfer; the only full source is silent.
- **TRADED:** Bloom discusses trade as a factor but gives no transaction, merchant, cargo or price.
- **Specific TRANSPORTED object:** no named object or cargo; R2 remains generic and B.
- **China→Central Asia route:** presence and practice do not prove a route or a chain of cities.
- **Baghdad→Egypt→Iberia:** no source in this audit states these links; only separate practice
  attestations exist.
- **Source B/C:** inaccessible; cannot be used to resolve any gap.

## 10. Automated validation results

`data/staging/phase-04a-papermaking/validation-report.json`:

- **22 checks, 0 failures.**
- JSON parse: sources, entities, relations, controversies.
- 12 entity IDs unique; 8 relation IDs unique; no self-loop.
- All relation endpoints exist among candidate entities or existing `place:china`.
- Domain/range: `ORIGINATES_IN` (CONCEPT→PLACE), `TRANSPORTED` (OBJECT→PLACE),
  `PRACTISED_IN` (CONCEPT→PLACE), `INFLUENCED` (CONCEPT→CONCEPT) all valid.
- All required evidence fields present; source IDs registered; only the opened Bloom source used.
- All relations `human_review_pending`; all `source-stated`.
- No excluded types (`MIGRATED_TO`, `TRANSMITTED`, `TRADED_WITH`, `TRANSLATED_INTO`).
- No duplicate relation tuple.
- Controversy `relation_created: false`.
- Public counts unchanged (264/376/0); schema unchanged (1.2.0).

**What automation did not do:** it did not verify the historical truth, the printed page numbers, the
Iranica/UNESCO content, or human approval. No relation was promoted.

## 11. Proof that public data was not modified

- `public/data/manifest.json`: `264` entities, `376` relations, `0` collections, schema `1.2.0`.
- Candidate IDs all begin `candidate:`; no candidate ID appears in `public/data/entities` or
  `public/data/relations`.
- No promote command was run for this workspace.
- No entity/relation/collection/manifest file under `public/data` was written.
- The only new files are under `data/staging/phase-04a-papermaking/` and the report/docs.

## 12. Next research steps

1. Obtain licensed access to **Iranica** (library/institution) and read the article; record the exact
   argument and page.
2. Obtain the **UNESCO PDF** through an accessible library/mirror; do not reconstruct it from search
   snippets.
3. Obtain the **printed Bloom chapter/PDF** to map quotations to pp. 51–66.
4. Open specialist studies on the earliest Central Asian paper and on Samarkand; decide whether the
   Talas story has any primary support.
5. Open a T2 study of Baghdad papermaking and one of Iberian papermaking before promoting R4/R7.
6. Decide with a human reviewer whether region-level practice claims (R3/R6/R7) are acceptable, or
   whether city-level evidence is required.
7. Keep R2 as B unless a named object/cargo is found.
8. Do not create a Talas relation unless a source states the capture and transfer.
