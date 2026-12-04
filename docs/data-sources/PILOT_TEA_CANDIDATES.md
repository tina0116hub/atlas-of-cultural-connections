# Pilot Candidates — "The Journey of Tea"

**Phase 02A · 2026-12-01 · candidate material, not published data**

Twenty entities and twenty-five relations proposed for the first real dataset. Every record was
resolved through a live API on 2026-12-01 and is traceable to a URL below. Nothing here has been
written to `public/data`; `editorial_status` for all candidates is effectively `draft`.

---

## 1. How these candidates were built

1. Fifteen topic terms were searched through the Wikidata search API; each hit was scored on exact
   label and on description, then reviewed. **Every identifier below came from that live search** —
   no ID was written from memory. (An early attempt to recall the Boston Tea Party's QID produced
   *Saint Helena*; the practice was abandoned immediately.)
2. Statements were fetched with `wbgetentities` and reduced to the twenty-two properties relevant
   to this phase, with references preserved.
3. Tea-related public-domain objects were found through the Met v1.1 search, fetched individually,
   and filtered on `isPublicDomain === true` plus an on-theme `culture`.
4. Key statements were checked against readable prose (Wikipedia summaries, CC BY-SA 4.0) because
   **57% of the harvested Wikidata statements carry no reference** — see the
   [API probe report](API_PROBE_REPORT_2026-12.md).

## 2. Evidence grading used in this pilot

| Grade | Applied when | Source tiers used |
|---|---|---|
| `VERIFIED` | A source we actually read states the relation in prose or in a catalogue field | `A` museum catalogue record · `B` encyclopaedia text (tertiary) |
| `INFERRED` | The relation is a documented but reasoned step from what we read, or only a database statement supports it | `C` Wikidata statement (aggregator) |
| `DISPUTED` | Two read sources disagree | **none yet** — no candidate had two conflicting read sources |

`DISPUTED` is deliberately unused: the rule requires two cited, conflicting sources, and this phase
read one encyclopaedia entry per topic. Recording a dispute we have not read would be fabrication.

**Tier `B` is a stopgap.** Encyclopaedia text is enough to confirm that a fact is stated, not enough
to settle a scholarly question. Every `VERIFIED` relation resting on tier `B` is flagged
*upgrade to secondary literature* in the table.

## 3. Entities (20)

| # | ID | Name (en / zh) | Type | Source & record | Licence | Date / coordinates | Relations | Open questions |
|---|---|---|---|---|---|---|---|---|
| E01 | `concept:tea` | tea / 茶 | CONCEPT | Wikidata [Q6097](https://www.wikidata.org/wiki/Q6097) | CC0 1.0 | — | R02 R04 R06 R08 R14 R15 R16 R20 R25 | Item has **no `P31`**, only `P279`; the beverage vs the plant (*Camellia sinensis*, Q101815) are separate items and the plant has no atlas type |
| E02 | `concept:japanese-tea-ceremony` | Japanese tea ceremony / 日本茶道 | CONCEPT | Wikidata [Q202298](https://www.wikidata.org/wiki/Q202298) | CC0 1.0 | country of origin Japan (`P495`) | R05 R06 R22 R24 | `P495` unreferenced; ritual practice has no single origin date |
| E03 | `person:lu-yu` | Lu Yu / 陆羽 | PERSON | Wikidata [Q948270](https://www.wikidata.org/wiki/Q948270) | CC0 1.0 | 733–804 (year precision) | R01 R25 | Birthplace Tianmen (`P19`) unreferenced; birth year is a convention |
| E04 | `person:okakura-kakuzo` | Okakura Kakuzō / 岡倉天心 | PERSON | Wikidata [Q942995](https://www.wikidata.org/wiki/Q942995) | CC0 1.0 | 1863–1913 | R03 | Wikidata carries a 1862 birth variant — a `date_certainty: "disputed"` candidate |
| E05 | `person:robert-fortune` | Robert Fortune / 福钧 | PERSON | Wikidata [Q200666](https://www.wikidata.org/wiki/Q200666) | CC0 1.0 | 1812 or 1813–1880 | R16 R17 R18 | Conflicting birth years (1812/1813); the "tea smuggler" narrative needs a scholarly source before any claim |
| E06 | `work:classic-of-tea` | The Classic of Tea / 茶经 | WORK | Wikidata [Q259153](https://www.wikidata.org/wiki/Q259153) | CC0 1.0 | 760–762 (per Wikipedia; no `P577`) | R01 R02 | Composition dates from an encyclopaedia, not a critical edition; original manuscript lost |
| E07 | `work:book-of-tea` | The Book of Tea / — | WORK | Wikidata [Q7719311](https://www.wikidata.org/wiki/Q7719311) | CC0 1.0 | 1906 (`P577`) | R03 R04 R05 | No Chinese label on Wikidata; Chinese title must come from a published translation, not invention |
| E08 | `event:boston-tea-party` | Boston Tea Party / 波士頓茶葉事件 | EVENT | Wikidata [Q19024](https://www.wikidata.org/wiki/Q19024) | CC0 1.0 | 1773 (`P585`) · 42.3536, −71.0524 | R07 R08 | `P585` gives a year only; the date 16 Dec 1773 comes from Wikipedia |
| E09 | `event:macartney-embassy` | Macartney Embassy / 馬加爾尼使團 | EVENT | Wikidata [Q6722675](https://www.wikidata.org/wiki/Q6722675) | CC0 1.0 | 1793 | R09 | Wikidata has **one** statement (instance of diplomatic mission); everything else rests on the encyclopaedia entry |
| E10 | `place:jingdezhen` | Jingdezhen / 景德镇市 | PLACE | Wikidata [Q34405](https://www.wikidata.org/wiki/Q34405) | CC0 1.0 | 29.2942, 117.2036 | R13 | Porcelain capital, but **not** the source of the Yixing teapot in this pilot — do not conflate |
| E11 | `place:yunnan` | Yunnan / 云南省 | PLACE | Wikidata [Q43194](https://www.wikidata.org/wiki/Q43194) | CC0 1.0 | 25.0494, 102.7089 | R10 R15 | Tea-origin claims for Yunnan are popular and partly contested; no single origin |
| E12 | `place:assam` | Assam / 阿萨姆邦 | PLACE | Wikidata [Q1164](https://www.wikidata.org/wiki/Q1164) | CC0 1.0 | 26, 93 (coarse) | R12 R14 | Coordinates are state-level; the tea districts are a small part of the state |
| E13 | `place:guangzhou` | Guangzhou / 广州市 | PLACE | Wikidata [Q16572](https://www.wikidata.org/wiki/Q16572) | CC0 1.0 | 23.13, 113.26 | R11 | Canton trade history is central but not yet sourced |
| E14 | `place:boston` | Boston / 波士顿 | PLACE | Wikidata [Q100](https://www.wikidata.org/wiki/Q100) | CC0 1.0 | 42.3603, −71.0578 | R07 | — |
| E15 | `place:china` | China / 中國 | PLACE | Wikidata [Q29520](https://www.wikidata.org/wiki/Q29520) | CC0 1.0 | 35, 105 (region-level) | R09 R10 R11 R13 R19 | Wikidata describes this item as a **cultural region**; its place statements use `Q148` (PRC). Historical polities (Qing) are separate items — see model issue F5 |
| E16 | `place:india` | India / 印度 | PLACE | Wikidata [Q668](https://www.wikidata.org/wiki/Q668) | CC0 1.0 | 22.8, 83 | R12 R18 | Modern state used as a geographic frame; Assam's colonial-era tea industry predates it |
| E17 | `place:japan` | Japan / 日本 | PLACE | Wikidata [Q17](https://www.wikidata.org/wiki/Q17) | CC0 1.0 | 35, 136 (country-level) | R21 R23 | — |
| E18 | `object:met-42323` | Teapot in the Shape of a Plum Blossom / — | OBJECT | Met [42323](https://www.metmuseum.org/art/collection/search/42323) · acc. 1982.362a, b | CC0 1.0 (Open Access, `isPublicDomain: true`) | early 17th c. (1600–1633) | R19 R20 | Met gives `culture: "China"` and medium "Yixing ware"; **no maker, no findspot**; Chinese name must come from a catalogue |
| E19 | `object:met-62898` | Black Raku Tea Bowl / — | OBJECT | Met [62898](https://www.metmuseum.org/art/collection/search/62898) · acc. 17.118.74 | CC0 1.0 (Open Access) | early 17th c. (1600–1615) | R21 R22 | Met does not state Raku's use in chanoyu; that link is currently an inference |
| E20 | `object:met-62649` | Tea Bowl with Chrysanthemum Decoration / — | OBJECT | Met [62649](https://www.metmuseum.org/art/collection/search/62649) · acc. 93.1.94 | CC0 1.0 (Open Access) | 1650–1699 | R23 R24 | Kyoto ware attribution is the museum's; kiln and maker unknown |

**Source note.** All Wikidata records retrieved 2026-12-01 via
`action=wbgetentities`; all Met records via `/public/collection/v1/objects/{id}`. Wikidata labels
and descriptions are CC0; Met Open Access metadata is CC0. No image has been selected for publication
yet — image licensing is recorded separately in the probe report.

## 4. Relations (25)

`A` = museum catalogue field · `B` = encyclopaedia prose (tertiary) · `C` = Wikidata statement.

| # | ID | From → to | Type | Grade | Basis (tier) | Evidence note / open question |
|---|---|---|---|---|---|---|
| R01 | `rel:lu-yu-created-classic-of-tea` | lu-yu → classic-of-tea | `CREATED` | VERIFIED | [Wikipedia: Lu Yu](https://en.wikipedia.org/wiki/Lu_Yu) (B); Wikidata `P800`+`P50` (C) | "best known for his monumental book The Classic of Tea". Upgrade to a critical edition or scholarly biography |
| R02 | `rel:classic-of-tea-associated-tea` | classic-of-tea → tea | `ASSOCIATED_WITH` | VERIFIED | [Wikipedia: The Classic of Tea](https://en.wikipedia.org/wiki/The_Classic_of_Tea) (B) | "monograph on tea and tea culture"; earliest surviving editions are Ming |
| R03 | `rel:okakura-created-book-of-tea` | okakura-kakuzo → book-of-tea | `CREATED` | VERIFIED | [Wikipedia: Okakura Kakuzō](https://en.wikipedia.org/wiki/Okakura_Kakuz%C5%8D) (B) | "chiefly renowned for The Book of Tea … (1906)" |
| R04 | `rel:book-of-tea-associated-tea` | book-of-tea → tea | `ASSOCIATED_WITH` | VERIFIED | [Wikipedia: The Book of Tea](https://en.wikipedia.org/wiki/The_Book_of_Tea) (B) | essay linking chadō/teaism to Japanese aesthetics |
| R05 | `rel:book-of-tea-associated-chanoyu` | book-of-tea → japanese-tea-ceremony | `ASSOCIATED_WITH` | VERIFIED | Wikipedia: The Book of Tea + Japanese tea ceremony (B, two sources) | chadō/teaism is glossed as chanoyu in the second article |
| R06 | `rel:chanoyu-associated-tea` | japanese-tea-ceremony → tea | `ASSOCIATED_WITH` | VERIFIED | [Wikipedia: Japanese tea ceremony](https://en.wikipedia.org/wiki/Japanese_tea_ceremony) (B) | "focuses on the presentation and serving of matcha" |
| R07 | `rel:boston-tea-party-occurred-at-boston` | boston-tea-party → boston | `OCCURRED_AT` | VERIFIED | [Wikipedia: Boston Tea Party](https://en.wikipedia.org/wiki/Boston_Tea_Party) (B); Wikidata `P131` (C) | "took place on December 16, 1773 … in Boston". Place precision: wharf-level (`P625` 42.3536, −71.0524) |
| R08 | `rel:boston-tea-party-associated-tea` | boston-tea-party → tea | `ASSOCIATED_WITH` | INFERRED (high) | Wikidata: no `P921`; Wikipedia summary names the event but not the cargo (C) | Reasoning: the protest concerned tea duties and destroyed tea. Needs a read account of the cargo before publication |
| R09 | `rel:macartney-embassy-occurred-at-china` | macartney-embassy → china | `OCCURRED_AT` | VERIFIED | [Wikipedia: Macartney Embassy](https://en.wikipedia.org/wiki/Macartney_Embassy) (B) | "first British diplomatic mission to China, which took place in 1793". The mission also visited Beijing; a place entity for Beijing is still missing |
| R10 | `rel:yunnan-located-in-china` | yunnan → china | `LOCATED_IN` | VERIFIED | [Wikipedia: Yunnan](https://en.wikipedia.org/wiki/Yunnan) (B); Wikidata `P17`/`P131` (C) | "inland province in Southwestern China" |
| R11 | `rel:guangzhou-located-in-china` | guangzhou → china | `LOCATED_IN` | VERIFIED | [Wikipedia: Guangzhou](https://en.wikipedia.org/wiki/Guangzhou) (B) | "capital and largest city of Guangdong in southern China" |
| R12 | `rel:assam-located-in-india` | assam → india | `LOCATED_IN` | VERIFIED | [Wikipedia: Assam](https://en.wikipedia.org/wiki/Assam) (B) | "state in Northeast India" |
| R13 | `rel:jingdezhen-located-in-china` | jingdezhen → china | `LOCATED_IN` | INFERRED (high) | Wikidata `P17` → Q148 (C); Wikipedia gives Jiangxi, not China (B) | The step Jiangxi ⊂ China was not read in this phase. Fetch a Jiangxi source or accept the mapping explicitly |
| R14 | `rel:assam-associated-tea` | assam → tea | `ASSOCIATED_WITH` | VERIFIED | [Wikipedia: Assam tea](https://en.wikipedia.org/wiki/Assam_tea) (B) | "black tea named after Assam, India, the region of its production" |
| R15 | `rel:yunnan-associated-tea` | yunnan → tea | `ASSOCIATED_WITH` | INFERRED (medium) | [Wikipedia: Tea](https://en.wikipedia.org/wiki/Tea) (B) | The source places tea's origin in the borderlands of SW China, NE India and N Myanmar — **not** in Yunnan alone. Do not upgrade without a source on Yunnan |
| R16 | `rel:fortune-associated-tea` | robert-fortune → tea | `ASSOCIATED_WITH` | VERIFIED | [Wikipedia: Robert Fortune](https://en.wikipedia.org/wiki/Robert_Fortune) (B) | "played a role in the development of the tea industry in India" |
| R17 | `rel:fortune-travelled-to-china` | robert-fortune → china | `TRAVELLED_TO` | INFERRED (high) | Wikipedia: Robert Fortune (B) | The summary says he introduced plants "mainly from China" but never states a journey. Read a biography before publishing |
| R18 | `rel:fortune-associated-india` | robert-fortune → india | `ASSOCIATED_WITH` | VERIFIED | Wikipedia: Robert Fortune (B) | same sentence as R16 |
| R19 | `rel:met-42323-origin-china` | met-42323 → china | `BORN_IN` | VERIFIED | [Met 42323](https://www.metmuseum.org/art/collection/search/42323) `culture: "China"` (A) | Museum attribution, **not** a findspot; medium is Yixing ware (Jiangsu). `BORN_IN` is the schema's awkward name for object origin — see F3 |
| R20 | `rel:met-42323-associated-tea` | met-42323 → tea | `ASSOCIATED_WITH` | VERIFIED | Met 42323 title "Teapot", classification Ceramics (A) | The object is a teapot; the record does not describe its use. Do not extend to "used in a tea ceremony" |
| R21 | `rel:met-62898-origin-japan` | met-62898 → japan | `BORN_IN` | VERIFIED | [Met 62898](https://www.metmuseum.org/art/collection/search/62898) `culture: "Japan"` (A) | Culture field, not findspot |
| R22 | `rel:met-62898-associated-chanoyu` | met-62898 → japanese-tea-ceremony | `ASSOCIATED_WITH` | INFERRED (high) | Met 62898 title "Black Raku Tea Bowl", medium Raku ware (A) | No chanoyu statement in the record; the Raku–chanoyu link needs a decorative-arts source |
| R23 | `rel:met-62649-origin-japan` | met-62649 → japan | `BORN_IN` | VERIFIED | [Met 62649](https://www.metmuseum.org/art/collection/search/62649) `culture: "Japan"` (A) | Kyoto ware attribution per museum |
| R24 | `rel:met-62649-associated-chanoyu` | met-62649 → japanese-tea-ceremony | `ASSOCIATED_WITH` | INFERRED (high) | Met 62649 title "Tea Bowl", Kyoto ware (A) | As R22 |
| R25 | `rel:lu-yu-associated-tea` | lu-yu → tea | `ASSOCIATED_WITH` | VERIFIED | Wikipedia: Lu Yu (B) | "Chinese tea master"; relation is broad — R01 is the substantive claim |

### Grade distribution

| Grade | Count | Basis |
|---|---|---|
| `VERIFIED` | 19 | 4 museum-catalogue fields (A), 15 encyclopaedia sentences (B) |
| `INFERRED` | 6 | 1 database-only statement, 5 reasoned steps (C) |
| `DISPUTED` | 0 | no second conflicting read source |

Nineteen `VERIFIED` relations is **not** nineteen settled facts. Fifteen rest on a single
encyclopaedia article and are marked for upgrade in Phase 02B. The number is reported transparently
so that the gap between "stated" and "scholarly" is visible rather than hidden.

## 5. What this pilot could not establish

- **A scholarly (tier-1/2) source for any relation.** No monograph, article or catalogue raisonné was
  read. The next phase must cite at least one for every `VERIFIED` relation.
- **A genuine `DISPUTED` relation.** Candidates exist (tea's geographic origin; the Robert Fortune
  "smuggling" narrative; Catherine of Braganza and afternoon tea) but require two opposing sources.
- **Print/publication data** for *The Classic of Tea* — Wikidata has no `P577`; the 760–762 date is
  encyclopaedic.
- **Object provenance beyond the museum's `culture` field**: no maker, no findspot, no collection
  history for the three objects.
- **Media selections**: image licences were probed (see report) but no image is proposed for
  publication yet.

## 6. Data-model issues found

| # | Issue | Consequence | Suggested direction (for discussion, **not** a schema change now) |
|---|---|---|---|
| F1 | **No organisation type.** The East India Company is central to tea and cannot be typed | Key actor omitted from the pilot | Add `ORGANIZATION` in a future schema version, with its own id prefix |
| F2 | **No taxon type.** *Camellia sinensis* (Q101815) has no valid kind | The plant behind the commodity cannot be an entity | Decide: `ORGANISM`/`TAXON` type, or model as a `CONCEPT` |
| F3 | **Object origin has no good relation.** Only `BORN_IN` accepts `object → place` | Awkward semantics for "made in" | Add `ORIGINATES_IN` / `PRODUCED_IN`; keep `BORN_IN` for persons |
| F4 | **Concepts cannot originate.** "Tea originated in…" cannot be expressed (`BORN_IN` is person/object only) | Central origin claim is unrepresentable | Add `ORIGINATES_IN` for concepts/works, or a `has_origin` property |
| F5 | **Places are time-ambiguous.** Q29520 (cultural region) vs Q148 (PRC) vs Qing | A 1793 event and a 2026 gazetteer entry are conflated | Add optional temporal validity to place identity, or a `historical_polity` link |
| F6 | **`ASSOCIATED_WITH` is overloaded.** 12 of 25 relations use it | Weak semantics; graph becomes uninformative | Introduce specific types (`USED_FOR`, `PRODUCED_IN`, `PRACTISED_IN`, `SUBJECT_OF`) |
| F7 | **Evidence grade conflates claim strength with source tier.** 15 `VERIFIED` rest on tier B | Readers may read "verified" as "settled" | Add a `source_tier`/`verification_level` field, or document a tier requirement per grade |
| F8 | **`culture` ≠ `country`.** Met gives culture "China"/"Japan", not a place | Mapping culture to a place is lossy and can be wrong (Yixing ≠ Jingdezhen) | Add a `culture` field (free text + notes) distinct from `coordinates`/place relations |
| F9 | **No holding-institution field.** Repository exists only inside the Met payload | Cannot express "object is in New York" without inventing a relation | Add `repository`/`current_location` to `OBJECT` records, or an `ORGANIZATION` entity + `LOCATED_IN` |
| F10 | **No field for an object's own title in other languages** | Chinese gallery labels cannot be stored per object | `name_translations` already covers this; only needs sourced Chinese names, not schema change |

F1–F5 and F9 are the ones that actually blocked modelling in this pilot; F6–F8 are quality problems
that will grow with the dataset.

## 7. Recommendation

| Source | Role in the atlas | Verdict |
|---|---|---|
| **The Met Collection API v1.1** | Object records, dates, culture, rights, images | **Adopt.** Best rights clarity, per-object `isPublicDomain`, CC0 metadata, no key, documented 80 req/s |
| **Wikimedia Commons** | Historical images, maps, portraits | **Adopt with per-file review.** Store the five licence fields per file; never inherit |
| **Wikidata** | Identifiers, labels, cross-references, finding aid | **Adopt as identifier layer only.** Do not treat unreferenced statements as evidence; batch requests and cache |

Recommended next ingestions, in order: 10 more Met objects with full rights checks → Commons images
for the exhibition layer → a second, scholarly source per `VERIFIED` relation.

## 8. Ingestion plan (Phase 02B)

1. **Freeze the candidate set** at these 20 entities / 25 relations; do not expand until each one is
   source-complete.
2. For every relation, add one tier-1/2 citation; downgrade to `INFERRED` any relation that cannot
   get one.
3. Convert the tables into schema-1.0.0 records under `scripts/acquisition/staging/` (not
   `public/data`), with `editorial_status: "in-review"`.
4. Run `scripts/validation/validate_data.py` against the staging directory; fix every error.
5. Second-reader review of each evidence grade; then export as dataset `0.2.0` and rebuild.
6. Only after that, add a map or graph view — with the same evidence badges.

## 9. Reproduction

```bash
node scripts/acquisition/pilot-harvest.mjs   # entities, statements, Met objects
node scripts/acquisition/verify-facts.mjs    # Wikipedia summaries, Met terms, Commons file
```

Outputs in `scripts/acquisition/probes/2026-12-01/` (`pilot-harvest.json`, `verification.json`,
`samples/`). Re-running will re-resolve the same topics and overwrite the samples.
