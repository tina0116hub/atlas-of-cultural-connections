# Acquisition scripts

Two kinds of work live here: **probes** that test whether a source is usable, and (from Phase 02B)
**harvesters** that pull records into a staging area.

## Implemented (Phase 02A)

| Script | Purpose | Writes |
|---|---|---|
| `probe-sources.mjs` | Tests Wikidata, the Met and Commons end to end: status, latency, field coverage, licence signals, rate limits | `probes/<date>/samples/`, `probe-summary.json` |
| `pilot-harvest.mjs` | Resolves the tea pilot's entities by live search, fetches statements with references, selects public-domain Met objects | `probes/<date>/pilot-harvest.json` |
| `verify-facts.mjs` | Confirms key statements in readable prose (Wikipedia summaries), reads the Met's API terms, records a Commons file's licence fields | `probes/<date>/verification.json` |

```bash
node scripts/acquisition/probe-sources.mjs
node scripts/acquisition/pilot-harvest.mjs
node scripts/acquisition/verify-facts.mjs
```

Requires Node.js ≥ 20.19 (built-in `fetch`); **no dependencies and no API keys**.

## Evidence kept from a run

`probes/2026-12-01/` holds the raw responses behind
[`docs/data-sources/API_PROBE_REPORT_2026-12.md`](../../docs/data-sources/API_PROBE_REPORT_2026-12.md).
Samples are small (≈366 kB in total) and are committed on purpose: a claim about an API should be
re-checkable after the fact.

## Rules (all scripts)

- **Identify yourself.** Every request sends a descriptive `User-Agent` with a contact line.
- **Serial, backed off, cached.** No parallel crawls. Honour `429`/`Retry-After` (Wikidata returned
  4 s and 42 s in testing); batch entity lookups (up to 50 IDs per `wbgetentities` call).
- **Resolve, never recall.** Entity IDs come from a live search whose label and description were
  reviewed — not from memory. An early attempt to recall the Boston Tea Party's QID returned
  *Saint Helena*.
- **Store provenance verbatim.** Provider, provider record id, URL, retrieval date, licence as read,
  attribution, processing note. Unknown rights are stored as `UNKNOWN`, not guessed.
- **Never write to `public/data`.** Harvest output goes to `probes/` or, from Phase 02B,
  `scripts/acquisition/staging/`, and must pass `scripts/validation/validate_data.py` before export.
- **No secrets.** No key, token or account is used anywhere in this directory.

## Phase 02B (planned)

```
scripts/acquisition/
├── staging/            # candidate records in schema 1.0.0, git-ignored until reviewed
├── met/                # per-object harvest + rights check
├── commons/            # curated image selection with per-file licence capture
└── wikidata/           # batched identifier and label resolution
```

Harvesters will write staging records, not published data; export remains a separate, validated step.
