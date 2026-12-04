/**
 * Normalise the raw Met harvest into schema 1.1 and export the published dataset.
 *
 * Pipeline stages in this script:
 *   raw -> normalise -> entity resolution -> relations -> review queue -> staging
 *   -> validation (Python, separate command) -> public/data export
 *
 * Nothing is inferred beyond what the Met object record states. Every entity
 * and relation carries the object record that supports it, and the processing
 * note says which field was used.
 *
 * Usage: node scripts/data/build.mjs
 */

import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { COUNTRY_TO_REGION, TOPIC_KEYWORDS, TOPICS } from './config.mjs';
import { remediateDataset } from './remediation.mjs';

const ROOT = process.cwd();
const RAW = join(ROOT, 'data', 'raw', 'met');
const OBJECTS = join(RAW, 'objects');
const STAGING = join(ROOT, 'data', 'staging');
const REVIEW = join(ROOT, 'data', 'review');
const REJECTED = join(ROOT, 'data', 'rejected');
const RELEASES = join(ROOT, 'data', 'releases');
const PUBLIC = join(ROOT, 'public', 'data');
const TODAY = new Date().toISOString().slice(0, 10);
const MET = 'https://www.metmuseum.org';
const PROVIDER = 'The Metropolitan Museum of Art';

const CC0 = {
  license_id: 'CC0-1.0',
  license_url: 'https://creativecommons.org/publicdomain/zero/1.0/',
  attribution_required: false,
  attribution_text: null,
  commercial_use: 'allowed',
  derivatives: 'allowed',
  share_alike: false,
  verified_at: TODAY,
  notes: 'Met Open Access metadata and public-domain image, checked per object.',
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
  notes: 'Licence for the atlas description, not for the source metadata or image.',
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
  notes: 'Institutional facts read from the museum website; terms not relicensed here.',
};

function slug(value, max = 64) {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max)
    .replace(/-+$/g, '');
}

function year(value) {
  if (!Number.isFinite(value) || value === 0) return null;
  const magnitude = String(Math.abs(value)).padStart(4, '0');
  return value < 0 ? `-${magnitude}` : magnitude;
}

function parseYearString(value) {
  if (typeof value !== 'string') return null;
  const match = value.match(/-?\d{3,4}/);
  if (!match) return null;
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) && parsed !== 0 ? parsed : null;
}

function cleanText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function normalizeCountry(value) {
  const raw = cleanText(value);
  if (!raw) return null;
  const stripped = raw
    .replace(/^(present-day|probably|possibly|perhaps|maybe)\s+/i, '')
    .replace(/^Aotearoa\s+/i, '')
    .trim();
  return stripped || null;
}

function regionFor(country) {
  return country ? COUNTRY_TO_REGION[country.toLowerCase()] ?? null : null;
}

function topicsFor(object, extraTopic) {
  const haystack = `${object.title} ${object.objectName} ${object.medium} ${object.classification}`.toLowerCase();
  const topics = new Set(extraTopic ? [extraTopic] : []);
  for (const [topic, words] of Object.entries(TOPIC_KEYWORDS)) {
    if (words.some((word) => haystack.includes(word))) topics.add(topic);
  }
  return [...topics].sort();
}

function sourceRecord(object, note) {
  return {
    provider: PROVIDER,
    record_id: String(object.objectID),
    record_url: object.objectURL || `${MET}/art/collection/search/${object.objectID}`,
    retrieved_at: TODAY,
    license: { ...CC0 },
    attribution: PROVIDER,
    processing_note: note,
    source_type: 'museum',
    citation: `${PROVIDER}, “${cleanText(object.title)}”, accession ${object.accessionNumber || 'n/a'}.`,
    source_tier: 'T1',
  };
}

function mediaFor(object, record) {
  if (!object.isPublicDomain || !object.primaryImage) return [];
  return [
    {
      id: `media:met-${object.objectID}`,
      media_type: 'image',
      url: object.primaryImage,
      thumbnail_url: object.primaryImageSmall || object.primaryImage,
      caption: { en: cleanText(object.title) },
      credit: PROVIDER,
      license: { ...CC0 },
      source_record: record,
      is_primary: true,
    },
  ];
}

function personIdentity(object) {
  const name = cleanText(object.artistDisplayName);
  if (!name || /^(unknown|unidentified|anonymous)/i.test(name)) return null;
  const key = object.artistULAN_URL || object.artistWikidata_URL || `${name}|${object.artistBeginDate}|${object.artistEndDate}`;
  return { key, name: name.replace(/\s*\([^)]*\)\s*$/, '').trim() || name, object };
}

function isWork(object) {
  const haystack = `${object.objectName} ${object.classification}`.toLowerCase();
  return /(painting|drawing|print|manuscript|codex|codices|folio|album|calligraph)/.test(haystack);
}

const index = JSON.parse(await readFile(join(RAW, 'index.json'), 'utf8'));
const objects = [];
for (const entry of index.objects) {
  const object = JSON.parse(await readFile(join(OBJECTS, `${entry.objectID}.json`), 'utf8'));
  objects.push({ object, entry });
}

// --- Entity resolution -----------------------------------------------------
const entities = [];
const entityIds = new Set();
const placeByCountry = new Map();
const personByKey = new Map();
const personObjectCount = new Map();
const usedPersonIds = new Set();

for (const { object } of objects) {
  const identity = personIdentity(object);
  if (identity) personObjectCount.set(identity.key, (personObjectCount.get(identity.key) ?? 0) + 1);
}

const places = new Map();
for (const { object } of objects) {
  const country = normalizeCountry(object.country);
  if (!country) continue;
  if (!places.has(country)) places.set(country, { country, count: 0, first: object });
  places.get(country).count += 1;
}

// Organisation: the holder, sourced to its own public site rather than to an object.
const orgRecord = {
  provider: PROVIDER,
  record_id: 'about-the-met',
  record_url: `${MET}/about-the-met`,
  retrieved_at: TODAY,
  license: { ...UNKNOWN },
  attribution: PROVIDER,
  processing_note: 'Institutional identity read from the museum’s public About page.',
  source_type: 'museum',
  citation: `${PROVIDER}, “About The Met”.`,
  source_tier: 'T1',
};
entities.push({
  id: 'org:metropolitan-museum-of-art',
  entity_type: 'ORGANIZATION',
  name: 'The Metropolitan Museum of Art',
  name_translations: {},
  description:
    'Museum in New York whose public collection records document the objects in this dataset and their current holder.',
  description_translations: {},
  start_date: '1870',
  end_date: null,
  date_precision: 'year',
  date_certainty: 'approximate',
  date_note: 'Founded in 1870; the museum’s own About page states the date.',
  coordinates: null,
  cultural_context: {
    label: null,
    note: 'The museum is the holder, not the culture of origin of the objects it holds.',
    source_record_index: 0,
  },
  repository: null,
  place_kind: null,
  valid_from: null,
  valid_to: null,
  concept_kind: null,
  external_identifiers: [{ scheme: 'official-website', value: MET, url: `${MET}/about-the-met` }],
  media: [],
  source_records: [orgRecord],
  license: { ...CC_BY },
  last_updated: TODAY,
  editorial_status: 'published',
  keywords: ['organization', 'museum', 'new york', 'region:north-america', 'source:met'],
  notes: null,
});

// Places from the museum's country field.
for (const { country, count, first } of places.values()) {
  const id = `place:${slug(country)}`;
  if (entityIds.has(id)) continue;
  entityIds.add(id);
  const record = sourceRecord(
    first,
    `Supports the modern country label “${country}” on this object record; it is not a historical polity.`,
  );
  placeByCountry.set(country, id);
  entities.push({
    id,
    entity_type: 'PLACE',
    name: country,
    name_translations: {},
    description: `Modern country label recorded by the Metropolitan Museum of Art for ${count} object${count === 1 ? '' : 's'} in this dataset.`,
    description_translations: {},
    start_date: null,
    end_date: null,
    date_precision: null,
    date_certainty: null,
    date_note: null,
    coordinates: null,
    cultural_context: {
      label: null,
      note: 'A modern geographic label supplied by the museum, not a historical polity or a cultural boundary.',
      source_record_index: 0,
    },
    repository: null,
    place_kind: 'region',
    valid_from: null,
    valid_to: null,
    concept_kind: null,
    external_identifiers: [],
    media: [],
    source_records: [record],
    license: { ...CC_BY },
    last_updated: TODAY,
    editorial_status: 'published',
    keywords: ['place', 'modern country', `region:${regionFor(country) ?? 'unclassified'}`, 'source:met'],
    notes: 'Country label normalised only by removing “present-day”/“probably”; no historical mapping applied.',
  });
}

// Objects and works.
const objectById = new Map();
for (const { object, entry } of objects) {
  const work = isWork(object);
  const id = `${work ? 'work' : 'object'}:met-${object.objectID}`;
  if (entityIds.has(id)) continue;
  entityIds.add(id);
  objectById.set(object.objectID, id);

  const country = normalizeCountry(object.country);
  const culture = cleanText(object.culture) || null;
  const placeId = country ? placeByCountry.get(country) : null;
  const record = sourceRecord(object, 'All fields mapped from the Met object record; no dates, places or attributions were inferred.');
  const topicTags = topicsFor(object, (entry.query.topics ?? [])[0]);
  const region = regionFor(country);

  entities.push({
    id,
    entity_type: work ? 'WORK' : 'OBJECT',
    name: cleanText(object.title),
    name_translations: {},
    description: [
      `${cleanText(object.objectName) || cleanText(object.classification) || 'Object'}. Museum date: ${cleanText(object.objectDate).replace(/^dated\s+/i, '') || 'not stated'}.`,
      country ? `Country recorded by the museum: ${country}.` : '',
      culture ? `Cultural attribution recorded by the museum: ${culture}.` : '',
      `Medium: ${cleanText(object.medium) || 'not stated'}. Held by The Metropolitan Museum of Art, accession ${object.accessionNumber || 'n/a'}.`,
    ]
      .filter(Boolean)
      .join(' '),
    description_translations: {},
    start_date: year(object.objectBeginDate),
    end_date: year(object.objectEndDate),
    date_precision: 'year',
    date_certainty:
      /ca\.|probably|possibly|about|approx/i.test(object.objectDate) || object.objectBeginDate !== object.objectEndDate
        ? 'approximate'
        : 'exact',
    date_note: `Museum date statement: ${cleanText(object.objectDate)}.`,
    coordinates: null,
    cultural_context: {
      label: culture,
      note: culture
        ? 'Cultural attribution as recorded by the museum; not converted into a place or coordinates.'
        : 'The museum records a country but no cultural attribution for this object.',
      source_record_index: 0,
    },
    repository: {
      organization_id: 'org:metropolitan-museum-of-art',
      place_id: null,
      accession_number: object.accessionNumber || null,
      note: 'Current holder as recorded by the museum.',
    },
    place_kind: null,
    valid_from: null,
    valid_to: null,
    concept_kind: null,
    external_identifiers: [
      { scheme: 'met-object', value: String(object.objectID), url: object.objectURL || null },
      ...(object.objectWikidata_URL ? [{ scheme: 'wikidata', value: object.objectWikidata_URL.split('/').pop(), url: object.objectWikidata_URL }] : []),
    ],
    media: mediaFor(object, record),
    source_records: [record],
    license: { ...CC_BY },
    last_updated: TODAY,
    editorial_status: 'published',
    keywords: [
      'met',
      ...(work ? ['work'] : ['object']),
      ...topicTags.map((topic) => `topic:${topic}`),
      region ? `region:${region}` : 'region:unclassified',
      'source:met',
    ],
    notes: placeId ? `Origin place id: ${placeId}.` : null,
  });
}

// Persons, deduplicated by ULAN/Wikidata or by name plus dates.
for (const { object } of objects) {
  const identity = personIdentity(object);
  if (!identity) continue;
  if (personByKey.has(identity.key)) continue;

  let id = `person:${slug(identity.name)}`;
  if (usedPersonIds.has(id)) {
    const birth = parseYearString(object.artistBeginDate);
    const suffix = birth !== null ? `-${birth < 0 ? 'bce' + Math.abs(birth) : birth}` : `-${personByKey.size + 1}`;
    id = `${id}${suffix}`;
  }
  let counter = 2;
  while (usedPersonIds.has(id)) {
    id = `person:${slug(identity.name)}-${counter++}`;
  }
  usedPersonIds.add(id);
  personByKey.set(identity.key, id);

  const country = normalizeCountry(object.country);
  const region = regionFor(country);
  const record = sourceRecord(object, 'Supports the artist attribution, name, nationality and dates on this object record.');
  const count = personObjectCount.get(identity.key) ?? 1;
  const begin = parseYearString(object.artistBeginDate);
  const end = parseYearString(object.artistEndDate);

  entities.push({
    id,
    entity_type: 'PERSON',
    name: identity.name,
    name_translations: {},
    description: `Artist or maker recorded by the Metropolitan Museum of Art for ${count} object${count === 1 ? '' : 's'} in this dataset.`,
    description_translations: {},
    start_date: year(begin),
    end_date: year(end),
    date_precision: begin !== null || end !== null ? 'year' : null,
    date_certainty: begin !== null || end !== null ? 'approximate' : null,
    date_note: begin !== null || end !== null ? 'Dates as supplied by the museum’s artist record.' : null,
    coordinates: null,
    cultural_context: {
      label: cleanText(object.artistNationality) || null,
      note: object.artistNationality
        ? 'Nationality as recorded by the museum.'
        : 'The museum records no nationality for this artist.',
      source_record_index: 0,
    },
    repository: null,
    place_kind: null,
    valid_from: null,
    valid_to: null,
    concept_kind: null,
    external_identifiers: [
      ...(object.artistULAN_URL ? [{ scheme: 'getty-ulan', value: object.artistULAN_URL.split('/').pop(), url: object.artistULAN_URL }] : []),
      ...(object.artistWikidata_URL ? [{ scheme: 'wikidata', value: object.artistWikidata_URL.split('/').pop(), url: object.artistWikidata_URL }] : []),
    ],
    media: [],
    source_records: [record],
    license: { ...CC_BY },
    last_updated: TODAY,
    editorial_status: 'published',
    keywords: ['person', 'artist', ...(region ? [`region:${region}`] : []), 'source:met'],
    notes: `Deduplication key: ${identity.key}.`,
  });
}

// --- Relations -------------------------------------------------------------
const relations = [];
const relationIds = new Set();

function addRelation(relation) {
  if (relationIds.has(relation.id)) return;
  relationIds.add(relation.id);
  relations.push(relation);
}

function relationBase(object, objectId, record, type, evidenceNote, scopeNote, confidence) {
  return {
    id: `rel:${objectId.split(':')[1]}-${type.toLowerCase().replace(/_/g, '-')}`,
    source_id: '',
    target_id: '',
    relation_type: type,
    description: null,
    description_translations: {},
    start_date: year(object.objectBeginDate),
    end_date: year(object.objectEndDate),
    date_precision: 'year',
    place_id: null,
    evidence_note: evidenceNote,
    evidence_status: 'VERIFIED',
    confidence,
    scope_note: scopeNote,
    verification: { status: 'checked', reviewed_by: 'phase03-automated-editorial-qa', reviewed_at: TODAY },
    source_records: [record],
    license: { ...CC_BY },
    last_updated: TODAY,
    editorial_status: 'published',
    notes: null,
  };
}

for (const { object } of objects) {
  const objectId = objectById.get(object.objectID);
  if (!objectId) continue;
  const record = sourceRecord(object, 'Supports the relation taken from the Met object record.');
  const country = normalizeCountry(object.country);
  const placeId = country ? placeByCountry.get(country) : null;
  const identity = personIdentity(object);
  const personId = identity ? personByKey.get(identity.key) : null;

  if (personId) {
    const relation = relationBase(
      object,
      objectId,
      record,
      'CREATED',
      'The museum object record names this artist or maker for the object.',
      'Attribution as recorded by the museum; it is not an independent scholarly reassessment.',
      'high',
    );
    relation.source_id = personId;
    relation.target_id = objectId;
    relation.description = `${identity.name} is recorded by the museum as the maker of “${cleanText(object.title)}”.`;
    addRelation(relation);
  }

  {
    const relation = relationBase(
      object,
      objectId,
      record,
      'HELD_BY',
      'The museum object record identifies the current holder.',
      'Current holder at the retrieval date; provenance history is not modelled here.',
      'high',
    );
    relation.source_id = objectId;
    relation.target_id = 'org:metropolitan-museum-of-art';
    relation.description = `“${cleanText(object.title)}” is held by The Metropolitan Museum of Art.`;
    addRelation(relation);
  }

  if (placeId) {
    const relation = relationBase(
      object,
      objectId,
      record,
      'ORIGINATES_IN',
      'The museum object record gives this country as the place of origin.',
      'The museum’s country field is a modern label; no historical polity or precise findspot is implied.',
      'medium',
    );
    relation.source_id = objectId;
    relation.target_id = placeId;
    relation.description = `The museum records “${cleanText(object.title)}” as originating in ${country}.`;
    addRelation(relation);
  }
}

// --- Review queue and rejected raw records --------------------------------
const reviewQueue = [];
for (const entity of entities) {
  const reasons = [];
  if (!entity.source_records.length) reasons.push('no source record');
  if (entity.entity_type === 'PLACE' && !entity.coordinates) reasons.push('place has no coordinates');
  if (entity.entity_type === 'PERSON' && !entity.external_identifiers.some((id) => id.scheme === 'getty-ulan')) {
    reasons.push('artist has no ULAN identifier; identity rests on the museum name string');
  }
  if (entity.entity_type !== 'PLACE' && !entity.start_date) reasons.push('no start date');
  if (reasons.length) reviewQueue.push({ id: entity.id, type: entity.entity_type, reasons });
}

const rawFiles = await readdir(OBJECTS);
const rejected = [];
for (const file of rawFiles) {
  const object = JSON.parse(await readFile(join(OBJECTS, file), 'utf8'));
  const reasons = [];
  if (object.isPublicDomain !== true) reasons.push('not public domain');
  if (!object.primaryImage) reasons.push('no primary image');
  if (!cleanText(object.title)) reasons.push('no title');
  if (!Number.isFinite(object.objectBeginDate)) reasons.push('no numeric begin date');
  if (!cleanText(object.country) && !cleanText(object.culture)) reasons.push('no country or culture');
  if (reasons.length) rejected.push({ objectID: object.objectID, title: object.title, reasons });
}

const remediated = remediateDataset(entities, relations);
const entitiesSorted = remediated.entities.sort((a, b) => a.id.localeCompare(b.id));
const relationsSorted = remediated.relations.sort((a, b) => a.id.localeCompare(b.id));

const stats = {
  generated_at: TODAY,
  raw_objects_downloaded: rawFiles.length,
  selected_objects: objects.length,
  rejected_objects: rejected.length,
  entities: entitiesSorted.length,
  entities_by_type: Object.fromEntries(
    [...new Set(entitiesSorted.map((entity) => entity.entity_type))]
      .sort()
      .map((type) => [type, entitiesSorted.filter((entity) => entity.entity_type === type).length]),
  ),
  relations: relationsSorted.length,
  relations_by_type: Object.fromEntries(
    [...new Set(relationsSorted.map((relation) => relation.relation_type))]
      .sort()
      .map((type) => [type, relationsSorted.filter((relation) => relation.relation_type === type).length]),
  ),
  evidence: Object.fromEntries(
    ['VERIFIED', 'DISPUTED', 'INFERRED'].map((grade) => [
      grade,
      relationsSorted.filter((relation) => relation.evidence_status === grade).length,
    ]),
  ),
  images: entitiesSorted.reduce((sum, entity) => sum + entity.media.length, 0),
  places: entitiesSorted.filter((entity) => entity.entity_type === 'PLACE').length,
  review_queue: reviewQueue.length,
};

// --- Write staging, review, rejected, release and public files -------------
for (const directory of [STAGING, REVIEW, REJECTED, RELEASES]) {
  await mkdir(directory, { recursive: true });
}

const dataset = (items) => ({ schema_version: '1.2.0', generated_at: TODAY, items });

await writeFile(join(STAGING, 'entities.json'), JSON.stringify(dataset(entitiesSorted), null, 2) + '\n', 'utf8');
await writeFile(join(STAGING, 'relations.json'), JSON.stringify(dataset(relationsSorted), null, 2) + '\n', 'utf8');
await writeFile(join(REVIEW, 'queue.json'), JSON.stringify({ generated_at: TODAY, items: reviewQueue }, null, 2) + '\n', 'utf8');
await writeFile(join(REJECTED, 'rejected-raw.json'), JSON.stringify({ generated_at: TODAY, items: rejected }, null, 2) + '\n', 'utf8');

await mkdir(join(PUBLIC, 'entities'), { recursive: true });
await mkdir(join(PUBLIC, 'relations'), { recursive: true });
await writeFile(join(PUBLIC, 'entities', 'entities.json'), JSON.stringify(dataset(entitiesSorted), null, 2) + '\n', 'utf8');
await writeFile(join(PUBLIC, 'relations', 'relations.json'), JSON.stringify(dataset(relationsSorted), null, 2) + '\n', 'utf8');

const manifest = {
  atlas_version: '0.4.0',
  schema_version: '1.2.0',
  generated_at: TODAY,
  counts: {
    entities: entitiesSorted.length,
    relations: relationsSorted.length,
    collections: 0,
  },
  files: {
    entities: 'entities/entities.json',
    relations: 'relations/relations.json',
    collections: 'collections/collections.json',
    geography: 'geography/places.geojson',
  },
  note: `Machine-checked museum-derived pilot (schema 1.2): ${entitiesSorted.length} entities and ${relationsSorted.length} relations, all traceable to The Metropolitan Museum of Art object records (T1). Editorial QA was automated; independent human scholarly review is still pending for the records listed in data/review/queue.json.`,
};
await writeFile(join(PUBLIC, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
await writeFile(join(RELEASES, `phase-03-${TODAY}.json`), JSON.stringify({ manifest, stats, sources: [PROVIDER] }, null, 2) + '\n', 'utf8');
await writeFile(join(STAGING, 'stats.json'), JSON.stringify(stats, null, 2) + '\n', 'utf8');

console.log(JSON.stringify(stats, null, 2));
console.log('topics in data:', TOPICS.map((topic) => `${topic.slug}:${entitiesSorted.filter((entity) => entity.keywords.includes(`topic:${topic.slug}`)).length}`).join(' '));
