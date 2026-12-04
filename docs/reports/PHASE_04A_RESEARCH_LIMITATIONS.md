# Phase 04A research limitations

## 1. Access limits actually encountered

| Limit | Detail | Consequence |
|---|---|---|
| Met canonical pages blocked | `metmuseum.org` returned **HTTP 429 Vercel checkpoint** for `/toah/hd/silk/hd_silk.htm` and `/essays/trade-routes-between-europe-and-asia-during-antiquity` | Canonical Met pages could not be read; S1–S7 were opened through `82nd-and-fifth.metmuseum.org`, which displays the Met authorship/citation. Mirror fidelity is not independently verified. |
| UNESCO unavailable | `en.unesco.org/silkroad/content/silkroad` redirected/failed; `whc.unesco.org/en/list/1442/` returned **403 Cloudflare** | No UNESCO source is used. |
| Leiden thesis only abstract | The landing page and abstract were opened; the full PDF was not read | A5 rests on an abstract; no chapter/page-level cargo citation |
| Zenodo only abstract | The conference paper PDF was not opened; no peer-review status established | S9 is not used as A evidence |
| No full-text journal article | No peer-reviewed open-access article was successfully opened in this audit | The A set is dominated by T3 museum chronologies |
| Language | No Chinese, Japanese, Persian or Arabic source was read | Non-English historiography is absent |
| No page numbers in Met TOAH | The HTML has section headings but no pagination | Locations are by section/key event, not page/folio |
| Object pages | Cleveland API JSON opened; Met object pages via mirror redirected | Object evidence is T1 but supports identity/holding only, not exchange |

These are **research limits**, not permission to fill gaps with assumptions.

## 2. Historical disputes and risks not resolved

### Silk Road

- “Silk Road” is a modern umbrella term; the sources describe multiple routes, oases and periods.
  S1 itself notes Parthian dominance and independent city-states.
- The Pazyryk silk statement is a summary; the dating, origin and mechanism of the silk’s movement
  require excavation/publication-level verification.
- A findspot is not a trade route; presence of Chinese silk at Pazyryk does not identify a merchant,
  market or transaction.

### Buddhism / cultural transmission

- “Brought by traders” (S1) is not the same as established practice or royal patronage.
- The direction “India → Greco-Bactria” is stated, but the source does not name a monastery,
  inscription, text or agent.
- Buddhist transmission is historically contested in detail; a single chronology cannot adjudicate.

### Translation / knowledge

- “Translation of important texts into Arabic” (S2) is a summary; it does not identify a translator,
  patron, source language, manuscript or edition.
- The “Greco-Arabic translation movement” is a scholarly construct with internal debates; no claim
  here resolves them.
- Xuanzang’s translations (S3) are named only generically; no canonical title or colophon was read.
- No opened source supports papermaking at Samarkand or astrolabe influence; those remain gaps.

### Tea

- S8 is a doctoral thesis abstract, not a peer-reviewed article; it supports the existence of a VOC
  shipping link, not a specific cargo.
- S4’s “trade in tea” is a national/period summary; it is not a transaction.
- S10 supports the value of tea and a caddy’s British manufacture; it does not document tea movement.
- S11’s captions show VOC tea handling, but a browse page is not an argument about trade routes.
- Tea origins and the chronology of its spread are debated; no origin claim is made here.

### Influence

- S5’s “inspired by continental examples” is a direct influence claim but not a mechanism analysis.
- S4’s “profound effect” is broad; it cannot become a specific `INFLUENCED` edge without a named
  source/target and a scholarly argument.
- Visual similarity is never accepted as influence.

### Coercion and migration

- S5 explicitly says Korean craftsmen were “abducted and transported.” That is forced relocation, not
  travel. The current schema has no adequate type. Using `TRAVELLED_TO` would sanitise coercion and
  misstate the evidence; `MIGRATED_TO` was explicitly excluded from this phase.
- A future type must distinguish voluntary migration, exile, deportation and slavery.

## 3. Evidence gaps

- No named object + named agent + dated transaction.
- No primary trade document, contract, customs record, ship manifest or merchant letter.
- No T2 peer-reviewed article opened.
- No T1 inscription/colophon/manuscript catalogue opened.
- No source for papermaking transmission, astrolabe transmission, or tea in the Americas.
- No Chinese/Japanese/Persian/Arabic-language source.
- No independent corroboration for any candidate; no `independently-corroborated` attestation.
- No human review.

## 4. Why no relation can be published yet

The acceptance rule is: the source must state the relation, not merely the two endpoints. On that
rule:

- A1–A6 have a source that states the relation, but most are T3 summaries and none has human review;
  they are leads, not publishable `VERIFIED` records.
- B1–B5 fail the type precision test (generic endpoints or “introduced/spread” instead of practice).
- C1 fails because the schema cannot represent forced migration without distortion.
- C2–C4 fail because the source supports only an object/consumption or no source was found.

No candidate was added to `public/data`; no entity ID, relation ID, manifest count or data version
was changed.

## 5. What would change the conclusion

- Opening the full Leiden thesis chapters with a page-level cargo/route citation (A5).
- Opening a T2 art-historical article with specific Shūbun/Song–Yuan comparisons (A4).
- Opening a primary Xuanzang itinerary/colophon (A2/B3).
- Opening an excavation report identifying the Pazyryk silk (A1).
- Opening a peer-reviewed article on Zen lineages in Japan (A6).
- Opening a specific papermaking/astrolabe study (C3/C4).

Until then, the honest conclusion is: **six source-supported research leads, five partial, four
rejected; no publishable exchange relation.**
