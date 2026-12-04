import type { EntityType, EvidenceStatus, RelationType } from '../../types';
import { EVIDENCE_STATUSES } from '../../types';
import {
  ENTITY_VISUAL,
  ERAS,
  EVIDENCE_VISUAL,
  relationLabel,
} from './graph-config';
import type { GraphFilters } from './graph-filters';
import styles from './GraphToolbar.module.css';

interface GraphToolbarProps {
  readonly filters: GraphFilters;
  readonly onChange: (filters: GraphFilters) => void;
  readonly onReset: () => void;
  readonly visibleCounts: { readonly nodes: number; readonly edges: number };
  readonly totalCounts: { readonly nodes: number; readonly edges: number };
  readonly showLabels: boolean;
  readonly onToggleLabels: (value: boolean) => void;
  readonly topics: readonly { readonly slug: string; readonly label: string }[];
  readonly entityTypes: readonly EntityType[];
  readonly relationTypes: readonly RelationType[];
  readonly regions: readonly { readonly slug: string; readonly label: string }[];
  readonly providers: readonly string[];
}

const toggle = <T,>(list: readonly T[], value: T): T[] =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

/** Search, entity-type, relation-type, evidence and period filters. */
export function GraphToolbar({
  filters,
  onChange,
  onReset,
  visibleCounts,
  totalCounts,
  showLabels,
  onToggleLabels,
  topics,
  regions,
  entityTypes,
  relationTypes,
  providers,
}: GraphToolbarProps) {
  const singleRelation = filters.relationTypes.length === 1 ? filters.relationTypes[0]! : 'all';

  return (
    <div className={styles.panel}>
      <div className={styles.block}>
        <label className={styles.label} htmlFor="graph-search">
          Find an entity
        </label>
        <input
          id="graph-search"
          className={styles.search}
          type="search"
          placeholder="Search by name or region…"
          value={filters.query}
          onChange={(event) => onChange({ ...filters, query: event.target.value })}
        />
      </div>

      <fieldset className={styles.block}>
        <legend className={styles.label}>Entity kind</legend>
        <div className={styles.chips}>
          {entityTypes.map((type: EntityType) => {
            const active = filters.entityTypes.includes(type);
            return (
              <button
                key={type}
                type="button"
                className={styles.chip}
                data-active={active}
                aria-pressed={active}
                onClick={() =>
                  onChange({ ...filters, entityTypes: toggle(filters.entityTypes, type) })
                }
              >
                <span
                  className={styles.swatch}
                  style={{ background: `var(${ENTITY_VISUAL[type].colorVar})` }}
                  aria-hidden="true"
                />
                {ENTITY_VISUAL[type].label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className={styles.block}>
        <label className={styles.label} htmlFor="graph-relation">
          Relation type
        </label>
        <select
          id="graph-relation"
          className={styles.select}
          value={singleRelation}
          onChange={(event) =>
            onChange({
              ...filters,
              relationTypes:
                event.target.value === 'all'
                  ? [...relationTypes]
                  : [event.target.value as RelationType],
            })
          }
        >
          <option value="all">All relation types</option>
          {relationTypes.map((relation) => (
            <option key={relation} value={relation}>
              {relationLabel(relation)}
            </option>
          ))}
        </select>
      </div>

      <fieldset className={styles.block}>
        <legend className={styles.label}>Evidence</legend>
        <div className={styles.chips}>
          {EVIDENCE_STATUSES.map((evidence: EvidenceStatus) => {
            const active = filters.evidences.includes(evidence);
            return (
              <button
                key={evidence}
                type="button"
                className={styles.chip}
                data-active={active}
                aria-pressed={active}
                onClick={() =>
                  onChange({ ...filters, evidences: toggle(filters.evidences, evidence) })
                }
              >
                <span
                  className={styles.swatch}
                  style={{ background: `var(${EVIDENCE_VISUAL[evidence].colorVar})` }}
                  aria-hidden="true"
                />
                {EVIDENCE_VISUAL[evidence].label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className={styles.block}>
        <label className={styles.label} htmlFor="graph-era">
          Period
        </label>
        <select
          id="graph-era"
          className={styles.select}
          value={filters.era}
          onChange={(event) => onChange({ ...filters, era: event.target.value })}
        >
          {ERAS.map((era) => (
            <option key={era.id} value={era.id}>
              {era.label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.block}>
        <label className={styles.label} htmlFor="graph-topic">
          Topic
        </label>
        <select
          id="graph-topic"
          className={styles.select}
          value={filters.topic}
          onChange={(event) => onChange({ ...filters, topic: event.target.value })}
        >
          <option value="all">All topics</option>
          {topics.map((topic) => (
            <option key={topic.slug} value={topic.slug}>
              {topic.label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.block}>
        <label className={styles.label} htmlFor="graph-region">
          Region
        </label>
        <select
          id="graph-region"
          className={styles.select}
          value={filters.region}
          onChange={(event) => onChange({ ...filters, region: event.target.value })}
        >
          <option value="all">All regions</option>
          {regions.map((region) => (
            <option key={region.slug} value={region.slug}>
              {region.label}
            </option>
          ))}
        </select>
      </div>

      {providers.length > 0 ? (
        <div className={styles.block}>
          <label className={styles.label} htmlFor="graph-source">
            Source
          </label>
          <select
            id="graph-source"
            className={styles.select}
            value={filters.provider}
            onChange={(event) => onChange({ ...filters, provider: event.target.value })}
          >
            <option value="all">All sources</option>
            {providers.map((provider) => (
              <option key={provider} value={provider}>
                {provider}
              </option>
            ))}
          </select>
        </div>
      ) : null}


      <div className={styles.block}>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={showLabels}
            onChange={(event) => onToggleLabels(event.target.checked)}
          />
          <span>Show relation labels</span>
        </label>
        <p className={styles.hint}>Labels also appear when you zoom in or select a connection.</p>
      </div>

      <div className={styles.footer}>
        <p className={styles.counts}>
          <span>{visibleCounts.nodes}</span> of {totalCounts.nodes} entities ·{' '}
          <span>{visibleCounts.edges}</span> of {totalCounts.edges} connections
        </p>
        <button type="button" className={styles.reset} onClick={onReset}>
          Reset filters
        </button>
      </div>
    </div>
  );
}
