# API Probe Report — 2026-12-01

**Phase 02A source feasibility test · "The Journey of Tea"**
Executed 2026-12-01, 20:43–21:00 CST (12:43–13:00 UTC) · Node.js v24.21.0 · no API keys

This report records what three public sources actually returned when called from Node.js, not what
their documentation claims. Raw responses are kept beside it in
`scripts/acquisition/probes/2026-12-01/`.

---

## 1. Method

- **Runtime:** Node.js 24.21.0, built-in `fetch`; no third-party HTTP library, no dependencies added.
- **Identification:** every request sent
  `User-Agent: ATLAS-OF-CULTURAL-CONNECTIONS/0.2 (…; contact: project maintainer)`.
- **Serial requests** with a fixed delay; `429` responses recorded with their `Retry-After`.
- **Scripts** (committed, re-runnable):
  - `scripts/acquisition/probe-sources.mjs` — endpoint, field and rate-limit probe
  - `scripts/acquisition/pilot-harvest.mjs` — resolves and fetches the pilot entities and Met objects
  - `scripts/acquisition/verify-facts.mjs` — tertiary-source verification and licence terms
- **Artifacts:** `probe-summary.json`, `pilot-harvest.json`, `verification.json`, and raw samples in
  `samples/`.

## 2. Results at a glance

| Source | Endpoint tested | Status | Latency | Payload | Verdict |
|---|---|---|---|---|---|
| Wikidata | `www.wikidata.org/w/api.php` (`wbsearchentities`) | 200 | 1.01 s | 4.6 kB | Works |
| Wikidata | `wbgetentities` (claims, labels, sitelinks) | 200 | 0.86 s | 92.1 kB | Works |
| Wikidata | `query.wikidata.org/sparql` | 200 | 0.96 s | 12.1 kB | Works |
| The Met | `/public/collection/v1/search` | **410** | 0.89 s | 438 B | **Retired 2026-10-01** |
| The Met | `/public/collection/v1.1/search` | 200 | 0.34 s | 652 B | Works |
| The Met | `/public/collection/v1/objects/{id}` | 200 | 0.39–1.39 s | 2.1–2.4 kB | Works |
| Commons | `commons.wikimedia.org/w/api.php` (`imageinfo`) | 200 | 0.85–1.28 s | 8.8–11.9 kB | Works |

Fourteen probes in total; every JSON payload parsed successfully. The only non-200 is the Met's
retired v1 search, which is a documented, deliberate removal rather than a failure of the source.

## 3. Wikidata

**Access.** No key, no registration. Both the Action API and the Query Service answered within one
second. CORS is open on the Query Service (`access-control-allow-origin: *`).

**Fields obtained** from `wbgetentities` (props `labels|descriptions|aliases|claims|sitelinks|info`):

| Field | Example (Q6097, tea) |
|---|---|
| id / URI | `Q6097` · `http://www.wikidata.org/entity/Q6097` |
| label (en / zh) | `tea` / `茶` |
| description (en) | "brewed drink made from tea leaves" |
| aliases | present (0 for this item) |
| statement count | 143 statements across 96 properties |
| sitelinks | 261 (261 Wikipedia/other project links) |
| revision metadata | `lastrevid`, `modified` |
| per-statement evidence | `references[]` with `P248` (stated in), `P854` (reference URL), `P143`, `P813` |

**Quality findings that matter for the atlas**

1. **Reference coverage is partial.** Across the 17 pilot entities, 117 relevant statements were
   harvested: **50 carry a reference (43%), 67 carry none (57%)**. An unreferenced Wikidata
   statement is an assertion by an aggregator, not evidence; it cannot support `VERIFIED`.
2. **`P31` (instance of) is not guaranteed.** The tea item (`Q6097`) has **no `P31` at all**, only
   `P279` (subclass of: infusion, hot beverage, stimulant foodstuff…). Any entity-typing rule that
   requires `P31` will silently drop core items.
3. **Entity disambiguation is real.** Searching "tea" returns a female given name first
   (`Q15885810`), then *Camellia sinensis* (`Q101815`), then the beverage (`Q6097`). Resolution must
   score label + description, never take the first hit.
4. **Place hierarchies are modern-state based.** Jingdezhen, Yunnan and Guangzhou point to
   `Q148` (People's Republic of China) via `P17`/`P131`, while a search for "China" resolves to
   `Q29520` (China as a cultural region). Historical polities (e.g. the Qing state in 1793) are
   separate items and are not what the containment statements reference.
5. **Some items are weak.** "Afternoon tea" resolved to `Q109588571` (described only as "meal",
   3 sitelinks, no English Wikipedia link) — usable only after manual review.

**Licence.** Wikidata structured data is **CC0 1.0** — reusable without attribution. This does *not*
extend to images: Wikidata `P18` images are hosted on Commons and carry their own licences.

## 4. The Metropolitan Museum of Art

**Access.** No key; public. The documented limit is **80 requests per second**
(`metmuseum.github.io`). No throttling was observed in 18 Met calls.

**The v1 search endpoint is gone.** `GET /public/collection/v1/search` returns **HTTP 410** with:

> `/public/collection/v1/search was retired on 2026-10-01. It was backed by Solr and returned every
> matching object ID in one response; use /public/collection/v1.1/search, which is Elastic-backed
> and paginated via offset and limit.`

**v1.1 behaviour, verified**

- `q=teapot&hasImages=true` → `total: 1023`, 100 IDs returned.
- `offset=100&limit=20` → a different page of 20 IDs. Pagination works as described.
- **`isPublicDomain=true` is ignored by the search endpoint**: the total stayed 1023 and the first
  IDs were identical. Rights must be checked on each object record.

**Fields obtained** from `/objects/{id}`:

| Field | Sample (object 42323) |
|---|---|
| objectID / accessionNumber | `42323` / `1982.362a, b` |
| title | "Teapot in the Shape of a Plum Blossom" |
| objectDate / begin / end | "early 17th century" / 1600 / 1633 |
| culture / country / region | "China" / `""` / `""` |
| medium / classification | "Stoneware (Yixing ware)" / "Ceramics" |
| department | "Asian Art" |
| repository | "Metropolitan Museum of Art, New York, NY" |
| isPublicDomain | `true` |
| creditLine | "Purchase, Ann Eden Woodward Foundation Gift, 1982" |
| rightsAndReproduction | `""` (empty) |
| objectURL | `https://www.metmuseum.org/art/collection/search/42323` |
| primaryImage / primaryImageSmall | present (JPEG) |
| metadataDate | `2026-10-09T04:58:20.95Z` |

**Quality findings**

1. **`country` is often empty**; the sampled objects carried `culture: "China"` / `"Japan"` but no
   `country`. Culture is an attribution of tradition, *not* a findspot or place of manufacture.
2. **`rightsAndReproduction` was empty for every sampled object** — it cannot be used as the rights
   signal. `isPublicDomain` is the flag that matters.
3. **Metadata is rich but not a full catalogue entry**: no explicit "used for tea" statement on a
   teapot, no maker for these three objects, and `classification` is empty on some records.

**Licence.** The Open Access datasets are released **CC0** ("waived all copyright … using the
Creative Commons Zero license"; "unrestricted commercial and noncommercial use"), and images are
CC0 **only for works whose `isPublicDomain` is `true`**. Metadata for in-copyright works is included
in the datasets, but their images are not open. The Open Access policy page returned **429** to the
automated request; the same terms on `metmuseum.github.io` returned 200 and are the basis of this
summary.

## 5. Wikimedia Commons

**Access.** No key. Files are served from `upload.wikimedia.org`; metadata from the MediaWiki API.

**Fields obtained** via `prop=imageinfo&iiprop=url|extmetadata|user|timestamp`:

| Field | Sample (`A tea clipper RMG BHC1291.tiff`) |
|---|---|
| title / description URL | `File:A tea clipper RMG BHC1291.tiff` / `https://commons.wikimedia.org/wiki/File:A_tea_clipper_RMG_BHC1291.tiff` |
| original file URL | `https://upload.wikimedia.org/wikipedia/commons/d/d9/A_tea_clipper_RMG_BHC1291.tiff` |
| uploader / timestamp | `Fæ` / `2017-09-13T16:14:59Z` |
| `LicenseShortName` | `Public domain` |
| `LicenseUrl` | `null` |
| `UsageTerms` | `Public domain` |
| `AttributionRequired` | `false` |
| `Artist` | `John Fraser` |
| `Credit` | `http://collections.rmg.co.uk/collections/objects/12782` |
| `DateTimeOriginal` | "Late 19th century – Early 20th century" |

**Licence variation is the headline.** Twelve files sampled from two queries produced **six
distinct licence strings**: `CC BY-SA 4.0`, `CC BY-SA 3.0`, `CC BY 4.0`, `CC BY 3.0`, `CC0`,
`Public domain`. `AttributionRequired` was `true` for the CC files and `false` for PD/CC0. Any
assumption of a platform-wide licence would be wrong.

**Quality findings**

1. **Category sampling is noisy.** `Category:Tea` returned recent, largely unrelated uploads
   (packaging photographs, a PNG of copies). Curated sub-categories or targeted search are required
   for editorial selection.
2. **Fields contain HTML.** `ObjectName` and `Artist` embed markup and Wikidata edit links; text must
   be stripped and normalised before storage.
3. **`Credit` is the provenance trail** and frequently points to the holding institution
   (Royal Museums Greenwich in the sample) — it must be preserved verbatim.

## 6. Rate limits observed

| Source | Documented | Observed |
|---|---|---|
| Wikidata Action API | Wikimedia request-rate guidance; `maxlag` convention | **HTTP 429** twice; `Retry-After: 4` and `Retry-After: 42`; still throttled at a 1.2 s serial delay after ~10 searches |
| Wikidata Query Service | 60 s query timeout | 200 in 0.96 s; no throttling observed at the volumes used |
| The Met | 80 requests/second | no throttling in 18 calls |
| Wikimedia Commons | Wikimedia guidance | no throttling in 14 calls |

**Operational consequences:** a serial crawl at one request per second is *not* sufficient for
Wikidata search. The harvester now backs off on 429, honours `Retry-After`, retries up to five
times, and records every event. Phase 02B should batch entity fetches (`wbgetentities` accepts up to
50 IDs per call) and cache responses, which cuts request counts by an order of magnitude.

## 7. Licence findings: three layers, three answers

| Layer | Wikidata | The Met | Wikimedia Commons |
|---|---|---|---|
| Structured metadata | CC0 1.0 | CC0 1.0 for Open Access records | page metadata is open, but the file licence governs the file |
| Descriptive text | CC0 1.0 (labels/descriptions) | CC0 1.0 | file description page text is CC BY-SA |
| Images | **not CC0** — Commons file licence applies | CC0 **only if** `isPublicDomain` is true | per file: CC0 / PD / CC BY / CC BY-SA, etc. |

Rules adopted for the atlas:

1. Never inherit a licence from the platform; store it per record.
2. For Met objects, check `isPublicDomain` on the object record; ignore the search parameter.
3. For Commons, read `LicenseShortName`, `LicenseUrl`, `AttributionRequired`, `Artist` and `Credit`
   per file and store all five.
4. Wikidata is an **identifier and finding-aid source**, not a source of images.
5. Verification text from Wikipedia is CC BY-SA 4.0: paraphrase and cite; never copy prose.

## 8. Reproduce

```bash
node scripts/acquisition/probe-sources.mjs        # ~14 requests, ~30 s
node scripts/acquisition/pilot-harvest.mjs        # resolves 17 entities + 3 Met objects
node scripts/acquisition/verify-facts.mjs         # Wikipedia summaries + Met terms
```

Each script writes to `scripts/acquisition/probes/2026-12-01/`; re-running overwrites the samples.
No credentials, cookies or personal data are involved.

## 9. Artifacts

| File | Contents |
|---|---|
| `probe-summary.json` | every probe: URL, status, latency, headers, extracted fields |
| `pilot-harvest.json` | 17 resolved entities with statements, references and labels; 41 Met candidates; 3 selected objects; throttling log |
| `verification.json` | Wikipedia summaries per entity, Met terms signals, Commons file record |
| `samples/*.json` | raw responses, one per request |
| `samples/met-page-github-api-docs.txt` | Met API terms incl. CC0 and 80 req/s limit |
