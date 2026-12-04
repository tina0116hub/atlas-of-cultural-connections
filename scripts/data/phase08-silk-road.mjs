import { readFileSync, writeFileSync } from 'node:fs';

const ENTITIES = 'public/data/entities/entities.json';
const RELATIONS = 'public/data/relations/relations.json';
const TODAY = '2026-12-05';

const textLicense = {
  license_id: 'CC-BY-4.0',
  license_url: 'https://creativecommons.org/licenses/by/4.0/',
  attribution_required: true,
  attribution_text: 'ATLAS OF CULTURAL CONNECTIONS, CC BY 4.0',
  commercial_use: 'allowed',
  derivatives: 'allowed',
  share_alike: false,
  verified_at: TODAY,
  notes: 'Licence for the atlas description, not for the source record.',
};

const sourceLicense = {
  license_id: 'proprietary',
  license_url: null,
  attribution_required: true,
  attribution_text: null,
  commercial_use: 'prohibited',
  derivatives: 'prohibited',
  share_alike: false,
  verified_at: TODAY,
  notes: 'Reference consulted for facts; the source page itself is not reproduced.',
};

function sourceRecord({ provider, recordId, url, citation, tier, type = 'scholarly-article' }) {
  return {
    provider,
    record_id: recordId,
    record_url: url,
    retrieved_at: TODAY,
    license: { ...sourceLicense },
    attribution: provider,
    processing_note: 'Used for the named place/person/concept and for the relation evidence note; no image was copied.',
    source_type: type,
    citation,
    source_tier: tier,
  };
}

const UW_CHANGAN = sourceRecord({
  provider: 'University of Washington, Silk Road Seattle',
  recordId: 'changan-xian',
  url: 'https://depts.washington.edu/silkroad/exhibit/tang/essay2.html',
  citation: "Daniel C. Waugh, 'Chang'an (Xian)', Silk Road Seattle, University of Washington.",
  tier: 'T2',
});
const UW_SAMARKAND = sourceRecord({
  provider: 'University of Washington, Silk Road Seattle',
  recordId: 'samarkand',
  url: 'https://depts.washington.edu/silkroad/cities/uz/samarkand/samarkand.html',
  citation: "Daniel C. Waugh, 'Samarkand', Silk Road Seattle, University of Washington.",
  tier: 'T2',
});
const PENN = sourceRecord({
  provider: 'Penn Museum, Expedition Magazine',
  recordId: 'silk-roads-in-history',
  url: 'https://www.penn.museum/sites/expedition/the-silk-roads-in-history/',
  citation: 'Daniel C. Waugh, "The Silk Roads in History," Expedition 52, no. 3 (2010).',
  tier: 'T2',
});
const BRIT_DUNHUANG = sourceRecord({
  provider: 'Encyclopaedia Britannica',
  recordId: 'dunhuang',
  url: 'https://www.britannica.com/place/Dunhuang',
  citation: "'Dunhuang', Encyclopaedia Britannica, accessed 2026-12-05.",
  tier: 'T3',
  type: 'encyclopedia',
});
const BRIT_KASHGAR = sourceRecord({
  provider: 'Encyclopaedia Britannica',
  recordId: 'kashgar',
  url: 'https://www.britannica.com/place/Kashgar',
  citation: "'Kashgar', Encyclopaedia Britannica, accessed 2026-12-05.",
  tier: 'T3',
  type: 'encyclopedia',
});
const BRIT_MERV = sourceRecord({
  provider: 'Encyclopaedia Britannica',
  recordId: 'merv',
  url: 'https://www.britannica.com/place/Merv',
  citation: "'Merv', Encyclopaedia Britannica, accessed 2026-12-05.",
  tier: 'T3',
  type: 'encyclopedia',
});
const BRIT_SILK = sourceRecord({
  provider: 'Encyclopaedia Britannica',
  recordId: 'silk-road-trade-route',
  url: 'https://www.britannica.com/topic/Silk-Road-trade-route',
  citation: "'Silk Road', Encyclopaedia Britannica, accessed 2026-12-05.",
  tier: 'T3',
  type: 'encyclopedia',
});

function place({ id, name, nameZh, description, source, region, start = null, end = null, precision = null, certainty = null, note }) {
  return {
    id,
    entity_type: 'PLACE',
    name,
    name_translations: nameZh ? { 'zh-Hans': nameZh } : {},
    description,
    description_translations: {},
    start_date: start,
    end_date: end,
    date_precision: precision,
    date_certainty: certainty,
    date_note: note ?? null,
    coordinates: null,
    cultural_context: {
      label: 'Silk Road historical node',
      note: 'Editorial identification as a node in the Silk Road network; not a claim that it was a findspot or an origin.',
      source_record_index: 0,
    },
    repository: null,
    place_kind: 'settlement',
    valid_from: null,
    valid_to: null,
    concept_kind: null,
    creator_attribution: null,
    editorial_region: {
      region,
      basis: 'manual',
      note: 'Editorial browse region for the Phase 08 Silk Road set; not an origin, findspot or route.',
    },
    external_identifiers: [],
    media: [],
    source_records: [source],
    license: { ...textLicense },
    last_updated: TODAY,
    editorial_status: 'published',
    keywords: ['topic:silk-road', 'place', 'phase-08', `region:${region}`, 'source:phase-08'],
    notes: 'Phase 08 node. No coordinates were assigned because the sources did not provide a verified point for this record.',
  };
}

function concept({ id, name, description, source, region, conceptKind = 'practice' }) {
  return {
    id,
    entity_type: 'CONCEPT',
    name,
    name_translations: {},
    description,
    description_translations: {},
    start_date: null,
    end_date: null,
    date_precision: null,
    date_certainty: null,
    date_note: null,
    coordinates: null,
    cultural_context: {
      label: 'Silk Road cultural exchange',
      note: 'A concept/process named by the cited source; not a claim that every instance is documented.',
      source_record_index: 0,
    },
    repository: null,
    place_kind: null,
    valid_from: null,
    valid_to: null,
    concept_kind: conceptKind,
    creator_attribution: null,
    editorial_region: {
      region,
      basis: 'manual',
      note: 'Editorial region for a cross-regional process; not a single place of origin.',
    },
    external_identifiers: [],
    media: [],
    source_records: [source],
    license: { ...textLicense },
    last_updated: TODAY,
    editorial_status: 'published',
    keywords: ['topic:silk-road', 'concept', 'phase-08', `region:${region}`, 'source:phase-08'],
    notes: 'Phase 08 process record.',
  };
}

function person({ id, name, description, source, region }) {
  return {
    id,
    entity_type: 'PERSON',
    name,
    name_translations: {},
    description,
    description_translations: {},
    start_date: null,
    end_date: null,
    date_precision: null,
    date_certainty: null,
    date_note: null,
    coordinates: null,
    cultural_context: {
      label: 'Traveller and translator',
      note: 'The source identifies Xuanzang as a Buddhist pilgrim and translator; no origin claim is added.',
      source_record_index: 0,
    },
    repository: null,
    place_kind: null,
    valid_from: null,
    valid_to: null,
    concept_kind: null,
    creator_attribution: null,
    editorial_region: {
      region,
      basis: 'manual',
      note: 'Editorial region for the person record; not a birthplace.',
    },
    external_identifiers: [],
    media: [],
    source_records: [source],
    license: { ...textLicense },
    last_updated: TODAY,
    editorial_status: 'published',
    keywords: ['topic:silk-road', 'people', 'phase-08', `region:${region}`, 'source:phase-08'],
    notes: 'Phase 08 person record; no exact birth or death date is asserted.',
  };
}

const newEntities = [
  place({
    id: 'place:changan',
    name: 'Chang’an',
    nameZh: '长安',
    description:
      'Ancient capital in north-central China, near modern Xi’an. The University of Washington Silk Road Seattle project describes it as the Han, Sui and Tang capital, a centre of Buddhist learning, and the point from which the first Chinese missions to Inner Asia departed.',
    source: UW_CHANGAN,
    region: 'east-asia',
    start: '-0202',
    precision: 'year',
    certainty: 'approximate',
    note: 'The source dates the construction of Han Chang’an to 202–200 BCE; the record uses 202 BCE as an approximate start.',
  }),
  place({
    id: 'place:dunhuang',
    name: 'Dunhuang',
    description:
      'Oasis and caravan town at the western edge of the Gansu Corridor, associated with the Mogao Caves and a long record of Buddhist art. Penn Museum describes the Mogao Caves at Dunhuang as the best-known surviving complex of Silk Road Buddhist cave temples.',
    source: PENN,
    region: 'east-asia',
  }),
  place({
    id: 'place:kashgar',
    name: 'Kashgar',
    description:
      'Oasis city at the western end of the Tarim Basin. Britannica describes it as a historical caravan centre at the foot of the Pamirs; this record uses the reference only for orientation and does not claim a specific route.',
    source: BRIT_KASHGAR,
    region: 'east-asia',
  }),
  place({
    id: 'place:samarkand',
    name: 'Samarkand',
    description:
      'Central Asian city in the Zerafshan valley. Silk Road Seattle describes it as a key place on Central Asian trade routes, home of the Sogdian merchant network, and a city where several religious traditions coexisted.',
    source: UW_SAMARKAND,
    region: 'central-asia',
    start: '-0329',
    precision: 'year',
    certainty: 'approximate',
    note: 'The source records Alexander’s capture of Maracanda in 329 BCE; the city is older, so this is only a documented terminus ante quem.',
  }),
  place({
    id: 'place:merv',
    name: 'Merv',
    description:
      'Ancient city in Central Asia near modern Mary, Turkmenistan. Britannica describes it as an Achaemenid satrapy, an Arab capital of Khorasan, and a major centre of Islamic learning under the Abbasids and Seljuqs.',
    source: BRIT_MERV,
    region: 'west-asia',
  }),
  place({
    id: 'place:baghdad',
    name: 'Baghdad',
    description:
      'Abbasid capital in West Asia. Penn Museum describes Baghdad as the capital of the Abbasid caliphate and a major intellectual centre where Persian traditions, Eastern Christian expertise and Chinese goods converged.',
    source: PENN,
    region: 'west-asia',
    start: '0750',
    precision: 'century',
    certainty: 'approximate',
    note: 'The source places the Abbasid capital at Baghdad in the second half of the 8th century; this is a century-level date.',
  }),
  concept({
    id: 'concept:buddhism',
    name: 'Buddhism',
    description:
      'A religious tradition whose spread into Central Asia and China is documented by Penn Museum through translations, cave temples and pilgrims. This record is about the historical transmission, not a claim that every Buddhist object is a Silk Road object.',
    source: PENN,
    region: 'south-asia',
    conceptKind: 'belief',
  }),
  concept({
    id: 'concept:sogdian-merchant-network',
    name: 'Sogdian merchant network',
    description:
      'A network of Sogdian merchants and settlements connecting Samarkand with Dunhuang and the Gansu Corridor. Silk Road Seattle cites Sogdian letters from 313–314 CE as evidence for commercial interests in precious metals, spices and cloth.',
    source: UW_SAMARKAND,
    region: 'central-asia',
  }),
  person({
    id: 'person:xuanzang',
    name: 'Xuanzang',
    description:
      'Chinese Buddhist monk, pilgrim and translator. Penn Museum describes his journey to India, his return through Dunhuang, and his translation of Indian scriptures; no birth or death date is asserted here.',
    source: PENN,
    region: 'east-asia',
  }),
];

const dataset = JSON.parse(readFileSync(ENTITIES, 'utf8'));
const existing = new Set(dataset.items.map((entity) => entity.id));
for (const entity of newEntities) {
  if (existing.has(entity.id)) throw new Error(`Duplicate entity id: ${entity.id}`);
  dataset.items.push(entity);
}
writeFileSync(ENTITIES, `${JSON.stringify(dataset, null, 2)}\n`, 'utf8');

const relationLicense = { ...textLicense };
function relation({ id, sourceId, targetId, type, description, evidenceNote, source, confidence = 'high', grade = 'VERIFIED', attestation = 'source-stated', placeId = null }) {
  return {
    id,
    source_id: sourceId,
    target_id: targetId,
    relation_type: type,
    description,
    description_translations: {},
    start_date: null,
    end_date: null,
    date_precision: null,
    place_id: placeId,
    evidence_note: evidenceNote,
    evidence_status: grade,
    confidence,
    attestation,
    scope_note: 'Phase 08 documented link. It is not a reconstructed road, itinerary or claim of direct exchange beyond the cited statement.',
    verification: {
      status: 'checked',
      reviewed_by: 'automated-qa:phase08-silk-road',
      reviewed_at: TODAY,
    },
    source_records: [source],
    license: relationLicense,
    last_updated: TODAY,
    editorial_status: 'published',
    notes: null,
  };
}

const newRelations = [
  relation({
    id: 'rel:phase08-changan-china',
    sourceId: 'place:changan',
    targetId: 'place:china',
    type: 'LOCATED_IN',
    description: 'Chang’an is located in north-central China.',
    evidenceNote: 'Silk Road Seattle describes Chang’an as an ancient capital in what is now Shaanxi Province, China.',
    source: UW_CHANGAN,
    placeId: 'place:china',
  }),
  relation({
    id: 'rel:phase08-dunhuang-china',
    sourceId: 'place:dunhuang',
    targetId: 'place:china',
    type: 'LOCATED_IN',
    description: 'Dunhuang is located in the Gansu Corridor of China.',
    evidenceNote: 'Penn Museum places Dunhuang on the Gansu Corridor and identifies it as a commercial and garrison town.',
    source: PENN,
    placeId: 'place:china',
  }),
  relation({
    id: 'rel:phase08-samarkand-uzbekistan',
    sourceId: 'place:samarkand',
    targetId: 'place:uzbekistan',
    type: 'LOCATED_IN',
    description: 'Samarkand is located in the Zerafshan valley in present-day Uzbekistan.',
    evidenceNote: 'Silk Road Seattle places Samarkand in the Zerafshan River valley in Central Asia, in present-day Uzbekistan.',
    source: UW_SAMARKAND,
    placeId: 'place:uzbekistan',
  }),
  relation({
    id: 'rel:phase08-samarkand-dunhuang',
    sourceId: 'place:samarkand',
    targetId: 'place:dunhuang',
    type: 'ASSOCIATED_WITH',
    description: 'Sogdian merchant settlements and letters connect Samarkand with Dunhuang.',
    evidenceNote:
      'Silk Road Seattle states that Sogdian colonies were established at Dunhuang, that letters of 313–314 CE were found there, and that the “home office” of one writer was Samarkand. The relation marks a documented network, not a single road.',
    source: UW_SAMARKAND,
    placeId: 'place:dunhuang',
  }),
  relation({
    id: 'rel:phase08-changan-buddhism',
    sourceId: 'place:changan',
    targetId: 'concept:buddhism',
    type: 'ASSOCIATED_WITH',
    description: 'Chang’an was a major centre of Buddhist learning, pilgrimage and translation.',
    evidenceNote:
      'Silk Road Seattle describes Chang’an as a centre of Buddhist learning where pilgrims and translators including Faxian and Kumarajiva resided around the early fifth century.',
    source: UW_CHANGAN,
    placeId: 'place:changan',
  }),
  relation({
    id: 'rel:phase08-dunhuang-buddhism',
    sourceId: 'place:dunhuang',
    targetId: 'concept:buddhism',
    type: 'ASSOCIATED_WITH',
    description: 'The Mogao Caves at Dunhuang preserve a long record of Buddhist art.',
    evidenceNote:
      'Penn Museum describes the Mogao Caves at Dunhuang as the best-known surviving complex of Silk Road Buddhist cave temples, with a continuous record from the early fifth century to the Yuan period.',
    source: PENN,
    placeId: 'place:dunhuang',
  }),
  relation({
    id: 'rel:phase08-samarkand-sogdian-network',
    sourceId: 'place:samarkand',
    targetId: 'concept:sogdian-merchant-network',
    type: 'ASSOCIATED_WITH',
    description: 'Samarkand was a home base of the Sogdian merchant network.',
    evidenceNote:
      'Silk Road Seattle identifies the Sogdians of Samarkand and the Zerafshan valley as a major merchant diaspora and cites their letters and settlements from Dunhuang to China.',
    source: UW_SAMARKAND,
    placeId: 'place:samarkand',
  }),
  relation({
    id: 'rel:phase08-xuanzang-changan',
    sourceId: 'person:xuanzang',
    targetId: 'place:changan',
    type: 'TRAVELLED_TO',
    description: 'Xuanzang left from and returned to Chang’an on his pilgrimage.',
    evidenceNote:
      'Silk Road Seattle states that Xuanzang left Chang’an in 629 and was greeted there on his return in 645; the relation records the documented departure and return, not a reconstructed itinerary.',
    source: UW_CHANGAN,
    placeId: 'place:changan',
  }),
  relation({
    id: 'rel:phase08-xuanzang-dunhuang',
    sourceId: 'person:xuanzang',
    targetId: 'place:dunhuang',
    type: 'TRAVELLED_TO',
    description: 'Xuanzang stopped at Dunhuang on his return journey.',
    evidenceNote:
      'Penn Museum states that Xuanzang stopped at Dunhuang on his return to China after about fifteen years; the source does not give a day-level date for the stop.',
    source: PENN,
    placeId: 'place:dunhuang',
  }),
  relation({
    id: 'rel:phase08-xuanzang-india',
    sourceId: 'person:xuanzang',
    targetId: 'place:india',
    type: 'TRAVELLED_TO',
    description: 'Xuanzang travelled to India in search of Buddhist scriptures.',
    evidenceNote:
      'Penn Museum describes Xuanzang’s route to the sources of Buddhist wisdom in India, through the Tarim Basin, mountains, Uzbekistan and Afghanistan. The relation records the destination, not a precise route.',
    source: PENN,
    placeId: 'place:india',
  }),
];

const relationDataset = JSON.parse(readFileSync(RELATIONS, 'utf8'));
const relationIds = new Set(relationDataset.items.map((item) => item.id));
for (const item of newRelations) {
  if (relationIds.has(item.id)) throw new Error(`Duplicate relation id: ${item.id}`);
  relationDataset.items.push(item);
}
writeFileSync(RELATIONS, `${JSON.stringify(relationDataset, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({
  added_entities: newEntities.map((entity) => ({ id: entity.id, type: entity.entity_type, name: entity.name })),
  added_relations: newRelations.map((item) => ({ id: item.id, type: item.relation_type, source: item.source_id, target: item.target_id })),
  counts: { entities: dataset.items.length, relations: relationDataset.items.length },
}, null, 2));
