import { computeGraphLayout } from './graph-layout';
import type { LayoutRequest } from './graph-layout-shared';

interface WorkerScope {
  onmessage: ((event: MessageEvent<LayoutRequest>) => void) | null;
  postMessage: (message: unknown) => void;
}

const scope = self as unknown as WorkerScope;

scope.onmessage = (event) => {
  try {
    scope.postMessage({ ok: true, result: computeGraphLayout(event.data) });
  } catch (error) {
    scope.postMessage({
      ok: false,
      error: error instanceof Error ? error.message : 'ForceAtlas2 layout failed',
    });
  }
};
