/**
 * One-off migration of the published Met pilot from schema 1.1 to 1.2.
 * Archives the old files first; nothing is deleted silently.
 *
 * Usage: node scripts/data/migrate-1.2.mjs
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { remediateDataset } from './remediation.mjs';

const ROOT = process.cwd();
const PUBLIC = join(ROOT, 'public', 'data');
const MIGRATIONS = join(ROOT, 'data', 'migrations', '2026-12-03-1.2.0');
const RELEASES = join(ROOT, 'data', 'releases');
const TODAY = new Date().toISOString().slice(0, 10);

const entitiesDataset = JSON.parse(await readFile(join(PUBLIC, 'entities', 'entities.json'), 'utf8'));
const relationsDataset = JSON.parse(await readFile(join(PUBLIC, 'relations', 'relations.json'), 'utf8'));
const manifest = JSON.parse(await readFile(join(PUBLIC, 'manifest.json'), 'utf8'));

await mkdir(MIGRATIONS, { recursive: true });
await mkdir(RELEASES, { recursive: true });
await writeFile(join(MIGRATIONS, 'before-entities.json'), JSON.stringify(entitiesDataset, null, 2) + '\n', 'utf8');
await writeFile(join(MIGRATIONS, 'before-relations.json'), JSON.stringify(relationsDataset, null, 2) + '\n', 'utf8');
await writeFile(join(MIGRATIONS, 'before-manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

const result = remediateDataset(entitiesDataset.items, relationsDataset.items);

const entityIds = new Set(result.entities.map((entity) => entity.id));
const relationIds = new Set(result.relations.map((relation) => relation.id));
for (const relation of result.relations) {
  if (!entityIds.has(relation.source_id) || !entityIds.has(relation.target_id)) {
    throw new Error(`relation ${relation.id} has a missing endpoint after migration`);
  }
  if (relationIds.size !== result.relations.length) {
    throw new Error('duplicate relation id after migration');
  }
}

const entityDataset = {
  schema_version: '1.2.0',
  generated_at: TODAY,
  items: result.entities,
};
const relationDataset = {
  schema_version: '1.2.0',
  generated_at: TODAY,
  items: result.relations,
};

await writeFile(join(PUBLIC, 'entities', 'entities.json'), JSON.stringify(entityDataset, null, 2) + '\n', 'utf8');
await writeFile(join(PUBLIC, 'relations', 'relations.json'), JSON.stringify(relationDataset, null, 2) + '\n', 'utf8');

const nextManifest = {
  ...manifest,
  atlas_version: '0.4.0',
  schema_version: '1.2.0',
  generated_at: TODAY,
  counts: {
    entities: result.entities.length,
    relations: result.relations.length,
    collections: 0,
  },
  note:
    'Machine-checked museum-derived pilot. 219 records from Met Open Access object records (T1); human review pending. Schema 1.2 separates source-stated claims, recorded country and editorial regions.',
};
await writeFile(join(PUBLIC, 'manifest.json'), JSON.stringify(nextManifest, null, 2) + '\n', 'utf8');

const migration = {
  schema_before: entitiesDataset.schema_version,
  schema_after: '1.2.0',
  generated_at: TODAY,
  counts_before: { entities: entitiesDataset.items.length, relations: relationsDataset.items.length },
  counts_after: { entities: result.entities.length, relations: result.relations.length },
  removed_entity_ids: result.removedEntityIds,
  removed_relation_ids: result.removedRelationIds,
  renamed_relations: result.renamedRelations,
  log: result.log,
};
await writeFile(join(MIGRATIONS, 'migration-log.json'), JSON.stringify(migration, null, 2) + '\n', 'utf8');
await writeFile(
  join(RELEASES, `phase-02c-remediation-${TODAY}.json`),
  JSON.stringify({ manifest: nextManifest, migration }, null, 2) + '\n',
  'utf8',
);

console.log(JSON.stringify({
  entities: result.entities.length,
  relations: result.relations.length,
  removedEntities: result.removedEntityIds,
  removedRelations: result.removedRelationIds.length,
  renamedRelations: result.renamedRelations,
  logEntries: result.log.length,
}, null, 2));
