# PHASE 08 — SILK ROAD CULTURAL EXCHANGE NETWORK

**Date:** 2026-12-05  
**Live site:** https://tina0116hub.github.io/atlas-of-cultural-connections/  
**Repository:** https://github.com/tina0116hub/atlas-of-cultural-connections

---

## 1. Goal and actual completion

Phase 08 upgraded the Silk Road from a tag over museum textiles into a small, explicitly
source-based network with its own topic page. It did **not** attempt a complete history of
the Silk Road, and it did not turn a museum label into a route.

Completed:

- Added **9 published entities**: six places, two concepts and one person.
- Added **10 published relations**, all with T2 research-institution sources and explicit
  evidence notes.
- Added a dedicated `/silk-road` page with an editorial introduction, six key nodes, a
  documented-link section, dated nodes, eight object previews, a source list, method and
  six cross-module links.
- Connected Silk Road entries in Home and Explore to `/silk-road`.
- Added a Silk Road cross-link to Research.
- Kept all 264 existing entities and 376 existing relations. The final counts are
  **273 entities / 386 relations / 0 collections**.
- Bumped the atlas release from 0.5.0 to **0.6.0**; schema remains **1.2.0**.
- No schema change was required.
- No candidate relation and no human-review status was promoted.

The network is deliberately small. It demonstrates a defensible method rather than
pretending to cover every Silk Road place, object, language or period.

---

## 2. Added, modified and preserved data

| Item | Before | After |
|---|---:|---:|
| Entities | 264 | **273** (+9) |
| Relations | 376 | **386** (+10) |
| Collections | 0 | 0 |
| Schema | 1.2.0 | 1.2.0 |
| Atlas | 0.5.0 | **0.6.0** |

Added entity types:

- **PLACE** 6
- **CONCEPT** 2
- **PERSON** 1

No existing entity or relation was deleted or overwritten. The manifest counts and note
were updated; `docs/data/coverage.json` was regenerated. The change record is
`data/releases/phase-08-2026-12-05.json`.

---

## 3. New entities and representative cases

### Places

| Record | Role in this phase | Source |
|---|---|---|
| `place:changan` Chang’an | Han/Sui/Tang capital, Buddhist learning centre, starting point of Han missions | University of Washington, Silk Road Seattle (T2) |
| `place:dunhuang` Dunhuang | Oasis/caravan town, Mogao Caves and Buddhist art | Penn Museum, Expedition (T2) |
| `place:kashgar` Kashgar | Oasis/caravan centre at the Tarim Basin’s western end | Encyclopaedia Britannica (T3, orientation only) |
| `place:samarkand` Samarkand | Central Asian trade city and Sogdian merchant base | University of Washington, Silk Road Seattle (T2) |
| `place:merv` Merv | Achaemenid, Arab and Seljuq centre; Islamic learning | Encyclopaedia Britannica (T3, orientation only) |
| `place:baghdad` Baghdad | Abbasid capital and intellectual centre | Penn Museum, Expedition (T2) |

All six have `coordinates: null`. The sources did not provide a single verified point
that could responsibly be rendered as a map marker; no coordinates were invented.

### Concepts and person

- `concept:buddhism` — historical transmission into Central Asia and China, documented by
  Penn Museum; `concept_kind: belief`.
- `concept:sogdian-merchant-network` — Sogdian merchant settlements and letters connecting
  Samarkand with Dunhuang; source: UW Silk Road Seattle.
- `person:xuanzang` — Buddhist pilgrim and translator; his departure/return to Chang’an,
  stop at Dunhuang and journey to India are recorded separately.

Each entity has a named source record, source tier, retrieved date, licence for the
source record and an atlas text licence. No entity has an image: no unrelated image was
attached.

---

## 4. New relations

Ten relations were added; all are `VERIFIED`, `source-stated`, and supported by a T2
source record. None uses `TRADED`, `INFLUENCED`, `ORIGINATES_IN` or a route type without
direct evidence.

| Relation | Type | Evidence |
|---|---|---|
| Chang’an → China | LOCATED_IN | UW Silk Road Seattle |
| Dunhuang → China | LOCATED_IN | Penn Museum |
| Samarkand → Uzbekistan | LOCATED_IN | UW Silk Road Seattle |
| Samarkand ↔ Dunhuang | ASSOCIATED_WITH | UW: Sogdian colonies/letters, network not a single road |
| Chang’an ↔ Buddhism | ASSOCIATED_WITH | UW: Buddhist learning, pilgrims and translators |
| Dunhuang ↔ Buddhism | ASSOCIATED_WITH | Penn: Mogao Caves and continuous Buddhist art |
| Samarkand ↔ Sogdian merchant network | ASSOCIATED_WITH | UW: Sogdian merchant diaspora |
| Xuanzang → Chang’an | TRAVELLED_TO | UW: departure 629, return 645 |
| Xuanzang → Dunhuang | TRAVELLED_TO | Penn: stop on return |
| Xuanzang → India | TRAVELLED_TO | Penn: journey to the sources of Buddhist wisdom |

The Samarkand–Dunhuang link is intentionally `ASSOCIATED_WITH`, not `PART_OF` or a
route. It records a documented network and does not claim a single road geometry.

---

## 5. Principal sources

| Provider | Type/tier | Used for |
|---|---|---|
| University of Washington, Silk Road Seattle — Chang’an | Research institution, T2 | Chang’an, Buddhist learning, Xuanzang departure/return |
| University of Washington, Silk Road Seattle — Samarkand | Research institution, T2 | Samarkand, Sogdian network, Dunhuang letters |
| Penn Museum, *Expedition* — “The Silk Roads in History” | Museum research publication, T2 | Dunhuang/Mogao, Buddhism, Baghdad, Xuanzang |
| Encyclopaedia Britannica — Kashgar | Reference work, T3 | Orientation for Kashgar only |
| Encyclopaedia Britannica — Merv | Reference work, T3 | Orientation for Merv only |

Source URLs are stored on each record and rendered in the page. The two T3 records are
explicitly treated as orientation; no T3 source carries a `VERIFIED` relation.

---

## 6. Evidence and review status

- Evidence grade: **VERIFIED** for all ten new relations.
- Attestation: **source-stated** for all ten.
- Verification: `automated-qa:phase08-silk-road`, status `checked`.
- Human review: **0** new records or relations human-reviewed.
- The 13 Phase 04 paper/tea candidates remain in staging and unpublished.
- The new records are machine-checked, not human-reviewed. The report does not relabel
  automated QA as scholarly review.

Validator result: **0 errors, 25 warnings**. The warnings are:

- 22 place records without coordinates (16 existing plus the six new places);
- 2 Phase 08 T3-only orientation entities (`place:kashgar`, `place:merv`);
- 1 `ASSOCIATED_WITH_SPECIFIC` warning for the deliberate Samarkand–Dunhuang
  `ASSOCIATED_WITH` relation (it is not a `PART_OF` claim).

The test suite was updated to distinguish the Phase 08 relation set from the original
museum-only collection set. It still asserts that all non-Phase-08 relations remain
`CREATED`/`HELD_BY`/`SOURCE_RECORDED_COUNTRY`, that Phase 08 links have T2 sources, and
that only the two named orientation places may rest on T3 sources.

---

## 7. The `/silk-road` page

The page includes:

1. **Editorial introduction** — a network, not a fixed road; no line drawn between dots.
2. **Six key nodes** — each with role, region, date where sourced, link to Database and
   link to its source.
3. **Ten documented links** — relation label, evidence grade, description, evidence note
   and source.
4. **Dated nodes** — only the three nodes with source-supported dates.
5. **Eight object previews** — existing museum records tagged Silk Road; explicitly
   labelled as objects that do not prove a route.
6. **Sources and method** — T2/T3 distinctions and what “associated with” means.
7. **Six cross-links** — Database, Museum, Connections, Timeline, Research, Explore.

The page does not display a map or a route line. The nodes have no coordinates, and a
route geometry would be invented.

Interaction/visual checks:

- 6 nodes, 10 links, 8 object cards, 5 source cards, 6 cross-links rendered;
- 0 console errors;
- 0 failed requests;
- no horizontal overflow at 1440 px or 390 px;
- both Home and Explore Silk Road entries point to `/silk-road`.

---

## 8. Integration with the other modules

- **Explore / Home** — Silk Road topic points to the dedicated page, not only a Database
  filter.
- **Database** — all 38 records carrying `topic:silk-road` are filterable, including the
  six places, two concepts and Xuanzang.
- **Museum** — the existing 29 tagged object records remain available; the new page uses
  eight image-bearing objects as evidence previews, with credit and licence.
- **Timeline** — the three dated new nodes (Chang’an, Samarkand, Baghdad) enter the
  timeline; undated nodes remain in the explicit unknown treatment.
- **Connections** — the page links to the existing graph; it does not claim that the graph
  displays the Silk Road routes.
- **Research** — a new “Silk Road network” link leads back to the topic; the existing two
  themes and 13 staging candidates are unchanged.

No new route is added to the main navigation; the topic is reached through Home/Explore
and cross-links, preserving the six-module architecture.

---

## 9. Actual test results

| Check | Result |
|---|---|
| `tsc -b` | passed |
| `npm run build` | passed (2.77 s) |
| Python tests | **76 / 76 passed** |
| Data validator | **273 / 386 / 0, 0 errors, 25 warnings** |
| Public ↔ dist hashes | manifest, entities and relations identical |
| `dist/404.html` | generated |
| Silk Road page desktop | 6 nodes, 10 links, 8 objects, 5 sources, 6 cross-links |
| Silk Road page mobile 390 px | no horizontal overflow |
| Console / failed requests | 0 / 0 |
| Direct `/silk-road` local fallback | served through the SPA fallback |
| Seven existing routes | unchanged and still build |

The Python suite includes updated assertions for the Phase 08 relations and the two T3
orientation places. All 76 tests pass.

---

## 10. Git and deployment

**Deployment result**

- Commit: `7acf784` — “Phase 08: add sourced Silk Road network and topic page”
- Workflow run: `47402308678`
- Conclusion: **success** (build and deploy)
- Live topic URL:

```text
https://tina0116hub.github.io/atlas-of-cultural-connections/silk-road
```

Live verification after deployment: 6 key nodes, 10 documented links, 8 object previews,
5 source cards and 6 cross-module links rendered; 0 console errors, 0 failed requests, no
horizontal overflow at 1440 px or 390 px. Home and Explore both point to `/silk-road`.

The build and deploy jobs both succeeded; this report does not rely only on the local
build.

---

## 11. Remaining limitations

- **Only six key nodes.** This is a curated, source-bounded sample, not a complete
  gazetteer. Ctesiphon, Antioch, Constantinople and other important nodes are not added
  because the consulted sources did not support a specific record within this scope.
- **No route or map.** Coordinates are null; no route geometry is drawn. The page is a
  network index, not a reconstructed itinerary.
- **No new museum objects.** The page reuses the existing 29 tagged objects; eight are
  previewed. A richer object layer would require new object records with licences.
- **Kashgar and Merv are T3 orientation records.** Their entity records rest on reference
  works. They are marked as such; no T3-only relation is published as VERIFIED.
- **No `TRADED` or `INFLUENCED` relation.** The sources did not provide a specific object
  transaction or a defensible causal claim, so none was manufactured.
- **No human review.** All new records remain machine-checked.
- **22 places lack coordinates.** This is a pre-existing gap plus the six new nodes.
- **The 13 candidates remain staging.** No exchange edge was added to Connections.

---

## 12. Minimum work remaining for tomorrow

1. Freeze this version; no further data expansion.
2. Final visual check of `/silk-road` and the seven existing pages.
3. Build the required A4 course poster from the report and screenshots.
4. Prepare the overall project explanation and research logic (problem → sources →
   evidence grades → network → limits).
5. Prepare the presentation and defence, including why the site refuses to draw
   unsupported routes.
6. Do not start Phase 09 or add new features before submission.
