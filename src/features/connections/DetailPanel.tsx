import { ArrowLeft, Crosshair, Maximize2, X } from 'lucide-react';
import type { SourceRecord } from '../../types';
import type { DemoEdge, DemoNode } from './demo/demo-graph';
import { EvidenceBadge } from './EvidenceBadge';
import { GraphLegend } from './GraphLegend';
import { formatYear, relationLabel } from './graph-config';
import styles from './DetailPanel.module.css';

function SourceList({ records }: { readonly records: readonly SourceRecord[] }) {
  return (
    <ul className={styles.sources}>
      {records.map((record) => (
        <li key={`${record.provider}-${record.record_id}`}>
          <span className={styles.sourceTier}>{record.source_tier}</span>
          {record.record_url ? (
            <a href={record.record_url} target="_blank" rel="noreferrer">
              {record.provider} · {record.record_id}
            </a>
          ) : (
            <span>
              {record.provider} · {record.record_id}
            </span>
          )}
          {record.citation ? <span className={styles.citation}>{record.citation}</span> : null}
        </li>
      ))}
    </ul>
  );
}

interface DetailPanelProps {
  readonly nodes: readonly DemoNode[];
  readonly edges: readonly DemoEdge[];
  readonly selectedNodeId: string | null;
  readonly selectedEdgeId: string | null;
  readonly canGoBack: boolean;
  readonly isDemo: boolean;
  readonly onSelectNode: (id: string | null) => void;
  readonly onExpand: (id: string) => void;
  readonly onFocus: (id: string) => void;
  readonly onBack: () => void;
  readonly onClose: () => void;
}

/** Side panel for the selected node or connection. */
export function DetailPanel({
  nodes,
  edges,
  selectedNodeId,
  selectedEdgeId,
  canGoBack,
  isDemo,
  onSelectNode,
  onExpand,
  onFocus,
  onBack,
  onClose,
}: DetailPanelProps) {
  const node = selectedNodeId ? (nodes.find((item) => item.id === selectedNodeId) ?? null) : null;
  const edge = selectedEdgeId ? (edges.find((item) => item.id === selectedEdgeId) ?? null) : null;

  if (!node && !edge) {
    return (
      <div className={styles.panel}>
        <p className={styles.kicker}>Inspector</p>
        <p className={styles.empty}>
          Select an entity or a connection to read its record. Double-click a node to reveal its
          neighbours.
        </p>
        <GraphLegend />
        <p className={styles.demoNote}>
          {isDemo
            ? 'This prototype runs on illustrative demo data. Nothing here is a published atlas record.'
            : 'Every node in this view is a machine-checked pilot record. Open one to read its source and licence.'}
        </p>
      </div>
    );
  }

  if (edge) {
    const source = nodes.find((item) => item.id === edge.source);
    const target = nodes.find((item) => item.id === edge.target);

    return (
      <div className={styles.panel}>
        <div className={styles.topRow}>
          <p className={styles.kicker}>Connection</p>
          <button type="button" className={styles.iconButton} onClick={onClose} aria-label="Close panel">
            <X size={14} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>

        <h2 className={styles.title}>{relationLabel(edge.relation)}</h2>
        <div className={styles.badges}>
          <EvidenceBadge status={edge.evidence} />
          <span className={styles.year}>{formatYear(edge.year)}</span>
        </div>

        <p className={styles.summary}>{edge.note}</p>

        <dl className={styles.facts}>
          <div>
            <dt>From</dt>
            <dd>
              <button type="button" className={styles.entityLink} onClick={() => onSelectNode(edge.source)}>
                {source?.label ?? edge.source}
              </button>
            </dd>
          </div>
          <div>
            <dt>To</dt>
            <dd>
              <button type="button" className={styles.entityLink} onClick={() => onSelectNode(edge.target)}>
                {target?.label ?? edge.target}
              </button>
            </dd>
          </div>
        </dl>

        <p className={styles.demoNote}>
          {isDemo ? (
            'Demo connection, not a reviewed record. In the published atlas this panel shows the cited sources and the full evidence note.'
          ) : null}
        </p>

        {edge.atlasRelation ? (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Evidence</h3>
            <p className={styles.summary}>{edge.atlasRelation.evidence_note}</p>
            {edge.atlasRelation.scope_note ? (
              <p className={styles.demoNote}>{edge.atlasRelation.scope_note}</p>
            ) : null}
            <dl className={styles.facts}>
              <div>
                <dt>Grade</dt>
                <dd>{edge.atlasRelation.evidence_status}</dd>
              </div>
              <div>
                <dt>Attestation</dt>
                <dd>{edge.atlasRelation.attestation ?? 'source-stated'}</dd>
              </div>
              <div>
                <dt>Licence</dt>
                <dd>{edge.atlasRelation.license?.license_id ?? 'unresolved'}</dd>
              </div>
              <div>
                <dt>Review</dt>
                <dd>
                  {edge.atlasRelation.verification.status} ·{' '}
                  {edge.atlasRelation.verification.reviewed_by ?? 'unassigned'}
                </dd>
              </div>
            </dl>
            <SourceList records={edge.atlasRelation.source_records} />
          </div>
        ) : null}
      </div>
    );
  }

  if (!node) return null;

  const incident = edges.filter((item) => item.source === node.id || item.target === node.id);

  return (
    <div className={styles.panel}>
      <div className={styles.topRow}>
        <p className={styles.kicker}>Entity</p>
        <div className={styles.topActions}>
          {canGoBack ? (
            <button type="button" className={styles.iconButton} onClick={onBack} aria-label="Back to previous entity">
              <ArrowLeft size={14} strokeWidth={1.7} aria-hidden="true" />
            </button>
          ) : null}
          <button type="button" className={styles.iconButton} onClick={onClose} aria-label="Close panel">
            <X size={14} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className={styles.type}>
        {node.type.toLowerCase()} · {node.region}
      </p>
      <h2 className={styles.title}>{node.label}</h2>
      <p className={styles.year}>
        {formatYear(node.startYear)}
        {node.endYear !== null ? ` – ${formatYear(node.endYear)}` : ''}
      </p>

      <p className={styles.summary}>{node.summary}</p>

      <div className={styles.actions}>
        <button type="button" className={styles.action} onClick={() => onFocus(node.id)}>
          <Crosshair size={14} strokeWidth={1.7} aria-hidden="true" />
          Focus
        </button>
        <button type="button" className={styles.action} onClick={() => onExpand(node.id)}>
          <Maximize2 size={14} strokeWidth={1.7} aria-hidden="true" />
          Expand neighbours
        </button>
      </div>

      <div className={styles.connections}>
        <h3 className={styles.sectionTitle}>
          Connections <span>{incident.length}</span>
        </h3>
        <ul className={styles.list}>
          {incident.map((item) => {
            const outgoing = item.source === node.id;
            const otherId = outgoing ? item.target : item.source;
            const other = nodes.find((candidate) => candidate.id === otherId);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={styles.connection}
                  onClick={() => onSelectNode(otherId)}
                >
                  <span className={styles.direction} aria-hidden="true">
                    {outgoing ? '→' : '←'}
                  </span>
                  <span className={styles.connectionMain}>
                    <span className={styles.relation}>{relationLabel(item.relation)}</span>
                    <span className={styles.other}>{other?.label ?? otherId}</span>
                  </span>
                  <EvidenceBadge status={item.evidence} compact />
                  <span className={styles.connectionYear}>{formatYear(item.year)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {node.atlasEntity ? (
        <div className={styles.section}>
          {node.atlasEntity.cultural_context.label ? (
            <p className={styles.demoNote}>
              Cultural attribution: {node.atlasEntity.cultural_context.label}.{' '}
              {node.atlasEntity.cultural_context.note}
            </p>
          ) : null}
          {node.atlasEntity.creator_attribution ? (
            <p className={styles.demoNote}>
              Maker attribution: {node.atlasEntity.creator_attribution.label} ·{' '}
              {node.atlasEntity.creator_attribution.role}.{' '}
              {node.atlasEntity.creator_attribution.note}
            </p>
          ) : null}
          {node.atlasEntity.editorial_region ? (
            <p className={styles.demoNote}>
              Browse region: {node.atlasEntity.editorial_region.region ?? 'unclassified'} ·{' '}
              {node.atlasEntity.editorial_region.basis}.
            </p>
          ) : null}
          {node.atlasEntity.repository?.accession_number ? (
            <p className={styles.demoNote}>
              Accession {node.atlasEntity.repository.accession_number} · held by The Metropolitan
              Museum of Art.
            </p>
          ) : null}
          {node.atlasEntity.media[0] ? (
            <figure className={styles.figure}>
              <img
                src={node.atlasEntity.media[0].thumbnail_url ?? node.atlasEntity.media[0].url}
                alt={node.atlasEntity.media[0].caption.en ?? node.label}
                loading="lazy"
              />
              <figcaption>
                {node.atlasEntity.media[0].credit} · {node.atlasEntity.media[0].license.license_id}
                {node.atlasEntity.media[0].license.license_url ? (
                  <>
                    {' '}
                    <a
                      href={node.atlasEntity.media[0].license.license_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      licence
                    </a>
                  </>
                ) : null}
              </figcaption>
            </figure>
          ) : null}
          <h3 className={styles.sectionTitle}>Sources</h3>
          <SourceList records={node.atlasEntity.source_records} />
          {node.atlasEntity.license ? (
            <p className={styles.demoNote}>
              Record text licence: {node.atlasEntity.license.license_id}. Image licence is recorded
              separately on each image.
            </p>
          ) : null}
        </div>
      ) : (
        <p className={styles.demoNote}>
          Demo entity: illustrative teaching data, not a published record and not evidence-checked.
        </p>
      )}
    </div>
  );
}
