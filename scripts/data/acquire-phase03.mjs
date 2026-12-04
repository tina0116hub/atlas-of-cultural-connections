/**
 * Phase 03 acquisition: Cleveland Museum of Art + Rijksmuseum OAI.
 * Raw responses are preserved; no normalisation happens here.
 *
 * Usage: node scripts/data/acquire-phase03.mjs
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = process.cwd();
const RAW = join(ROOT, 'data', 'raw', 'phase-03');
const CLEVELAND = join(RAW, 'cleveland');
const RIJKS = join(RAW, 'rijks');
const UA = 'ATLAS-OF-CULTURAL-CONNECTIONS/0.7 (student research project)';
const QUERIES = [
  'china',
  'japan',
  'india',
  'iran',
  'egypt',
  'peru',
  'mexico',
  'greece',
  'italy',
  'indonesia',
  'turkey',
  'nigeria',
];

const decode = (value) =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();

function tag(block, name) {
  const match = block.match(new RegExp(`<dc:${name}[^>]*>([\\s\\S]*?)</dc:${name}>`));
  return match ? decode(match[1].replace(/<[^>]+>/g, '')) : null;
}

async function main() {
  await mkdir(CLEVELAND, { recursive: true });
  await mkdir(RIJKS, { recursive: true });

  const selected = [];
  const seen = new Set();
  for (const query of QUERIES) {
    const url = `https://openaccess-api.clevelandart.org/api/artworks/?q=${encodeURIComponent(query)}&limit=6&cc0=1`;
    const response = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!response.ok) throw new Error(`Cleveland ${query}: ${response.status}`);
    const payload = await response.json();
    await writeFile(join(CLEVELAND, `search-${query}.json`), JSON.stringify(payload, null, 2) + '\n', 'utf8');
    for (const artwork of payload.data ?? []) {
      if (selected.length >= 36) break;
      if (artwork.share_license_status !== 'CC0') continue;
      if (!artwork.images?.web?.url || !artwork.culture?.length) continue;
      if (seen.has(artwork.id)) continue;
      seen.add(artwork.id);
      selected.push({
        provider: 'Cleveland Museum of Art',
        id: String(artwork.id),
        title: artwork.title,
        accession: artwork.accession_number,
        culture: artwork.culture.join('; '),
        type: artwork.type,
        department: artwork.department,
        date: artwork.creation_date,
        begin: artwork.creation_date_earliest,
        end: artwork.creation_date_latest,
        tombstone: artwork.tombstone,
        creators: artwork.creators ?? [],
        url: artwork.url,
        image: artwork.images.web.url,
        imageCredit: artwork.image_credit ?? artwork.creditline ?? null,
        creditline: artwork.creditline,
        license: artwork.share_license_status,
        query,
      });
    }
  }
  await writeFile(join(CLEVELAND, 'selected.json'), JSON.stringify(selected, null, 2) + '\n', 'utf8');

  const oaiUrl = 'https://data.rijksmuseum.nl/oai?verb=ListRecords&metadataPrefix=oai_dc&set=261233';
  const oaiResponse = await fetch(oaiUrl, { headers: { 'User-Agent': UA } });
  if (!oaiResponse.ok) throw new Error(`Rijksmuseum OAI: ${oaiResponse.status}`);
  const xml = await oaiResponse.text();
  await writeFile(join(RIJKS, 'listrecords-261233.xml'), xml, 'utf8');

  const records = [];
  for (const block of xml.split('<record>').slice(1)) {
    if (records.length >= 12) break;
    const identifier = tag(block, 'identifier');
    const rights = tag(block, 'rights') ?? '';
    if (!identifier || !/publicdomain/i.test(rights)) continue;
    const image = tag(block, 'relation');
    if (!image || !/\.(jpg|jpeg|png)/i.test(image)) continue;
    records.push({
      provider: 'Rijksmuseum',
      id: identifier.split('/').pop(),
      identifier,
      title: tag(block, 'title'),
      coverage: tag(block, 'coverage'),
      creator: tag(block, 'creator'),
      date: tag(block, 'date'),
      description: tag(block, 'description'),
      subject: tag(block, 'subject'),
      format: tag(block, 'format'),
      type: tag(block, 'type'),
      rights,
      image,
      accession: tag(block, 'identifier'),
    });
  }
  await writeFile(join(RIJKS, 'selected.json'), JSON.stringify(records, null, 2) + '\n', 'utf8');

  console.log(JSON.stringify({
    cleveland: selected.length,
    rijksmuseum: records.length,
    total: selected.length + records.length,
    queries: QUERIES.length,
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
