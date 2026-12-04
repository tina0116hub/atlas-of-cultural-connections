import type {
  EditorialStatus,
  IsoDate,
  LicenseInfo,
  LocalizedText,
  MediaReference,
  SourceRecord,
} from './common';

/**
 * A curated grouping of atlas content.
 *
 *  - collection — a themed set of entities (e.g. a research dossier)
 *  - exhibition — an ordered digital-museum narrative with its own text
 *  - tour       — a route through places, shown on the map in a later phase
 *
 * Collections reference entities and relations by id; they never duplicate
 * their content, so a correction to a record propagates everywhere.
 */
export const COLLECTION_KINDS = ['collection', 'exhibition', 'tour'] as const;

export type CollectionKind = (typeof COLLECTION_KINDS)[number];

export interface AtlasCollection {
  id: string;
  kind: CollectionKind;

  title: string;
  title_translations: LocalizedText;
  summary: string | null;
  summary_translations: LocalizedText;

  entity_ids: string[];
  relation_ids: string[];

  cover: MediaReference | null;

  license: LicenseInfo | null;
  source_records: SourceRecord[];

  published_at: IsoDate | null;
  last_updated: IsoDate;
  editorial_status: EditorialStatus;
  notes: string | null;
}

export interface CollectionDataset {
  schema_version: string;
  generated_at: IsoDate | null;
  items: AtlasCollection[];
}
