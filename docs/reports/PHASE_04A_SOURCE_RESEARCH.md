# Phase 04A source research

**Date** 2026-12-04 · **Scope** historical source verification only · **Data** unchanged
**Current dataset** 264 entities / 376 relations / 0 collections · schema 1.2.0 · atlas 0.5.0
**Status** machine-checked museum-derived pilot · human review pending

## 0. What this phase did

This was an actual source-opening exercise, not a database change. I opened 11 pages/documents,
recorded their titles, institutions, dates, URLs and exact locations, and tested 15 candidate
relations. Six are source-supported (A), five are partial (B), and four are rejected or unsupported
(C). Nothing was written to `public/data/`, no manifest changed, and no entity or relation was
created.

The result is a **research lead set**, not a publication set. Most A candidates rest on T3 museum
chronologies; only one rests on a T2 doctoral thesis, and only its abstract was opened. None has been
human-reviewed.

---

## 1. Sources actually opened

All access dates are **2026-12-04**. Full records are in
`data/research/phase-04a/source-register.json`.

| ID | Source | Institution / author | Date | Tier | Access | Used for |
|---|---|---|---|---|---|---|
| S1 | “Central and North Asia, 1000 B.C.–1 A.D.” | The Met, Heilbrunn Timeline (no byline) | Oct 2000 | T3 | opened, full | A1, B1 |
| S2 | “Iraq (Mesopotamia), 500–1000 A.D.” | The Met, Heilbrunn Timeline (no byline) | Oct 2001 | T3 | opened, full | B2 |
| S3 | “China, 500–1000 A.D.” | The Met, Heilbrunn Timeline (no byline) | Oct 2001 | T3 | opened, full | A2, B3, B4 |
| S4 | “China, 1600–1800 A.D.” | The Met, Heilbrunn Timeline (no byline) | Oct 2003 | T3 | opened, full | B5 |
| S5 | “Japan, 1400–1600 A.D.” | The Met, Heilbrunn Timeline (no byline) | Oct 2002 | T3 | opened, full | A3, A4, C1 |
| S6 | “Japan, 1000–1400 A.D.” | The Met, Heilbrunn Timeline (no byline) | Oct 2001 | T3 | opened, full | A6 |
| S7 | “Low Countries, 1600–1800 A.D.” | The Met, Heilbrunn Timeline (no byline) | Oct 2003 | T3 | opened, full | Context only |
| S8 | *The Dutch East India Company's tea trade with China, 1757–1781* | Liu, Y. / Leiden University | 2006 | T2 | abstract opened | A5 |
| S9 | *Sogdian Merchants' Interregional Trade Ventures: Exploring Khotan's Significance* | Nurulla-Khoja, Nargis T. / Zenodo | 2024-05-20 | T4 | abstract opened | B/C context only |
| S10 | *Tea Caddy*, accession 1943.179 | Cleveland Museum of Art | object 1741–42 | T1 | opened, full JSON | C2 |
| S11 | *theehandel* collection theme | Rijksmuseum | undated; objects ca. 1770 | T1 | opened | Context only |

The canonical Met URLs returned **HTTP 429 Vercel checkpoints**, so S1–S7 were opened on the
`82nd-and-fifth.metmuseum.org` Heilbrunn mirror. The mirror page itself gives the canonical Met
citation. This is a documented access limitation, not a different source.

### Attempted, not verified

- `https://www.metmuseum.org/toah/hd/silk/hd_silk.htm` — 429, no content used.
- `https://www.metmuseum.org/essays/trade-routes-between-europe-and-asia-during-antiquity` — 429,
  no content used.
- `https://en.unesco.org/silkroad/content/silkroad` — redirect/fetch failed, no content used.
- `https://whc.unesco.org/en/list/1442/` — 403 Cloudflare, no content used.

No UNESCO text is used anywhere below.

---

## 2. Theme A — The Silk Road and Eurasian cultural exchange

### What the opened sources actually say

**S1** (Central and North Asia, 1000 B.C.–1 A.D.):

- “These frozen burials preserve silk textiles from China, pile carpets from far to the west...”
  (Key Events, ca. 5th–4th century B.C.).
- “Buddhism is brought to the Greco-Bactrian kingdom by Indian traders.” (Key Events, 3rd century
  B.C.).
- “As a result, the Parthians of Iran dominate the Silk Road, along which an extensive trade in
  luxury goods flows between Rome and China.” (Key Events, 53 B.C.).

**S3** (China, 500–1000 A.D.):

- “Famous pilgrim Xuanzang travels to India and Southeast Asia. His translations of texts help spur
  the development of Buddhism in China.” (Key Events, 629–645).
- “Arab traders and diplomats introduce Islam to China.” (Key Events, ca. 651).
- “Merchants and visitors from West, South, Southeast, and East Asia arrive frequently, and Tang
  China functions as the epicenter of an international culture...” (Key Events, ca. 700).

**S5** (Japan, 1400–1600 A.D.):

- “Tenshō Shūbun ... travels to Korea as part of a diplomatic mission charged by the shōgun with
  acquiring a copy of the Korean version of the complete Buddhist canon (Tripitaka Koreana).”
  (Key Events, 1423).
- “Shūbun's atmospheric and expressionistic ink-monochrome landscapes ... are inspired by
  continental examples, specifically Southern Song and Yuan landscape paintings.” (Key Events, 1423).
- “During this period, Zen temples in Japan actively import Chinese literature, philosophy, artistic
  styles, and religious ideas.” (Key Events, 1423).
- “large numbers of Korean craftsmen are abducted and transported to Japan. Skillful Korean potters
  play a crucial role in establishing such new pottery types as Satsuma, Arita, and Hagi ware in
  Japan.” (Key Events, 1596).

### Candidate relations

| ID | Relation | Status | Evidence |
|---|---|---|---|
| A1 | Chinese silk textiles —`TRANSPORTED`→ Altai/Pazyryk | **A** | S1 directly places Chinese silk in Pazyryk burials; route/carrier unresolved |
| A2 | Xuanzang —`TRAVELLED_TO`→ India | **A** | S3 directly states the journey |
| A3 | Shūbun —`TRAVELLED_TO`→ Korea | **A** | S5 directly states the diplomatic mission |
| A4 | Southern Song/Yuan landscape —`INFLUENCED`→ Shūbun’s landscapes | **A** | S5 states “inspired by continental examples” |
| B1 | Buddhism —`PRACTISED_IN`→ Greco-Bactrian kingdom | **B** | S1 says “brought,” not practised; type overclaims |
| C1 | Korean potters —transport/migration→ Japan | **C** | Source supports forced transport, but no allowed relation type; `MIGRATED_TO` is not added |

**Reliable Silk Road cases:** A1, A2, A3, A4. A1 is the only one about object movement; A2/A3 are
people journeys; A4 is artistic influence. None is a named trade transaction.

**Unresolved:** no opened source names a merchant, cargo, contract, route stage or date of a specific
silk exchange. S9 (Sogdian traders) is a conference abstract; it names Khotan and Sogdian trade but is
T4 and was not used as A-grade evidence.

**Risk of oversimplification:** “the Silk Road” is a modern umbrella for multiple routes and periods.
S1 itself describes Parthian dominance and many independent oases, not a single road. A chain must not
turn “silk from China found at Pazyryk” into “merchants traded silk along a fixed route.”

---

## 3. Theme B — The spread of knowledge and technology

### What the opened sources actually say

**S2** (Iraq, 500–1000 A.D.):

- “Under Caliph al-Ma'mun, literature, theology, philosophy, mathematics, and the natural sciences
  flourish. The remarkable cultural activity of the period is further enriched by the encounter with
  Greco-Roman, Persian, and Indian traditions and the translation of important texts into Arabic.”
  (Key Events, 813–833).

**S3** (China, 500–1000 A.D.):

- Xuanzang’s “translations of texts help spur the development of Buddhism in China” (629–645).
- “the technique of woodblock printing is perfected. The earliest extant printed book is an
  illustrated scroll of the Diamond Sutra unearthed at Dunhuang.” (Key Events, ca. 868).
- Tea drinking “spreads to Japan in the early ninth” (733–804).

**S6** (Japan, 1000–1400 A.D.):

- “Beginning in the thirteenth century, the meditative Zen school of Buddhism takes root in Japan,
  brought to the country in part by Chinese monks fleeing the Mongol invasion.” (Overview).
- “The monk Eisai (1141–1215) returns to Japan from China and begins teaching Zen Buddhism.”
  (Key Events, 1191).

### Candidate relations

| ID | Relation | Status | Evidence |
|---|---|---|---|
| A6 | Zen Buddhism —`PRACTISED_IN`→ Japan | **A** | S6 says Zen “takes root” and was brought by Chinese monks; country-level only |
| B2 | Greco-Roman/Persian/Indian texts —`TRANSLATED`→ Arabic translations | **B** | S2 states translation activity but names no work, translator, or source language |
| B3 | Xuanzang —`TRANSLATED`→ Buddhist texts in Chinese | **B** | S3 names Xuanzang as translator but target is a generic corpus |
| C3 | Papermaking —`PRACTISED_IN`→ Samarkand | **C** | No opened source; evidence not found |
| C4 | Astrolabe —`INFLUENCED`→ treatise tradition | **C** | Existing astrolabe object proves an object, not transmission |

**Reliable knowledge cases:** A6 (Zen in Japan) is the strongest; B2/B3 are real but generic. There
is **no** source-supported papermaking route and **no** source-supported astrolabe influence in this
audit.

**Unresolved:** no colophon, edition, translation preface or manuscript catalogue was opened. The
Met chronology’s “translation of important texts” is a summary statement, not a bibliographic
citation. A real `TRANSLATED` record needs a named work and translator.

**Risk of oversimplification:** the “translation movement” was not a single directed pipeline from
“Greek” to “Arabic”; S2 itself lists Greco-Roman, Persian and Indian traditions together. A chain
that attributes all translation to one caliph or one route would misrepresent the source.

---

## 4. Theme C — The global movement of tea

### What the opened sources actually say

**S8** (Leiden thesis abstract):

- “This case study of the tea trade of the Dutch East India Company with China deals with its most
  profitable phase, when a direct shipping link was established between Canton and the Dutch
  Republic in the second half of the eighteenth century.” (Abstract, paragraph 1).

**S3** (China, 500–1000 A.D.):

- “the drinking of tea as a leisure activity becomes popular in the eighth century and spreads to
  Japan in the early ninth.” (Key Events, 733–804).

**S4** (China, 1600–1800 A.D.):

- “China is one of the wealthier and more populous nations in the world during this period, largely
  due to efficient production and trade in tea and luxury goods such as silk and porcelain.”
  (Overview).
- “The widespread export of Chinese goods has a profound effect on the visual arts of much of Europe,
  influencing architecture, textiles, and ceramics...” (Overview).

**S10** (Cleveland Tea Caddy, 1943.179):

- “Tea was likewise a highly valued commodity, and as such, silver caddies like this one were
  designed to display the social distinction of its owner.” (description field).

**S11** (Rijksmuseum *theehandel* theme):

- Object captions include “Het keuren van thee door de handelaren van de VOC” (the inspection of tea
  by VOC merchants), “Het wegen van een kist met thee van het VOC” (weighing a chest of tea), and
  “Het sorteren van de thee” (sorting tea), ca. 1770. These are captions/browse metadata, not an
  argument.

### Candidate relations

| ID | Relation | Status | Evidence |
|---|---|---|---|
| A5 | Tea commodity —`TRANSPORTED`→ Dutch Republic | **A** | S8 abstract states a direct Canton–Dutch Republic shipping link, 1757–1781; T2, abstract only |
| B4 | Tea drinking —`PRACTISED_IN`→ Japan | **B** | S3 says tea drinking “spreads to Japan,” not that a specific practice is documented |
| B5 | Chinese export goods —`INFLUENCED`→ European visual arts | **B** | S4 states broad influence, no specific object/design |
| C2 | Cleveland Tea Caddy —`TRADED`→ Europe | **C** | Object record supports value/consumption, not a transaction or movement |

**Reliable tea case:** A5 is the strongest, at the level of a trade system (VOC/Canton/Dutch Republic),
not a specific cask. B4/B5 are broad context. The tea caddy is not evidence of trade.

**Unresolved:** the thesis chapters were not opened, so no page-level cargo citation. The Rijksmuseum
page shows VOC tea handling in images but does not document a route. No source opened for tea in the
Americas, South Asia, or Southeast Asia.

**Risk of oversimplification:** “tea spread from China to Europe” collapses production, processing,
shipping, taxation, and consumption into one sentence. A5 concerns the VOC trade system; B4 concerns
a practice; C2 concerns an object. They are not interchangeable.

---

## 5. Classification result

| Class | Count | IDs |
|---|---:|---|
| **A — source-supported candidate** | **6** | A1, A2, A3, A4, A5, A6 |
| **B — requires further verification** | **5** | B1, B2, B3, B4, B5 |
| **C — rejected / evidence not found** | **4** | C1, C2, C3, C4 |
| **Total tested** | **15** | |

A candidates:

- A1 Pazyryk silk transport (T3)
- A2 Xuanzang’s journey (T3)
- A3 Shūbun’s journey to Korea (T3)
- A4 Shūbun’s continental influence (T3)
- A5 VOC tea shipping (T2, abstract)
- A6 Zen practice in Japan (T3)

**These are not publishable `VERIFIED` records yet.** A1/A2/A3/A4/A6 rely on a tertiary museum
chronology; A5 relies on an abstract. Human review and T2 corroboration are required. The A label
means “the opened source states the relation,” not “the relation is established beyond dispute.”

### Most worth human review next

1. **A5 VOC tea shipping (1757–1781)** — highest-value because it is T2 and directly about a route;
   next step is to open the thesis chapters/archives and locate a page-level cargo record.
2. **A4 Shūbun / Southern Song–Yuan influence** — direct statement of direction and target; next step
   is an art-historical article with specific comparisons.
3. **A2 Xuanzang’s journey** — direct and well-known; next step is a primary itinerary/colophon.
4. **A1 Pazyryk silk** — direct archaeological presence; next step is an excavation report with object
   identification.
5. **A6 Zen in Japan** — direct but country-level; next step is a monastery/lineage source.

---

## 6. What was not established

- No **`TRADED`** relation passed as A. A5 is transport, not a documented sale/transaction. C2 fails.
- No specific **`TRANSLATED`** relation passed as A. B2/B3 are generic corpora, not named works.
- No **`PRACTISED_IN`** relation is more than country/region scale. A6 is the strongest; B1/B4 are
  overclaims relative to their quotes.
- No papermaking or astrolabe transmission source was found.
- No source opened establishes a **named object** moving along a named route with a named agent.
- No source was opened in Chinese, Japanese, Persian or Arabic; all evidence is English-language
  museum summary or an English thesis abstract.

## 7. Schema observation (no change made)

C1 shows a real modelling gap: the source supports forced transport of Korean craftsmen, but
`TRAVELLED_TO` is semantically wrong and `MIGRATED_TO` is not in schema 1.2. The correct action is a
future schema proposal after a reviewed case, not adding a type now. No schema file was changed.

## 8. Conclusion

The opened sources support **six research leads**, not a cultural-exchange dataset. They show that
the atlas can document journeys, a broad influence, a craft presence, and a trade-system route. They
do **not** yet support a chain of named objects, merchants and transactions. The next phase should
open T2/T1 sources for A5, A4, A2 and A1, and should keep B/C out of `public/data`.
