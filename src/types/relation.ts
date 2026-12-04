import type {
  DatePrecision,
  EditorialStatus,
  IsoDate,
  LicenseInfo,
  LocalizedText,
  SourceRecord,
  TemporalValue,
} from './common';
import type { EntityType } from './entity';

/**
 * Controlled vocabulary of relation types.
 *
 * A connection is only recorded when the relation type genuinely describes the
 * evidence. `ASSOCIATED_WITH` exists for documented but imprecisely classifiable
 * links and must carry an explanatory `evidence_note`.
 */
export const RELATION_TYPES = [
  'INFLUENCED',
  'DERIVED_FROM',
  'TRADED',
  'TRANSPORTED',
  'TRAVELLED_TO',
  'LIVED_IN',
  'BORN_IN',
  'DIED_IN',
  'CORRESPONDED_WITH',
  'MENTORED',
  'PATRONIZED',
  'COMMISSIONED',
  'CREATED',
  'TRANSLATED',
  'ADAPTED',
  'COMMENTED_ON',
  'LOCATED_IN',
  'OCCURRED_AT',
  'PARTICIPATED_IN',
  'DOCUMENTED',
  'COLLECTED',
  'EXHIBITED_AT',
  // Schema 1.1 additions
  'ORIGINATES_IN',
  'PRACTISED_IN',
  'PART_OF',
  'AFFILIATED_WITH',
  'HELD_BY',
  'SUBJECT_OF',
  // Schema 1.2 addition
  'SOURCE_RECORDED_COUNTRY',
  'ASSOCIATED_WITH',
] as const;

export type RelationType = (typeof RELATION_TYPES)[number];

/** Presentation metadata and the entity kinds each relation may connect. */
export interface RelationTypeDefinition {
  readonly label: string;
  readonly description: string;
  /** True when source and target may be swapped without changing meaning. */
  readonly symmetric: boolean;
  readonly domain: readonly EntityType[];
  readonly range: readonly EntityType[];
}

export const RELATION_TYPE_DEFINITIONS: Readonly<
  Record<RelationType, RelationTypeDefinition>
> = {
  INFLUENCED: {
    label: 'Influenced',
    description:
      'The source shaped the form, method or content of the target. Direction follows the flow of influence.',
    symmetric: false,
    domain: ['PERSON', 'WORK', 'CONCEPT', 'OBJECT', 'EVENT'],
    range: ['PERSON', 'WORK', 'CONCEPT', 'OBJECT'],
  },
  DERIVED_FROM: {
    label: 'Derived from',
    description: 'The target is a later version, copy or transformation of the source.',
    symmetric: false,
    domain: ['WORK', 'OBJECT', 'CONCEPT'],
    range: ['WORK', 'OBJECT', 'CONCEPT'],
  },
  TRADED: {
    label: 'Traded',
    description: 'An object changed hands through exchange, sale or gift.',
    symmetric: false,
    domain: ['OBJECT'],
    range: ['PERSON', 'PLACE', 'EVENT'],
  },
  TRANSPORTED: {
    label: 'Transported',
    description: 'An object was carried from one place to another along a route.',
    symmetric: false,
    domain: ['OBJECT'],
    range: ['PLACE'],
  },
  TRAVELLED_TO: {
    label: 'Travelled to',
    description: 'A documented journey by a person to a place.',
    symmetric: false,
    domain: ['PERSON'],
    range: ['PLACE'],
  },
  LIVED_IN: {
    label: 'Lived in',
    description: 'A documented period of residence.',
    symmetric: false,
    domain: ['PERSON'],
    range: ['PLACE'],
  },
  BORN_IN: {
    label: 'Born in',
    description:
      'Place of birth of a person. Objects and works use ORIGINATES_IN; the validator rejects this type for them.',
    symmetric: false,
    domain: ['PERSON'],
    range: ['PLACE'],
  },
  DIED_IN: {
    label: 'Died in',
    description: 'Place of death, with the source that supports it.',
    symmetric: false,
    domain: ['PERSON'],
    range: ['PLACE'],
  },
  CORRESPONDED_WITH: {
    label: 'Corresponded with',
    description: 'Surviving letters or messages exchanged between the parties.',
    symmetric: true,
    domain: ['PERSON'],
    range: ['PERSON'],
  },
  MENTORED: {
    label: 'Mentored',
    description: 'A teaching relationship, documented or strongly attested.',
    symmetric: false,
    domain: ['PERSON'],
    range: ['PERSON'],
  },
  PATRONIZED: {
    label: 'Patronised',
    description: 'Financial or institutional support of a maker by a patron.',
    symmetric: false,
    domain: ['PERSON'],
    range: ['PERSON'],
  },
  COMMISSIONED: {
    label: 'Commissioned',
    description: 'The source ordered the creation of the target work or object.',
    symmetric: false,
    domain: ['PERSON'],
    range: ['WORK', 'OBJECT'],
  },
  CREATED: {
    label: 'Created',
    description: 'Authorship or making of a work or object by a person or an organisation.',
    symmetric: false,
    domain: ['PERSON', 'ORGANIZATION'],
    range: ['WORK', 'OBJECT'],
  },
  TRANSLATED: {
    label: 'Translated',
    description: 'A translation of a text into another language, by a person or within a work.',
    symmetric: false,
    domain: ['PERSON', 'WORK'],
    range: ['WORK'],
  },
  ADAPTED: {
    label: 'Adapted',
    description: 'A reworking of a source work into a new medium, language or tradition.',
    symmetric: false,
    domain: ['WORK'],
    range: ['WORK'],
  },
  COMMENTED_ON: {
    label: 'Commented on',
    description: 'Scholarly commentary, gloss or critique of a text or idea.',
    symmetric: false,
    domain: ['PERSON', 'WORK'],
    range: ['WORK', 'CONCEPT'],
  },
  LOCATED_IN: {
    label: 'Located in',
    description: 'Geographic containment or attachment.',
    symmetric: false,
    domain: ['PLACE', 'OBJECT', 'EVENT', 'WORK'],
    range: ['PLACE'],
  },
  OCCURRED_AT: {
    label: 'Occurred at',
    description: 'The place where an event took place.',
    symmetric: false,
    domain: ['EVENT'],
    range: ['PLACE'],
  },
  PARTICIPATED_IN: {
    label: 'Participated in',
    description: 'Documented participation of a person or object in an event.',
    symmetric: false,
    domain: ['PERSON', 'OBJECT'],
    range: ['EVENT'],
  },
  DOCUMENTED: {
    label: 'Documented',
    description: 'A person or work records a place, object or event as a witness.',
    symmetric: false,
    domain: ['PERSON', 'WORK'],
    range: ['PLACE', 'OBJECT', 'EVENT'],
  },
  COLLECTED: {
    label: 'Collected',
    description: 'Acquisition into a collection, cabinet or library.',
    symmetric: false,
    domain: ['PERSON', 'OBJECT'],
    range: ['OBJECT'],
  },
  EXHIBITED_AT: {
    label: 'Exhibited at',
    description: 'Display of an object or work at a named place or institution.',
    symmetric: false,
    domain: ['OBJECT', 'WORK'],
    range: ['PLACE'],
  },
  ORIGINATES_IN: {
    label: 'Originates in',
    description:
      'An object, work, concept or species was made, developed or first attested in a place. Use this rather than BORN_IN for anything other than a person.',
    symmetric: false,
    domain: ['OBJECT', 'WORK', 'CONCEPT', 'SPECIES'],
    range: ['PLACE'],
  },
  PRACTISED_IN: {
    label: 'Practised in',
    description:
      'A practice, belief or technique is documented as practised at a place, in a stated period.',
    symmetric: false,
    domain: ['CONCEPT'],
    range: ['PLACE'],
  },
  PART_OF: {
    label: 'Part of',
    description:
      'A place is administratively or geographically part of another; an object is part of a larger assemblage; an organisation is part of a parent body.',
    symmetric: false,
    domain: ['PLACE', 'OBJECT', 'ORGANIZATION'],
    range: ['PLACE', 'ORGANIZATION'],
  },
  AFFILIATED_WITH: {
    label: 'Affiliated with',
    description:
      'A person acted for, was employed by, or belonged to an organisation. The role belongs in the description or evidence note.',
    symmetric: false,
    domain: ['PERSON'],
    range: ['ORGANIZATION'],
  },
  HELD_BY: {
    label: 'Held by',
    description:
      'An object or work is held, accessioned or curated by an organisation. Distinct from the place where it was made.',
    symmetric: false,
    domain: ['OBJECT', 'WORK'],
    range: ['ORGANIZATION'],
  },
  SUBJECT_OF: {
    label: 'Subject of',
    description:
      'An entity is the subject or explicit topic of a work: a treatise on tea, a painting of a place, a chronicle of an event.',
    symmetric: false,
    domain: ['PERSON', 'PLACE', 'OBJECT', 'EVENT', 'CONCEPT'],
    range: ['WORK'],
  },
  SOURCE_RECORDED_COUNTRY: {
    label: 'Recorded country',
    description:
      'The source record gives a modern country for the object. This is not a historical origin, a findspot or a cultural attribution.',
    symmetric: false,
    domain: ['OBJECT', 'WORK'],
    range: ['PLACE'],
  },
  ASSOCIATED_WITH: {
    label: 'Associated with',
    description:
      'A documented link that none of the specific types describes. Requires an explanatory evidence note, and the validator warns when a more specific type exists.',
    symmetric: true,
    domain: [
      'PERSON',
      'PLACE',
      'OBJECT',
      'EVENT',
      'WORK',
      'CONCEPT',
      'ORGANIZATION',
      'SPECIES',
    ],
    range: [
      'PERSON',
      'PLACE',
      'OBJECT',
      'EVENT',
      'WORK',
      'CONCEPT',
      'ORGANIZATION',
      'SPECIES',
    ],
  },
};

/**
 * Evidence grading. This is the atlas's central scholarly commitment:
 *
 *  - VERIFIED — at least one cited source states the relation directly.
 *  - DISPUTED — specialists disagree; the disagreement itself is documented.
 *  - INFERRED — a research inference, plausible but not established fact.
 *
 * INFERRED and DISPUTED relations must never be rendered, counted or exported
 * as if they were VERIFIED. See src/utils/evidence.ts and
 * docs/research-methods/METHODOLOGY.md.
 */
export const EVIDENCE_STATUSES = ['VERIFIED', 'DISPUTED', 'INFERRED'] as const;

export type EvidenceStatus = (typeof EVIDENCE_STATUSES)[number];

export interface EvidenceStatusDefinition {
  readonly label: string;
  readonly description: string;
  /** Whether a published record may carry this grade. */
  readonly publishable: boolean;
  /** Minimum number of source records required for this grade. */
  readonly minimum_sources: number;
}

export const EVIDENCE_STATUS_DEFINITIONS: Readonly<
  Record<EvidenceStatus, EvidenceStatusDefinition>
> = {
  VERIFIED: {
    label: 'Verified',
    description:
      'At least one cited T1/T2 source states the relation directly. This is source attestation; independent human review is tracked separately.',
    publishable: true,
    minimum_sources: 1,
  },
  DISPUTED: {
    label: 'Disputed',
    description:
      'Credible sources disagree, with at least one T1/T2 source on each side. Both positions are named in the evidence note; the atlas does not pick a winner.',
    publishable: true,
    minimum_sources: 2,
  },
  INFERRED: {
    label: 'Inferred',
    description:
      'A research inference that is not established fact. Always shown with an explicit inference marker and the reasoning behind it.',
    publishable: true,
    minimum_sources: 1,
  },
};

export const VERIFICATION_STATUSES = [
  'unreviewed',
  'checked',
  'rechecked',
  'challenged',
] as const;

export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

/**
 * Editorial verification, deliberately separate from the evidence grade.
 *
 * `evidence_status` answers "how strong is the claim?"; `verification` answers
 * "has a human checked the citation?". A relation can be VERIFIED and
 * unreviewed (nobody read the source yet) or INFERRED and rechecked.
 */
export interface RelationVerification {
  status: VerificationStatus;
  /** Initials or an ORCID-style identifier — never a personal profile. */
  reviewed_by: string | null;
  reviewed_at: IsoDate | null;
}

export type ConfidenceLevel = 'high' | 'medium' | 'low';

/**
 * How the claim relates to its source (schema 1.2).
 *
 * `source-stated` means the cited record states it directly (including a
 * museum attribution). `independently-corroborated` requires at least two
 * independent source records. `inferred` means the project reasoned to it.
 */
export const ATTESTATIONS = ['source-stated', 'independently-corroborated', 'inferred'] as const;
export type Attestation = (typeof ATTESTATIONS)[number];

/**
 * A connection between two entities.
 *
 * `place_id` is the place where the connection happened when that differs from
 * either endpoint (an object traded at a port, for example).
 */
export interface AtlasRelation {
  id: string;
  source_id: string;
  target_id: string;
  relation_type: RelationType;

  description: string | null;
  description_translations: LocalizedText;

  start_date: TemporalValue | null;
  end_date: TemporalValue | null;
  date_precision: DatePrecision | null;

  place_id: string | null;

  /** Why this relation is believed, including dissenting positions. */
  evidence_note: string | null;
  evidence_status: EvidenceStatus;
  /** Strength of the claim. Required reasoning for INFERRED and DISPUTED. */
  confidence: ConfidenceLevel | null;
  /** Source-stated vs independently corroborated vs inferred (schema 1.2). */
  attestation?: Attestation;
  /** The limits of the claim: region, period, population, certainty of transmission. */
  scope_note: string | null;
  /** Editorial review state (schema 1.1), independent of the grade. */
  verification: RelationVerification;

  source_records: SourceRecord[];
  license: LicenseInfo | null;

  last_updated: IsoDate;
  editorial_status: EditorialStatus;
  /** Internal curatorial remarks. Not published. */
  notes: string | null;
}

export interface RelationDataset {
  schema_version: string;
  generated_at: IsoDate | null;
  items: AtlasRelation[];
}
