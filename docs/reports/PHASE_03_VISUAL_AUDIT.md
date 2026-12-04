# Phase 03 visual audit

**Build**: production `dist`, 2026-12-04 · **Viewports**: 1440×900 and 390×844 · dark and light.

## What changed visually

- **Database**: source filter (`All sources`, Met, Cleveland, Rijksmuseum) added to the existing
  search/kind/region/topic/century controls; cards show accession + provider; the set/photo grouping
  from Phase 02C remains; placeholders are initials, not empty black boxes.
- **Explore**: real coverage panel (264 records, 12 regions, tagged/untagged counts) fills the right
  side of the hero; topic counts explain multi-tagging.
- **Connections**: published mode is “Pilot”, watermark “Museum-derived pilot”, filter chips only for
  entity/relation types present in the data; visible-only layout keeps labels legible; evidence panel
  shows grade, attestation, review and licence.
- **Global status**: footer reads `264 records · 376 connections · Machine-checked pilot · Human review
  pending`; no “No records published yet” or “intentionally empty”.

## Checks

| Check | Result |
|---|---|
| All 7 routes render with an h1 | yes |
| Console errors | 0 |
| Horizontal overflow at 1440 / 390 | none |
| Dark/light theme | applied via `data-theme`; Database light screenshot checked |
| Database source filter | present with 3 providers |
| Database record detail | image, accession, provider source, CC0/PD licence, related relations |
| Connections evidence | attestation, licence, T1 source, scope, automated reviewer |
| Mobile | Database filters wrap, detail stacks; Explore coverage panel stacks; Connections graph + List remain available |
| Images | no failed image requests after scroll; lazy images may still be pending at first paint |

## Honest limitations

- No global map or timeline yet; coordinates are still absent for 16 places, and no historical map
  geometry was invented.
- The graph still shows a collection-centred hub (three holding institutions), not a cross-cultural
  exchange network. No visual layout implies otherwise.
- The source filter is in Database only; Connections does not yet filter by provider.
- Museum/Timeline/Research remain “in preparation”; they show real counts but no new module.

## Screenshots (real build)

`docs/assets/phase-03/`:
`01-database-desktop.png`, `02-database-record.png`, `03-connections-published.png`,
`04-connections-evidence.png`, `05-explore.png`, `06-database-mobile.png`, `07-database-light.png`,
`08-home-desktop.png`, `09-home-mobile.png`, `10-explore-mobile.png`, `11-connections-mobile.png`.
