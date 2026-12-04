# Source audit — Phase 03

Probes were run on **2026-12-03** from the project workspace, with `User-Agent: ATLAS-OF-CULTURAL-CONNECTIONS/0.5`.
A source is listed as used only if it was actually fetched and parsed during this phase.

| # | Source | Endpoint probed | Result | Key required | Used in dataset |
|---|---|---|---|---|---|
| S1 | The Metropolitan Museum of Art | `collectionapi.metmuseum.org/public/collection/v1.1/search` and `/v1/objects/{id}` | **200**; search 1.3 s, object 0.3 s; 108 → 184 objects over several sessions | no | **yes** — the only T1 source |
| S2 | Wikimedia Commons | `commons.wikimedia.org/w/api.php` (`imageinfo`, `extmetadata`) | **200**; file lookup works | no | no images taken |
| S3 | Wikidata | `www.wikidata.org/w/api.php` (`wbgetentities`) | **200**; labels and claims returned | no | identifiers only, no facts |
| S4 | Rijksmuseum OAI-PMH | `data.rijksmuseum.nl/oai?verb=Identify` | **200**; OAI-PMH envelope returned | no | no |
| S5 | Smithsonian Open Access | `api.si.edu/openaccess/api/v1.0/search` | **403** `API_KEY_MISSING` | **yes** | **no** — no approved key |
| S6 | Europeana | `api.europeana.eu/record/v2/search.json` | **401** `invalid_apikey` | **yes** | **no** — no key |

## S1 — The Metropolitan Museum of Art (used)

- **Access**: no key, no account, documented rate limit 80 req/s.
- **Endpoint note**: the v1 search endpoint is retired (HTTP 410). The pipeline uses `/v1.1/search`
  with `geoLocation`, `q`, `hasImages` and `isPublicDomain`; object records still use `/v1/objects/{id}`.
- **Fields used**: `objectID`, `accessionNumber`, `title`, `objectName`, `classification`, `medium`,
  `culture`, `country`, `objectDate`, `objectBeginDate`, `objectEndDate`, `artistDisplayName`,
  `artistDisplayBio`, `artistNationality`, `artistBeginDate`, `artistEndDate`, `artistULAN_URL`,
  `artistWikidata_URL`, `objectWikidata_URL`, `primaryImage`, `primaryImageSmall`, `isPublicDomain`,
  `repository`, `creditLine`, `objectURL`.
- **Limits observed**: search `isPublicDomain=true` is not reliable — the acquisition script checks
  `isPublicDomain` on every object and rejected 180 of 364 downloaded records for that or other
  missing data. Rapid sequential requests returned **403**; the script now pauses 350 ms between
  searches, 120 ms between objects, and retries 403/429 with 5 s/10 s/15 s backoff.
- **Metadata licence**: Open Access records are CC0; the pipeline records CC0 on every source record.
- **Image licence**: checked **per object** via `isPublicDomain`; only public-domain objects were kept
  (184 images). The record's own text licence is separate (CC BY 4.0).
- **Entity relevance**: OBJECT, WORK, PERSON, PLACE, ORGANIZATION; topics Silk Road, Tea, Knowledge,
  Maritime, Art, Religions, People, Words.

## S2 — Wikimedia Commons (probed, not used)

The API is reachable and returns `extmetadata` per file. It was **not** used for images in this
phase: the Met already supplies a licence-checked image for every selected object, and adding
Commons images would duplicate that work with a second licence review. The planned use (historical
maps, portraits, site photographs) is documented in `DATA_SOURCE_REGISTER.md`; any future import
must store `LicenseShortName`, `LicenseUrl`, `Artist` and `Credit` per file.

## S3 — Wikidata (probed, identifiers only)

Reachable; `wbgetentities` returns labels and claims. It is a **T4** source for this atlas. No
Wikidata statement was promoted to `VERIFIED`, and no entity was created from Wikidata alone. The
import preserved `objectWikidata_URL`, `artistWikidata_URL` and ULAN URLs as external identifiers
when the Met record supplied them.

## S4 — Rijksmuseum OAI-PMH (probed, not used)

`Identify` returned a valid OAI-PMH response, so the endpoint is usable without a key. It was not
harvested because the Met pilot already covers the object/creator/holder relation set, and parsing
Rijksmuseum's metadata formats is a separate integration. Recorded as a next-phase candidate.

## S5 / S6 — Smithsonian and Europeana (blocked)

Both require an API key. The project has no approved key and must not write one into public files.
They are excluded, not bypassed. No public CC0 bulk download from Smithsonian was attempted in this
phase.

## What this means for the dataset

The published pilot is **single-source**: every entity and relation is backed by a Met object
record (T1). That satisfies the tier rule but is a known limitation — independent cross-verification
(T2 scholarship) has not been performed. The report lists this as the main gap.
