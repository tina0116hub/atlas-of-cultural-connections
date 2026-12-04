import type { EntityType, EvidenceStatus } from '../../types';
import {
  DEMO_EVIDENCE_STATUSES,
  DEMO_ENTITY_TYPES,
  ENTITY_VISUAL,
  EVIDENCE_VISUAL,
  RELATION_FAMILIES,
} from './graph-config';
import styles from './GraphLegend.module.css';

/** Shapes mirror the canvas so the legend can be read without colour vision. */
function TypeGlyph({ type }: { type: EntityType }) {
  const visual = ENTITY_VISUAL[type];
  const fill = `var(${visual.colorVar})`;

  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className={styles.glyph}>
      {visual.shape === 'ellipse' ? <circle cx="8" cy="8" r="6" fill={fill} /> : null}
      {visual.shape === 'round-rectangle' ? (
        <rect x="2" y="2" width="12" height="12" rx="3" fill={fill} />
      ) : null}
      {visual.shape === 'rectangle' ? <rect x="2" y="3" width="12" height="10" fill={fill} /> : null}
      {visual.shape === 'diamond' ? <path d="M8 1.5 14.5 8 8 14.5 1.5 8Z" fill={fill} /> : null}
      {visual.shape === 'hexagon' ? (
        <path d="M8 1.5 13.6 4.75v6.5L8 14.5 2.4 11.25v-6.5Z" fill={fill} />
      ) : null}
      {visual.shape === 'tag' ? (
        <path d="M1.5 3.5h8l5 4.5-5 4.5h-8Z" fill={fill} />
      ) : null}
      {visual.shape === 'octagon' ? (
        <path d="M5 1.5h6L14.5 5v6L11 14.5H5L1.5 11V5Z" fill={fill} />
      ) : null}
      {visual.shape === 'triangle' ? <path d="M8 1.8 14.4 14H1.6Z" fill={fill} /> : null}
    </svg>
  );
}

const EVIDENCE_DASH: Readonly<Record<EvidenceStatus, string>> = {
  VERIFIED: '0',
  DISPUTED: '4 3',
  INFERRED: '1 3',
};

/** Legend for node kinds and evidence line styles. */
export function GraphLegend() {
  return (
    <div className={styles.legend}>
      <p className={styles.title}>Legend</p>

      <ul className={styles.list}>
        {DEMO_ENTITY_TYPES.map((type) => (
          <li key={type} className={styles.item}>
            <TypeGlyph type={type} />
            <span>{ENTITY_VISUAL[type].label}</span>
          </li>
        ))}
      </ul>

      <div className={styles.divider} aria-hidden="true" />

      <p className={styles.title}>Relation families</p>
      <ul className={styles.list}>
        {RELATION_FAMILIES.map((family) => (
          <li key={family.id} className={styles.item}>
            <svg viewBox="0 0 24 8" width="22" height="8" aria-hidden="true" className={styles.line}>
              <line
                x1="1"
                y1="4"
                x2="23"
                y2="4"
                stroke={`var(${family.colorVar})`}
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>{family.label}</span>
          </li>
        ))}
      </ul>

      <div className={styles.divider} aria-hidden="true" />

      <ul className={styles.list}>
        {DEMO_EVIDENCE_STATUSES.map((status: EvidenceStatus) => (
          <li key={status} className={styles.item}>
            <svg viewBox="0 0 24 8" width="22" height="8" aria-hidden="true" className={styles.line}>
              <line
                x1="1"
                y1="4"
                x2="23"
                y2="4"
                stroke={`var(${EVIDENCE_VISUAL[status].colorVar})`}
                strokeWidth="1.8"
                strokeDasharray={EVIDENCE_DASH[status]}
                strokeLinecap="round"
              />
            </svg>
            <span>{EVIDENCE_VISUAL[status].label}</span>
          </li>
        ))}
      </ul>

      <p className={styles.note}>
        Node shape and colour encode entity kind; edge hue encodes the relation family and line style
        encodes the evidence grade. Verified means the cited record states it; it does not mean
        independent human review. Relation labels appear when you zoom in, hover an edge or select a
        connection.
      </p>
    </div>
  );
}
