# Phase 04 source review — paper and tea

**Date** 2026-12-04 · **Status** candidate research only · **Public data unchanged**
**Actual sources opened: 2** · **Candidate relations: 13** (11 A / 2 B)

## 1. Source A — Bellingradt & Gehbald (2025)

**Citation.** Daniel Bellingradt and Agnes Gehbald, “Paper Regimes of the Publishing World: A Bird’s
Eye View on the Materiality of Global Book History,” *Globalgeschichte / Global History* 3, no. 2
(2025): 1–28. DOI `10.13173/GG.3.2.001`. Open Access CC BY-SA 4.0.

**Access.** The PDF was downloaded from the University of Bern URL and opened locally. `pypdf` extracted
all 28 pages; **PDF pp. 8–10 were read in full**. The PDF page numbers match the printed page numbers
(“Paper Regimes … 8”, etc.). The article is a **T2 peer-reviewed synthesis**, not a primary edition.

### What pp. 8–10 actually state

| Page | Claim | Short quote / paraphrase |
|---|---|---|
| p. 8 | Paper/papermaking in Korea and Japan by the 7th century | “By the seventh century CE, paper and the art of paper making had traveled to the Korean kingdom and Japan.” |
| p. 8 | Asian paper regimes established via manufacturing | “These early paper shifts were made possible in large part by ... merchants, ... Buddhist monks, and ... migrants.” |
| p. 8 | Arab world by the 8th century; transfer primarily via Samarkand | “the introduction of paper as a product as well as the craft of its manufacture to this region (primarily via Samarkand)” |
| p. 8 | The captive/Talas version is called outdated | “In an outdated version of this story, Muslim Arab armies conquered Central Asia in the eighth century and captured the technology in Samarkand.” |
| p. 8 | Transfer via commercial/cultural connections around 650 | “the transfer of … papermaking occurred via commercial and cultural connections in the Central Asian region around Samarkand beginning around 650 CE.” |
| p. 8 | Paper likely travelled trade routes with silk | “It is highly likely that the artifact paper travelled the same trade routes ... from East to West.” |
| p. 9 | First Baghdad paper mill, 794 | “the first paper mill in Baghdad (founded in 794 CE)” |
| p. 9 | Paper introduced to Africa by merchants, 8th c. | “The extensive trading activities of Muslim Arab merchants played a pivotal role in introducing paper to the African continent during the eighth century.” |
| p. 9 | Arab paper entered Europe via trade by 11th c.; paper age in Iberia/Italy early 13th | “Arab-style paper was introduced to Europe via trade contacts as early as the 11th century”; “A European ‘paper age’ began in the early 13th century in the Iberian Peninsula and Italy.” |
| p. 9 | European paper regime instigated by Muslim North Africa | “The advent of the European paper regime was instigated by Muslim North Africa’s established infrastructure of paper production…” |
| p. 10 | Rag paper arrived in the Americas with colonizers | “Paper made of rags arrived ... in the Americas ... with the European colonizers.” |

### What it does not support

- No named object, cargo, merchant, workshop, contract or route.
- No claim that captured Chinese papermakers founded Samarkand papermaking; the authors call that
  version **outdated**.
- No claim that papermaking was manufactured in every place where paper was used.
- No claim that the Americas had no paper before 1492: the same page distinguishes **amate** bark paper
  from European rag paper. The candidate R9 is only about the imported rag-paper regime.

### Limitations

- The article is a synthesis; its footnotes point to Bloom (2000, 2001) and Hansen (2012), not to
  newly opened archives.
- Regional/century-level statements; no page-level primary citation in the passages used.
- The “outdated” judgment about Talas is the authors’ historiographical claim, not a newly published
  primary-source refutation.

## 2. Source B — V&A, “Teapot design through time”

**Citation.** Victoria and Albert Museum, “Teapot design through time,” V&A Stories, last updated
**3 November 2025**, https://www.vam.ac.uk/articles/teapots-through-time/. No byline.

**Access.** Full page opened. It is a **T2 museum curatorial essay** (illustrated, no footnotes).

### What it actually states

- “The tea plant (Camelia Sinensis) was first discovered and cultivated in southeast China over 3000
  years ago.”
- “From the 7th century, fermented black tea leaves were compressed into bricks to be transported
  thousands of miles from China over difficult terrain to Tibet, Nepal and across the Himalayas.”
- “A vast network of caravan paths known as the ‘tea horse road’ developed...”
- “Europeans first encountered tea ... in the first half of the 17th century...”
- “The Portuguese, Dutch and British were the first to export tea out of China and Japan by sea...”
- “The Dutch and British East India Companies ultimately became the dominant trading powers...”
- “As porcelain arrived in increasing quantities from China and Japan, European silversmiths were
  inspired by a greater repertoire of shapes and forms.”
- “This type of oblong pear shape is thought to have been inspired from the form of Chinese ewers...”

### What it does not support

- A specific V&A object’s individual trade route, owner or provenance.
- A named ship, cargo, invoice or merchant.
- The exact origin date of tea or a single diffusion route.
- That every European teapot is Chinese-derived; the pear-shape claim is explicitly hedged
  (“thought to have been inspired”).

### Limitations

- Curatorial overview, no author byline or bibliography.
- Broad claims such as “over 3000 years ago” are not precise dates.
- V&A website terms; images are not open-licensed here.

## 3. Independence and attestation

- The two sources are independent institutions and different commodities: Bellingradt/Gehbald for
  paper, V&A for tea.
- **No paper claim is independently corroborated** by a second source in this audit. All paper
  relations are `source-stated`.
- **No tea claim is independently corroborated** by a second source in this audit. All tea relations
  are `source-stated`.
- The Bellingradt/Gehbald article cites Bloom/Hansen; those citations were not opened in this phase, so
  they cannot be counted as independent sources.
- No relation is marked `independently-corroborated`.

## 4. Talas / 751 controversy

The new source is more directly relevant than the earlier Bloom chapter:

> “In an outdated version of this story, Muslim Arab armies conquered Central Asia in the eighth
> century and captured the technology in Samarkand.” (p. 8)

The authors then place the transfer **around Samarkand from about 650 CE via commercial and cultural
connections**. This is a source-stated rejection of the captive-craftsmen narrative, not proof of a
specific alternative route. No `TRANSPORTED` or Talas relation is created. See
`data/staging/phase-04/controversies.json`.

## 5. Editorial decision

The two sources are sufficient to build **source-stated candidates**, not `VERIFIED` records. The
11 A candidates should be read as “the opened source directly states this relation,” not as
independently confirmed history. Human review remains pending.
