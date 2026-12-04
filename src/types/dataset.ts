import type { IsoDate } from './common';

/** Record counts published with the data, never invented in the interface. */
export interface AtlasCounts {
  entities: number;
  relations: number;
  collections: number;
}

/** Paths relative to `public/data/`. */
export interface AtlasDataFiles {
  entities: string;
  relations: string;
  collections: string;
  geography: string;
}

/**
 * `public/data/manifest.json` — the single entry point the application reads.
 *
 * The interface derives every count from this manifest rather than hard-coding
 * numbers, so an empty atlas honestly reports zero published records.
 */
export interface AtlasManifest {
  atlas_version: string;
  schema_version: string;
  /** Null while no data release has been exported yet. */
  generated_at: IsoDate | null;
  counts: AtlasCounts;
  files: AtlasDataFiles;
  /** Human-readable status of the current data release. */
  note: string;
}
