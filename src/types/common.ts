/**
 * Shared primitives for the ATLAS OF CULTURAL CONNECTIONS data model.
 *
 * Design rules (see docs/data-dictionary/ENTITY_SCHEMA.md):
 *  - Core fields are always present on a record; absence is written as `null`,
 *    never by dropping the key. This keeps diffs and validation unambiguous.
 *  - Nothing here assumes that a record has one license for all of its parts:
 *    text, media and machine-readable data each carry their own licence.
 */

/** Calendar date in ISO 8601 form, e.g. "2025-11-03". Used for bookkeeping. */
export type IsoDate = string;

/** BCP 47 language tag, e.g. "en", "zh-Hans", "zh-Hant", "ja", "ar". */
export type LanguageTag = string;

/**
 * A translated or alternative-language string.
 *
 * Keys are BCP 47 tags. A missing language is `undefined`; callers must fall
 * back explicitly (see `pickLocalized` in src/utils/localize.ts) rather than
 * inventing a translation that no source supports.
 */
export type LocalizedText = Readonly<Record<LanguageTag, string | undefined>>;

/**
 * A point in time, or a range of time, written as a string so that calendars
 * other than the proleptic Gregorian one can be added later without a schema
 * break. Accepted forms:
 *
 *   "1450"            a year (extended, so BCE years are negative: "-0044")
 *   "1450-06"         a month
 *   "1450-06-12"      a day
 *   "0700/0800"       an interval with coarse bounds
 *   "../1500"         open start (before 1500)
 *   "1500/.."         open end (after 1500)
 *
 * `date_precision` and `date_certainty` describe how the value should be read;
 * a year-only value must never be presented as a day-precise date.
 */
export type TemporalValue = string;

export type DatePrecision =
  | 'day'
  | 'month'
  | 'year'
  | 'decade'
  | 'century'
  | 'millennium'
  | 'unknown';

export type DateCertainty = 'exact' | 'approximate' | 'disputed' | 'unknown';

export type GeoPrecision =
  | 'exact'
  | 'site'
  | 'settlement'
  | 'region'
  | 'approximate';

/** A georeference. Coordinates are WGS 84 decimal degrees. */
export interface Coordinates {
  latitude: number;
  longitude: number;
  precision: GeoPrecision;
  note: string | null;
}

/**
 * Tri-state permission flag. "unknown" is a first-class value: an unverified
 * permission is never silently treated as granted.
 */
export type PermissionFlag = 'allowed' | 'prohibited' | 'unknown';

/**
 * Rights information for one asset (a text record, an image, a dataset).
 *
 * There is deliberately no project-wide default: every record states its own
 * licence, because licences differ from record to record even within a single
 * platform. `UNKNOWN` is a valid, honest value while rights are being cleared.
 */
export interface LicenseInfo {
  /** SPDX-style identifier, e.g. "CC-BY-4.0", "CC0-1.0", "PD", "UNKNOWN". */
  license_id: string;
  license_url: string | null;
  /** Whether reuse requires naming the source. */
  attribution_required: boolean;
  /** Ready-to-publish credit line, when the source specifies one. */
  attribution_text: string | null;
  commercial_use: PermissionFlag;
  derivatives: PermissionFlag;
  share_alike: boolean;
  /** Date on which the licence was actually read at the source. */
  verified_at: IsoDate | null;
  notes: string | null;
}

export type SourceType =
  | 'museum'
  | 'library'
  | 'archive'
  | 'gazetteer'
  | 'encyclopedia'
  | 'scholarly-article'
  | 'dataset'
  | 'fieldwork'
  | 'other';

/**
 * Reliability tier of a source record (schema 1.1).
 *
 *  - T1 — primary documents, official museum collection records, authoritative archives
 *  - T2 — peer-reviewed scholarship, research institutions, critical editions
 *  - T3 — vetted reference works and encyclopaedias
 *  - T4 — auxiliary material: databases, aggregators, finding aids
 *
 * The tier describes the *source*, not the claim: a VERIFIED relation needs at
 * least one T1/T2 source; T3/T4 may corroborate but cannot carry it.
 */
export const SOURCE_TIERS = ['T1', 'T2', 'T3', 'T4'] as const;

export type SourceTier = (typeof SOURCE_TIERS)[number];

export const SOURCE_TIER_DEFINITIONS: Readonly<
  Record<SourceTier, { readonly label: string; readonly definition: string; readonly carries_verified: boolean }>
> = {
  T1: {
    label: 'Primary / official record',
    definition:
      'A primary document, an official museum collection record, or an authoritative archive entry.',
    carries_verified: true,
  },
  T2: {
    label: 'Scholarship',
    definition:
      'Peer-reviewed research, a scholarly monograph or critical edition, or a research institution’s publication.',
    carries_verified: true,
  },
  T3: {
    label: 'Reference work',
    definition:
      'A vetted reference work or encyclopaedia. Useful for orientation and corroboration.',
    carries_verified: false,
  },
  T4: {
    label: 'Database / aggregator',
    definition:
      'A structured database or aggregator (Wikidata, a union catalogue). Used for identifiers and leads.',
    carries_verified: false,
  },
};

/**
 * Provenance for one fact-bearing record.
 *
 * Per the data-source register, every externally derived statement keeps the
 * provider, the provider's own record id and URL, the retrieval date, the
 * licence as read at that time, the required attribution, a processing note and
 * its reliability tier.
 */
export interface SourceRecord {
  /** Institution, database or publication that supplied the record. */
  provider: string;
  /** Identifier in the provider's own namespace. Never an atlas id. */
  record_id: string;
  record_url: string | null;
  /** Date the record was retrieved or last checked by a human. */
  retrieved_at: IsoDate;
  license: LicenseInfo;
  attribution: string | null;
  /** What was done to the record (normalised, translated, merged, ...). */
  processing_note: string | null;
  source_type: SourceType;
  citation: string | null;
  /** Reliability tier (schema 1.1). Required on every source record. */
  source_tier: SourceTier;
}

/** Stable identifier issued by an external authority. */
export interface ExternalIdentifier {
  /** Scheme name, e.g. "wikidata", "viaf", "geonames", "getty-ulan". */
  scheme: string;
  value: string;
  url: string | null;
}

export type MediaType = 'image' | 'audio' | 'video' | 'document' | 'iiif' | '3d';

/**
 * A media asset attached to an entity or an exhibition. Media carries its own
 * licence and its own source record: an open text description does not make the
 * accompanying photograph open.
 */
export interface MediaReference {
  id: string;
  media_type: MediaType;
  url: string;
  thumbnail_url: string | null;
  caption: LocalizedText;
  /** Photographer, illustrator or holding institution, as credited. */
  credit: string | null;
  license: LicenseInfo;
  source_record: SourceRecord | null;
  is_primary: boolean;
}

/**
 * Editorial workflow state. Only `published` records may be rendered as
 * established atlas content; `draft` and `in-review` records stay internal.
 */
export const EDITORIAL_STATUSES = ['draft', 'in-review', 'published', 'withdrawn'] as const;
export type EditorialStatus = (typeof EDITORIAL_STATUSES)[number];
