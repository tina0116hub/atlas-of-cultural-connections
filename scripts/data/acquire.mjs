/**
 * Acquire real Met collection objects into `data/raw/met/`.
 *
 * Balance is deliberate: each region gets a quota first, then topic searches
 * top the set up. Nothing is normalised here — the raw provider response is
 * stored verbatim, with the query that found it, so every later stage can be
 * re-run without touching the network again.
 *
 * Usage: node scripts/data/acquire.mjs [--refresh]
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  MAX_OBJECTS,
  PER_REGION,
  PER_TOPIC,
  REGIONS,
  TOPICS,
} from './config.mjs';

const ROOT = process.cwd();
const RAW_DIR = join(ROOT, 'data', 'raw', 'met');
const OBJECT_DIR = join(RAW_DIR, 'objects');
const INDEX_PATH = join(RAW_DIR, 'index.json');
const SEARCH_LOG = join(RAW_DIR, 'search-log.json');

const API = 'https://collectionapi.metmuseum.org/public/collection/v1';
const SEARCH_API = 'https://collectionapi.metmuseum.org/public/collection/v1.1';
const UA = 'ATLAS-OF-CULTURAL-CONNECTIONS/0.5 (student research project; contact: local)';
const REFRESH = process.argv.includes('--refresh');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url, attempts = 4) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const response = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
    if (response.ok) return response.json();
    if ([403, 429, 500, 502, 503, 504].includes(response.status) && attempt < attempts) {
      const retryAfter = Number(response.headers.get('retry-after'));
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 5000 * attempt);
      continue;
    }
    throw new Error(`${url} -> ${response.status}`);
  }
  throw new Error(`${url} -> exhausted retries`);
}

function usable(object) {
  return (
    object &&
    object.isPublicDomain === true &&
    typeof object.primaryImage === 'string' &&
    object.primaryImage.length > 0 &&
    typeof object.title === 'string' &&
    object.title.trim().length > 0 &&
    Number.isFinite(object.objectBeginDate) &&
    Number.isFinite(object.objectEndDate) &&
    (String(object.country ?? '').trim() !== '' || String(object.culture ?? '').trim() !== '')
  );
}

const index = [];
const seen = new Set();
const regionsSeen = new Map();
const topicsSeen = new Map();
const searchLog = [];

async function fetchObject(id, provenance) {
  if (seen.has(id)) return false;
  const path = join(OBJECT_DIR, `${id}.json`);
  let object;
  if (!REFRESH && existsSync(path)) {
    object = JSON.parse(await readFile(path, 'utf8'));
  } else {
    object = await getJson(`${API}/objects/${id}`);
    await writeFile(path, JSON.stringify(object, null, 2) + '\n', 'utf8');
    await sleep(120);
  }
  if (!usable(object)) return false;

  seen.add(id);
  index.push({
    objectID: id,
    title: object.title,
    country: object.country || null,
    culture: object.culture || null,
    date: object.objectDate,
    department: object.department,
    query: provenance,
  });
  for (const region of provenance.regions ?? []) {
    regionsSeen.set(region, (regionsSeen.get(region) ?? 0) + 1);
  }
  for (const topic of provenance.topics ?? []) {
    topicsSeen.set(topic, (topicsSeen.get(topic) ?? 0) + 1);
  }
  return true;
}

async function searchIds(params) {
  const url = `${SEARCH_API}/search?${new URLSearchParams(params).toString()}`;
  const result = await getJson(url);
  return { url, total: result.total ?? 0, ids: (result.objectIDs ?? []).slice(0, 300) };
}

async function main() {
  await mkdir(OBJECT_DIR, { recursive: true });

  if (!REFRESH && existsSync(INDEX_PATH)) {
    const previous = JSON.parse(await readFile(INDEX_PATH, 'utf8'));
    for (const entry of previous.objects ?? []) {
      index.push(entry);
      seen.add(entry.objectID);
      for (const region of entry.query?.regions ?? []) regionsSeen.set(region, (regionsSeen.get(region) ?? 0) + 1);
      for (const topic of entry.query?.topics ?? []) topicsSeen.set(topic, (topicsSeen.get(topic) ?? 0) + 1);
    }
  }

  // 1. Region quotas, round-robin across each region's countries.
  for (const region of REGIONS) {
    let count = 0;
    for (let round = 0; round < 4 && count < PER_REGION; round += 1) {
      for (const country of region.countries) {
        if (count >= PER_REGION) break;
        let result;
        try {
          result = await searchIds({ geoLocation: country, hasImages: 'true', isPublicDomain: 'true' });
        } catch (error) {
          searchLog.push({ kind: 'region', region: region.slug, country, error: String(error) });
          continue;
        }
        searchLog.push({ kind: 'region', region: region.slug, country, total: result.total, url: result.url });
        for (const id of result.ids) {
          if (count >= PER_REGION || index.length >= MAX_OBJECTS) break;
          try {
            if (await fetchObject(id, { regions: [region.slug], topics: [], kind: 'region', country })) count += 1;
          } catch (error) {
            searchLog.push({ kind: 'object', objectID: id, error: String(error) });
          }
        }
      }
    }
  }

  // 2. Topic quotas, so the eight topics are represented even where a region
  //    harvest produced fewer relevant objects.
  for (const topic of TOPICS) {
    let count = 0;
    for (const query of topic.queries) {
      if (count >= PER_TOPIC || index.length >= MAX_OBJECTS) break;
      let result;
      try {
        result = await searchIds({ q: query, hasImages: 'true', isPublicDomain: 'true' });
      } catch (error) {
        searchLog.push({ kind: 'topic', topic: topic.slug, query, error: String(error) });
        continue;
      }
      searchLog.push({ kind: 'topic', topic: topic.slug, query, total: result.total, url: result.url });
      for (const id of result.ids) {
        if (count >= PER_TOPIC || index.length >= MAX_OBJECTS) break;
        try {
          if (await fetchObject(id, { regions: [], topics: [topic.slug], kind: 'topic', query })) count += 1;
        } catch (error) {
          searchLog.push({ kind: 'object', objectID: id, error: String(error) });
        }
      }
    }
  }

  await writeFile(INDEX_PATH, JSON.stringify({ fetched_at: new Date().toISOString(), objects: index }, null, 2) + '\n', 'utf8');
  await writeFile(SEARCH_LOG, JSON.stringify(searchLog, null, 2) + '\n', 'utf8');

  console.log(`objects: ${index.length}`);
  console.log('regions:', Object.fromEntries([...regionsSeen.entries()].sort()));
  console.log('topics:', Object.fromEntries([...topicsSeen.entries()].sort()));
  console.log(`raw: ${RAW_DIR}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
