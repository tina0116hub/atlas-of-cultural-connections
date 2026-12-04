import type { AtlasManifest, EntityDataset, RelationDataset } from '../types';

/**
 * Data access for the static JSON layer.
 *
 * Everything is fetched from `public/data/`, which means the atlas needs no
 * server, no database and no API key. Paths respect Vite's `BASE_URL` so the
 * bundle can be mounted under a sub-path without code changes.
 */

const DATA_BASE = `${import.meta.env.BASE_URL}data`;

export class AtlasDataError extends Error {
  readonly path: string;

  constructor(path: string, message: string) {
    super(message);
    this.name = 'AtlasDataError';
    this.path = path;
  }
}

/** Absolute URL for a file under `public/data/`. */
export function dataUrl(path: string): string {
  return `${DATA_BASE}/${path.replace(/^\/+/, '')}`;
}

export async function loadJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = dataUrl(path);
  let response: Response;

  try {
    response = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AtlasDataError(path, `Could not reach ${url}`);
  }

  if (!response.ok) {
    throw new AtlasDataError(path, `${url} responded with ${response.status}`);
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new AtlasDataError(path, `${url} is not valid JSON`);
  }
}

/** Load the manifest: versions, counts and the paths of every dataset file. */
export function loadManifest(signal?: AbortSignal): Promise<AtlasManifest> {
  return loadJson<AtlasManifest>('manifest.json', signal);
}

/** Load every published entity. */
export function loadEntities(signal?: AbortSignal): Promise<EntityDataset> {
  return loadJson<EntityDataset>('entities/entities.json', signal);
}

/** Load every published relation, with its evidence and source records. */
export function loadRelations(signal?: AbortSignal): Promise<RelationDataset> {
  return loadJson<RelationDataset>('relations/relations.json', signal);
}

/** Tag values such as `region:east-asia` live in `keywords`. */
export function keywordTag(keywords: readonly string[], prefix: string): string | null {
  const tag = keywords.find((keyword) => keyword.startsWith(prefix));
  return tag ? tag.slice(prefix.length) : null;
}
