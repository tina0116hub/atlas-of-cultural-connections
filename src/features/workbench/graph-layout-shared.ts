import type { ForceAtlas2Settings } from 'graphology-layout-forceatlas2';

export const LAYOUT_VERSION = 'atlas-homepage-fa2-v3';
export const LAYOUT_ITERATIONS = 600;
export const MIN_NODE_SIZE = 10;
export const MAX_NODE_SIZE = 28;
export const LABEL_RANK_THRESHOLDS = [4, 40, 400] as const;
export const COMPONENT_SEPARATION_GAP = 48;

/**
 * These weights affect only the layout solver. Every relation still renders,
 * and the public artifact degree used for node size is always unweighted.
 */
export const LAYOUT_EDGE_WEIGHTS: Readonly<Record<string, number>> = {
  SAME_CIVILIZATION: 1.15,
  SAME_MUSEUM: 0.15,
  SAME_OBJECT_TYPE: 1,
};

export interface LayoutEdgeInput {
  readonly source: string;
  readonly target: string;
  readonly kind?: string;
  readonly weight?: number;
}

export interface LayoutRequest {
  readonly nodes: readonly string[];
  readonly edges: readonly LayoutEdgeInput[];
  readonly iterations: number;
  readonly relationWeights?: Readonly<Record<string, number>>;
  readonly settings?: Partial<ForceAtlas2Settings>;
  readonly seedMode?: 'louvain' | 'disk';
}

export interface LayoutPosition {
  readonly x: number;
  readonly y: number;
}

export interface LayoutResult {
  readonly positions: Record<string, LayoutPosition>;
  readonly degrees: Record<string, number>;
  readonly communities: Record<string, number>;
  readonly meta: {
    readonly layoutVersion: string;
    readonly nodeCount: number;
    readonly edgeCount: number;
    readonly componentCount: number;
    readonly componentSizes: readonly number[];
    readonly isolatedCount: number;
    readonly communityCount: number;
    readonly modularity: number;
    readonly iterations: number;
    readonly layoutMs: number;
    readonly overlapPairs: number;
  };
}

function hashString(value: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/** Stable cache key for the layout input, not for the visual filtering state. */
export function layoutFingerprint(nodes: readonly string[], edges: readonly LayoutEdgeInput[]): string {
  const nodePart = [...nodes].sort().join('|');
  const edgePart = edges
    .map((edge) => `${edge.source}>${edge.target}:${edge.kind ?? ''}:${edge.weight ?? ''}`)
    .sort()
    .join('|');
  return `${LAYOUT_VERSION}:${nodes.length}:${edges.length}:${hashString(`${nodePart}#${edgePart}`)}`;
}

/**
 * Degree is the number of distinct relation records touching a node. It is the
 * published graph degree, not an image count or a display-list count.
 */
export function degreeMap(edges: readonly LayoutEdgeInput[]): Record<string, number> {
  const degrees: Record<string, number> = {};
  for (const edge of edges) {
    degrees[edge.source] = (degrees[edge.source] ?? 0) + 1;
    degrees[edge.target] = (degrees[edge.target] ?? 0) + 1;
  }
  return degrees;
}

/**
 * Nonlinear degree scaling with explicit floor/ceiling. The square-root curve
 * keeps a few degree-12 objects prominent without letting them dominate.
 */
export function nodeSizeForDegree(degree: number, maxDegree: number): number {
  if (maxDegree <= 0) return MIN_NODE_SIZE;
  const normalized = Math.max(0, Math.min(1, degree / maxDegree));
  return MIN_NODE_SIZE + (MAX_NODE_SIZE - MIN_NODE_SIZE) * Math.sqrt(normalized);
}
