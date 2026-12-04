import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MODULES } from '../app/modules';
import { SITE } from '../app/site-config';
import type { ModuleId } from '../app/modules';
import { useAtlasManifest } from '../hooks/useAtlasManifest';
import styles from './ModulePage.module.css';

interface ModulePageProps {
  moduleId: ModuleId;
}

/**
 * Shared landing page for modules whose business logic is not built yet.
 *
 * It carries the full design language and states plainly what the module will
 * do, what exists today and what is still missing — no invented metrics.
 */
export function ModulePage({ moduleId }: ModulePageProps) {
  const module = MODULES[moduleId];
  const state = useAtlasManifest();

  const dataLine =
    state.status === 'ready'
      ? `${state.manifest.counts.entities} entities · ${state.manifest.counts.relations} connections · ${state.manifest.counts.collections} curated collections`
      : state.status === 'error'
        ? 'Data manifest unavailable'
        : 'Reading data manifest…';

  return (
    <div className={styles.page}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.back}>
          <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
          The atlas
        </Link>

        <header className={styles.header}>
          <p className="eyebrow eyebrow--accent">{module.kicker}</p>
          <h1 className={styles.title}>{module.title}</h1>
          <p className={styles.lead}>{module.lead}</p>
          <p className={styles.status}>
            <span className={styles.dot} aria-hidden="true" />
            {module.status}
          </p>
        </header>

        <div className={styles.grid}>
          <div className={styles.body}>
            <p>{module.body}</p>

            <h2 className={styles.sectionTitle}>What this module will do</h2>
            <ol className={styles.capabilities}>
              {module.capabilities.map((capability, index) => (
                <li key={capability.title} className={styles.capability}>
                  <span className={styles.index} aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className={styles.capabilityTitle}>{capability.title}</h3>
                    <p className={styles.capabilityText}>{capability.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <p className={styles.note}>{module.note}</p>
          </div>

          <aside className={styles.aside} aria-label="Module status">
            <div className={styles.asideBlock}>
              <p className={styles.asideLabel}>Status</p>
              <p className={styles.asideValue}>{module.status}</p>
            </div>
            <div className={styles.asideBlock}>
              <p className={styles.asideLabel}>Pilot data</p>
              <p className={styles.asideValue}>{dataLine}</p>
            </div>
            <div className={styles.asideBlock}>
              <p className={styles.asideLabel}>Schema</p>
              <p className={styles.asideValue}>v{SITE.schemaVersion} · pilot</p>
            </div>

            <div className={styles.asideActions}>
              <Link to="/connections" className={styles.primaryAction}>
                Open the connection graph
                <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
              </Link>
              <p className={styles.asideHint}>
                The Database and Connections run on the machine-checked pilot; Museum and Timeline remain in preparation.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
