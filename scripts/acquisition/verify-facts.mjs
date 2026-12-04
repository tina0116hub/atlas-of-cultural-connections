#!/usr/bin/env node
/**
 * Phase 02A — evidence verification pass.
 *
 * Wikidata statements are frequently unreferenced (see pilot-harvest.json), so a
 * relation cannot be graded VERIFIED on Wikidata alone. This script fetches two
 * kinds of readable evidence:
 *
 *   1. Wikipedia article summaries for the pilot entities (tertiary source;
 *      CC BY-SA 4.0) — used to confirm that a statement is stated in prose, not
 *      merely implied by a database property.
 *   2. The Met's published Open Access terms, to record what "isPublicDomain"
 *      actually permits for data and images.
 *
 * Usage: node scripts/acquisition/verify-facts.mjs [--out <dir>]
 */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const USER_AGENT =
  'ATLAS-OF-CULTURAL-CONNECTIONS/0.2 (Phase 02A evidence verification; Node.js; contact: project maintainer)';
const DEFAULT_OUT = path.join('scripts', 'acquisition', 'probes', '2026-12-01');
const outIndex = process.argv.indexOf('--out');
const outDir = outIndex !== -1 ? process.argv[outIndex + 1] : DEFAULT_OUT;
const DELAY_MS = 1000;

const TITLES = [
  'Lu Yu',
  'The Classic of Tea',
  'Okakura Kakuzō',
  'The Book of Tea',
  'Boston Tea Party',
  'Robert Fortune',
  'Japanese tea ceremony',
  'Tea',
  'Assam tea',
  'Afternoon tea',
  'Jingdezhen',
  'Yunnan',
  'Guangzhou',
  'Assam',
  'Macartney Embassy',
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(url, accept) {
  const started = Date.now();
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: accept },
    redirect: 'follow',
  });
  const body = await response.text();
  return {
    status: response.status,
    ok: response.ok,
    bytes: Buffer.byteLength(body),
    duration_ms: Date.now() - started,
    contentType: response.headers.get('content-type'),
    body,
  };
}

const summary = {
  generated_at: new Date().toISOString(),
  note: 'Tertiary-source verification for pilot relations. Not a substitute for scholarly citation.',
  wikipedia: [],
  met_terms: null,
};

// ---------------------------------------------------------------------------
// Wikipedia summaries
// ---------------------------------------------------------------------------

for (const title of TITLES) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  try {
    const result = await request(url, 'application/json');
    let extract = null;
    let pageUrl = null;
    let license = null;
    if (result.ok) {
      const json = JSON.parse(result.body);
      extract = json.extract ?? null;
      pageUrl = json.content_urls?.desktop?.page ?? null;
      license = 'CC BY-SA 4.0 (Wikipedia article text)';
    }
    summary.wikipedia.push({
      title,
      status: result.status,
      duration_ms: result.duration_ms,
      bytes: result.bytes,
      url,
      page_url: pageUrl,
      license,
      extract,
    });
    console.log(`${String(result.status).padEnd(4)} ${title.padEnd(24)} ${extract ? extract.length + ' chars' : 'NO EXTRACT'}`);
    await writeFile(
      path.join(outDir, 'samples', `wikipedia-${title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.json`),
      result.body,
      'utf8',
    );
  } catch (error) {
    summary.wikipedia.push({ title, status: null, error: String(error), url });
    console.log(`ERR  ${title} — ${error.message}`);
  }
  await sleep(DELAY_MS);
}

// ---------------------------------------------------------------------------
// The Met Open Access terms
// ---------------------------------------------------------------------------

const MET_PAGES = [
  {
    key: 'open-access',
    url: 'https://www.metmuseum.org/about-the-met/policies-and-documents/open-access',
  },
  { key: 'github-api-docs', url: 'https://metmuseum.github.io/' },
];

summary.met_terms = [];
for (const page of MET_PAGES) {
  try {
    const result = await request(page.url, 'text/html');
    const text = result.body
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();

    const signals = {
      mentions_cc0: /CC0|Creative Commons Zero/i.test(text),
      mentions_open_access: /open access/i.test(text),
      mentions_public_domain: /public domain/i.test(text),
      mentions_no_restrictions: /no restrictions|without restriction|free of charge/i.test(text),
      excerpt_around_cc0: (() => {
        const index = text.search(/CC0|Creative Commons Zero/i);
        return index === -1 ? null : text.slice(Math.max(0, index - 220), index + 320);
      })(),
    };

    summary.met_terms.push({
      key: page.key,
      url: page.url,
      status: result.status,
      bytes: result.bytes,
      text_length: text.length,
      signals,
      saved_text: `samples/met-page-${page.key}.txt`,
    });
    await writeFile(path.join(outDir, 'samples', `met-page-${page.key}.txt`), text, 'utf8');

    console.log(`${result.status} ${page.key.padEnd(16)} cc0=${signals.mentions_cc0} open=${signals.mentions_open_access}`);
  } catch (error) {
    summary.met_terms.push({ key: page.key, url: page.url, error: String(error) });
    console.log(`ERR ${page.key} — ${error.message}`);
  }
  await sleep(DELAY_MS);
}

// ---------------------------------------------------------------------------
// A representative Commons file, with the exact licence fields we would store
// ---------------------------------------------------------------------------

const commonsFile = 'File:A tea clipper RMG BHC1291.tiff';
const commonsUrl =
  'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo' +
  '&iiprop=url%7Cextmetadata%7Cuser%7Ctimestamp&titles=' +
  encodeURIComponent(commonsFile);

try {
  const result = await request(commonsUrl, 'application/json');
  const json = JSON.parse(result.body);
  const page = Object.values(json.query?.pages ?? {})[0] ?? {};
  const info = page.imageinfo?.[0] ?? {};
  const meta = info.extmetadata ?? {};
  const pick = (key) => meta[key]?.value ?? null;

  summary.commons_sample = {
    requested_title: commonsFile,
    resolved_title: page.title ?? null,
    status: result.status,
    description_url: info.descriptionurl ?? null,
    file_url: info.url ?? null,
    uploader: info.user ?? null,
    upload_timestamp: info.timestamp ?? null,
    license_short: pick('LicenseShortName'),
    license_url: pick('LicenseUrl'),
    usage_terms: pick('UsageTerms'),
    attribution_required: pick('AttributionRequired'),
    artist: String(pick('Artist') ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    credit: String(pick('Credit') ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    object_name: pick('ObjectName'),
    date_time_original: pick('DateTimeOriginal'),
    source: String(pick('Credit') ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
  };
  await writeFile(
    path.join(outDir, 'samples', 'commons-file-tea-clipper.json'),
    result.body,
    'utf8',
  );
  console.log(
    `${result.status} commons sample  ${summary.commons_sample.license_short} | ${summary.commons_sample.artist}`,
  );
} catch (error) {
  summary.commons_sample = { error: String(error), url: commonsUrl };
  console.log(`ERR commons sample — ${error.message}`);
}

await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, 'verification.json'), JSON.stringify(summary, null, 2) + '\n', 'utf8');
console.log('\nwritten:', path.join(outDir, 'verification.json'));
