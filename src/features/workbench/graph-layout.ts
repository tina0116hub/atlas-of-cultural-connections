import Graph from 'graphology';
import louvain from 'graphology-communities-louvain';
import forceAtlas2 from 'graphology-layout-forceatlas2';
import {
  LAYOUT_EDGE_WEIGHTS,
  LAYOUT_VERSION,
  degreeMap,
  nodeSizeForDegree,
} from './graph-layout-shared';
import type { LayoutEdgeInput, LayoutPosition, LayoutRequest, LayoutResult } from './graph-layout-shared';

/** Deterministic PRNG used only for Louvain tie-breaking, never for production data. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function seedPositions(
  nodeIds: readonly string[],
  communities: Record<string, number>,
  degrees: Record<string, number>,
): Record<string, LayoutPosition> {
  const groups = new Map<number, string[]>();
  for (const id of nodeIds) {
    const community = communities[id] ?? 0;
    const group = groups.get(community) ?? [];
    group.push(id);
    groups.set(community, group);
  }
  const orderedGroups = [...groups.entries()].sort(
    (a, b) => b[1].length - a[1].length || a[0] - b[0],
  );

  const positions: Record<string, LayoutPosition> = {};
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  let occupiedRadius = 0;

  orderedGroups.forEach(([, group], groupIndex) => {
    const centerAngle = groupIndex * goldenAngle;
    const centerRadius = groupIndex === 0 ? 0 : 82 * Math.sqrt(groupIndex);
    occupiedRadius = Math.max(occupiedRadius, centerRadius + 10 * Math.sqrt(group.length));
    const centerX = Math.cos(centerAngle) * centerRadius;
    const centerY = Math.sin(centerAngle) * centerRadius;
    group.sort(
      (a, b) => (degrees[b] ?? 0) - (degrees[a] ?? 0) || a.localeCompare(b),
    );
    group.forEach((id, index) => {
      const angle = index * goldenAngle;
      const radius = group.length === 1 ? 0 : 4.5 * Math.sqrt(index + 1);
      positions[id] = {
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
      };
    });
  });

  // A very small deterministic jitter breaks perfect symmetry without
  // changing the seed semantics. It is only used before ForceAtlas2.
  const rng = mulberry32(0x9e3779b9);
  const jitter = Math.max(0.2, occupiedRadius / 1200);
  for (const id of nodeIds) {
    const position = positions[id]!;
    positions[id] = {
      x: position.x + (rng() - 0.5) * jitter,
      y: position.y + (rng() - 0.5) * jitter,
    };
  }
  return positions;
}

function componentSizes(nodeIds: readonly string[], edges: readonly LayoutEdgeInput[]) {
  const adjacency = new Map<string, string[]>();
  for (const id of nodeIds) adjacency.set(id, []);
  for (const edge of edges) {
    adjacency.get(edge.source)?.push(edge.target);
    adjacency.get(edge.target)?.push(edge.source);
  }
  const seen = new Set<string>();
  const sizes: number[] = [];
  for (const id of nodeIds) {
    if (seen.has(id)) continue;
    const stack = [id];
    seen.add(id);
    let size = 0;
    while (stack.length) {
      const current = stack.pop()!;
      size += 1;
      for (const next of adjacency.get(current) ?? []) {
        if (!seen.has(next)) {
          seen.add(next);
          stack.push(next);
        }
      }
    }
    sizes.push(size);
  }
  return sizes.sort((a, b) => b - a);
}

/**
 * Small deterministic anti-collision pass after ForceAtlas2. It keeps the
 * ForceAtlas2 topology and only resolves node-circle intersections using the
 * same degree-derived size as the renderer. No edges are added or removed.
 */
function resolveNodeOverlaps(
  positions: Record<string, LayoutPosition>,
  nodeIds: readonly string[],
  degree: Record<string, number>,
  maxDegree: number,
  iterations = 18,
): { positions: Record<string, LayoutPosition>; remaining: number } {
  const ids = [...nodeIds].sort();
  const xs = ids.map((id) => positions[id]!.x);
  const ys = ids.map((id) => positions[id]!.y);
  const radii = ids.map((id) => nodeSizeForDegree(degree[id] ?? 0, maxDegree) / 2);
  for (let pass = 0; pass < iterations; pass += 1) {
    let moved = false;
    for (let i = 0; i < ids.length; i += 1) {
      for (let j = i + 1; j < ids.length; j += 1) {
        const dx = xs[j]! - xs[i]!;
        const dy = ys[j]! - ys[i]!;
        const minDistance = radii[i]! + radii[j]! + 0.8;
        const distanceSquared = dx * dx + dy * dy;
        if (distanceSquared >= minDistance * minDistance) continue;
        const distance = Math.sqrt(distanceSquared);
        let ux = dx;
        let uy = dy;
        if (distance < 0.0001) {
          const angle = ((i + 1) * 0.754877666 + (j + 1) * 1.324717957) * Math.PI;
          ux = Math.cos(angle);
          uy = Math.sin(angle);
        } else {
          ux /= distance;
          uy /= distance;
        }
        const push = (minDistance - distance) / 2 + 0.02;
        xs[i]! -= ux * push;
        ys[i]! -= uy * push;
        xs[j]! += ux * push;
        ys[j]! += uy * push;
        moved = true;
      }
    }
    if (!moved) break;
  }
  const out: Record<string, LayoutPosition> = {};
  for (let index = 0; index < ids.length; index += 1) {
    out[ids[index]!] = { x: xs[index]!, y: ys[index]! };
  }
  let remaining = 0;
  for (let i = 0; i < ids.length; i += 1) {
    for (let j = i + 1; j < ids.length; j += 1) {
      const dx = xs[j]! - xs[i]!;
      const dy = ys[j]! - ys[i]!;
      const minDistance = radii[i]! + radii[j]!;
      if (dx * dx + dy * dy < minDistance * minDistance) remaining += 1;
    }
  }
  return { positions: out, remaining };
}

function diskPositions(nodeIds: readonly string[]): Record<string, LayoutPosition> {
  const positions: Record<string, LayoutPosition> = {};
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const radius = 16 * Math.sqrt(nodeIds.length);
  const rng = mulberry32(0x51ed270b);
  for (let index = 0; index < nodeIds.length; index += 1) {
    const angle = index * goldenAngle + rng() * 0.35;
    const radial = radius * Math.sqrt((index + 0.5) / nodeIds.length);
    positions[nodeIds[index]!] = {
      x: Math.cos(angle) * radial,
      y: Math.sin(angle) * radial,
    };
  }
  return positions;
}

/**
 * ForceAtlas2 is the layout engine (Gephi's algorithm, graphology
 * implementation). Louvain is only used to seed the initial placement so that
 * the iteration starts from local structure; it does not add or remove edges.
 */
export function computeGraphLayout(request: LayoutRequest): LayoutResult {
  const { nodes, edges, iterations, relationWeights, seedMode = 'louvain' } = request;
  const startedAt = performance.now();

  const graph = new Graph({ multi: false, type: 'undirected' });
  const nodeIds = [...new Set(nodes)].sort();
  // Combine parallel relation kinds between the same pair for the layout graph.
  // This is a layout weighting only: the rendered graph keeps every relation.
  const combined = new Map<string, { source: string; target: string; weight: number }>();
  for (const edge of edges) {
    const source = edge.source < edge.target ? edge.source : edge.target;
    const target = edge.source < edge.target ? edge.target : edge.source;
    const key = `${source}\u0000${target}`;
    const weight =
      edge.weight ?? relationWeights?.[edge.kind ?? ''] ?? LAYOUT_EDGE_WEIGHTS[edge.kind ?? ''] ?? 1;
    const current = combined.get(key);
    if (current) current.weight += weight;
    else combined.set(key, { source, target, weight });
  }
  const degree = degreeMap(edges);

  for (const id of nodeIds) {
    graph.addNode(id, { x: 0, y: 0 });
  }
  for (const edge of combined.values()) {
    graph.addEdge(edge.source, edge.target, { weight: edge.weight });
  }

  const louvainResult = louvain.detailed(graph, {
    rng: mulberry32(0x7f4a7c15),
    randomWalk: true,
    fastLocalMoves: true,
    resolution: 1,
    getEdgeWeight: 'weight',
  });
  const communities = louvainResult.communities as Record<string, number>;
  const seeded =
    seedMode === 'disk' ? diskPositions(nodeIds) : seedPositions(nodeIds, communities, degree);
  for (const id of nodeIds) {
    graph.setNodeAttribute(id, 'x', seeded[id]!.x);
    graph.setNodeAttribute(id, 'y', seeded[id]!.y);
  }

  const inferred = forceAtlas2.inferSettings(graph);
  const settings = {
    ...inferred,
    barnesHutOptimize: true,
    barnesHutTheta: 0.55,
    edgeWeightInfluence: 1,
    linLogMode: false,
    adjustSizes: false,
    ...request.settings,
  };
  forceAtlas2.assign(graph, { iterations, settings });

  const rawPositions: Record<string, LayoutPosition> = {};
  for (const id of nodeIds) {
    const x = graph.getNodeAttribute(id, 'x') as number;
    const y = graph.getNodeAttribute(id, 'y') as number;
    rawPositions[id] = {
      x: Number.isFinite(x) ? x : 0,
      y: Number.isFinite(y) ? y : 0,
    };
  }
  const maxDegree = Math.max(0, ...Object.values(degree));
  const collision = resolveNodeOverlaps(rawPositions, nodeIds, degree, maxDegree);
  const componentSizesList = componentSizes(nodeIds, edges);

  return {
    positions: collision.positions,
    degrees: degree,
    communities,
    meta: {
      layoutVersion: LAYOUT_VERSION,
      nodeCount: nodeIds.length,
      edgeCount: edges.length,
      componentCount: componentSizesList.length,
      isolatedCount: nodeIds.filter((id) => (degree[id] ?? 0) === 0).length,
      communityCount: louvainResult.count,
      modularity: louvainResult.modularity,
      iterations,
      layoutMs: Math.round(performance.now() - startedAt),
      overlapPairs: collision.remaining,
    },
  };
}
