/**
 * Promote the validated Phase 03 staging batch into public/data.
 * Refuses if the Met core is not preserved or if IDs/accessions collide.
 *
 * Usage: node scripts/data/promote-phase03.mjs
 */

import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = process.cwd();
const STAGING = join(ROOT, 'data', 'staging', 'phase-03');
const PUBLIC = join(ROOT, 'public', 'data');
const RELEASES = join(ROOT, 'data', 'releases');
const TODAY = '2026-12-04';

const stagingEntities = JSON.parse(await readFile(join(STAGING, 'entities', 'entities.json'), 'utf8'));
const stagingRelations = JSON.parse(await readFile(join(STAGING, 'relations', 'relations.json'), 'utf8'));
const previousEntities = JSON.parse(await readFile(join(PUBLIC, 'entities', 'entities.json'), 'utf8')).items;

const metCount = stagingEntities.items.filter((entity) =>
  entity.source_records.some((record) => record.provider === 'The Metropolitan Museum of Art'),
).length;
if (metCount < 215) throw new Error(`Met core not preserved: ${metCount} < 215`);

const previousIds = new Set(previousEntities.map((entity) => entity.id));
for (const entity of previousEntities) {
  if (!stagingEntities.items.some((candidate) => candidate.id === entity.id)) {
    throw new Error(`previous entity missing after merge: ${entity.id}`);
  }
}
if (previousIds.size !== previousEntities.length) throw new Error('duplicate previous ids');

const accessionKeys = stagingEntities.items
  .filter((entity) => entity.repository?.accession_number)
  .map((entity) => `${entity.source_records[0]?.provider}|${entity.repository.accession_number}`);
if (new Set(accessionKeys).size !== accessionKeys.length) throw new Error('duplicate provider+accession');

const ids = stagingEntities.items.map((entity) => entity.id);
if (new Set(ids).size !== ids.length) throw new Error('duplicate entity ids');
const relationIds = stagingRelations.items.map((relation) => relation.id);
if (new Set(relationIds).size !== relationIds.length) throw new Error('duplicate relation ids');

const providers = [...new Set(stagingEntities.items.flatMap((entity) => entity.source_records.map((record) => record.provider)))];
if (providers.length < 3) throw new Error(`expected at least three providers, got ${providers.length}`);
const regions = new Set(
  stagingEntities.items.map((entity) => entity.editorial_region?.region).filter(Boolean),
);
if (regions.size < 4) throw new Error(`expected at least four regions, got ${regions.size}`);

await copyFile(join(STAGING, 'entities', 'entities.json'), join(PUBLIC, 'entities', 'entities.json'));
await copyFile(join(STAGING, 'relations', 'relations.json'), join(PUBLIC, 'relations', 'relations.json'));
await copyFile(join(STAGING, 'manifest.json'), join(PUBLIC, 'manifest.json'));

await mkdir(RELEASES, { recursive: true });
await writeFile(
  join(RELEASES, `phase-03-multisource-${TODAY}.json`),
  JSON.stringify({
    generated_at: TODAY,
    counts: {
      entities: stagingEntities.items.length,
      relations: stagingRelations.items.length,
      met_entities: metCount,
      new_entities: stagingEntities.items.length - previousEntities.length,
    },
    providers,
    regions: [...regions].sort(),
    note: 'First multi-source batch: Met (215) + Cleveland + Rijksmuseum; machine-checked, human review pending.',
  }, null, 2) + '\n',
  'utf8',
);

console.log(JSON.stringify({
  entities: stagingEntities.items.length,
  relations: stagingRelations.items.length,
  met_entities: metCount,
  providers,
  regions: [...regions].sort(),
}, null, 2));
