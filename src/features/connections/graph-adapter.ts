import type cytoscape from 'cytoscape';
import type { EntityType, EvidenceStatus } from '../../types';
import type { DemoEdge, DemoEvidenceStatus, DemoNode } from './demo/demo-graph';
import { EVIDENCE_VISUAL, ENTITY_VISUAL, RELATION_FAMILIES, relationLabel } from './graph-config';

type Core = cytoscape.Core;
type ElementDefinition = cytoscape.ElementDefinition;
type StylesheetJson = cytoscape.StylesheetJson;

export interface GraphPalette {
  readonly bg: string;
  readonly ink: string;
  readonly inkSoft: string;
  readonly inkFaint: string;
  readonly accent: string;
  readonly accentStrong: string;
  readonly line: string;
  readonly verified: string;
  readonly disputed: string;
  readonly inferred: string;
  readonly types: Readonly<Record<EntityType, string>>;
}

/** Reads the live CSS custom properties so the canvas follows the theme. */
export function readPalette(): GraphPalette {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;

  return {
    bg: read('--color-bg', '#070e12'),
    ink: read('--color-ink', '#f1eada'),
    inkSoft: read('--color-ink-soft', '#c8c0ad'),
    inkFaint: read('--color-ink-faint', '#99a19b'),
    accent: read('--color-accent', '#c6a165'),
    accentStrong: read('--color-accent-strong', '#e2c28c'),
    line: read('--color-line-strong', 'rgba(226,210,178,0.28)'),
    verified: read('--color-verified', '#86be97'),
    disputed: read('--color-disputed', '#dcaf6b'),
    inferred: read('--color-inferred', '#b3a4d8'),
    types: {
      PERSON: read('--viz-person', '#d9b27c'),
      PLACE: read('--viz-place', '#5fb2aa'),
      OBJECT: read('--viz-object', '#c98b62'),
      EVENT: read('--viz-event', '#a38bd4'),
      WORK: read('--viz-work', '#7fa6d6'),
      CONCEPT: read('--viz-concept', '#e0c36a'),
      ORGANIZATION: read('--viz-organization', '#a9b8ce'),
      SPECIES: read('--viz-species', '#8fbf9a'),
    },
  };
}

const evidenceColor = (palette: GraphPalette, evidence: DemoEvidenceStatus): string => {
  if (evidence === 'VERIFIED') return palette.verified;
  if (evidence === 'DISPUTED') return palette.disputed;
  return palette.inferred;
};

const familyColor = (palette: GraphPalette, family: string): string => {
  if (family === 'collection') return palette.inkFaint;
  if (family === 'attribution') return palette.types.PERSON;
  if (family === 'exchange') return palette.accent;
  return palette.inkSoft;
};

const relationColor = (palette: GraphPalette, relation: string, family: string): string => {
  if (relation === 'SOURCE_RECORDED_COUNTRY') return palette.types.PLACE;
  if (relation === 'CREATED') return palette.types.PERSON;
  return familyColor(palette, family);
};

/** Cytoscape elements for the whole demo graph (visibility is applied later). */
export function buildElements(
  nodes: readonly DemoNode[],
  edges: readonly DemoEdge[],
): ElementDefinition[] {
  const nodeElements: ElementDefinition[] = nodes.map((node) => ({
    data: {
      id: node.id,
      label: node.label,
      type: node.type,
      region: node.region,
      summary: node.summary,
      startYear: node.startYear,
      endYear: node.endYear,
    },
  }));

  const edgeElements: ElementDefinition[] = edges.map((edge) => ({
    data: {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      relation: edge.relation,
      relationLabel: relationLabel(edge.relation),
      evidence: edge.evidence,
      year: edge.year,
      note: edge.note,
    },
  }));

  return [...nodeElements, ...edgeElements];
}

const typeEntries = Object.entries(ENTITY_VISUAL) as [
  EntityType,
  (typeof ENTITY_VISUAL)[EntityType],
][];

const evidenceEntries = Object.entries(EVIDENCE_VISUAL) as [
  EvidenceStatus,
  (typeof EVIDENCE_VISUAL)[EvidenceStatus],
][];

/**
 * Stylesheet for the graph.
 *
 * Entity kind is encoded three ways (colour, shape, size) and evidence grade
 * two ways (colour, line style), so neither meaning depends on colour alone.
 */
export function buildStyle(palette: GraphPalette): StylesheetJson {
  const styles: unknown[] = [
    {
      selector: 'node',
      style: {
        label: 'data(label)',
        'font-family': 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        'font-size': 12,
        'font-weight': 500,
        color: palette.ink,
        'text-valign': 'bottom',
        'text-halign': 'center',
        'text-margin-y': 7,
        'text-wrap': 'wrap',
        'text-max-width': 104,
        'text-outline-color': palette.bg,
        'text-outline-width': 3,
        'border-width': 2,
        'border-color': palette.bg,
        'background-opacity': 1,
        'overlay-opacity': 0,
        'transition-property': 'opacity, border-width, border-color',
        'transition-duration': 150,
      },
    },
    ...typeEntries.map(([type, visual]) => ({
      selector: `node[type = "${type}"]`,
      style: {
        'background-color': palette.types[type],
        shape: visual.shape,
        width: visual.size,
        height: visual.size,
        'underlay-color': palette.types[type],
        'underlay-opacity': 0.2,
        'underlay-padding': 9,
      },
    })),
    {
      selector: 'node.is-selected',
      style: {
        'border-width': 4,
        'border-color': palette.accentStrong,
        'z-index': 20,
        'font-size': 11,
        'font-weight': 600,
      },
    },
    {
      selector: 'node.is-neighbour',
      style: {
        'border-width': 2.5,
        'border-color': palette.accent,
        'z-index': 10,
      },
    },
    {
      selector: 'node.is-dimmed',
      style: {
        opacity: 0.35,
      },
    },
    {
      selector: 'edge',
      style: {
        width: 1.8,
        'line-color': palette.inkFaint,
        'target-arrow-color': palette.inkFaint,
        'target-arrow-shape': 'triangle',
        'arrow-scale': 0.6,
        'curve-style': 'bezier',
        opacity: 0.85,
        label: 'data(relationLabel)',
        'font-family': 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        'font-size': 8,
        color: palette.inkSoft,
        'text-rotation': 'autorotate',
        'text-margin-y': -3,
        'text-background-color': palette.bg,
        'text-background-opacity': 0,
        'text-background-padding': '1px',
        // Labels are revealed on hover, selection or when the user zooms in;
        // drawing every label at overview zoom turns a 30-node graph into mush.
        'text-opacity': 0,
        'min-zoomed-font-size': 7,
        'overlay-opacity': 0,
        'transition-property': 'opacity, width, line-color',
        'transition-duration': 220,
      },
    },
    ...evidenceEntries.map(([evidence, visual]) => ({
      selector: `edge[evidence = "${evidence}"]`,
      style: {
        'line-color': evidenceColor(palette, evidence),
        'target-arrow-color': evidenceColor(palette, evidence),
        'line-style': visual.lineStyle,
      },
    })),
    ...RELATION_FAMILIES.flatMap((family) =>
      family.relations.map((relation) => ({
        selector: `edge[relation = "${relation}"]`,
        style: {
          'line-color': relationColor(palette, relation, family.id),
          'target-arrow-color': relationColor(palette, relation, family.id),
          width: family.id === 'collection' ? 1.15 : 1.55,
        },
      })),
    ),
    {
      selector: 'edge.is-focus',
      style: {
        width: 2,
        opacity: 1,
        'z-index': 15,
        color: palette.ink,
      },
    },
    {
      selector: 'edge.is-labeled',
      style: {
        width: 2.2,
        opacity: 1,
        'z-index': 17,
        color: palette.ink,
        'font-size': 9,
        'text-opacity': 1,
        'text-background-opacity': 0.92,
      },
    },
    {
      selector: 'edge.is-hovered',
      style: {
        width: 2,
        opacity: 1,
        'z-index': 16,
        color: palette.ink,
        'text-opacity': 1,
        'text-background-opacity': 0.92,
      },
    },
    {
      selector: 'edge.show-labels',
      style: {
        'text-opacity': 1,
        'text-background-opacity': 0.9,
        'font-size': 8,
      },
    },
    {
      selector: 'edge.zoom-labels',
      style: {
        'text-opacity': 1,
        'text-background-opacity': 0.86,
        'font-size': 9,
      },
    },
    {
      selector: 'edge.is-dimmed',
      style: {
        opacity: 0.07,
      },
    },
    {
      selector: '.is-hidden',
      style: {
        display: 'none',
      },
    },
  ];

  return styles as StylesheetJson;
}

/** Initial layout: a force layout is legible for 30 nodes and needs no plugin. */
export const LAYOUT_OPTIONS = {
  name: 'cose',
  animate: false,
  randomize: false,
  fit: true,
  padding: 30,
  nodeRepulsion: 150000,
  idealEdgeLength: 65,
  edgeElasticity: 100,
  gravity: 90,
  componentSpacing: 40,
  nodeOverlap: 24,
  numIter: 1000,
  nestingFactor: 1.1,
} as const;

export type GraphCore = Core;
