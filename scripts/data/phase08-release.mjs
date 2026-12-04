import { readFileSync, writeFileSync } from 'node:fs';

const entities = JSON.parse(readFileSync('public/data/entities/entities.json', 'utf8')).items;
const relations = JSON.parse(readFileSync('public/data/relations/relations.json', 'utf8')).items;
const newEntityIds = new Set([
  'place:changan',
  'place:dunhuang',
  'place:kashgar',
  'place:samarkand',
  'place:merv',
  'place:baghdad',
  'concept:buddhism',
  'concept:sogdian-merchant-network',
  'person:xuanzang',
]);
const newRelationIds = new Set(
  relations.filter((relation) => relation.id.startsWith('rel:phase08-')).map((relation) => relation.id),
);

const release = {
  generated_at: '2026-12-05',
  release: 'phase-08-silk-road',
  schema_version: '1.2.0',
  atlas_version: '0.6.0',
  counts: { entities: entities.length, relations: relations.length, collections: 0 },
  added_entities: entities.filter((entity) => newEntityIds.has(entity.id)).map((entity) => ({
    id: entity.id,
    entity_type: entity.entity_type,
    name: entity.name,
    source_provider: entity.source_records[0]?.provider ?? null,
    source_tier: entity.source_records[0]?.source_tier ?? null,
  })),
  added_relations: relations.filter((relation) => newRelationIds.has(relation.id)).map((relation) => ({
    id: relation.id,
    source_id: relation.source_id,
    target_id: relation.target_id,
    relation_type: relation.relation_type,
    evidence_status: relation.evidence_status,
    attestation: relation.attestation,
    source_provider: relation.source_records[0]?.provider ?? null,
    source_tier: relation.source_records[0]?.source_tier ?? null,
  })),
  note:
    'Phase 08 adds only the nine explicitly listed Silk Road records and ten source-stated links. No collection, candidate relation, human-review status or existing entity was removed. The relations are documentation links, not reconstructed routes.',
};

writeFileSync('data/releases/phase-08-2026-12-05.json', `${JSON.stringify(release, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ entities: release.counts.entities, relations: release.counts.relations, added_entities: release.added_entities.length, added_relations: release.added_relations.length }, null, 2));
