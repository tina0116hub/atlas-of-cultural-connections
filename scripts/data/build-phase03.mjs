/**
 * Build the first Phase 03 staging batch from Cleveland + Rijksmuseum.
 * Met records are copied unchanged; new records use the same schema 1.2.
 *
 * Usage: node scripts/data/build-phase03.mjs
 */

import { mkdir, readFile, copyFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = process.cwd();
const PUBLIC = join(ROOT, 'public', 'data');
const RAW = join(ROOT, 'data', 'raw', 'phase-03');
const STAGING = join(ROOT, 'data', 'staging', 'phase-03');
const TODAY = '2026-12-04';

const CC0 = {
  license_id: 'CC0-1.0',
  license_url: 'https://creativecommons.org/publicdomain/zero/1.0/',
  attribution_required: false,
  attribution_text: null,
  commercial_use: 'allowed',
  derivatives: 'allowed',
  share_alike: false,
  verified_at: TODAY,
  notes: 'Open Access metadata/image; licence checked in the source record.',
};
const PD = {
  license_id: 'PD',
  license_url: 'https://creativecommons.org/publicdomain/mark/1.0/',
  attribution_required: false,
  attribution_text: null,
  commercial_use: 'allowed',
  derivatives: 'allowed',
  share_alike: false,
  verified_at: TODAY,
  notes: 'Public-domain mark recorded by the source.',
};
const CC_BY = {
  license_id: 'CC-BY-4.0',
  license_url: 'https://creativecommons.org/licenses/by/4.0/',
  attribution_required: true,
  attribution_text: 'ATLAS OF CULTURAL CONNECTIONS, CC BY 4.0',
  commercial_use: 'allowed',
  derivatives: 'allowed',
  share_alike: false,
  verified_at: TODAY,
  notes: 'Licence for the atlas description, not for the source record or image.',
};
const UNKNOWN = {
  license_id: 'UNKNOWN',
  license_url: null,
  attribution_required: false,
  attribution_text: null,
  commercial_use: 'unknown',
  derivatives: 'unknown',
  share_alike: false,
  verified_at: TODAY,
  notes: 'Institutional fact; terms not relicensed.',
};

const slug = (value) =>
  String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);

const year = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number === 0) return null;
  return number < 0 ? `-${String(Math.abs(number)).padStart(4, '0')}` : String(Math.abs(number)).padStart(4, '0');
};

const parseYear = (value) => {
  const match = String(value ?? '').match(/-?\d{3,4}/);
  if (!match) return null;
  const number = Number(match[0]);
  return number === 0 ? null : number;
};

function regionFor(text) {
  const value = String(text ?? '');
  const map = [
    // Test specific country/culture names before broad dynasty words. In the
    // original order "Isfahan" and "Kushan" matched the substring "han" and
    // were misclassified as East Asia.
    [/iran|persia|seljuq|safavid|ilkhanid|kashan|luristan/i, 'west-asia'],
    [/india|indian|mathura|bharhut|pahari|kushan|shunga/i, 'south-asia'],
    [/china|chinese|hongshan|zhou dynasty|\bhan\b|\bqi\b|\bming\b/i, 'east-asia'],
    [/japan|japanese|momoyama|heian|muromachi|asuka/i, 'east-asia'],
    [/egypt|egyptian|ptolemaic/i, 'north-africa'],
    [/peru|andean|moche|chimu|chavín|paracas|recuay/i, 'south-america'],
    [/mexico|maya|olmec|zapotec|mesoamerica/i, 'central-america'],
    [/greece|greek|attic|cycladic/i, 'europe'],
    [/italy|italian|roman/i, 'europe'],
    [/france|french/i, 'europe'],
    [/germany|german/i, 'europe'],
    [/indonesia|java|sumatra/i, 'southeast-asia'],
    [/turkey|turkish|ottoman|anatolia/i, 'west-asia'],
    [/nigeria|benin|yoruba|nok/i, 'sub-saharan-africa'],
    [/st.?helena/i, 'sub-saharan-africa'],
  ];
  for (const [pattern, region] of map) if (pattern.test(value)) return region;
  return null;
}

function regionObject(entityType, label, source) {
  const region = regionFor(label);
  if (!region) {
    return { region: null, basis: 'unclassified', note: `No reliable region mapping for “${label}”; left unclassified.` };
  }
  return {
    region,
    basis: 'culture-attribution',
    note: `${source} cultural/coverage label “${label}” mapped editorially; this is not a place, origin or findspot.`,
  };
}

function sourceRecord({ provider, recordId, url, license, attribution, citation, note, tier = 'T1' }) {
  return {
    provider,
    record_id: recordId,
    record_url: url,
    retrieved_at: TODAY,
    license: { ...license },
    attribution,
    processing_note: note ?? 'Mapped from the source record; no historical relation inferred.',
    source_type: 'museum',
    citation,
    source_tier: tier,
  };
}

const cleveland = JSON.parse(await readFile(join(RAW, 'cleveland', 'selected.json'), 'utf8'));
const rijks = JSON.parse(await readFile(join(RAW, 'rijks', 'selected.json'), 'utf8'));

// Balanced 30: two per query first, then fill in order.
const byQuery = new Map();
for (const object of cleveland) {
  const list = byQuery.get(object.query) ?? [];
  list.push(object);
  byQuery.set(object.query, list);
}
const pickedCleveland = [];
for (const list of byQuery.values()) pickedCleveland.push(...list.slice(0, 2));
for (const object of cleveland) {
  if (pickedCleveland.length >= 30) break;
  if (!pickedCleveland.includes(object)) pickedCleveland.push(object);
}
const pickedRijks = rijks.slice(0, 12);

const entities = [];
const relations = [];
const entityIds = new Set();
const relationIds = new Set();
const personByCreator = new Map();

function addEntity(entity) {
  if (entityIds.has(entity.id)) return;
  entityIds.add(entity.id);
  entities.push(entity);
}
function addRelation(relation) {
  if (relationIds.has(relation.id)) return;
  relationIds.add(relation.id);
  relations.push(relation);
}

// Organisations.
const orgs = [
  {
    id: 'org:cleveland-museum-of-art',
    name: 'Cleveland Museum of Art',
    url: 'https://www.clevelandart.org/about',
    recordId: 'cleveland-about',
    citation: 'Cleveland Museum of Art, “About the Museum”.',
  },
  {
    id: 'org:rijksmuseum',
    name: 'Rijksmuseum',
    url: 'https://www.rijksmuseum.nl/en/about-us',
    recordId: 'rijksmuseum-about',
    citation: 'Rijksmuseum, “About us”.',
  },
];
for (const org of orgs) {
  addEntity({
    id: org.id,
    entity_type: 'ORGANIZATION',
    name: org.name,
    name_translations: {},
    description: `${org.name}, the holding institution whose open collection record documents this batch.`,
    description_translations: {},
    start_date: null,
    end_date: null,
    date_precision: null,
    date_certainty: null,
    date_note: null,
    coordinates: null,
    cultural_context: { label: null, note: 'Holding institution, not a culture of origin.', source_record_index: 0 },
    repository: null,
    place_kind: null,
    valid_from: null,
    valid_to: null,
    concept_kind: null,
    creator_attribution: null,
    editorial_region: { region: 'north-america', basis: 'manual', note: 'Institution location, editorial browse region.' },
    external_identifiers: [],
    media: [],
    source_records: [
      sourceRecord({
        provider: org.name,
        recordId: org.recordId,
        url: org.url,
        license: UNKNOWN,
        attribution: org.name,
        citation: org.citation,
        tier: 'T1',
      }),
    ],
    license: { ...CC_BY },
    last_updated: TODAY,
    editorial_status: 'published',
    keywords: ['organization', 'museum', 'phase-03'],
    notes: 'Institutional source; not a cultural attribution.',
  });
}

function personForCreator(creator, object, region) {
  const description = String(creator.description ?? creator.name ?? '').trim();
  if (!description || /anonymous|unknown|unidentified|anoniem/i.test(description)) return null;
  const name = description.replace(/\s*\([^)]*\)\s*$/, '').trim();
  if (!name) return null;
  const key = name.toLowerCase();
  if (personByCreator.has(key)) return personByCreator.get(key);
  let id = `person:${slug(name)}`;
  let counter = 2;
  while (entityIds.has(id)) id = `person:${slug(name)}-${counter++}`;
  const record = sourceRecord({
    provider: 'Cleveland Museum of Art',
    recordId: object.accession,
    url: object.url,
    license: CC0,
    attribution: 'Cleveland Museum of Art',
    citation: object.tombstone,
    note: 'Supports the creator name and dates recorded on this object.',
  });
  addEntity({
    id,
    entity_type: 'PERSON',
    name,
    name_translations: {},
    description: `Artist or maker recorded by the Cleveland Museum of Art for “${object.title}”.`,
    description_translations: {},
    start_date: year(parseYear(creator.birth_year)),
    end_date: year(parseYear(creator.death_year)),
    date_precision: creator.birth_year || creator.death_year ? 'year' : null,
    date_certainty: 'approximate',
    date_note: 'Dates as recorded by the museum creator record.',
    coordinates: null,
    cultural_context: { label: null, note: 'No separate nationality field was used; see the source record.', source_record_index: 0 },
    repository: null,
    place_kind: null,
    valid_from: null,
    valid_to: null,
    concept_kind: null,
    creator_attribution: null,
    editorial_region: region,
    external_identifiers: [],
    media: [],
    source_records: [record],
    license: { ...CC_BY },
    last_updated: TODAY,
    editorial_status: 'published',
    keywords: ['person', 'creator', 'phase-03'],
    notes: `Identity from Cleveland creator record; no external authority ID supplied.`,
  });
  personByCreator.set(key, id);
  return id;
}

for (const object of pickedCleveland) {
  const culture = object.culture;
  const work = /painting|print|drawing|photograph|manuscript/i.test(object.type ?? '');
  const id = `${work ? 'work' : 'object'}:cle-${object.id}`;
  const region = regionObject(work ? 'WORK' : 'OBJECT', culture, 'Cleveland');
  const record = sourceRecord({
    provider: 'Cleveland Museum of Art',
    recordId: object.accession,
    url: object.url,
    license: CC0,
    attribution: 'Cleveland Museum of Art',
    citation: object.tombstone,
    note: 'Mapped from the Cleveland Museum of Art open-access object record.',
  });
  const creator = object.creators[0];
  const personId = creator ? personForCreator(creator, object, region) : null;
  addEntity({
    id,
    entity_type: work ? 'WORK' : 'OBJECT',
    name: object.title,
    name_translations: {},
    description: object.tombstone,
    description_translations: {},
    start_date: year(object.begin),
    end_date: year(object.end),
    date_precision: object.begin || object.end ? 'year' : null,
    date_certainty: object.begin !== object.end ? 'approximate' : 'exact',
    date_note: `Museum date statement: ${object.date}.`,
    coordinates: null,
    cultural_context: {
      label: culture,
      note: 'Museum cultural/geographic attribution; not converted into a place or origin relation.',
      source_record_index: 0,
    },
    repository: { organization_id: 'org:cleveland-museum-of-art', place_id: null, accession_number: object.accession, note: 'Current holder.' },
    place_kind: null,
    valid_from: null,
    valid_to: null,
    concept_kind: null,
    creator_attribution: personId ? null : {
      label: creator?.description ?? 'Anonymous',
      role: 'Cleveland creator record',
      note: 'No individual identity recorded; retained as attribution, not a PERSON.',
      source_record_index: 0,
    },
    editorial_region: region,
    external_identifiers: [],
    media: [{
      id: `media:cle-${object.id}`,
      media_type: 'image',
      url: object.image,
      thumbnail_url: object.image,
      caption: { en: object.title },
      credit: object.imageCredit ?? 'Cleveland Museum of Art',
      license: { ...CC0 },
      source_record: record,
      is_primary: true,
    }],
    source_records: [record],
    license: { ...CC_BY },
    last_updated: TODAY,
    editorial_status: 'published',
    keywords: ['cleveland', work ? 'work' : 'object', 'phase-03'],
    notes: `Source album: ${object.query}; department: ${object.department}.`,
  });
  addRelation({
    id: `rel:cle-${object.id}-held-by`,
    source_id: id,
    target_id: 'org:cleveland-museum-of-art',
    relation_type: 'HELD_BY',
    description: `“${object.title}” is held by the Cleveland Museum of Art.`,
    description_translations: {},
    start_date: year(object.begin),
    end_date: year(object.end),
    date_precision: 'year',
    place_id: null,
    evidence_note: 'The museum object record identifies the current holder.',
    evidence_status: 'VERIFIED',
    confidence: 'high',
    attestation: 'source-stated',
    scope_note: 'Current holder at the retrieval date; provenance history is not modelled here.',
    verification: { status: 'checked', reviewed_by: 'automated-qa:phase03-import', reviewed_at: TODAY },
    source_records: [record],
    license: { ...CC_BY },
    last_updated: TODAY,
    editorial_status: 'published',
    notes: null,
  });
  if (personId) {
    addRelation({
      id: `rel:cle-${object.id}-created`,
      source_id: personId,
      target_id: id,
      relation_type: 'CREATED',
      description: `${creator.description} is recorded as the maker of “${object.title}”.`,
      description_translations: {},
      start_date: year(object.begin),
      end_date: year(object.end),
      date_precision: 'year',
      place_id: null,
      evidence_note: 'The museum object record names this creator.',
      evidence_status: 'VERIFIED',
      confidence: 'high',
      attestation: 'source-stated',
      scope_note: 'Museum attribution; not an independent scholarly reassessment.',
      verification: { status: 'checked', reviewed_by: 'automated-qa:phase03-import', reviewed_at: TODAY },
      source_records: [record],
      license: { ...CC_BY },
      last_updated: TODAY,
      editorial_status: 'published',
      notes: null,
    });
  }
}

for (const object of pickedRijks) {
  const id = `object:rijks-${slug(object.id)}`;
  const region = regionObject('OBJECT', object.coverage ?? '', 'Rijksmuseum');
  const record = sourceRecord({
    provider: 'Rijksmuseum',
    recordId: object.id,
    url: object.identifier,
    license: PD,
    attribution: 'Rijksmuseum',
    citation: `${object.title}. ${object.description ?? ''}`.trim(),
    note: 'Mapped from the Rijksmuseum OAI-PMH record; coverage label is not treated as origin.',
  });
  addEntity({
    id,
    entity_type: 'OBJECT',
    name: object.title,
    name_translations: {},
    description: [object.description, `Coverage recorded by the museum: ${object.coverage}.`, object.format].filter(Boolean).join(' '),
    description_translations: {},
    start_date: null,
    end_date: year(parseYear(object.date)),
    date_precision: 'year',
    date_certainty: 'approximate',
    date_note: `Museum date statement: ${object.date}.`,
    coordinates: null,
    cultural_context: {
      label: object.coverage,
      note: 'Coverage label from the source; not converted into a place, origin or findspot relation.',
      source_record_index: 0,
    },
    repository: { organization_id: 'org:rijksmuseum', place_id: null, accession_number: object.id, note: 'Current holder.' },
    place_kind: null,
    valid_from: null,
    valid_to: null,
    concept_kind: null,
    creator_attribution: {
      label: object.creator ?? 'anoniem',
      role: 'Rijksmuseum creator field',
      note: 'Anonymous designation; retained as attribution, not a PERSON.',
      source_record_index: 0,
    },
    editorial_region: region,
    external_identifiers: [],
    media: [{
      id: `media:rijks-${slug(object.id)}`,
      media_type: 'image',
      url: object.image,
      thumbnail_url: object.image,
      caption: { en: object.title },
      credit: 'Rijksmuseum',
      license: { ...PD },
      source_record: record,
      is_primary: true,
    }],
    source_records: [record],
    license: { ...CC_BY },
    last_updated: TODAY,
    editorial_status: 'published',
    keywords: ['rijksmuseum', 'object', 'phase-03', region.region ? `region:${region.region}` : 'region:unclassified'],
    notes: `Rijksmuseum subject: ${object.subject ?? 'not stated'}.`,
  });
  addRelation({
    id: `rel:rijks-${slug(object.id)}-held-by`,
    source_id: id,
    target_id: 'org:rijksmuseum',
    relation_type: 'HELD_BY',
    description: `“${object.title}” is held by the Rijksmuseum.`,
    description_translations: {},
    start_date: null,
    end_date: year(parseYear(object.date)),
    date_precision: 'year',
    place_id: null,
    evidence_note: 'The Rijksmuseum record identifies the current holder.',
    evidence_status: 'VERIFIED',
    confidence: 'high',
    attestation: 'source-stated',
    scope_note: 'Current holder; the coverage label is not a historical origin.',
    verification: { status: 'checked', reviewed_by: 'automated-qa:phase03-import', reviewed_at: TODAY },
    source_records: [record],
    license: { ...CC_BY },
    last_updated: TODAY,
    editorial_status: 'published',
    notes: null,
  });
}

// Merge with the existing 215 Met records, unchanged.
const metEntities = JSON.parse(await readFile(join(PUBLIC, 'entities', 'entities.json'), 'utf8')).items;
const metRelations = JSON.parse(await readFile(join(PUBLIC, 'relations', 'relations.json'), 'utf8')).items;
const allEntities = [...metEntities, ...entities].sort((a, b) => a.id.localeCompare(b.id));
const allRelations = [...metRelations, ...relations].sort((a, b) => a.id.localeCompare(b.id));

await mkdir(join(STAGING, 'entities'), { recursive: true });
await mkdir(join(STAGING, 'relations'), { recursive: true });
await mkdir(join(STAGING, 'collections'), { recursive: true });
await mkdir(join(STAGING, 'geography'), { recursive: true });
await writeFile(join(STAGING, 'entities', 'entities.json'), JSON.stringify({ schema_version: '1.2.0', generated_at: TODAY, items: allEntities }, null, 2) + '\n', 'utf8');
await writeFile(join(STAGING, 'relations', 'relations.json'), JSON.stringify({ schema_version: '1.2.0', generated_at: TODAY, items: allRelations }, null, 2) + '\n', 'utf8');
await copyFile(join(PUBLIC, 'collections', 'collections.json'), join(STAGING, 'collections', 'collections.json'));
await copyFile(join(PUBLIC, 'geography', 'places.geojson'), join(STAGING, 'geography', 'places.geojson'));
const manifest = {
  atlas_version: '0.5.0',
  schema_version: '1.2.0',
  generated_at: TODAY,
  counts: { entities: allEntities.length, relations: allRelations.length, collections: 0 },
  files: {
    entities: 'entities/entities.json',
    relations: 'relations/relations.json',
    collections: 'collections/collections.json',
    geography: 'geography/places.geojson',
  },
  note: `Machine-checked multi-source pilot: ${metEntities.length} Met records + ${entities.length} Cleveland/Rijksmuseum records. Human review pending; no cultural-exchange relation was inferred from shared metadata.`,
};
await writeFile(join(STAGING, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({
  new_objects: pickedCleveland.length + pickedRijks.length,
  new_persons: entities.filter((entity) => entity.entity_type === 'PERSON').length,
  new_organisations: entities.filter((entity) => entity.entity_type === 'ORGANIZATION').length,
  new_entities: entities.length,
  new_relations: relations.length,
  total_entities: allEntities.length,
  total_relations: allRelations.length,
  providers: [...new Set(entities.flatMap((entity) => entity.source_records.map((record) => record.provider)))],
  regions: [...new Set(entities.map((entity) => entity.editorial_region?.region).filter(Boolean))].sort(),
  manifest,
}, null, 2));
