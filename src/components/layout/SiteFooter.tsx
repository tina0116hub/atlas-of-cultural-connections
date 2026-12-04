import { Link } from 'react-router-dom';
import { DATA_STATUS, collectionLine } from '../../app/data-status';
import { NAV_ITEMS, SITE } from '../../app/site-config';
import { useAtlasManifest } from '../../hooks/useAtlasManifest';
import styles from './SiteFooter.module.css';

/** Footer: identity, module index, status and the data-integrity stance. */
export function SiteFooter() {
  const state = useAtlasManifest();
  const counts = state.status === 'ready' ? state.manifest.counts : null;
  const dataVersion = state.status === 'ready' ? state.manifest.atlas_version : '—';

  return (
    <footer className={styles.footer}>
      <div className={`container container--wide ${styles.inner}`}>
        <div className={styles.identity}>
          <p className={styles.name}>{SITE.name}</p>
          <p className={styles.local} lang="zh-Hans">
            世界文化交流图谱
          </p>
          <p className={styles.tagline}>{SITE.tagline}</p>
          <p className={styles.story}>
            A source-first account of how cultures have met: the people who travelled, the objects
            that moved, the texts that were translated and the ideas that were argued over.
          </p>
        </div>

        <div className={styles.columns}>
          <div className={styles.column}>
            <p className={styles.heading}>Modules</p>
            <ul className={styles.links}>
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.column}>
            <p className={styles.heading}>Status</p>
            <ul className={styles.meta}>
              <li>{SITE.phase} — {SITE.phaseLabel}</li>
              <li>Schema v{SITE.schemaVersion} · data v{dataVersion}</li>
              <li>
                {counts
                  ? `${counts.entities} records · ${counts.relations} connections`
                  : 'Reading the manifest…'}
              </li>
              <li>{DATA_STATUS.shortLabel} · {DATA_STATUS.review}</li>
              <li>{counts ? collectionLine(counts.collections) : DATA_STATUS.collections}</li>
              <li>Connection graph: museum-derived pilot; demo kept separate</li>
            </ul>
          </div>
        </div>
      </div>

      <div className={`container container--wide ${styles.bottom}`}>
        <p>© 2026 {SITE.name}</p>
        <p>Static site — no tracking, no runtime APIs, no keys.</p>
        <p>
          Site v{SITE.version} · schema v{SITE.schemaVersion}
        </p>
      </div>
    </footer>
  );
}
