import type cytoscape from 'cytoscape';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { Artifact, ArtifactRelation, ArtifactRelationKind } from './artifacts';
import { RELATION_DEFINITIONS } from './artifacts';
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

function groupPositions(artifacts: readonly Artifact[]): Record<string, { x: number; y: number }> {
  const groups = new Map<string, Artifact[]>();
  for (const artifact of artifacts) {
    const key = artifact.civilizationKey === 'unknown' ? 'unknown' : artifact.civilizationKey;
    const group = groups.get(key) ?? [];
    group.push(artifact);
    groups.set(key, group);
  }
  // Within a civilization, put the same object type next to each other. This
  // reduces criss-crossing type edges without claiming any historical link.
  for (const group of groups.values()) {
    group.sort(
      (a, b) =>
        a.objectType.localeCompare(b.objectType) ||
        a.name.localeCompare(b.name) ||
        a.id.localeCompare(b.id),
    );
  }
  const ordered = [...groups.values()].sort((a, b) => b.length - a.length || a[0]!.name.localeCompare(b[0]!.name));
  const positions: Record<string, { x: number; y: number }> = {};
  const spacing = 54;
  const gap = 24;
  const maxRowWidth = 650;
  let cursorX = 0;
  let cursorY = 0;
  let rowHeight = 0;

  for (const group of ordered) {
    const gridCols = Math.max(1, Math.ceil(Math.sqrt(group.length)));
    const gridRows = Math.ceil(group.length / gridCols);
    const blockWidth = gridCols * spacing + gap;
    const blockHeight = gridRows * spacing + gap;
    if (cursorX > 0 && cursorX + blockWidth > maxRowWidth) {
      cursorX = 0;
      cursorY += rowHeight;
      rowHeight = 0;
    }
    const gx = cursorX + blockWidth / 2;
    const gy = cursorY + blockHeight / 2;
    group.forEach((artifact, index) => {
      const r = Math.floor(index / gridCols);
      const c = index % gridCols;
      positions[artifact.id] = {
        x: gx + (c - (gridCols - 1) / 2) * spacing,
        y: gy + (r - (gridRows - 1) / 2) * spacing,
      };
    });
    cursorX += blockWidth;
    rowHeight = Math.max(rowHeight, blockHeight);
  }
  return positions;
}

const CIV_COLORS: Record<string, string> = {
  'east-asia': '#c65f4a',
  'south-asia': '#d0a04d',
  islamic: '#5aa9a4',
  'europe-classical-medieval': '#7f97b4',
  africa: '#b08052',
  americas: '#b56e51',
  china: '#c65f4a',
  india: '#d0a04d',
  iran: '#5aa9a4',
  japan: '#9b8bc0',
  egypt: '#c2a15e',
  peru: '#b56e51',
  tibet: '#8aa56f',
  turkey: '#b68b64',
  uzbekistan: '#7ea3a8',
  syria: '#b18a6a',
  iraq: '#9f8a60',
  greece: '#6f95b1',
  rome: '#a68b69',
  byzantium: '#8a7f9e',
  france: '#879bb3',
  england: '#8b9eaa',
  netherlands: '#c08e5e',
  germany: '#8d989d',
  usa: '#7c9aa7',
  mexico: '#b37e5e',
  thailand: '#9e9b6d',
  cambodia: '#a38a63',
  indonesia: '#8d9b72',
  nepal: '#b0875e',
  pakistan: '#9d9365',
  afghanistan: '#9b8163',
  'central-asia': '#8c9c8f',
  unknown: '#6f7f80',
};

const CIV_PALETTE = [
  '#c65f4a', '#d0a04d', '#5aa9a4', '#7f97b4', '#b08052', '#b56e51',
  '#9b8bc0', '#8aa56f', '#c2a15e', '#6f9e8e', '#b68b64', '#8a9bb8',
];
function cultureColor(key: string): string {
  if (!key || key === 'unknown') return '#6f7f80';
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) | 0;
  return CIV_PALETTE[Math.abs(hash) % CIV_PALETTE.length]!;
}

function layoutVisible(cy: Core, artifacts: readonly Artifact[], visible: ReadonlySet<string>) {
  const subset = artifacts.filter((artifact) => visible.has(artifact.id));
  if (subset.length === 0) return;
  cy.layout({
    name: 'preset',
    positions: groupPositions(subset),
    fit: true,
    padding: 56,
    animate: false,
  } as unknown as cytoscape.LayoutOptions).run();
  window.setTimeout(() => {
    if (!cy.destroyed()) cy.fit(cy.elements().not('.is-hidden'), 56);
  }, 30);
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
      'text-wrap': 'wrap',
      'text-max-width': '120px',
      'text-outline-color': '#071014',
      'text-outline-width': 3,
      'text-opacity': 0,
      'min-zoomed-font-size': 8,
      'transition-property': 'opacity, border-width, border-color',
      'transition-duration': 160,
    },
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
      width: 1.1,
      'line-color': '#6d7d80',
      'target-arrow-color': '#6d7d80',
      'target-arrow-shape': 'none',
      'curve-style': 'bezier',
      opacity: 0.48,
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
      width: kind === 'SAME_MUSEUM' ? 0.8 : 1.15,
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
    style: { opacity: 0.2 },
  },
  {
    selector: 'edge[kind = "SAME_OBJECT_TYPE"]',
    style: { opacity: 0.34, width: 1.0 },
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
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [retry, setRetry] = useState(0);
    propsRef.current = props;

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        const cy = cyRef.current;
        if (cy) cy.zoom({ level: Math.min(2.2, cy.zoom() * 1.2), renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
      },
      zoomOut: () => {
        const cy = cyRef.current;
        if (cy) cy.zoom({ level: Math.max(0.2, cy.zoom() / 1.2), renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
      },
      fit: () => {
        const cy = cyRef.current;
        if (cy) cy.animate({ fit: { eles: cy.elements().not('.is-hidden'), padding: 50 } }, { duration: 220 });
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
      const applyState = () => {
        const cy = cyRef.current;
        if (!cy) return;
        const p = propsRef.current;
        const selected = p.selectedId;
        const neighbours = new Set<string>();
        if (selected) {
          neighbours.add(selected);
          for (const relation of p.relations) {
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

      const updateLabels = () => {
        const cy = cyRef.current;
        if (!cy) return;
        cy.nodes().removeClass('show-label');
      };

      (async () => {
        try {
          const [{ default: cytoscapeLib }] = await Promise.all([import('cytoscape')]);
          if (disposed || !containerRef.current) return;
          const degree = new Map<string, number>();
          for (const relation of propsRef.current.relations) {
            degree.set(relation.source, (degree.get(relation.source) ?? 0) + 1);
            degree.set(relation.target, (degree.get(relation.target) ?? 0) + 1);
          }
          const elements: cytoscape.ElementDefinition[] = [
            ...propsRef.current.artifacts.map((artifact) => ({
              data: {
                id: artifact.id,
                name: artifact.titleZh || artifact.name,
                size: 28 + Math.min(14, (degree.get(artifact.id) ?? 0) * 0.9),
                thumbUrl: artifact.image ? artifact.thumb : nodePlaceholder(artifact),
                // AIC images are withheld by policy. Those nodes deliberately
                // show initials plus an AIC badge, especially in the large 未标注 block.
                thumb: propsRef.current.visibleNodeIds.has(artifact.id) && artifact.image
                  ? artifact.thumb
                  : nodePlaceholder(artifact),
                border: CIV_COLORS[artifact.civilizationKey] ?? cultureColor(artifact.civilizationKey),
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
              positions: groupPositions(propsRef.current.artifacts),
              fit: false,
              padding: 30,
            } as unknown as cytoscape.LayoutOptions,
            minZoom: 0.18,
            maxZoom: 2.6,
            wheelSensitivity: 0.22,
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
          cy.on('zoom', updateLabels);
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
            applyState();
            updateLabels();
            layoutVisible(cy, propsRef.current.artifacts, propsRef.current.visibleNodeIds);
            setStatus('ready');
          });
        } catch (error) {
          console.error('Artifact graph failed', error);
          if (!disposed) setStatus('error');
        }
      })();

      return () => {
        disposed = true;
        resizeObserver?.disconnect();
        cyRef.current?.destroy();
        cyRef.current = null;
      };
    }, [retry]);

    useEffect(() => {
      const cy = cyRef.current;
      if (!cy || status !== 'ready') return;
      layoutVisible(cy, propsRef.current.artifacts, props.visibleNodeIds);
    }, [props.visibleNodeIds, status]);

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
      if (selected) cy.getElementById(selected).addClass('show-label');
      else updateLabels();
    }, [props.visibleNodeIds, props.visibleRelationIds, props.selectedId, props.selectedRelationId, status, props.relations]);

    const updateLabels = () => {
      // Labels are intentionally hover/selection-only. Zooming must not turn
      // all names back on and reintroduce text collisions.
      const cy = cyRef.current;
      if (!cy) return;
      cy.nodes().removeClass('show-label');
    };

    return (
      <div className={styles.wrap}>
        <div ref={containerRef} className={styles.canvas} role="img" aria-label={copy.graph} />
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
