# Phase 04B — Research page and candidate review

**Date:** 2026-12-04  
**Status:** research page implemented; 13 candidates reviewed for evidence preparation; **none published**
**Public data:** 264 entities / 376 relations / 0 collections · schema 1.2.0 · **unchanged**

---

## 1. Candidate review — 13 relations

Verdicts: **KEEP** (no change to the claim as worded), **REVISE** (claim/scope needs narrowing),
**HOLD** (do not promote until further evidence).

| ID | Claim | Type / direction | Time | Source | Verdict | Reason |
|---|---|---|---|---|---|---|
| P1 | Papermaking originated in China | `ORIGINATES_IN`; papermaking → China | broad, “centuries before Christ” | B/G p. 7 | **KEEP** | Source states the invention in China; broad date and synthesis status are in the scope note. |
| P2 | Papermaking present in Korean kingdom | `PRACTISED_IN`; concept → Korea | 7th c. | p. 8 | **REVISE** | Source says paper/“art” travelled there; manufacture is inferred from a general statement about Asian regimes. Narrow to “paper and papermaking present”; do not claim a workshop. |
| P3 | Papermaking present in Japan | `PRACTISED_IN`; concept → Japan | 7th c. | p. 8 | **REVISE** | Same issue as P2; Japanese fibre detail supports local production but not a site. |
| P4 | Papermaking practised around Samarkand | `PRACTISED_IN`; concept → Samarkand | around 650 CE | p. 8 | **KEEP** | Source says transfer occurred through commercial/cultural connections and Arab papermakers in Samarkand produced paper. Keep, but no route or Talas link. |
| P5 | Paper mill in Baghdad | `PRACTISED_IN`; concept → Baghdad | 794 CE | p. 9 | **KEEP** | Explicit first paper mill date; strongest paper relation. |
| P6 | Paper moved to North Africa | `TRANSPORTED`; paper → North Africa | 8th c. | p. 9 | **HOLD** | Source says merchants introduced paper; no named cargo, route or transaction. B stays B. |
| P7 | Papermaking in Iberia | `PRACTISED_IN`; concept → Iberia | early 13th c. | p. 9 | **HOLD** | “Paper age” is broader than a documented workshop; do not promote until a mill/site source. |
| P8 | Islamic papermaking influenced European papermaking | `INFLUENCED`; Islamic tradition → European tradition | 7th–11th c. | p. 9 | **REVISE** | Source says the European regime was “instigated” by North African infrastructure, but does not separate trade, craft mobility or learning. Narrow to “regime-level, source’s causal language”; no route. |
| P9 | Paper arrived in the Americas | `TRANSPORTED`; paper → Americas | 1490–1520 | pp. 9–10 | **REVISE** | Source is about rag paper with European colonizers; scope must exclude Indigenous amate and any claim about all paper. No cargo named. |
| T1 | Tea plant originated in southeast China | `ORIGINATES_IN`; species → China | “over 3000 years ago” | V&A opening | **KEEP** | Source directly states discovery/cultivation; broad date retained. |
| T2 | Tea bricks moved to Tibet/Nepal/Himalayas | `TRANSPORTED`; bricks → Himalayan region | from 7th c. | V&A tea-brick section | **REVISE** | Split the target into Tibet, Nepal and the Himalayan routes; “Himalayan region” is too coarse. No caravan named. |
| T3 | Tea exported to Europe by sea | `TRANSPORTED`; tea → Europe | first half 17th c. | V&A maritime section | **REVISE** | Direction China/Japan → Europe is supported, but no specific route/ship/cargo. Keep as commodity-level only. |
| T4 | Chinese ewer influenced English teapot | `INFLUENCED`; ewer → teapot | ewer 960–1127; teapot c. 1685 | V&A ewer section | **HOLD** | “Thought to have been inspired” is a hedge, not a demonstrated mechanism. Do not promote until an art-historical source. |

**Counts:** 4 KEEP · 6 REVISE · 3 HOLD.

### Specific checks requested

- **P4:** `PRACTISED_IN` is acceptable only for “papermaking practised/produced around Samarkand,”
  not for a direct China→Samarkand route. The source says the transfer came through commercial and
  cultural connections; it does not name the actors or the route. **KEEP with narrowed scope.**
- **P8:** `INFLUENCED` is too broad if it implies a specific route or a single mechanism. The source
  says the European paper regime was “instigated” by Muslim North Africa’s infrastructure. **REVISE**
  to a regime-level statement, not a transmission route.
- **P6/P7:** remain **B**; no promotion. P6 lacks a cargo, P7 uses “paper age,” not a documented mill.
- **T2:** the target should be split into Tibet, Nepal and Himalayan routes; the source names all
  three. Current single region is too coarse.
- **T3:** retain direction China/Japan → Europe by sea; do not turn the general export statement into
  a named route or ship.
- **T4:** retain “thought to have been inspired”; do not rewrite as a definite influence. **HOLD.**

No candidate JSON was edited: this is a review recommendation, not a rewrite of the evidence file.

---

## 2. Research page implementation

**Route:** `/research`  
**Entry:** lazy-loaded in `src/app/router.tsx`; old generic `ModulePage` research route replaced.

### Structure

- Full-bleed cinematic hero with a verified paper-manuscript image, editorial title
  “Research, before the story.” and status strip: **2 sources · 13 candidates · 0 human-reviewed**.
- In-page navigation: `01` paper, `02` tea, `Method & limits`.
- Shared introduction: materials movement ≠ documented route; public graph = collection facts.
- **Theme 01 — From Mulberry to Rag**
  - image: Great Mongol Shahnama text page (Cleveland 1943.658.a, CC0);
  - research questions;
  - actors/concepts/objects/places strip;
  - seven-node chronology with source-page labels;
  - geographic horizons;
  - four evidence cards, including the **Talas “outdated”** dispute;
  - limits and expandable source citation.
- **Theme 02 — Tea, Bricks and Porcelain**
  - images: Met Tea Caddy 59.30a,b and Teacup 2025.794.11 (both CC0);
  - questions, actors/objects/places strip;
  - five-node chronology;
  - four evidence cards; the pear-shape claim is explicitly labelled hedged;
  - limits and expandable V&A citation.
- **Method & limits**
  - 2 sources, 13 candidates, 0 human-reviewed, 0 in public graph;
  - four KEEP / six REVISE / three HOLD;
  - an explicit link to Connections with the warning that it contains collection facts only.

### Design

- Dark ink background, warm-white display serif, low-saturation gold and jade accents.
- Editorial asymmetry: giant theme titles, full-bleed image bands, side question panels,
  numbered vertical timeline, bordered evidence grid, source `<details>`.
- No white cards, no generic article list, no invented map lines.
- Mobile: hero, stacked themes, wrapping section nav, stacked actors/evidence, full-width actions.

---

## 3. Files modified / added

**Application**

- `src/pages/ResearchPage.tsx` — new page.
- `src/pages/ResearchPage.module.css` — new styles.
- `src/app/router.tsx` — `/research` lazy route.
- `src/app/modules.ts` — research module metadata updated.
- `scripts/dev/capture-screenshots.mjs` — Phase 04B preset and scroll support.

**Documentation**

- `docs/reports/PHASE_04B_REPORT.md` (this file).
- Existing Phase 04 research/source files retained; no public data changed.

**Screenshots**

- `docs/assets/phase-04/12-research-hero.png`
- `docs/assets/phase-04/13-research-paper.png`
- `docs/assets/phase-04/13b-research-paper-detail.png`
- `docs/assets/phase-04/14-research-tea.png`
- `docs/assets/phase-04/14b-research-tea-detail.png`
- `docs/assets/phase-04/15-research-mobile.png`
- `docs/assets/phase-04/16-research-mobile-paper.png`
- `docs/assets/phase-04/17-research-mobile-tea.png`
- `docs/assets/phase-04/18-home-desktop.png`

---

## 4. Sources and image licences

| Item | Source | Licence / credit |
|---|---|---|
| Paper text | Daniel Bellingradt and Agnes Gehbald, “Paper Regimes of the Publishing World,” *Globalgeschichte / Global History* 3.2 (2025): 1–28, DOI 10.13173/GG.3.2.001 | CC BY-SA 4.0; pp. 8–10 read |
| Tea text | V&A, “Teapot design through time,” last updated 3 Nov 2025 | V&A website terms; text quoted, not relicensed |
| Shahnama image | Cleveland Museum of Art, 1943.658.a | **CC0**; credit: Cleveland Museum of Art |
| Tea Caddy image | The Metropolitan Museum of Art, 59.30a,b | **CC0**; credit: The Met |
| Teacup image | The Metropolitan Museum of Art, 2025.794.11 | **CC0**; credit: The Met |

No V&A image was used. No map, route drawing or unverified object photograph was added.

---

## 5. Verification

- `npm run build` — passed (production build).
- `tsc -b` — passed.
- Python tests — **76/76 passed**.
- Data validator — **264 entities / 376 relations / 0 collections, 0 errors, 16 warnings**
  (pre-existing place-coordinate warnings).
- Browser audit of `/research` — h1 present, sections `paper`, `tea`, `method`, 2 source `<details>`,
  source links present, 0 console errors, no horizontal overflow at 1440/390.
- Images rendered in screenshots; remote museum images required explicit load waiting during capture.
- No public data, manifest, candidate staging JSON or schema was modified.

---

## 6. Honest limitations

- The page is a **research display**, not an exhibition of reviewed records.
- Only **two sources** were opened; no candidate is independently corroborated or human-reviewed.
- The 13 candidates remain outside the public graph; Exchange mode is not implemented.
- No coordinates or map: the page uses regions and chronology, not drawn routes.
- P2/P3, P8, P9, T2/T3 need revision; P6/P7/T4 are held.
- The Bellingradt/Gehbald article is a T2 synthesis and frequently cites Bloom/Hansen; those works
  were not opened here.
- The V&A article has no byline or bibliography; its design claim is hedged.
