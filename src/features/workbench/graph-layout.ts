import Graph from 'graphology';
import louvain from 'graphology-communities-louvain';
import forceAtlas2 from 'graphology-layout-forceatlas2';
import {
  COMPONENT_SEPARATION_GAP,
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

function connectedComponents(nodeIds: readonly string[], edges: readonly LayoutEdgeInput[]): string[][] {
  const adjacency = new Map<string, string[]>();
  for (const id of nodeIds) adjacency.set(id, []);
  for (const edge of edges) {
    adjacency.get(edge.source)?.push(edge.target);
    adjacency.get(edge.target)?.push(edge.source);
  }
  const seen = new Set<string>();
  const components: string[][] = [];
  for (const id of nodeIds) {
    if (seen.has(id)) continue;
    const stack = [id];
    seen.add(id);
    const component: string[] = [];
    while (stack.length) {
      const current = stack.pop()!;
      component.push(current);
      for (const next of adjacency.get(current) ?? []) {
        if (!seen.has(next)) {
          seen.add(next);
          stack.push(next);
        }
      }
    }
    component.sort();
    components.push(component);
  }
  return components.sort((a, b) => b.length - a.length || a[0]!.localeCompare(b[0]!));
}

/**
 * Small deterministic anti-collision pass. It keeps the ForceAtlas2 topology
 * and only resolves node-circle intersections using the same degree-derived
 * size as the renderer. No edges are added or removed.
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

interface PackedNode {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

function centerPositions(positions: Record<string, LayoutPosition>, ids: readonly string[]): void {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const id of ids) {
    const point = positions[id]!;
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
  }
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  for (const id of ids) {
    positions[id] = {
      x: positions[id]!.x - centerX,
      y: positions[id]!.y - centerY,
    };
  }
}

function componentsOverlap(
  placed: readonly PackedNode[],
  candidate: readonly PackedNode[],
  directionX: number,
  directionY: number,
  distance: number,
  gap: number,
): boolean {
  for (const left of placed) {
    for (const right of candidate) {
      const dx = right.x + directionX * distance - left.x;
      const dy = right.y + directionY * distance - left.y;
      const minimum = left.radius + right.radius + gap;
      if (dx * dx + dy * dy < minimum * minimum) return true;
    }
  }
  return false;
}

/**
 * Disconnected components have no relation edge between them. ForceAtlas2
 * would otherwise seed and pull them into the same centre, making the two
 * networks visually interleave. We keep each component's own ForceAtlas2
 * geometry intact and pack the completed component clouds as rigid bodies.
 * No virtual edges are introduced.
 */
function packComponents(
  layouts: readonly { readonly ids: readonly string[]; readonly positions: Record<string, LayoutPosition> }[],
  degree: Record<string, number>,
  maxDegree: number,
): Record<string, LayoutPosition> {
  const maxRadius = (id: string) => nodeSizeForDegree(degree[id] ?? 0, maxDegree) / 2;
  const packed: Record<string, LayoutPosition> = {};
  const placedPoints: PackedNode[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  layouts.forEach((layout, index) => {
    centerPositions(layout.positions, layout.ids);
    const candidatePoints = layout.ids.map((id) => ({
      id,
      x: layout.positions[id]!.x,
      y: layout.positions[id]!.y,
      radius: maxRadius(id),
    }));
    if (index === 0) {
      for (const point of candidatePoints) {
        packed[point.id] = { x: point.x, y: point.y };
        placedPoints.push(point);
      }
      return;
    }

    // Two real components are placed along the diagonal so the near-square
    // graph viewport receives a balanced overall composition. Additional
    // components (if future data introduces them) use a deterministic spiral.
    const angle = layouts.length === 2 ? Math.PI / 4 : (index - 1) * goldenAngle;
    const directionX = Math.cos(angle);
    const directionY = Math.sin(angle);
    let high = 1;
    while (componentsOverlap(placedPoints, candidatePoints, directionX, directionY, high, COMPONENT_SEPARATION_GAP)) {
      high *= 2;
    }
    let low = 0;
    for (let step = 0; step < 28; step += 1) {
      const mid = (low + high) / 2;
      if (componentsOverlap(placedPoints, candidatePoints, directionX, directionY, mid, COMPONENT_SEPARATION_GAP)) {
        low = mid;
      } else {
        high = mid;
      }
    }
    const distance = high;
    for (const point of candidatePoints) {
      const x = point.x + directionX * distance;
      const y = point.y + directionY * distance;
      packed[point.id] = { x, y };
      placedPoints.push({ ...point, x, y });
    }
  });

  const all = Object.values(packed);
  const centerX = (Math.min(...all.map((p) => p.x)) + Math.max(...all.map((p) => p.x))) / 2;
  const centerY = (Math.min(...all.map((p) => p.y)) + Math.max(...all.map((p) => p.y))) / 2;
  for (const id of Object.keys(packed)) {
    packed[id] = { x: packed[id]!.x - centerX, y: packed[id]!.y - centerY };
  }
  return packed;
}

/**
 * ForceAtlas2 is the layout engine (Gephi's algorithm, graphology
 * implementation). Louvain is only used to seed the initial placement so that
 * the iteration starts from local structure; it does not add or remove edges.
 */
export function computeGraphLayout(request: LayoutRequest): LayoutResult {
  const { nodes, edges, iterations, relationWeights, seedMode = 'louvain' } = request;
  const startedAt = performance.now();

  const nodeIds = [...new Set(nodes)].sort();
  const degree = degreeMap(edges);
  const maxDegree = Math.max(0, ...Object.values(degree));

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

  const globalGraph = new Graph({ multi: false, type: 'undirected' });
  for (const id of nodeIds) globalGraph.addNode(id, { x: 0, y: 0 });
  for (const edge of combined.values()) {
    globalGraph.addEdge(edge.source, edge.target, { weight: edge.weight });
  }

  const louvainResult = louvain.detailed(globalGraph, {
    rng: mulberry32(0x7f4a7c15),
    randomWalk: true,
    fastLocalMoves: true,
    resolution: 1,
    getEdgeWeight: 'weight',
  });
  const communities = louvainResult.communities as Record<string, number>;

  const inferred = forceAtlas2.inferSettings(globalGraph);
  const settings = {
    ...inferred,
    barnesHutOptimize: true,
    barnesHutTheta: 0.55,
    edgeWeightInfluence: 1,
    linLogMode: false,
    adjustSizes: false,
    ...request.settings,
  };

  const components = connectedComponents(nodeIds, edges);
  const componentLayouts = components.map((componentIds) => {
    const componentSet = new Set(componentIds);
    const componentGraph = new Graph({ multi: false, type: 'undirected' });
    const seeded =
      seedMode === 'disk'
        ? diskPositions(componentIds)
        : seedPositions(componentIds, communities, degree);
    for (const id of componentIds) {
      componentGraph.addNode(id, { x: seeded[id]!.x, y: seeded[id]!.y });
    }
    for (const edge of combined.values()) {
      if (componentSet.has(edge.source) && componentSet.has(edge.target)) {
        componentGraph.addEdge(edge.source, edge.target, { weight: edge.weight });
      }
    }
    forceAtlas2.assign(componentGraph, { iterations, settings });
    const componentPositions: Record<string, LayoutPosition> = {};
    for (const id of componentIds) {
      const x = componentGraph.getNodeAttribute(id, 'x') as number;
      const y = componentGraph.getNodeAttribute(id, 'y') as number;
      componentPositions[id] = {
        x: Number.isFinite(x) ? x : 0,
        y: Number.isFinite(y) ? y : 0,
      };
    }
    const collision = resolveNodeOverlaps(componentPositions, componentIds, degree, maxDegree);
    return { ids: componentIds, positions: collision.positions };
  });

  const packedPositions = packComponents(componentLayouts, degree, maxDegree);
  const collision = resolveNodeOverlaps(packedPositions, nodeIds, degree, maxDegree, 6);

  return {
    positions: collision.positions,
    degrees: degree,
    communities,
    meta: {
      layoutVersion: LAYOUT_VERSION,
      nodeCount: nodeIds.length,
      edgeCount: edges.length,
      componentCount: components.length,
      componentSizes: components.map((component) => component.length),
      isolatedCount: nodeIds.filter((id) => (degree[id] ?? 0) === 0).length,
      communityCount: louvainResult.count,
      modularity: louvainResult.modularity,
      iterations,
      layoutMs: Math.round(performance.now() - startedAt),
      overlapPairs: collision.remaining,
    },
  };
}
