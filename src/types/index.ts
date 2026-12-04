/**
 * Public surface of the atlas data model.
 *
 * Import types from here (`import type { AtlasEntity } from '../types'`) so the
 * file layout inside `types/` can change without touching consumers.
 */

export type {
  IsoDate,
  LanguageTag,
  LocalizedText,
  TemporalValue,
  DatePrecision,
  DateCertainty,
  GeoPrecision,
  Coordinates,
  PermissionFlag,
  LicenseInfo,
  SourceType,
  SourceTier,
  SourceRecord,
  ExternalIdentifier,
  MediaType,
  MediaReference,
  EditorialStatus,
} from './common';
export {
  EDITORIAL_STATUSES,
  SOURCE_TIERS,
  SOURCE_TIER_DEFINITIONS,
} from './common';

export type {
  EntityType,
  AtlasEntity,
  EntityDataset,
  PlaceKind,
  ConceptKind,
  CulturalContext,
  RepositoryInfo,
  CreatorAttribution,
  EditorialRegion,
  RegionBasis,
} from './entity';
export {
  ENTITY_TYPES,
  ENTITY_TYPE_DEFINITIONS,
  PLACE_KINDS,
  CONCEPT_KINDS,
  REGION_BASES,
} from './entity';

export type {
  RelationType,
  RelationTypeDefinition,
  EvidenceStatus,
  EvidenceStatusDefinition,
  ConfidenceLevel,
  Attestation,
  VerificationStatus,
  RelationVerification,
  AtlasRelation,
  RelationDataset,
} from './relation';
export {
  RELATION_TYPES,
  RELATION_TYPE_DEFINITIONS,
  EVIDENCE_STATUSES,
  EVIDENCE_STATUS_DEFINITIONS,
  ATTESTATIONS,
  VERIFICATION_STATUSES,
} from './relation';

export type { CollectionKind, AtlasCollection, CollectionDataset } from './collection';
export { COLLECTION_KINDS } from './collection';

export type { AtlasCounts, AtlasDataFiles, AtlasManifest } from './dataset';
