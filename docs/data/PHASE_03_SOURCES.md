# Phase 03 source list

| Source | Access | Key | Licence | Used | Records |
|---|---|---|---|---|---|
| The Metropolitan Museum of Art | v1.1 API | no | CC0 metadata/image per object | existing core | 215 entities |
| Cleveland Museum of Art | Open Access API | no | CC0 per object | **new batch** | 30 objects |
| Rijksmuseum | OAI-PMH, `oai_dc` set 261233 | no | public-domain mark | **new batch** | 12 objects |
| Art Institute of Chicago | API | no | — | **blocked** (Cloudflare 403) | 0 |
| Smithsonian Open Access | API | **yes** | — | not used (no key) | 0 |
| Europeana | API | **yes** | — | not used (no key) | 0 |
| Wikimedia Commons | MediaWiki API | no | per file | not used this batch | 0 |
| Wikidata | API | no | CC0 | identifiers only, no facts | 0 |

Raw responses: `data/raw/phase-03/cleveland/` (JSON per query), `data/raw/phase-03/rijks/listrecords-261233.xml`, selected lists, and `acquisition-log.json`.

Staging: `data/staging/phase-03/`. Promotion: `data/releases/phase-03-multisource-2026-12-04.json`.

The 49 new records are source-attested but **not human-reviewed**. The batch contains no
trade/translation/influence relations.
