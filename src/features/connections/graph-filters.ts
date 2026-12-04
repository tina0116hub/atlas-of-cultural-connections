import type { EntityType, EvidenceStatus, RelationType } from '../../types';
import { ENTITY_TYPES, EVIDENCE_STATUSES, RELATION_TYPES } from '../../types';
import type { DemoEdge, DemoNode } from './demo/demo-graph';
import { eraById } from './graph-config';

export interface GraphFilters {
  readonly entityTypes: readonly EntityType[];
  readonly relationTypes: readonly RelationType[];
  readonly evidences: readonly EvidenceStatus[];
  readonly era: string;
  readonly topic: string;
  readonly region: string;
  readonly provider: string;
  readonly query: string;
}

export function createDefaultFilters(): GraphFilters {
  return {
    entityTypes: [...ENTITY_TYPES],
    relationTypes: [...RELATION_TYPES],
    evidences: [...EVIDENCE_STATUSES],
    era: 'all',
    topic: 'all',
    region: 'all',
    provider: 'all',
    query: '',
  };
}

export interface VisibleGraph {
  readonly nodes: ReadonlySet<string>;
  readonly edges: ReadonlySet<string>;
}

/**
 * Node/edge visibility under the current filters.
 *
 * A node is visible when it has been expanded, its kind is enabled, it matches
 * the search text and its lifetime overlaps the selected era. An edge is
 * visible when both endpoints are visible and its relation type, evidence grade
 * and year pass their filters. Pure function: the UI never mutates the graph
 * while computing this.
 */
export function computeVisible(
  nodes: readonly DemoNode[],
  edges: readonly DemoEdge[],
  expanded: ReadonlySet<string>,
  filters: GraphFilters,
): VisibleGraph {
  const era = eraById(filters.era);
  const query = filters.query.trim().toLowerCase();
  const allowedTypes = new Set(filters.entityTypes);

  const matchesQuery = (node: DemoNode) =>
    query.length === 0 ||
    node.label.toLowerCase().includes(query) ||
    node.region.toLowerCase().includes(query);

  const nodeInEra = (node: DemoNode) =>
    filters.era === 'all' ||
    (node.startYear <= era.max && (node.endYear ?? node.startYear) >= era.min);

  const visibleNodes = new Set(
    nodes
      .filter(
        (node) =>
          expanded.has(node.id) &&
          allowedTypes.has(node.type) &&
          matchesQuery(node) &&
          nodeInEra(node) &&
          (filters.topic === 'all' || node.topics?.includes(filters.topic) === true) &&
          (filters.region === 'all' || node.regionSlug === filters.region) &&
          (filters.provider === 'all' ||
            node.atlasEntity?.source_records.some((record) => record.provider === filters.provider) === true),
      )
      .map((node) => node.id),
  );

  const allowedRelations = new Set(filters.relationTypes);
  const allowedEvidence = new Set(filters.evidences);

  const visibleEdges = new Set(
    edges
      .filter((edge) => {
        if (!visibleNodes.has(edge.source) || !visibleNodes.has(edge.target)) return false;
        if (!allowedRelations.has(edge.relation)) return false;
        if (!allowedEvidence.has(edge.evidence)) return false;
        if (filters.era === 'all') return true;
        return edge.year === null || (edge.year >= era.min && edge.year <= era.max);
      })
      .map((edge) => edge.id),
  );

  return { nodes: visibleNodes, edges: visibleEdges };
}

/** All node ids connected to `nodeId`, plus the node itself. */
export function neighbourhood(edges: readonly DemoEdge[], nodeId: string): Set<string> {
  const ids = new Set<string>([nodeId]);
  for (const edge of edges) {
    if (edge.source === nodeId) ids.add(edge.target);
    if (edge.target === nodeId) ids.add(edge.source);
  }
  return ids;
}

/** Add a node and its direct neighbours to the expanded set. */
export function expandNode(
  edges: readonly DemoEdge[],
  expanded: ReadonlySet<string>,
  nodeId: string,
): Set<string> {
  const next = new Set(expanded);
  next.add(nodeId);
  for (const id of neighbourhood(edges, nodeId)) next.add(id);
  return next;
}

/** Edges incident to a node, for the detail panel. */
export function incidentEdges(edges: readonly DemoEdge[], nodeId: string): DemoEdge[] {
  return edges.filter((edge) => edge.source === nodeId || edge.target === nodeId);
}

export function initialExpanded(nodes: readonly DemoNode[]): Set<string> {
  return new Set(nodes.filter((node) => node.seed).map((node) => node.id));
}

export function nodeById(nodes: readonly DemoNode[], id: string | null): DemoNode | null {
  if (!id) return null;
  return nodes.find((node) => node.id === id) ?? null;
}

export function edgeById(edges: readonly DemoEdge[], id: string | null): DemoEdge | null {
  if (!id) return null;
  return edges.find((edge) => edge.id === id) ?? null;
}
