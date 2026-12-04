# Phase 03 source audit

Probes were run on **2026-12-04** from the project workspace. A source is “available” only if an
actual request returned a usable payload; “usable” additionally requires a licence that permits
reuse and a stable source page.

| Source | Probe | Result | Key | Used |
|---|---|---|---|---|
| The Metropolitan Museum of Art | v1.1 search / v1 object | 200 | no | existing 215-record core, preserved |
| **Cleveland Museum of Art** | `openaccess-api.clevelandart.org/api/artworks` | **200**, JSON, CC0 records | no | **yes — 30 objects** |
| **Rijksmuseum** | OAI-PMH `data.rijksmuseum.nl/oai` (`oai_dc`, set 261233) | **200**, 12 PD records | no | **yes — 12 objects** |
| Art Institute of Chicago | `api.artic.edu` | **403 Cloudflare “Just a moment”** | no | no — blocked, not bypassed |
| Smithsonian Open Access | `api.si.edu/openaccess` | **403 `API_KEY_MISSING`** | yes | no — no approved key |
| Europeana | `api.europeana.eu` | **401 `invalid_apikey`** | yes | no — no key |
| Wikimedia Commons | `commons.wikimedia.org/w/api.php` | 200 | no | no new images needed |
| Wikidata | `www.wikidata.org/w/api.php` | 200 | no | identifiers only, no facts |

## Cleveland Museum of Art

- Endpoint: `https://openaccess-api.clevelandart.org/api/artworks/?q=<query>&limit=6&cc0=1`.
- Fields used: `id`, `accession_number`, `title`, `creation_date*`, `culture`, `type`, `creators`,
  `tombstone`, `images.web.url`, `image_credit`, `creditline`, `url`, `share_license_status`.
- Licence: `share_license_status: "CC0"` checked per object; image URLs from
  `openaccess-cdn.clevelandart.org`; metadata and image recorded as CC0.
- Limitations: `culture` is a cultural/geographic label, not a place or origin. It is stored as
  `cultural_context` and an editorial region only; **no place or origin relation is created**.

## Rijksmuseum

- Endpoint: `https://data.rijksmuseum.nl/oai?verb=ListRecords&metadataPrefix=oai_dc&set=261233`.
- Fields used: `dc:identifier`, `dc:title`, `dc:coverage`, `dc:creator`, `dc:date`,
  `dc:description`, `dc:subject`, `dc:format`, `dc:type`, `dc:rights`, `dc:relation` (image).
- Licence: `dc:rights` must be the public-domain mark; all 12 selected records pass. Images are
  public-domain IIIF links.
- Limitations: the chosen set is porcelain recovered from a VOC ship; `coverage = Sint-Helena` is a
  recovery/coverage label, not a historical origin. It is stored as `cultural_context` + editorial
  region; no `ORIGINATES_IN` or `SOURCE_RECORDED_COUNTRY` relation is invented.

## Why AIC was not used

The Art Institute API was reachable in principle but returned a Cloudflare challenge (403) for every
request. No attempt was made to circumvent it. It is recorded as a blocked source, not a data source.

## Commons / Wikidata policy

Neither contributed a fact to this batch. Wikidata may identify an entity; it is T4 and cannot carry
a `VERIFIED` claim. Commons is unnecessary because both used sources provide a licence-checked image.

## Consequence

The first batch is **three-provider, T1, collection-derived**. It has no T2 cross-cultural relation.
The source audit does not claim otherwise.
