import type {
  Coordinates,
  DateCertainty,
  DatePrecision,
  EditorialStatus,
  ExternalIdentifier,
  IsoDate,
  LicenseInfo,
  LocalizedText,
  MediaReference,
  SourceRecord,
  TemporalValue,
} from './common';

/**
 * The eight entity kinds the atlas records (schema 1.1).
 *
 * The vocabulary is closed on purpose: adding a ninth kind is a schema change
 * that must be reviewed, documented and versioned. Languages and technologies
 * are `CONCEPT` records with a `concept_kind`, not separate types.
 */
export const ENTITY_TYPES = [
  'PERSON',
  'PLACE',
  'OBJECT',
  'EVENT',
  'WORK',
  'CONCEPT',
  'ORGANIZATION',
  'SPECIES',
] as const;

export type EntityType = (typeof ENTITY_TYPES)[number];

/** Human-readable descriptions used by documentation and the UI legend. */
export const ENTITY_TYPE_DEFINITIONS: Readonly<
  Record<EntityType, { readonly label: string; readonly definition: string }>
> = {
  PERSON: {
    label: 'Person',
    definition:
      'An individual historical actor: a maker, traveller, translator, patron, scholar or ruler.',
  },
  PLACE: {
    label: 'Place',
    definition:
      'A settlement, region, route, port, polity or site that can be georeferenced and that carries historical meaning.',
  },
  OBJECT: {
    label: 'Object',
    definition:
      'A physical thing that moved or was valued across cultures: a manuscript, textile, instrument, vessel or relic.',
  },
  EVENT: {
    label: 'Event',
    definition:
      'A dated occurrence that brought people, objects or ideas into contact: a voyage, council, translation project or exhibition.',
  },
  WORK: {
    label: 'Work',
    definition:
      'A cultural creation: a text, composition, painting, building or performance, including its later versions.',
  },
  CONCEPT: {
    label: 'Concept',
    definition:
      'An idea, practice, technique, belief or language that travelled: a numeral system, a motif, a ritual, a method.',
  },
  ORGANIZATION: {
    label: 'Organization',
    definition:
      'An institution with agency across cultures: a trading company, monastery, university, guild, museum or mission.',
  },
  SPECIES: {
    label: 'Species',
    definition:
      'A cultivated, transported or contested organism — tea, coffee, sugar cane, silk moth, horse — identified by its taxonomy.',
  },
};

/** How a PLACE record should be read (schema 1.1). */
export const PLACE_KINDS = [
  'settlement',
  'region',
  'polity',
  'site',
  'route',
  'unknown',
] as const;

export type PlaceKind = (typeof PLACE_KINDS)[number];

/** How a CONCEPT record should be read (schema 1.1). */
export const CONCEPT_KINDS = [
  'practice',
  'belief',
  'technique',
  'language',
  'motif',
  'scientific-idea',
  'unknown',
] as const;

export type ConceptKind = (typeof CONCEPT_KINDS)[number];

/**
 * Attribution for a maker the museum does not identify as an individual.
 * Kept on the object, never turned into a PERSON record (schema 1.2).
 */
export interface CreatorAttribution {
  label: string;
  role: string | null;
  note: string | null;
  source_record_index: number | null;
}

/**
 * Editorial region used for browsing and coverage. It is not a place, an
 * origin, a findspot or a coordinate (schema 1.2).
 */
export const REGION_BASES = ['museum-country', 'culture-attribution', 'manual', 'unclassified'] as const;
export type RegionBasis = (typeof REGION_BASES)[number];

export interface EditorialRegion {
  region: string | null;
  basis: RegionBasis;
  note: string | null;
}

/**
 * Cultural background as a source names it.
 *
 * This is an attribution ("Chinese", "Ottoman court workshop"), not a
 * geographic location. It must never be silently converted into coordinates or
 * a place relation.
 */
export interface CulturalContext {
  label: string | null;
  /** What the attribution does and does not claim. */
  note: string | null;
  /** Index into `source_records`; null while the attribution is unsourced. */
  source_record_index: number | null;
}

/** Current holder of an object or work (schema 1.1). */
export interface RepositoryInfo {
  organization_id: string | null;
  place_id: string | null;
  accession_number: string | null;
  note: string | null;
}

/**
 * An entity record (schema 1.1).
 *
 * Core fields are mandatory keys; `null` means "not established", which is a
 * legitimate and common state in historical data. `id` follows
 * `<type-prefix>:<slug>`, e.g. `person:al-biruni`, and the prefix must agree
 * with `entity_type` (enforced by scripts/validation/validate_data.py).
 *
 * Type-specific fields are present on every record and null where they do not
 * apply, so the null policy holds and the validator can enforce it:
 *  - PLACE requires `place_kind`, and may use `valid_from`/`valid_to`
 *  - CONCEPT requires `concept_kind`
 *  - OBJECT and WORK may use `repository`
 */

/** Museum fields and the traceable editorial interpretation derived from them. */
export interface SourceTaxonomy {
  /** Museum's own Culture field, verbatim (null when absent). */
  source_culture: string | null;
  /** Museum's own Geography/place field, verbatim (null when absent). */
  source_geography: string | null;
  /** Museum's own Period/Dynasty/Reign field, verbatim. */
  source_period: string | null;
  /** Museum's own object classification field, verbatim. */
  source_classification: string | null;
  /** Auxiliary Chinese display label; not an official museum field. */
  culture_zh?: string | null;
  /** Source/status of the auxiliary Chinese title. */
  title_zh_source?: string | null;
  /** Country/region supported by source geography, not by Culture. */
  country_region: string | null;
  /** Core civilization/region key, or null when evidence is insufficient. */
  civilization: string | null;
  /** Which record/rule produced the fields above. */
  classification_source: string;
  /** Official museum overview, verbatim; null when the museum provides none. */
  official_description: string | null;
  /** Index into source_records for the official description. */
  description_source_record_index: number | null;
}

export interface AtlasEntity {
  id: string;
  entity_type: EntityType;

  /** Preferred name in the atlas's working language (English). */
  name: string;
  /** Names in other languages, keyed by BCP 47 tag. */
  name_translations: LocalizedText;

  description: string | null;
  description_translations: LocalizedText;

  start_date: TemporalValue | null;
  end_date: TemporalValue | null;
  date_precision: DatePrecision | null;
  date_certainty: DateCertainty | null;
  /** Free-text explanation of dating decisions, e.g. "floruit dated by colophon". */
  date_note: string | null;

  coordinates: Coordinates | null;

  /** Cultural attribution of the record; never a substitute for a place. */
  cultural_context: CulturalContext;
  /** Holder of an object or work. Null for other kinds. */
  repository: RepositoryInfo | null;
  /** Required for PLACE, null otherwise. */
  place_kind: PlaceKind | null;
  /** Validity of a place identity (e.g. a polity), not the record's dates. */
  valid_from: TemporalValue | null;
  valid_to: TemporalValue | null;
  /** Required for CONCEPT, null otherwise. */
  concept_kind: ConceptKind | null;

  /** Set only when the maker is an anonymous or group designation. */
  creator_attribution?: CreatorAttribution | null;
  /** Editorial browse region. Never converted into a place or origin relation. */
  editorial_region?: EditorialRegion | null;

  external_identifiers: ExternalIdentifier[];
  media: MediaReference[];

  /** Every statement in this record traces back to one of these. */
  source_records: SourceRecord[];

  /** Licence for the atlas's own text. `null` only while unpublished. */
  license: LicenseInfo | null;

  last_updated: IsoDate;

  editorial_status: EditorialStatus;

  /** Structured museum fields and their interpretable core-region mapping. */
  taxonomy?: SourceTaxonomy | null;

  /** Lower-case search terms; not shown as headings. */
  keywords: string[];
  /** Internal curatorial remarks. Not published. */
  notes: string | null;
}

/** A file that stores entity records. `generated_at` is null before export. */
export interface EntityDataset {
  schema_version: string;
  generated_at: IsoDate | null;
  items: AtlasEntity[];
}
