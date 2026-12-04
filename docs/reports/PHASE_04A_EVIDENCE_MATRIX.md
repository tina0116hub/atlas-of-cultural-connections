# Phase 04A evidence matrix

**Legend** — **Supported**: the opened source explicitly states the candidate relation.
**Partial**: the source supports an element but not the relation as typed, or the endpoints are generic.
**Unsupported**: no opened source states the relation.
**Rebutted**: no opened source contradicts the candidate; none were found.

All source locations refer to the pages in `data/research/phase-04a/source-register.json`.
Access date for all sources: 2026-12-04.

| ID | Candidate relation | Source | Exact location | Key quote / paraphrase | Support | Why this grade |
|---|---|---|---|---|---|---|
| A1 | Chinese silk textiles —`TRANSPORTED`→ Altai/Pazyryk | S1 Met, Central and North Asia 1000 B.C.–1 A.D. (T3) | Key Events, ca. 5th–4th c. B.C. | “These frozen burials preserve silk textiles from China...” | **Supported** | Movement from China to a findspot is stated; route/carrier not stated |
| A2 | Xuanzang —`TRAVELLED_TO`→ India | S3 Met, China 500–1000 A.D. (T3) | Key Events, 629–645 | “Famous pilgrim Xuanzang travels to India and Southeast Asia.” | **Supported** | Journey directly stated; itinerary not detailed |
| A3 | Shūbun —`TRAVELLED_TO`→ Korea | S5 Met, Japan 1400–1600 A.D. (T3) | Key Events, 1423 | “Tenshō Shūbun ... travels to Korea as part of a diplomatic mission...” | **Supported** | Journey and purpose directly stated |
| A4 | Southern Song/Yuan landscape —`INFLUENCED`→ Shūbun landscapes | S5 Met, Japan 1400–1600 A.D. (T3) | Key Events, 1423, second paragraph | “...are inspired by continental examples, specifically Southern Song and Yuan landscape paintings.” | **Supported** | Direction and target named; mechanism/comparison not analysed |
| A5 | Tea commodity —`TRANSPORTED`→ Dutch Republic | S8 Liu, *The Dutch East India Company's tea trade with China, 1757–1781* (T2) | Abstract, paragraph 1 | “...a direct shipping link was established between Canton and the Dutch Republic...” | **Supported** | Route/system stated; abstract only, no page-level cargo |
| A6 | Zen Buddhism —`PRACTISED_IN`→ Japan | S6 Met, Japan 1000–1400 A.D. (T3) | Overview, paragraph 3; Key Events 1191 | “...the meditative Zen school of Buddhism takes root in Japan, brought to the country in part by Chinese monks...” | **Supported** | Practice at country level; specific lineages absent |
| B1 | Buddhism —`PRACTISED_IN`→ Greco-Bactrian kingdom | S1 Met, Central and North Asia (T3) | Key Events, 3rd c. B.C. | “Buddhism is brought to the Greco-Bactrian kingdom by Indian traders.” | **Partial** | “Brought” does not establish practice; type overclaims |
| B2 | Greco-Roman/Persian/Indian texts —`TRANSLATED`→ Arabic translations | S2 Met, Iraq 500–1000 A.D. (T3) | Key Events, 813–833 | “...the translation of important texts into Arabic.” | **Partial** | Translation stated, but no named work, translator, or source language |
| B3 | Xuanzang —`TRANSLATED`→ Buddhist texts in Chinese | S3 Met, China 500–1000 A.D. (T3) | Key Events, 629–645 | “His translations of texts help spur the development of Buddhism in China.” | **Partial** | Translator named; target is a generic corpus; source language not stated |
| B4 | Tea drinking —`PRACTISED_IN`→ Japan | S3 Met, China 500–1000 A.D. (T3) | Key Events, 733–804 | “...drinking of tea as a leisure activity ... spreads to Japan in the early ninth.” | **Partial** | “Spreads” does not document a specific practice/site |
| B5 | Chinese export goods —`INFLUENCED`→ European visual arts | S4 Met, China 1600–1800 A.D. (T3) | Overview, paragraph 2 | “...profound effect on the visual arts of much of Europe, influencing architecture, textiles, and ceramics.” | **Partial** | Broad assertion, no named object/design/mechanism |
| C1 | Korean potters —transport/migration→ Japan | S5 Met, Japan 1400–1600 A.D. (T3) | Key Events, 1596 | “...Korean craftsmen are abducted and transported to Japan. Skillful Korean potters...” | **Unsupported as typed** | Source supports the event, but no allowed schema type; `TRAVELLED_TO` would misrepresent coercion |
| C2 | Cleveland Tea Caddy —`TRADED`→ Europe | S10 Cleveland object 1943.179 (T1) | JSON `description` | “Tea was likewise a highly valued commodity...” | **Unsupported** | Object metadata says value/consumption; no transaction or movement |
| C3 | Papermaking —`PRACTISED_IN`→ Samarkand | — none opened | — | — | **Unsupported** | No source found in this audit |
| C4 | Astrolabe —`INFLUENCED`→ treatise tradition | — none opened | — | — | **Unsupported** | Existing object `object:met-444408` proves an object, not transmission |

## Summary

| Class | Count | Source tiers |
|---|---:|---|
| A — supported candidate | 6 | T3 ×5; T2 ×1 |
| B — partial | 5 | T3 ×5 |
| C — rejected / unsupported | 4 | T1 ×1 (object only); no source ×2; T3 event but wrong type ×1 |

No candidate received a **Rebutted** grade: no opened source contradicts any candidate. This does not
mean the candidates are true; it means the sample did not contain a refutation.

## Critical reading

- The strongest **route** evidence (A5) is from an **abstract**, not from a page in the thesis.
- Five of six A candidates are **T3 museum chronologies**, not T2 peer-reviewed scholarship.
- A1/A4/A5/A6 are system- or tradition-level; none is a named object + named agent + dated
  transaction.
- B1/B4 show the main type risk: “introduced/spread” is weaker than “practised.”
- C1 shows the main schema risk: a well-supported forced migration cannot be represented.
