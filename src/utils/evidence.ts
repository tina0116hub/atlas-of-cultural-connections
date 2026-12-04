import { EVIDENCE_STATUS_DEFINITIONS } from '../types';
import type { AtlasRelation, EvidenceStatus, EvidenceStatusDefinition } from '../types';

/**
 * Evidence presentation rules.
 *
 * The single hard rule of this project: a connection is shown as VERIFIED only
 * when its own record says VERIFIED *and* it carries the minimum number of
 * sources. Nothing — not a plausible narrative, not a high confidence score,
 * not the presence of sources — may promote an INFERRED or DISPUTED relation to
 * verified presentation. UI code must go through these helpers instead of
 * comparing status strings itself.
 */

type EvidenceBearing = Pick<AtlasRelation, 'evidence_status' | 'source_records'>;

export function describeEvidence(status: EvidenceStatus): EvidenceStatusDefinition {
  return EVIDENCE_STATUS_DEFINITIONS[status];
}

/** True only for records that meet the verified grade's source requirement. */
export function mayBePresentedAsVerified(relation: EvidenceBearing): boolean {
  const definition = describeEvidence('VERIFIED');
  return (
    relation.evidence_status === 'VERIFIED' &&
    relation.source_records.length >= definition.minimum_sources
  );
}

/** True when the record is a research inference rather than established fact. */
export function isInferred(relation: EvidenceBearing): boolean {
  return relation.evidence_status === 'INFERRED';
}

/**
 * Label for a relation's grade. Never returns "Verified" for a record that is
 * merely well-sourced but graded DISPUTED or INFERRED.
 */
export function evidenceLabel(relation: EvidenceBearing): string {
  return mayBePresentedAsVerified(relation)
    ? describeEvidence('VERIFIED').label
    : describeEvidence(relation.evidence_status).label;
}

/** Whether a relation is complete enough to be published at its stated grade. */
export function meetsEvidenceMinimum(relation: EvidenceBearing): boolean {
  const definition = describeEvidence(relation.evidence_status);
  return relation.source_records.length >= definition.minimum_sources;
}
