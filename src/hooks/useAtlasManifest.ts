import { useEffect, useState } from 'react';
import { loadManifest } from '../data/loadDataset';
import type { AtlasManifest } from '../types';

export type ManifestState =
  | { status: 'loading' }
  | { status: 'ready'; manifest: AtlasManifest }
  | { status: 'error'; message: string };

/**
 * Read `public/data/manifest.json`.
 *
 * Counts rendered in the interface always come from this file, never from a
 * hard-coded constant, so the site cannot overstate what has been published.
 */
export function useAtlasManifest(): ManifestState {
  const [state, setState] = useState<ManifestState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    loadManifest(controller.signal)
      .then((manifest) => {
        if (!controller.signal.aborted) setState({ status: 'ready', manifest });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: 'error',
          message: error instanceof Error ? error.message : 'The data manifest could not be read.',
        });
      });

    return () => controller.abort();
  }, []);

  return state;
}
