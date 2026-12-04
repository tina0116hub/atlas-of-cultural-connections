import type { EvidenceStatus } from '../../types';
import { EVIDENCE_VISUAL } from './graph-config';
import styles from './EvidenceBadge.module.css';

interface EvidenceBadgeProps {
  readonly status: EvidenceStatus;
  readonly compact?: boolean;
}

/** Shared evidence chip: colour plus the grade name, never colour alone. */
export function EvidenceBadge({ status, compact = false }: EvidenceBadgeProps) {
  return (
    <span className={styles.badge} data-tone={status} data-compact={compact}>
      <span className={styles.mark} aria-hidden="true" />
      {EVIDENCE_VISUAL[status].label}
    </span>
  );
}
