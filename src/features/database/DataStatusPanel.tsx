import { Database } from 'lucide-react';
import { useAtlasManifest } from '../../hooks/useAtlasManifest';
import styles from './DataStatusPanel.module.css';

/**
 * Live data-release status.
 *
 * Reads `public/data/manifest.json` at runtime. No count on this panel is
 * hard-coded: an empty atlas must look empty, and the note under the counts is
 * the data team's own wording, not marketing copy.
 */
export function DataStatusPanel() {
  const state = useAtlasManifest();

  return (
    <aside
      className={styles.panel}
      aria-labelledby="data-panel-heading"
      aria-busy={state.status === 'loading'}
      aria-live="polite"
    >
      <div className={styles.head}>
        <Database size={16} strokeWidth={1.75} aria-hidden="true" />
        <h2 id="data-panel-heading" className={styles.title}>
          Data release
        </h2>
      </div>

      {state.status === 'loading' ? (
        <p className={styles.muted}>Reading the data manifest…</p>
      ) : null}

      {state.status === 'error' ? (
        <>
          <p className={styles.muted}>Data manifest unavailable.</p>
          <p className={styles.detail}>{state.message}</p>
        </>
      ) : null}

      {state.status === 'ready' ? (
        <>
          <dl className={styles.counts}>
            <div className={styles.count}>
              <dt>Entities</dt>
              <dd>{state.manifest.counts.entities}</dd>
            </div>
            <div className={styles.count}>
              <dt>Connections</dt>
              <dd>{state.manifest.counts.relations}</dd>
            </div>
            <div className={styles.count}>
              <dt>Collections</dt>
              <dd>{state.manifest.counts.collections}</dd>
            </div>
          </dl>

          <p className={styles.note}>{state.manifest.note}</p>

          <p className={styles.version}>
            Atlas v{state.manifest.atlas_version} · schema v{state.manifest.schema_version}
          </p>
        </>
      ) : null}
    </aside>
  );
}
