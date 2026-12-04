import type { EntityType, EvidenceStatus, RelationType } from '../../types';
import { DEMO_GRAPH } from './demo/demo-graph';
import type { DemoEntityType, DemoEvidenceStatus } from './demo/demo-graph';

export interface EntityVisual {
  readonly label: string;
  readonly colorVar: string;
  readonly shape:
    | 'ellipse'
    | 'round-rectangle'
    | 'diamond'
    | 'hexagon'
    | 'rectangle'
    | 'tag'
    | 'octagon'
    | 'triangle';
  readonly size: number;
}

/** Node styling per entity kind: colour, shape and size all differ. */
export const ENTITY_VISUAL: Readonly<Record<DemoEntityType, EntityVisual>> = {
  PERSON: { label: 'Person', colorVar: '--viz-person', shape: 'ellipse', size: 30 },
  PLACE: { label: 'Place', colorVar: '--viz-place', shape: 'round-rectangle', size: 38 },
  OBJECT: { label: 'Object', colorVar: '--viz-object', shape: 'diamond', size: 30 },
  EVENT: { label: 'Event', colorVar: '--viz-event', shape: 'hexagon', size: 34 },
  WORK: { label: 'Work', colorVar: '--viz-work', shape: 'rectangle', size: 30 },
  CONCEPT: { label: 'Concept', colorVar: '--viz-concept', shape: 'tag', size: 32 },
  ORGANIZATION: { label: 'Organization', colorVar: '--viz-organization', shape: 'octagon', size: 32 },
  SPECIES: { label: 'Species', colorVar: '--viz-species', shape: 'triangle', size: 30 },
};

export interface EvidenceVisual {
  readonly label: string;
  readonly colorVar: string;
  readonly lineStyle: 'solid' | 'dashed' | 'dotted';
  readonly description: string;
}

/** Evidence grade styling: colour *and* line style, so meaning survives filter changes. */
export const EVIDENCE_VISUAL: Readonly<Record<DemoEvidenceStatus, EvidenceVisual>> = {
  VERIFIED: {
    label: 'Verified',
    colorVar: '--color-verified',
    lineStyle: 'solid',
    description: 'A cited source states the relation directly.',
  },
  DISPUTED: {
    label: 'Disputed',
    colorVar: '--color-disputed',
    lineStyle: 'dashed',
    description: 'Credible sources disagree; both positions are named.',
  },
  INFERRED: {
    label: 'Inferred',
    colorVar: '--color-inferred',
    lineStyle: 'dotted',
    description: 'A reasoned inference, never presented as verified.',
  },
};

export interface Era {
  readonly id: string;
  readonly label: string;
  readonly min: number;
  readonly max: number;
}

export const ERAS: readonly Era[] = [
  { id: 'all', label: 'All periods', min: -1000, max: 2000 },
  { id: 'ancient', label: 'Before 500 CE', min: -1000, max: 500 },
  { id: 'early-medieval', label: '500 – 1000', min: 500, max: 1000 },
  { id: 'high-medieval', label: '1000 – 1400', min: 1000, max: 1400 },
  { id: 'early-modern', label: '1400 – 1700', min: 1400, max: 1700 },
];

export function eraById(id: string): Era {
  return ERAS.find((era) => era.id === id) ?? ERAS[0]!;
}

/** Relation types actually present in the demo, ordered by the schema vocabulary. */
export const DEMO_RELATION_TYPES: readonly RelationType[] = [
  ...new Set(DEMO_GRAPH.edges.map((edge) => edge.relation)),
].sort();

/** All entity kinds used by the demo (all six of the published schema). */
export const DEMO_ENTITY_TYPES: readonly EntityType[] = [
  ...new Set(DEMO_GRAPH.nodes.map((node) => node.type)),
].sort() as EntityType[];

export const DEMO_EVIDENCE_STATUSES: readonly EvidenceStatus[] = [
  'VERIFIED',
  'DISPUTED',
  'INFERRED',
];

export type RelationFamilyId = 'collection' | 'attribution' | 'exchange' | 'structural';

export interface RelationFamily {
  readonly id: RelationFamilyId;
  readonly label: string;
  readonly description: string;
  readonly colorVar: string;
  readonly relations: readonly RelationType[];
}

/**
 * Relation families keep collection facts, attribution, exchange claims and
 * structural containment visually separate. Evidence remains a second channel.
 */
export const RELATION_FAMILIES: readonly RelationFamily[] = [
  {
    id: 'collection',
    label: 'Collection facts',
    description: 'Holding, recorded country, collection or exhibition.',
    colorVar: '--color-ink-faint',
    relations: ['HELD_BY', 'SOURCE_RECORDED_COUNTRY', 'COLLECTED', 'EXHIBITED_AT'],
  },
  {
    id: 'attribution',
    label: 'Attribution',
    description: 'Maker, commission or patronage recorded by a source.',
    colorVar: '--viz-person',
    relations: ['CREATED', 'COMMISSIONED', 'PATRONIZED'],
  },
  {
    id: 'exchange',
    label: 'Exchange claims',
    description: 'Trade, transport, translation, influence, practice or mobility.',
    colorVar: '--color-accent',
    relations: [
      'TRADED',
      'TRANSPORTED',
      'TRANSLATED',
      'INFLUENCED',
      'PRACTISED_IN',
      'TRAVELLED_TO',
      'LIVED_IN',
      'DERIVED_FROM',
      'ADAPTED',
    ],
  },
  {
    id: 'structural',
    label: 'Structural',
    description: 'Containment, location or affiliation, not a cultural-exchange claim.',
    colorVar: '--color-ink-soft',
    relations: [
      'PART_OF',
      'LOCATED_IN',
      'OCCURRED_AT',
      'AFFILIATED_WITH',
      'BORN_IN',
      'DIED_IN',
      'DOCUMENTED',
      'SUBJECT_OF',
      'ASSOCIATED_WITH',
    ],
  },
];

export function relationLabel(relation: RelationType): string {
  return relation
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function formatYear(year: number | null): string {
  if (year === null) return 'date unknown';
  return year < 0 ? `${Math.abs(year)} BCE` : `${year} CE`;
}
