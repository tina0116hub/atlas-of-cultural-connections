import type { AtlasEntity, AtlasRelation } from '../../types';
import { keywordTag } from '../../data/loadDataset';
import { regionName } from '../../data/topics';
import type { DemoEdge, DemoGraph, DemoNode } from './demo/demo-graph';

/** Parse the first year out of a schema temporal value ("1450", "-0500", "0700/0800"). */
function yearOf(value: string | null): number | null {
  if (!value) return null;
  const match = value.match(/-?\d{4}/);
  if (!match) return null;
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) ? parsed : null;
}

function topicsOf(entity: AtlasEntity): string[] {
  return entity.keywords
    .filter((keyword) => keyword.startsWith('topic:'))
    .map((keyword) => keyword.slice('topic:'.length));
}

/**
 * Turn published schema-1.1 records into the shape the Cytoscape view already
 * understands. The demo adapter and this one share the same components, but the
 * provenance stays attached to every node and edge so the inspector can show it.
 */
export function buildAtlasGraph(
  entities: readonly AtlasEntity[],
  relations: readonly AtlasRelation[],
): DemoGraph {
  const entityById = new Map(entities.map((entity) => [entity.id, entity]));
  const degree = new Map<string, number>();
  for (const relation of relations) {
    degree.set(relation.source_id, (degree.get(relation.source_id) ?? 0) + 1);
    degree.set(relation.target_id, (degree.get(relation.target_id) ?? 0) + 1);
  }

  const seedIds = new Set<string>();
  for (const entity of entities) {
    if (entity.entity_type === 'ORGANIZATION' || entity.entity_type === 'PLACE') seedIds.add(entity.id);
  }
  const perTopic = new Map<string, number>();
  for (const entity of entities) {
    if (entity.entity_type !== 'OBJECT' && entity.entity_type !== 'WORK') continue;
    for (const topic of topicsOf(entity)) {
      const used = perTopic.get(topic) ?? 0;
      if (used < 2) {
        seedIds.add(entity.id);
        perTopic.set(topic, used + 1);
      }
    }
  }
  const byDegree = [...entities].sort((a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0));
  for (const entity of byDegree.slice(0, 14)) seedIds.add(entity.id);

  const nodes: DemoNode[] = entities.map((entity) => {
    const regionSlug = keywordTag(entity.keywords, 'region:') ?? undefined;
    const start = yearOf(entity.start_date);
    const end = yearOf(entity.end_date);
    const label = regionSlug && regionSlug !== 'unclassified' ? regionName(regionSlug) : 'Unclassified';
    return {
      id: entity.id,
      label: entity.name,
      type: entity.entity_type,
      region: entity.cultural_context.label ?? label,
      startYear: start ?? -3000,
      endYear: end,
      summary: entity.description ?? '',
      seed: seedIds.has(entity.id),
      atlasEntity: entity,
      topics: topicsOf(entity),
      regionSlug,
    };
  });

  const edges: DemoEdge[] = relations
    .filter((relation) => entityById.has(relation.source_id) && entityById.has(relation.target_id))
    .map((relation) => ({
      id: relation.id,
      source: relation.source_id,
      target: relation.target_id,
      relation: relation.relation_type,
      evidence: relation.evidence_status,
      year: yearOf(relation.start_date),
      note: relation.description ?? relation.evidence_note ?? '',
      atlasRelation: relation,
    }));

  return {
    title: 'Published atlas network',
    notice:
      'Every node and edge in this view is a machine-checked pilot record with a source record attached. Open a node or a connection to read its evidence.',
    nodes,
    edges,
  };
}
