#!/usr/bin/env node
/**
 * Phase 02A — pilot harvest for "The Journey of Tea".
 *
 * Resolves every candidate entity through the live Wikidata search API (no id is
 * hard-coded from memory), fetches its statements, and pulls matching public-domain
 * objects from the Met Collection API. The output is *candidate material* for
 * editorial review, not published data: nothing is written to public/data.
 *
 * Usage: node scripts/acquisition/pilot-harvest.mjs [--out <dir>]
 */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const USER_AGENT =
  'ATLAS-OF-CULTURAL-CONNECTIONS/0.2 (Phase 02A pilot harvest; Node.js; contact: project maintainer)';
const DEFAULT_OUT = path.join('scripts', 'acquisition', 'probes', '2026-12-01');
const outIndex = process.argv.indexOf('--out');
const outDir = outIndex !== -1 ? process.argv[outIndex + 1] : DEFAULT_OUT;
const DELAY_MS = 1200;

/** Every observed throttling event is kept: the report must state real limits. */
const rateLimitEvents = [];

const PROPERTY_LABELS = {
  P31: 'instance of',
  P279: 'subclass of',
  P17: 'country',
  P131: 'located in the administrative territorial entity',
  P19: 'place of birth',
  P20: 'place of death',
  P569: 'date of birth',
  P570: 'date of death',
  P571: 'inception',
  P576: 'dissolved, abolished or demolished date',
  P577: 'publication date',
  P585: 'point in time',
  P625: 'coordinate location',
  P276: 'location',
  P361: 'part of',
  P495: 'country of origin',
  P800: 'notable work',
  P50: 'author',
  P106: 'occupation',
  P921: 'main subject',
  P1344: 'participant in',
  P793: 'significant event',
  P155: 'follows',
  P156: 'followed by',
  P144: 'based on',
  P136: 'genre',
  P135: 'movement',
  P737: 'influenced by',
};

/** Candidate entities. Each is resolved by search; `hint` only breaks ties. */
const CANDIDATES = [
  { key: 'tea', query: 'tea', type: 'CONCEPT', hint: /brewed|drink|beverage/i },
  { key: 'afternoon-tea', query: 'afternoon tea', type: 'CONCEPT', hint: /meal|tea|afternoon/i },
  {
    key: 'japanese-tea-ceremony',
    query: 'Japanese tea ceremony',
    type: 'CONCEPT',
    hint: /ceremony|ritual|tea/i,
  },
  { key: 'lu-yu', query: 'Lu Yu', type: 'PERSON', hint: /writer|author|tea|scholar/i },
  { key: 'okakura-kakuzo', query: 'Okakura Kakuzō', type: 'PERSON', hint: /writer|author|scholar|curator/i },
  { key: 'robert-fortune', query: 'Robert Fortune', type: 'PERSON', hint: /botanist|explorer|plant|collector/i },
  { key: 'classic-of-tea', query: 'The Classic of Tea', type: 'WORK', hint: /book|treatise|text|work/i },
  { key: 'book-of-tea', query: 'The Book of Tea', type: 'WORK', hint: /book|essay|work/i },
  { key: 'boston-tea-party', query: 'Boston Tea Party', type: 'EVENT', hint: /protest|event|tea|destruction/i },
  { key: 'macartney-embassy', query: 'Macartney Embassy', type: 'EVENT', hint: /embassy|diplomatic|mission|1793/i },
  { key: 'jingdezhen', query: 'Jingdezhen', type: 'PLACE', hint: /city|prefecture|porcelain/i },
  { key: 'yunnan', query: 'Yunnan', type: 'PLACE', hint: /province|region/i },
  { key: 'assam', query: 'Assam', type: 'PLACE', hint: /state|region|province/i },
  { key: 'guangzhou', query: 'Guangzhou', type: 'PLACE', hint: /city|capital/i },
  { key: 'boston', query: 'Boston', type: 'PLACE', hint: /city|capital/i },
  { key: 'china', query: 'China', type: 'PLACE', hint: /country|state|sovereign/i },
  { key: 'india', query: 'India', type: 'PLACE', hint: /country|state|sovereign/i },
];

/** Met searches used to find tea-related public-domain objects. */
const MET_SEARCHES = [
  { key: 'teapot-china', query: 'Jingdezhen teapot', want: /china|chinese/i },
  { key: 'teapot-yixing', query: 'Yixing teapot', want: /china|chinese/i },
  { key: 'tea-bowl-japan', query: 'tea bowl Japan', want: /japan/i },
  { key: 'tea-caddy', query: 'tea caddy', want: /china|chinese|japan|england/i },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url, { retries = 5 } = {}) {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const response = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    });

    if (response.status === 429) {
      const retryAfter = response.headers.get('retry-after');
      const parsed = Number(retryAfter);
      const waitMs =
        (Number.isFinite(parsed) && parsed > 0 ? parsed * 1000 : 3000 * (attempt + 1)) +
        Math.round(Math.random() * 400);
      rateLimitEvents.push({
        at: new Date().toISOString(),
        status: 429,
        url,
        retry_after_header: retryAfter,
        waited_ms: waitMs,
        attempt: attempt + 1,
      });
      console.log(`  429 from ${new URL(url).hostname}; retry-after=${retryAfter ?? 'none'}; waiting ${waitMs}ms`);
      await sleep(waitMs);
      continue;
    }

    if (!response.ok) throw new Error(`${response.status} for ${url}`);
    return response.json();
  }
  throw new Error(`rate limited beyond ${retries} retries: ${url}`);
}

function normalize(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// ---------------------------------------------------------------------------
// 1. Resolve entity ids via wbsearchentities
// ---------------------------------------------------------------------------

const resolved = [];
for (const candidate of CANDIDATES) {
  const url =
    'https://www.wikidata.org/w/api.php?action=wbsearchentities' +
    `&search=${encodeURIComponent(candidate.query)}&language=en&uselang=en&type=item&limit=10&format=json`;
  const json = await getJson(url);
  const hits = json.search ?? [];

  const scored = hits.map((hit, index) => {
    let score = 0;
    if (normalize(hit.label) === normalize(candidate.query)) score += 3;
    if (hit.match?.type === 'label') score += 1;
    if (candidate.hint.test(hit.description ?? '')) score += 2;
    return { hit, index, score };
  });
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  const best = scored[0];

  resolved.push({
    key: candidate.key,
    expected_type: candidate.type,
    query: candidate.query,
    qid: best?.hit.id ?? null,
    label: best?.hit.label ?? null,
    description: best?.hit.description ?? null,
    match_score: best?.score ?? 0,
    alternatives: scored.slice(1, 4).map(({ hit }) => ({
      id: hit.id,
      label: hit.label,
      description: hit.description,
    })),
  });
  console.log(
    `${candidate.key.padEnd(22)} -> ${String(best?.hit.id).padEnd(10)} ${best?.hit.label ?? 'UNRESOLVED'} — ${best?.hit.description ?? ''}`,
  );
  await sleep(DELAY_MS);
}

const unresolved = resolved.filter((item) => !item.qid);
const qids = resolved.filter((item) => item.qid).map((item) => item.qid);

// ---------------------------------------------------------------------------
// 2. Fetch entity statements
// ---------------------------------------------------------------------------

const entityUrl =
  'https://www.wikidata.org/w/api.php?action=wbgetentities' +
  `&ids=${qids.join('|')}&props=labels%7Cdescriptions%7Caliases%7Cclaims%7Csitelinks%7Cinfo` +
  '&languages=en%7Czh%7Cja&format=json';
const entityPayload = await getJson(entityUrl);

const claimValueId = (claim) => {
  const value = claim.mainsnak?.datavalue?.value;
  return value && typeof value === 'object' ? (value.id ?? null) : null;
};

const yearFromTime = (time) => {
  if (typeof time !== 'string') return null;
  const match = time.match(/^([+-])(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const [, sign, year] = match;
  return sign === '-' ? `-${year}` : year;
};

function extractClaim(claim, property) {
  const value = claim.mainsnak?.datavalue?.value;
  const type = claim.mainsnak?.datatype;
  let rendered = null;
  let entityRef = null;

  if (type === 'wikibase-item' && value?.id) {
    entityRef = value.id;
    rendered = value.id;
  } else if (type === 'time' && value?.time) {
    rendered = yearFromTime(value.time);
  } else if (type === 'monolingualtext') {
    rendered = value?.text ?? null;
  } else if (type === 'quantity') {
    rendered = value?.amount ?? null;
  } else if (type === 'globe-coordinate') {
    rendered = value ? `${value.latitude},${value.longitude}` : null;
  } else if (typeof value === 'string') {
    rendered = value;
  }

  const references = (claim.references ?? []).map((reference) => {
    const snaks = reference.snaks ?? {};
    return {
      stated_in: snaks.P248?.[0]?.datavalue?.value?.id ?? null,
      reference_url: snaks.P854?.[0]?.datavalue?.value ?? null,
      imported_from: snaks.P143?.[0]?.datavalue?.value?.id ?? null,
      retrieved: yearFromTime(snaks.P813?.[0]?.datavalue?.value?.time),
    };
  });

  return {
    property,
    property_label: PROPERTY_LABELS[property] ?? property,
    value: rendered,
    entity_ref: entityRef,
    rank: claim.rank,
    start: yearFromTime(claim.qualifiers?.P580?.[0]?.datavalue?.value?.time),
    end: yearFromTime(claim.qualifiers?.P582?.[0]?.datavalue?.value?.time),
    references,
  };
}

const entities = resolved
  .filter((item) => item.qid)
  .map((item) => {
    const entity = entityPayload.entities?.[item.qid] ?? {};
    const claims = {};
    for (const property of Object.keys(PROPERTY_LABELS)) {
      const list = entity.claims?.[property] ?? [];
      if (list.length) claims[property] = list.slice(0, 4).map((claim) => extractClaim(claim, property));
    }

    return {
      key: item.key,
      expected_type: item.expected_type,
      qid: item.qid,
      label_en: entity.labels?.en?.value ?? item.label,
      label_zh: entity.labels?.zh?.value ?? null,
      label_ja: entity.labels?.ja?.value ?? null,
      description_en: entity.descriptions?.en?.value ?? item.description,
      description_zh: entity.descriptions?.zh?.value ?? null,
      aliases_en: (entity.aliases?.en ?? []).slice(0, 5).map((alias) => alias.value),
      enwiki: entity.sitelinks?.enwiki?.title ?? null,
      sitelink_count: Object.keys(entity.sitelinks ?? {}).length,
      modified: entity.modified ?? null,
      lastrevid: entity.lastrevid ?? null,
      claim_property_count: Object.keys(entity.claims ?? {}).length,
      claims,
    };
  });

// ---------------------------------------------------------------------------
// 3. Resolve labels for every referenced item (for readable evidence notes)
// ---------------------------------------------------------------------------

const referenced = new Set();
for (const entity of entities) {
  for (const list of Object.values(entity.claims)) {
    for (const claim of list) {
      if (claim.entity_ref) referenced.add(claim.entity_ref);
      for (const reference of claim.references) {
        if (reference.stated_in) referenced.add(reference.stated_in);
      }
    }
  }
}

const labelMap = {};
const referencedList = [...referenced];
for (let index = 0; index < referencedList.length; index += 45) {
  const batch = referencedList.slice(index, index + 45);
  const url =
    'https://www.wikidata.org/w/api.php?action=wbgetentities' +
    `&ids=${batch.join('|')}&props=labels&languages=en%7Czh&format=json`;
  const payload = await getJson(url);
  for (const [qid, entity] of Object.entries(payload.entities ?? {})) {
    labelMap[qid] = {
      en: entity.labels?.en?.value ?? null,
      zh: entity.labels?.zh?.value ?? null,
    };
  }
  await sleep(DELAY_MS);
}

for (const entity of entities) {
  for (const list of Object.values(entity.claims)) {
    for (const claim of list) {
      if (claim.entity_ref) {
        claim.value_label = labelMap[claim.entity_ref]?.en ?? null;
        claim.value_label_zh = labelMap[claim.entity_ref]?.zh ?? null;
      }
      for (const reference of claim.references) {
        reference.stated_in_label = reference.stated_in
          ? (labelMap[reference.stated_in]?.en ?? null)
          : null;
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 4. Met public-domain objects
// ---------------------------------------------------------------------------

const metCandidates = [];
for (const search of MET_SEARCHES) {
  const searchUrl =
    'https://collectionapi.metmuseum.org/public/collection/v1.1/search' +
    `?q=${encodeURIComponent(search.query)}&hasImages=true&limit=25`;
  const result = await getJson(searchUrl);
  const ids = (result.objectIDs ?? []).slice(0, 12);

  for (const objectId of ids) {
    if (metCandidates.some((item) => item.objectID === objectId)) continue;
    try {
      const object = await getJson(
        `https://collectionapi.metmuseum.org/public/collection/v1/objects/${objectId}`,
      );
      if (!object.isPublicDomain || !object.primaryImageSmall) continue;
      const haystack = `${object.culture ?? ''} ${object.country ?? ''} ${object.title ?? ''}`;
      metCandidates.push({
        search_key: search.key,
        search_query: search.query,
        objectID: object.objectID,
        accessionNumber: object.accessionNumber,
        title: object.title,
        objectDate: object.objectDate,
        objectBeginDate: object.objectBeginDate,
        objectEndDate: object.objectEndDate,
        culture: object.culture,
        country: object.country,
        region: object.region,
        medium: object.medium,
        classification: object.classification,
        department: object.department,
        repository: object.repository,
        creditLine: object.creditLine,
        rightsAndReproduction: object.rightsAndReproduction,
        isPublicDomain: object.isPublicDomain,
        objectURL: object.objectURL,
        primaryImageSmall: object.primaryImageSmall,
        metadataDate: object.metadataDate,
        matches_search_intent: search.want.test(haystack),
      });
    } catch (error) {
      console.log(`  met ${objectId}: ${error.message}`);
    }
    await sleep(200);
  }
  await sleep(DELAY_MS);
}

// Keep the three most on-theme public-domain objects.
const chosenObjects = metCandidates
  .filter((item) => item.matches_search_intent)
  .sort((a, b) => Number(a.objectBeginDate) - Number(b.objectBeginDate))
  .slice(0, 3);

// ---------------------------------------------------------------------------
// 5. Write output
// ---------------------------------------------------------------------------

const output = {
  generated_at: new Date().toISOString(),
  source: 'Wikidata (search + wbgetentities) and The Met Collection API v1.1',
  note: 'Candidate material for editorial review. Not published data. Evidence grades are proposals.',
  candidate_count: entities.length,
  entities,
  referenced_labels: labelMap,
  met_candidates: metCandidates,
  selected_met_objects: chosenObjects,
  unresolved,
  rate_limit_events: rateLimitEvents,
  request_delay_ms: DELAY_MS,
};

await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, 'pilot-harvest.json'), JSON.stringify(output, null, 2) + '\n', 'utf8');

console.log('\n--- harvested ---');
for (const entity of entities) {
  const claimCount = Object.values(entity.claims).reduce((sum, list) => sum + list.length, 0);
  console.log(
    `${entity.key.padEnd(22)} ${entity.qid.padEnd(10)} ${String(claimCount).padStart(2)} claims  ${entity.label_en}`,
  );
}
console.log('\n--- Met objects selected ---');
for (const object of chosenObjects) {
  console.log(
    `${object.objectID}  ${object.title} | ${object.culture || object.country || 'culture n/a'} | ${object.objectDate}`,
  );
}
console.log('\nunresolved:', unresolved.length, '| met candidates:', metCandidates.length);
console.log('429 responses handled:', rateLimitEvents.length);
console.log('written:', path.join(outDir, 'pilot-harvest.json'));
