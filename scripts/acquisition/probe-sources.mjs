#!/usr/bin/env node
/**
 * Phase 02A — real-source feasibility probe.
 *
 * Makes live requests to three public, key-free sources and records exactly what
 * came back: status, latency, rate-limit signals, the fields we need, and the
 * licence signals attached to each record.
 *
 *   Wikidata           https://query.wikidata.org/  + www.wikidata.org/w/api.php
 *   The Met Collection  https://collectionapi.metmuseum.org/
 *   Wikimedia Commons   https://commons.wikimedia.org/w/api.php
 *
 * Usage:  node scripts/acquisition/probe-sources.mjs [--out <dir>]
 *
 * Writes one raw JSON sample per request plus `probe-summary.json`, and prints a
 * table. No API key is used or required. Requests are serial with a short delay.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const USER_AGENT =
  'ATLAS-OF-CULTURAL-CONNECTIONS/0.2 (Phase 02A source feasibility study; Node.js; contact: project maintainer)';
const DEFAULT_OUT = path.join('scripts', 'acquisition', 'probes', '2026-12-01');
const DELAY_MS = 900;

const outIndex = process.argv.indexOf('--out');
const outDir = outIndex !== -1 ? process.argv[outIndex + 1] : DEFAULT_OUT;

const summary = {
  generated_at: new Date().toISOString(),
  user_agent: USER_AGENT,
  node_version: process.version,
  probes: [],
  rate_limit_observation: null,
  notes: [],
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function headerSubset(headers) {
  const interesting = [
    'content-type',
    'server',
    'x-cache',
    'x-cache-status',
    'age',
    'x-ratelimit-limit',
    'x-ratelimit-remaining',
    'x-ratelimit-reset',
    'ratelimit-limit',
    'ratelimit-remaining',
    'retry-after',
    'x-served-by',
    'x-timer',
    'access-control-allow-origin',
  ];
  const result = {};
  for (const key of interesting) {
    const value = headers.get(key);
    if (value !== null) result[key] = value;
  }
  return result;
}

function stripHtml(value) {
  return String(value ?? '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

async function probe(id, source, url, options = {}) {
  const started = Date.now();
  const record = {
    id,
    source,
    url,
    method: 'GET',
    started_at: new Date().toISOString(),
  };

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    });
    const body = await response.text();
    record.status = response.status;
    record.ok = response.ok;
    record.duration_ms = Date.now() - started;
    record.bytes = Buffer.byteLength(body);
    record.headers = headerSubset(response.headers);

    let json = null;
    try {
      json = JSON.parse(body);
      record.json_parsed = true;
    } catch {
      record.json_parsed = false;
    }

    const sampleName = `${String(id).replace(/[^a-z0-9_-]+/gi, '-')}.json`;
    await writeFile(path.join(outDir, 'samples', sampleName), body, 'utf8');
    record.saved_sample = path.posix.join('samples', sampleName);

    if (options.extract && json) {
      try {
        record.extract = options.extract(json, response);
      } catch (error) {
        record.extract_error = String(error);
      }
    }
    if (options.onResponse) {
      await options.onResponse(json, response, record);
    }
  } catch (error) {
    record.status = null;
    record.ok = false;
    record.duration_ms = Date.now() - started;
    record.error = error.name + ': ' + error.message;
    if (error.cause) record.error_cause = String(error.cause);
  }

  summary.probes.push(record);
  const status = record.status ?? 'ERR';
  console.log(
    `${String(id).padEnd(22)} ${String(status).padEnd(4)} ${String(record.duration_ms ?? '-').padStart(5)}ms ${String(record.bytes ?? '-').padStart(7)}B  ${source}`,
  );
  await sleep(DELAY_MS);
  return record;
}

// ---------------------------------------------------------------------------
// Raw sample directory
// ---------------------------------------------------------------------------

await mkdir(path.join(outDir, 'samples'), { recursive: true });

// ---------------------------------------------------------------------------
// Wikidata
// ---------------------------------------------------------------------------

const wikidataSearch = await probe(
  'wikidata-search-tea',
  'Wikidata',
  'https://www.wikidata.org/w/api.php?action=wbsearchentities&search=tea&language=en&uselang=en&type=item&limit=10&format=json',
  {
    extract: (json) => ({
      result_count: (json.search ?? []).length,
      first_results: (json.search ?? []).slice(0, 5).map((hit) => ({
        id: hit.id,
        label: hit.label,
        description: hit.description,
        match: hit.match?.text,
      })),
      has_continuation: Boolean(json['search-continue']),
    }),
  },
);

// Resolve the beverage item from the live search rather than assuming an id.
const teaQid =
  wikidataSearch.extract?.first_results?.find((hit) => /brewed|drink|beverage/i.test(hit.description ?? ''))?.id ??
  wikidataSearch.extract?.first_results?.[0]?.id;

await probe(
  'wikidata-entity-tea',
  'Wikidata',
  `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${teaQid}&props=labels%7Cdescriptions%7Caliases%7Cclaims%7Csitelinks%7Cinfo&languages=en%7Czh&format=json`,
  {
    extract: (json) => {
      const entity = json.entities?.[teaQid] ?? {};
      const claims = entity.claims ?? {};
      return {
        id: entity.id,
        label_en: entity.labels?.en?.value ?? null,
        label_zh: entity.labels?.zh?.value ?? null,
        description_en: entity.descriptions?.en?.value ?? null,
        alias_count: (entity.aliases?.en ?? []).length,
        claim_properties: Object.keys(claims).length,
        claim_statements: Object.values(claims).reduce((sum, list) => sum + list.length, 0),
        instance_of: (claims.P31 ?? []).map((c) => c.mainsnak?.datavalue?.value?.id).filter(Boolean),
        sitelink_count: Object.keys(entity.sitelinks ?? {}).length,
        lastrevid: entity.lastrevid,
        modified: entity.modified,
        concept_uri: entity.concepturi,
      };
    },
  },
);

const sparqlQuery = `SELECT ?property ?propertyLabel ?value ?valueLabel WHERE {
  VALUES ?item { wd:${teaQid} }
  ?item ?prop ?value .
  ?property wikibase:directClaim ?prop .
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} LIMIT 25`;

await probe(
  'wikidata-sparql-tea',
  'Wikidata Query Service',
  `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparqlQuery)}`,
  {
    extract: (json) => {
      const rows = json.results?.bindings ?? [];
      return {
        row_count: rows.length,
        variables: json.head?.vars ?? [],
        sample: rows.slice(0, 5).map((row) => ({
          property: row.propertyLabel?.value ?? row.property?.value,
          value: row.valueLabel?.value ?? row.value?.value,
        })),
      };
    },
  },
);

// Rate-limit observation: three quick sequential calls, recording status codes.
const burst = [];
for (let index = 0; index < 3; index += 1) {
  const started = Date.now();
  const response = await fetch(
    `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=tea%20cup&language=en&type=item&limit=2&format=json`,
    { headers: { 'User-Agent': USER_AGENT } },
  );
  await response.text();
  const rateHeaders = Object.fromEntries(
    [...response.headers.entries()].filter(([key]) => /ratelimit|retry-after/i.test(key)),
  );
  burst.push({
    attempt: index + 1,
    status: response.status,
    duration_ms: Date.now() - started,
    rate_limit_headers: rateHeaders,
  });
  await sleep(250);
}
summary.rate_limit_observation = {
  tested_source: 'Wikidata action API',
  requests: burst,
  saw_429: burst.some((item) => item.status === 429),
  saw_rate_limit_headers: burst.some((item) => Object.keys(item.rate_limit_headers).length > 0),
};

// ---------------------------------------------------------------------------
// The Metropolitan Museum of Art
// ---------------------------------------------------------------------------

await probe(
  'met-v1-search-retired',
  'The Met',
  'https://collectionapi.metmuseum.org/public/collection/v1/search?q=teapot&hasImages=true',
  {
    extract: (json) => ({ message: String(json.message ?? '').slice(0, 200) }),
  },
);

const metSearch = await probe(
  'met-v11-search-teapot',
  'The Met',
  'https://collectionapi.metmuseum.org/public/collection/v1.1/search?q=teapot&hasImages=true',
  {
    extract: (json) => ({
      total: json.total,
      returned_ids: (json.objectIDs ?? []).length,
      first_ids: (json.objectIDs ?? []).slice(0, 5),
      keys: Object.keys(json),
    }),
  },
);

await probe(
  'met-v11-search-teapot-publicdomain',
  'The Met',
  'https://collectionapi.metmuseum.org/public/collection/v1.1/search?q=teapot&hasImages=true&isPublicDomain=true',
  {
    extract: (json) => ({
      total: json.total,
      parameter_honoured: json.total !== metSearch.extract?.total,
      first_ids: (json.objectIDs ?? []).slice(0, 5),
    }),
  },
);

// v1.1 replaced the old "return every id" search with offset/limit pagination.
await probe(
  'met-v11-search-page2',
  'The Met',
  'https://collectionapi.metmuseum.org/public/collection/v1.1/search?q=teapot&hasImages=true&offset=100&limit=20',
  {
    extract: (json) => ({
      total: json.total,
      returned_ids: (json.objectIDs ?? []).length,
      first_ids: (json.objectIDs ?? []).slice(0, 5),
      differs_from_page1: (json.objectIDs ?? [])[0] !== metSearch.extract?.first_ids?.[0],
    }),
  },
);

await probe(
  'met-v11-search-tea-caddy',
  'The Met',
  'https://collectionapi.metmuseum.org/public/collection/v1.1/search?q=tea%20caddy&hasImages=true&limit=10',
  {
    extract: (json) => ({ total: json.total, first_ids: (json.objectIDs ?? []).slice(0, 5) }),
  },
);

await probe(
  'met-v11-search-yixing',
  'The Met',
  'https://collectionapi.metmuseum.org/public/collection/v1.1/search?q=Yixing%20teapot&hasImages=true&limit=10',
  {
    extract: (json) => ({ total: json.total, first_ids: (json.objectIDs ?? []).slice(0, 5) }),
  },
);

const metObjectIds = (metSearch.extract?.first_ids ?? []).slice(0, 3);

for (const objectId of metObjectIds) {
  await probe(
    `met-object-${objectId}`,
    'The Met',
    `https://collectionapi.metmuseum.org/public/collection/v1/objects/${objectId}`,
    {
      extract: (json) => ({
        objectID: json.objectID,
        accessionNumber: json.accessionNumber,
        title: json.title,
        objectDate: json.objectDate,
        objectBeginDate: json.objectBeginDate,
        objectEndDate: json.objectEndDate,
        culture: json.culture,
        country: json.country,
        region: json.region,
        subregion: json.subregion,
        locale: json.locale,
        medium: json.medium,
        classification: json.classification,
        department: json.department,
        repository: json.repository,
        isPublicDomain: json.isPublicDomain,
        isHighlight: json.isHighlight,
        creditLine: json.creditLine,
        rightsAndReproduction: json.rightsAndReproduction,
        objectURL: json.objectURL,
        has_primary_image: Boolean(json.primaryImage),
        primaryImageSmall: json.primaryImageSmall,
        metadata_date: json.metadataDate,
        tags: (json.tags ?? []).slice(0, 5).map((tag) => tag.term),
      }),
    },
  );
}

// ---------------------------------------------------------------------------
// Wikimedia Commons
// ---------------------------------------------------------------------------

const commonsCategory = await probe(
  'commons-category-tea',
  'Wikimedia Commons',
  'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=categorymembers&gcmtitle=Category%3ATea&gcmtype=file&gcmlimit=6&prop=imageinfo&iiprop=url%7Cextmetadata%7Cuser%7Ctimestamp&iiextmetadatafilter=LicenseShortName%7CLicenseUrl%7CArtist%7CCredit%7CAttributionRequired%7CImageDescription%7CDateTimeOriginal%7CUsageTerms%7CCopyrighted',
  {
    extract: (json) => {
      const pages = Object.values(json.query?.pages ?? {});
      const files = pages.map((page) => {
        const info = page.imageinfo?.[0] ?? {};
        const meta = info.extmetadata ?? {};
        return {
          title: page.title,
          description_url: info.descriptionurl,
          file_url: info.url,
          uploader: info.user,
          upload_timestamp: info.timestamp,
          license_short: meta.LicenseShortName?.value ?? null,
          license_url: meta.LicenseUrl?.value ?? null,
          attribution_required: meta.AttributionRequired?.value ?? null,
          artist: stripHtml(meta.Artist?.value ?? '').slice(0, 120),
          credit: stripHtml(meta.Credit?.value ?? '').slice(0, 120),
          usage_terms: meta.UsageTerms?.value ?? null,
          copyrighted: meta.Copyrighted?.value ?? null,
        };
      });
      return {
        file_count: files.length,
        distinct_licenses: [...new Set(files.map((file) => file.license_short).filter(Boolean))],
        files,
      };
    },
  },
);

// A second, editorial-style search: historical tea trade imagery.
await probe(
  'commons-search-tea-trade',
  'Wikimedia Commons',
  'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=tea%20clipper%20painting&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url%7Cextmetadata&iiextmetadatafilter=LicenseShortName%7CLicenseUrl%7CArtist%7CAttributionRequired%7CImageDescription',
  {
    extract: (json) => {
      const pages = Object.values(json.query?.pages ?? {});
      return {
        file_count: pages.length,
        files: pages.map((page) => {
          const meta = page.imageinfo?.[0]?.extmetadata ?? {};
          return {
            title: page.title,
            license_short: meta.LicenseShortName?.value ?? null,
            license_url: meta.LicenseUrl?.value ?? null,
            artist: stripHtml(meta.Artist?.value ?? '').slice(0, 100),
          };
        }),
      };
    },
  },
);

// ---------------------------------------------------------------------------
// Write summary and print the field-level verdict
// ---------------------------------------------------------------------------

await writeFile(path.join(outDir, 'probe-summary.json'), JSON.stringify(summary, null, 2) + '\n', 'utf8');

const byId = Object.fromEntries(summary.probes.map((item) => [item.id, item]));
const metFields = Object.keys(byId[`met-object-${metObjectIds[0]}`]?.extract ?? {});
const commonsFields = Object.keys(commonsCategory.extract?.files?.[0] ?? {});

console.log('\n--- field coverage ---');
console.log('Met object fields:', metFields.join(', '));
console.log('Commons file fields:', commonsFields.join(', '));
console.log('Wikidata entity fields:', Object.keys(byId['wikidata-entity-tea']?.extract ?? {}).join(', '));
console.log('\n--- statuses ---');
for (const item of summary.probes) {
  console.log(`${item.id.padEnd(34)} ${item.status} ${item.ok ? 'ok' : 'not-ok'} ${item.saved_sample ?? ''}`);
}
console.log(`\nsummary: ${path.join(outDir, 'probe-summary.json')}`);
