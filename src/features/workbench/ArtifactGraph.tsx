import type cytoscape from 'cytoscape';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { Artifact, ArtifactRelation, ArtifactRelationKind } from './artifacts';
import { RELATION_DEFINITIONS, museumColor } from './artifacts';
import {
  LABEL_RANK_THRESHOLDS,
  LAYOUT_ITERATIONS,
  degreeMap,
  layoutFingerprint,
  nodeSizeForDegree,
} from './graph-layout-shared';
import type { LayoutRequest, LayoutResult } from './graph-layout-shared';
import { useLanguage } from './i18n';
import styles from './ArtifactGraph.module.css';

type Core = cytoscape.Core;

export interface ArtifactGraphHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  fit: () => void;
  focus: (id: string) => void;
}

interface ArtifactGraphProps {
  readonly artifacts: readonly Artifact[];
  readonly relations: readonly ArtifactRelation[];
  readonly visibleNodeIds: ReadonlySet<string>;
  readonly visibleRelationIds: ReadonlySet<string>;
  readonly selectedId: string | null;
  readonly selectedRelationId: string | null;
  readonly relationLabels: Readonly<Record<ArtifactRelationKind, string>>;
  readonly hint: string;
  readonly onSelectNode: (id: string | null) => void;
  readonly onSelectRelation: (id: string | null) => void;
  readonly empty: boolean;
  readonly emptyText: string;
  readonly emptyHint: string;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase();
}

function placeholder(name: string, badge = ''): string {
  const isAic = badge === 'AIC';
  const background = isAic ? '#e7ddc8' : '#17252a';
  const stroke = isAic ? '#8a6f42' : '#9d8a68';
  const text = isAic ? '#2b393b' : '#c6a165';
  const badgeText = isAic ? '#7a3d2c' : '#e0bd7b';
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">` +
    `<rect width="80" height="80" fill="${background}"/>` +
    `<circle cx="40" cy="34" r="23" fill="none" stroke="${stroke}" stroke-width="1.5"/>` +
    `<text x="40" y="40" text-anchor="middle" font-family="Arial" font-size="15" font-weight="bold" fill="${text}">${initials(name)}</text>` +
    (badge ? `<text x="40" y="68" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="${badgeText}">${badge}</text>` : '') +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function nodePlaceholder(artifact: Artifact): string {
  return placeholder(artifact.name, artifact.museumId === 'org:art-institute-of-chicago' ? 'AIC' : '');
}

const LAYOUT_CACHE_PREFIX = 'atlas-homepage-layout:';
const LABEL_ZOOM_TIERS = [0.65, 1.15, 2.0] as const;
const LABEL_FONT_SIZES = [24, 14, 11, 9] as const;
const LABEL_MAX_WIDTH = 240;
const LABEL_TEXT_MARGIN = 4;

let labelMeasureContext: CanvasRenderingContext2D | null = null;

function measureLabelWidth(name: string, fontSize: number, maxWidth: number): number {
  if (typeof document === 'undefined') return Math.min(name.length * fontSize * 0.6, maxWidth) + 4;
  if (!labelMeasureContext) {
    labelMeasureContext = document.createElement('canvas').getContext('2d');
  }
  if (!labelMeasureContext) return Math.min(name.length * fontSize * 0.6, maxWidth) + 4;
  labelMeasureContext.font = `${fontSize}px ui-sans-serif, system-ui, "Microsoft YaHei", sans-serif`;
  return Math.min(labelMeasureContext.measureText(name).width, maxWidth) + 4;
}

interface CachedLayout {
  readonly positions: LayoutResult['positions'];
  readonly communities: Record<string, number>;
  readonly meta: LayoutResult['meta'];
}

function labelRanks(artifacts: readonly Artifact[], degree: Record<string, number>): Record<string, number> {
  const ranked = [...artifacts].sort(
    (a, b) => (degree[b.id] ?? 0) - (degree[a.id] ?? 0) || a.id.localeCompare(b.id),
  );
  const ranks: Record<string, number> = {};
  ranked.forEach((artifact, index) => {
    ranks[artifact.id] =
      index < LABEL_RANK_THRESHOLDS[0]
        ? 0
        : index < LABEL_RANK_THRESHOLDS[1]
          ? 1
          : index < LABEL_RANK_THRESHOLDS[2]
            ? 2
            : 3;
  });

  // The overview keeps the global top nodes, but replaces the lowest of those
  // with each museum's leading node. Cleveland has many degree-12 records, so
  // a pure global degree ranking would otherwise show no AIC label at all.
  const representativeIds = new Set<string>();
  const seenMuseums = new Set<string>();
  for (const artifact of ranked) {
    const museumId = artifact.museumId ?? 'unknown';
    if (seenMuseums.has(museumId)) continue;
    seenMuseums.add(museumId);
    representativeIds.add(artifact.id);
  }
  for (const artifact of ranked) {
    if (representativeIds.size >= LABEL_RANK_THRESHOLDS[0]) break;
    representativeIds.add(artifact.id);
  }
  for (const id of Object.keys(ranks)) {
    if (representativeIds.has(id)) ranks[id] = 0;
    else if (ranks[id] === 0) ranks[id] = 1;
  }
  return ranks;
}

function labelTier(zoom: number): number {
  if (zoom < LABEL_ZOOM_TIERS[0]) return 0;
  if (zoom < LABEL_ZOOM_TIERS[1]) return 1;
  if (zoom < LABEL_ZOOM_TIERS[2]) return 2;
  return 3;
}

function layoutRequest(artifacts: readonly Artifact[], relations: readonly ArtifactRelation[]): LayoutRequest {
  return {
    nodes: artifacts.map((artifact) => artifact.id),
    edges: relations.map((relation) => ({
      source: relation.source,
      target: relation.target,
      kind: relation.kind,
    })),
    iterations: LAYOUT_ITERATIONS,
  };
}

function readCachedLayout(key: string): CachedLayout | null {
  try {
    const value = window.localStorage.getItem(key);
    if (!value) return null;
    const parsed = JSON.parse(value) as CachedLayout;
    if (!parsed || typeof parsed.positions !== 'object' || typeof parsed.meta !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function cacheLayout(key: string, result: LayoutResult): void {
  try {
    const cached: CachedLayout = {
      positions: result.positions,
      communities: result.communities,
      meta: result.meta,
    };
    window.localStorage.setItem(key, JSON.stringify(cached));
  } catch {
    // A full or disabled localStorage must never block the network.
  }
}

function setGraphDebug(value: Record<string, unknown>): void {
  (globalThis as unknown as { __ATLAS_GRAPH__?: Record<string, unknown> }).__ATLAS_GRAPH__ = value;
}

const stylesheet = (): cytoscape.StylesheetJson => [
  {
    selector: 'node',
    style: {
      width: 'data(size)',
      height: 'data(size)',
      shape: 'ellipse',
      'background-color': '#17252a',
      'background-image': 'data(thumb)',
      'background-fit': 'cover',
      'background-width': '100%',
      'background-height': '100%',
      'border-width': 2,
      'border-color': 'data(border)',
      'overlay-opacity': 0,
      label: 'data(name)',
      color: '#f2ead9',
      'font-family': 'ui-sans-serif, system-ui, "Microsoft YaHei", sans-serif',
      'font-size': 9,
      'text-valign': 'bottom',
      'text-halign': 'center',
      'text-margin-y': 4,
      'text-wrap': 'ellipsis',
      'text-max-width': '240px',
      'text-outline-color': '#071014',
      'text-outline-width': 2,
      'text-opacity': 0,
      'min-zoomed-font-size': 2.5,
      'transition-property': 'opacity, border-width, border-color',
      'transition-duration': 160,
    },
  },
  {
    selector: 'node.zoom-tier-0',
    style: { 'font-size': 24 },
  },
  {
    selector: 'node.zoom-tier-1',
    style: { 'font-size': 14 },
  },
  {
    selector: 'node.zoom-tier-2',
    style: { 'font-size': 11 },
  },
  {
    selector: 'node.zoom-tier-3',
    style: { 'font-size': 9 },
  },
  {
    selector: 'node.show-label',
    style: { 'text-opacity': 1, 'z-index': 11 },
  },
  {
    selector: 'node.is-selected',
    style: { 'text-opacity': 1, 'z-index': 12 },
  },
  {
    selector: 'node.hover',
    style: { 'text-opacity': 1, 'z-index': 12 },
  },
  {
    selector: 'node.is-selected',
    style: {
      width: 48,
      height: 48,
      'border-width': 4,
      'border-color': '#f0c675' as unknown as string,
      'text-background-color': '#071014',
      'text-background-opacity': 0.92,
      'text-background-padding': '3px',
      'text-background-shape': 'roundrectangle',
      'z-index': 30,
    },
  },
  {
    selector: 'node.is-neighbour',
    style: {
      'border-width': 2.5,
      'border-color': '#c6a165' as unknown as string,
    },
  },
  {
    selector: 'node.is-dimmed',
    style: { opacity: 0.18 },
  },
  {
    selector: 'node.is-hidden',
    style: { display: 'none' },
  },
  {
    selector: 'edge',
    style: {
      width: 0.85,
      'line-color': '#6d7d80',
      'target-arrow-color': '#6d7d80',
      'target-arrow-shape': 'none',
      'curve-style': 'bezier',
      opacity: 0.24,
      label: 'data(label)',
      'font-family': 'ui-monospace, Consolas, monospace',
      'font-size': 8,
      color: '#cfc8b6',
      'text-opacity': 0,
      'text-background-color': '#071014',
      'text-background-opacity': 0.86,
      'text-background-padding': '2px',
      'text-rotation': 'autorotate',
      'overlay-opacity': 0,
      'transition-property': 'opacity, width, line-color',
      'transition-duration': 180,
    },
  },
  ...Object.entries(RELATION_DEFINITIONS).map(([kind, definition]) => ({
    selector: `edge[kind = "${kind}"]`,
    style: {
      'line-color': definition.color,
      'line-style': definition.lineStyle,
      width: kind === 'SAME_MUSEUM' ? 0.55 : kind === 'SAME_OBJECT_TYPE' ? 0.8 : 0.95,
    },
  })),
  {
    selector: 'edge.hover',
    style: {
      opacity: 0.98,
      color: '#fff3d8',
      'text-opacity': 1,
      'z-index': 13,
    },
  },
  {
    selector: 'edge[kind = "SAME_MUSEUM"]',
    style: { opacity: 0.1 },
  },
  {
    selector: 'edge[kind = "SAME_OBJECT_TYPE"]',
    style: { opacity: 0.16, width: 0.8 },
  },
  {
    selector: 'edge.is-focus',
    style: {
      width: 2.2,
      opacity: 1,
      'z-index': 15,
      color: '#fff3d8',
      'text-opacity': 0,
    },
  },
  {
    selector: 'edge.is-selected-edge',
    style: {
      width: 2.4,
      opacity: 1,
      'z-index': 16,
      color: '#fff3d8',
      'text-opacity': 1,
    },
  },
  {
    selector: 'edge.is-dimmed',
    style: { opacity: 0.05 },
  },
  {
    selector: 'edge.is-hidden',
    style: { display: 'none' },
  },
];

export const ArtifactGraph = forwardRef<ArtifactGraphHandle, ArtifactGraphProps>(
  function ArtifactGraph(props, ref) {
    const { copy } = useLanguage();
    const containerRef = useRef<HTMLDivElement>(null);
    const cyRef = useRef<Core | null>(null);
    const propsRef = useRef(props);
    const labelTierRef = useRef(-1);
    const labelStateRef = useRef('');
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [retry, setRetry] = useState(0);
    propsRef.current = props;

    const updateLabels = (force = false) => {
      const cy = cyRef.current;
      if (!cy) return;
      const tier = labelTier(cy.zoom());
      const selected = propsRef.current.selectedId;
      const stateKey = `${tier}:${selected ?? ''}`;
      if (!force && stateKey === labelStateRef.current) return;
      if (tier !== labelTierRef.current) {
        cy.batch(() => {
          cy.nodes().forEach((node) => {
            node.removeClass('zoom-tier-0 zoom-tier-1 zoom-tier-2 zoom-tier-3');
            node.addClass(`zoom-tier-${tier}`);
          });
        });
        labelTierRef.current = tier;
      }

      const maxRank = tier === 0 ? 0 : tier === 1 ? 1 : tier === 2 ? 2 : 3;
      const zoom = cy.zoom();
      const fontScreen = LABEL_FONT_SIZES[tier]! * zoom;
      const maxWidthScreen = LABEL_MAX_WIDTH * zoom;
      const labelPadding = 8;
      type LabelCandidate = {
        id: string;
        selected: boolean;
        rank: number;
        degree: number;
        left: number;
        right: number;
        top: number;
        bottom: number;
      };
      const candidates: LabelCandidate[] = [];
      cy.nodes().forEach((node) => {
        if (node.hasClass('is-hidden')) return;
        const isSelected = node.id() === selected;
        const rank = Number(node.data('labelRank') ?? 3);
        if (!isSelected && rank > maxRank) return;
        const position = node.renderedPosition();
        if (
          !isSelected &&
          (position.x < 0 ||
            position.y < 0 ||
            position.x > cy.width() ||
            position.y > cy.height())
        ) {
          return;
        }
        const nodeSize = Number(node.data('size') ?? 10);
        const radius = (isSelected ? Math.max(nodeSize, 48) : nodeSize) * zoom / 2;
        const width = measureLabelWidth(String(node.data('name') ?? ''), fontScreen, maxWidthScreen);
        const height = Math.max(2, fontScreen * 1.25);
        const top = position.y + radius + LABEL_TEXT_MARGIN * zoom + 1;
        candidates.push({
          id: node.id(),
          selected: isSelected,
          rank,
          degree: Number(node.data('degree') ?? 0),
          left: position.x - width / 2,
          right: position.x + width / 2,
          top,
          bottom: top + height,
        });
      });
      candidates.sort(
        (a, b) =>
          Number(b.selected) - Number(a.selected) ||
          a.rank - b.rank ||
          b.degree - a.degree ||
          a.id.localeCompare(b.id),
      );

      const overlaps = (left: LabelCandidate, right: LabelCandidate) =>
        left.left < right.right + labelPadding &&
        left.right > right.left - labelPadding &&
        left.top < right.bottom + labelPadding &&
        left.bottom > right.top - labelPadding;
      const chosen = new Set<string>();
      const accepted: LabelCandidate[] = [];
      for (const candidate of candidates) {
        // The selected label is always readable, even in a dense cluster.
        if (candidate.selected || !accepted.some((other) => overlaps(candidate, other))) {
          chosen.add(candidate.id);
          accepted.push(candidate);
        }
      }

      cy.batch(() => {
        cy.nodes().forEach((node) => {
          node.toggleClass('show-label', chosen.has(node.id()));
        });
      });
      labelStateRef.current = stateKey;
    };

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        const cy = cyRef.current;
        if (cy) cy.zoom({ level: Math.min(3.2, cy.zoom() * 1.2), renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
      },
      zoomOut: () => {
        const cy = cyRef.current;
        if (cy) cy.zoom({ level: Math.max(0.05, cy.zoom() / 1.2), renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
      },
      fit: () => {
        const cy = cyRef.current;
        if (cy) cy.animate({ fit: { eles: cy.elements().not('.is-hidden'), padding: 42 } }, { duration: 220 });
      },
      focus: (id: string) => {
        const cy = cyRef.current;
        const node = cy?.getElementById(id);
        if (cy && node && !node.empty()) {
          cy.animate({ center: { eles: node }, zoom: Math.max(cy.zoom(), 1.08) }, { duration: 250 });
        }
      },
    }));

    useEffect(() => {
      let disposed = false;
      let resizeObserver: ResizeObserver | null = null;
      let worker: Worker | null = null;
      let fallbackTimer: number | null = null;
      let labelRefreshTimer: number | null = null;
      let layoutFinished = false;
      const scheduleLabelRefresh = () => {
        if (labelRefreshTimer) window.clearTimeout(labelRefreshTimer);
        labelRefreshTimer = window.setTimeout(() => {
          labelRefreshTimer = null;
          updateLabels(true);
        }, 120);
      };
      const applyState = () => {
        const cy = cyRef.current;
        if (!cy) return;
        const p = propsRef.current;
        const selected = p.selectedId;
        const neighbours = new Set<string>();
        if (selected) {
          neighbours.add(selected);
          for (const relation of p.relations) {
            if (!p.visibleRelationIds.has(relation.id)) continue;
            if (relation.source === selected) neighbours.add(relation.target);
            if (relation.target === selected) neighbours.add(relation.source);
          }
        }
        cy.batch(() => {
          cy.nodes().forEach((node) => {
            const id = node.id();
            node.toggleClass('is-hidden', !p.visibleNodeIds.has(id));
            node.toggleClass('is-selected', id === selected);
            node.toggleClass('is-neighbour', selected !== null && id !== selected && neighbours.has(id));
            node.toggleClass('is-dimmed', selected !== null && id !== selected && !neighbours.has(id));
          });
          cy.edges().forEach((edge) => {
            const id = edge.id();
            const hidden = !p.visibleRelationIds.has(id);
            const incident = selected !== null && (edge.data('source') === selected || edge.data('target') === selected);
            edge.toggleClass('is-hidden', hidden);
            const relationSelected = p.selectedRelationId === id;
            edge.toggleClass('is-focus', !hidden && (incident || relationSelected));
            edge.toggleClass('is-selected-edge', !hidden && relationSelected);
            edge.toggleClass('is-dimmed', !hidden && ((selected !== null && !incident) || (p.selectedRelationId !== null && p.selectedRelationId !== id && selected === null)));
          });
        });
      };

      const finishLayout = (layout: LayoutResult, cached: boolean) => {
        const cy = cyRef.current;
        if (disposed || !cy || layoutFinished) return;
        layoutFinished = true;
        if (fallbackTimer) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        worker?.terminate();
        worker = null;
        cy.batch(() => {
          cy.nodes().forEach((node) => {
            const position = layout.positions[node.id()];
            if (position) node.position(position);
          });
        });
        applyState();
        const visible = cy.elements().not('.is-hidden');
        cy.fit(visible.length > 0 ? visible : cy.elements(), 44);
        updateLabels(true);
        setGraphDebug({
          version: layout.meta.layoutVersion,
          nodeCount: layout.meta.nodeCount,
          edgeCount: layout.meta.edgeCount,
          componentCount: layout.meta.componentCount,
          componentSizes: layout.meta.componentSizes,
          isolatedCount: layout.meta.isolatedCount,
          communityCount: layout.meta.communityCount,
          modularity: layout.meta.modularity,
          iterations: layout.meta.iterations,
          layoutMs: layout.meta.layoutMs,
          overlapPairs: layout.meta.overlapPairs,
          positions: layout.positions,
          degrees: layout.degrees,
          sizes: Object.fromEntries(
            cy.nodes().map((node) => [node.id(), Number(node.data('size') ?? 0)]),
          ),
          communities: layout.communities,
          zoom: cy.zoom(),
          labelTier: labelTierRef.current,
          showingLabels: cy.nodes('.show-label').length,
          cached,
        });
        (globalThis as unknown as { __ATLAS_CY__?: Core }).__ATLAS_CY__ = cy;
        setStatus('ready');
      };

      const runFallback = async (request: LayoutRequest, cacheKey: string) => {
        if (disposed || layoutFinished) return;
        try {
          const { computeGraphLayout } = await import('./graph-layout');
          const result = computeGraphLayout(request);
          cacheLayout(cacheKey, result);
          finishLayout(result, false);
        } catch (error) {
          console.error('Artifact graph layout fallback failed', error);
          if (!disposed) setStatus('error');
        }
      };

      (async () => {
        try {
          const [{ default: cytoscapeLib }] = await Promise.all([import('cytoscape')]);
          if (disposed || !containerRef.current) return;
          const degree = degreeMap(propsRef.current.relations);
          const maxDegree = Math.max(0, ...Object.values(degree));
          const ranks = labelRanks(propsRef.current.artifacts, degree);
          const request = layoutRequest(propsRef.current.artifacts, propsRef.current.relations);
          const cacheKey = `${LAYOUT_CACHE_PREFIX}${layoutFingerprint(request.nodes, request.edges)}`;
          const cached = readCachedLayout(cacheKey);
          const cachedPositions =
            cached && propsRef.current.artifacts.every((artifact) => Boolean(cached.positions[artifact.id]))
              ? cached.positions
              : null;
          const elements: cytoscape.ElementDefinition[] = [
            ...propsRef.current.artifacts.map((artifact) => ({
              data: {
                id: artifact.id,
                name: artifact.titleZh || artifact.name,
                size: nodeSizeForDegree(degree[artifact.id] ?? 0, maxDegree),
                degree: degree[artifact.id] ?? 0,
                museum: artifact.museumId ?? 'unknown',
                labelRank: ranks[artifact.id] ?? 3,
                thumbUrl: artifact.image ? artifact.thumb : nodePlaceholder(artifact),
                // AIC images are withheld by policy. Those nodes deliberately
                // show initials plus an AIC badge, especially in the large 未标注 block.
                thumb: propsRef.current.visibleNodeIds.has(artifact.id) && artifact.image
                  ? artifact.thumb
                  : nodePlaceholder(artifact),
                border: museumColor(artifact.museumId),
              },
            })),
            ...propsRef.current.relations.map((relation) => ({
              data: {
                id: relation.id,
                source: relation.source,
                target: relation.target,
                kind: relation.kind,
                label: `${propsRef.current.relationLabels[relation.kind]} · ${relation.value}`,
                value: relation.value,
              },
            })),
          ];
          const cy = cytoscapeLib({
            container: containerRef.current,
            elements,
            style: stylesheet(),
            layout: {
              name: 'preset',
              positions: cachedPositions ?? undefined,
              fit: false,
              padding: 30,
            } as unknown as cytoscape.LayoutOptions,
            minZoom: 0.05,
            maxZoom: 3.2,
            boxSelectionEnabled: false,
          });
          cyRef.current = cy;
          cy.on('tap', 'node', (event) => {
            propsRef.current.onSelectRelation(null);
            propsRef.current.onSelectNode(event.target.id());
          });
          cy.on('tap', 'edge', (event) => {
            propsRef.current.onSelectNode(null);
            propsRef.current.onSelectRelation(event.target.id());
          });
          cy.on('tap', (event) => {
            if (event.target === cy) {
              propsRef.current.onSelectNode(null);
              propsRef.current.onSelectRelation(null);
            }
          });
          cy.on('mouseover', 'node', (event) => {
            event.target.addClass('hover');
            if (containerRef.current) containerRef.current.style.cursor = 'pointer';
          });
          cy.on('mouseout', 'node', (event) => {
            event.target.removeClass('hover');
            if (containerRef.current) containerRef.current.style.cursor = '';
          });
          cy.on('zoom', scheduleLabelRefresh);
          cy.on('pan', scheduleLabelRefresh);
          cy.on('mouseover', 'edge', (event) => {
            event.target.addClass('hover');
            if (containerRef.current) containerRef.current.style.cursor = 'pointer';
          });
          cy.on('mouseout', 'edge', (event) => {
            event.target.removeClass('hover');
            if (containerRef.current) containerRef.current.style.cursor = '';
          });
          resizeObserver = new ResizeObserver(() => {
            cy.resize();
          });
          if (containerRef.current) resizeObserver.observe(containerRef.current);
          cy.ready(() => {
            if (disposed) return;
            if (cached && cachedPositions) {
              finishLayout(
                {
                  positions: cached.positions,
                  communities: cached.communities,
                  degrees: degree,
                  meta: cached.meta,
                },
                true,
              );
              return;
            }
            if (typeof Worker === 'undefined') {
              void runFallback(request, cacheKey);
              return;
            }
            try {
              worker = new Worker(new URL('./graph-layout.worker.ts', import.meta.url), {
                type: 'module',
              });
              worker.onmessage = (
                event: MessageEvent<{ ok: boolean; result?: LayoutResult; error?: string }>,
              ) => {
                if (disposed || layoutFinished) return;
                if (!event.data.ok || !event.data.result) {
                  console.error('Artifact graph worker failed', event.data.error);
                  void runFallback(request, cacheKey);
                  return;
                }
                cacheLayout(cacheKey, event.data.result);
                finishLayout(event.data.result, false);
              };
              worker.onerror = (event) => {
                console.error('Artifact graph worker error', event);
                void runFallback(request, cacheKey);
              };
              fallbackTimer = window.setTimeout(() => {
                void runFallback(request, cacheKey);
              }, 15000);
              worker.postMessage(request);
            } catch (error) {
              console.error('Artifact graph worker unavailable', error);
              void runFallback(request, cacheKey);
            }
          });
        } catch (error) {
          console.error('Artifact graph failed', error);
          if (!disposed) setStatus('error');
        }
      })();

      return () => {
        disposed = true;
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
        if (labelRefreshTimer) window.clearTimeout(labelRefreshTimer);
        worker?.terminate();
        resizeObserver?.disconnect();
        cyRef.current?.destroy();
        cyRef.current = null;
        (globalThis as unknown as { __ATLAS_CY__?: Core | null }).__ATLAS_CY__ = null;
      };
    }, [retry]);

    useEffect(() => {
      const cy = cyRef.current;
      if (!cy || status !== 'ready') return;
      const byId = new Map(props.artifacts.map((artifact) => [artifact.id, artifact]));
      cy.batch(() => {
        cy.nodes().forEach((node) => {
          const artifact = byId.get(node.id());
          if (!artifact) return;
          const next = props.visibleNodeIds.has(node.id()) && artifact.image
            ? artifact.thumb
            : nodePlaceholder(artifact);
          if (node.data('thumb') !== next) node.data('thumb', next);
        });
      });
    }, [props.artifacts, props.visibleNodeIds, status]);

    useEffect(() => {
      const cy = cyRef.current;
      if (!cy || status !== 'ready') return;
      cy.edges().forEach((edge) => {
        edge.data(
          'label',
          `${props.relationLabels[edge.data('kind') as ArtifactRelationKind]} · ${edge.data('value') ?? ''}`,
        );
      });
    }, [props.relationLabels, status]);

    useEffect(() => {
      const cy = cyRef.current;
      if (!cy || status !== 'ready') return;
      const p = propsRef.current;
      const selected = p.selectedId;
      const neighbours = new Set<string>();
      if (selected) {
        neighbours.add(selected);
        for (const relation of p.relations) {
          if (!p.visibleRelationIds.has(relation.id)) continue;
          if (relation.source === selected) neighbours.add(relation.target);
          if (relation.target === selected) neighbours.add(relation.source);
        }
      }
      cy.batch(() => {
        cy.nodes().forEach((node) => {
          const id = node.id();
          node.toggleClass('is-hidden', !p.visibleNodeIds.has(id));
          node.toggleClass('is-selected', id === selected);
          node.toggleClass('is-neighbour', selected !== null && id !== selected && neighbours.has(id));
          node.toggleClass('is-dimmed', selected !== null && id !== selected && !neighbours.has(id));
        });
        cy.edges().forEach((edge) => {
          const id = edge.id();
          const hidden = !p.visibleRelationIds.has(id);
          const incident = selected !== null && (edge.data('source') === selected || edge.data('target') === selected);
          edge.toggleClass('is-hidden', hidden);
          const relationSelected = p.selectedRelationId === id;
          edge.toggleClass('is-focus', !hidden && (incident || relationSelected));
          edge.toggleClass('is-selected-edge', !hidden && relationSelected);
          edge.toggleClass('is-dimmed', !hidden && ((selected !== null && !incident) || (p.selectedRelationId !== null && p.selectedRelationId !== id && selected === null)));
        });
      });
      updateLabels(true);
    }, [props.visibleNodeIds, props.visibleRelationIds, props.selectedId, props.selectedRelationId, status, props.relations]);

    return (
      <div className={styles.wrap}>
        <div
          ref={containerRef}
          className={styles.canvas}
          data-ready={status === 'ready'}
          role="img"
          aria-label={copy.graph}
        />
        {status === 'loading' ? <div className={styles.state}>{copy.loading}</div> : null}
        {status === 'error' ? (
          <div className={styles.state} role="alert">
            <p>{copy.loadError}</p>
            <button type="button" onClick={() => setRetry((value) => value + 1)}>{copy.retry}</button>
          </div>
        ) : null}
        {props.empty && status === 'ready' ? (
          <div className={styles.empty}>
            <strong>{props.emptyText}</strong>
            <span>{props.emptyHint}</span>
          </div>
        ) : null}
        <div className={styles.hint}>{props.hint}</div>
      </div>
    );
  },
);
