import { ArrowUpRight, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { loadEntities } from '../data/loadDataset';
import { regionName } from '../data/topics';
import type { AtlasEntity } from '../types';
import styles from './TimelinePage.module.css';

function firstYear(entity: AtlasEntity): number | null {
  const value = entity.start_date ?? entity.end_date;
  if (!value) return null;
  const match = value.match(/-?\d{3,4}/);
  return match ? Number(match[0]) : null;
}

function displayYear(value: string): string {
  return value.startsWith('-') ? `${value.slice(1)} BCE` : `${value} CE`;
}

function dateLabel(entity: AtlasEntity): string {
  if (entity.start_date && entity.end_date) return `${displayYear(entity.start_date)} – ${displayYear(entity.end_date)}`;
  if (entity.start_date) return `From ${displayYear(entity.start_date)}`;
  if (entity.end_date) return `Before ${displayYear(entity.end_date)}`;
  return 'Date not established';
}

function centuryOf(year: number): number {
  return Math.floor(year / 100) * 100;
}

function centuryTitle(year: number): string {
  const century = Math.max(1, Math.ceil(Math.abs(year) / 100));
  return `${century}th century ${year < 0 ? 'BCE' : 'CE'}`;
}

export function TimelinePage() {
  const [entities, setEntities] = useState<AtlasEntity[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('all');
  const [kind, setKind] = useState('all');
  const [century, setCentury] = useState('all');
  const [params, setParams] = useSearchParams();

  useEffect(() => {
    const controller = new AbortController();
    loadEntities(controller.signal)
      .then((dataset) => setEntities(dataset.items))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Timeline data could not be loaded');
      });
    return () => controller.abort();
  }, []);

  const regions = useMemo(
    () => [...new Set(entities.map((entity) => entity.editorial_region?.region).filter(Boolean))].sort() as string[],
    [entities],
  );

  const dated = useMemo(() => entities.filter((entity) => firstYear(entity) !== null), [entities]);
  const undated = useMemo(() => entities.filter((entity) => firstYear(entity) === null), [entities]);

  const groups = useMemo(() => {
    const text = query.trim().toLowerCase();
    const filtered = dated.filter((entity) => {
      if (region !== 'all' && entity.editorial_region?.region !== region) return false;
      if (kind !== 'all' && entity.entity_type !== kind) return false;
      if (text && !`${entity.name} ${entity.description ?? ''}`.toLowerCase().includes(text)) return false;
      return true;
    });
    const map = new Map<number, AtlasEntity[]>();
    for (const entity of filtered) {
      const year = centuryOf(firstYear(entity)!);
      const list = map.get(year) ?? [];
      list.push(entity);
      map.set(year, list);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a - b)
      .map(([year, list]) => ({ year, list: list.sort((a, b) => (firstYear(a)! - firstYear(b)!)) }));
  }, [dated, query, region, kind]);

  const visibleGroups = useMemo(
    () => (century === 'all' ? groups : groups.filter((group) => String(group.year) === century)),
    [groups, century],
  );

  const filteredUndated = useMemo(() => {
    const text = query.trim().toLowerCase();
    return undated.filter((entity) => {
      if (region !== 'all' && entity.editorial_region?.region !== region) return false;
      if (kind !== 'all' && entity.entity_type !== kind) return false;
      return !text || `${entity.name} ${entity.description ?? ''}`.toLowerCase().includes(text);
    });
  }, [undated, query, region, kind]);

  const selectedId = params.get('entity');
  const allDated = groups.flatMap((group) => group.list);
  const selected =
    entities.find((entity) => entity.id === selectedId) ?? allDated[0] ?? filteredUndated[0] ?? null;

  const choose = (id: string) => {
    const next = new URLSearchParams(params);
    next.set('entity', id);
    setParams(next, { replace: false });
  };

  return (
    <div className={styles.page}>
      <div className="container container--wide">
        <header className={styles.header}>
          <div>
            <p className="eyebrow eyebrow--accent">Module 05 · Timeline</p>
            <h1 className={styles.title}>Time,<br /><em>held open.</em></h1>
          </div>
          <p className={styles.lead}>
            Records with dates, arranged by century. Undated records stay visible in a separate band;
            the timeline does not invent a year to fill a gap.
          </p>
        </header>

        {error ? <p className={styles.error}>{error}</p> : null}

        <div data-reveal className={styles.summary}>
          <div><strong>{dated.length}</strong><span>dated records</span></div>
          <div><strong>{undated.length}</strong><span>without a usable date</span></div>
          <div><strong>{groups.length}</strong><span>century bands</span></div>
        </div>

        <section data-reveal className={styles.controls} aria-label="Filter timeline">
          <label className={styles.search}>
            <Search size={15} strokeWidth={1.6} aria-hidden="true" />
            <span className={styles.srOnly}>Search dated records</span>
            <input
              type="search"
              placeholder="Search names and descriptions"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <select value={kind} onChange={(event) => setKind(event.target.value)} aria-label="Entity kind">
            <option value="all">All entity kinds</option>
            {[...new Set(dated.map((entity) => entity.entity_type))].sort().map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <select value={region} onChange={(event) => setRegion(event.target.value)} aria-label="Region">
            <option value="all">All regions</option>
            {regions.map((slug) => <option key={slug} value={slug}>{regionName(slug)}</option>)}
          </select>
          <select value={century} onChange={(event) => setCentury(event.target.value)} aria-label="Century">
            <option value="all">All centuries</option>
            {groups.map((group) => (
              <option key={group.year} value={String(group.year)}>{centuryTitle(group.year)}</option>
            ))}
          </select>
          <span className={styles.count}>{visibleGroups.flatMap((group) => group.list).length + filteredUndated.length} records shown</span>
        </section>

        <div className={styles.layout}>
          <section className={styles.timeline} aria-label="Chronological records">
            {visibleGroups.length === 0 ? (
              <p className={styles.empty}>No dated records match these filters.</p>
            ) : null}
            {visibleGroups.map((group, groupIndex) => (
              <article
                key={group.year}
                data-reveal
                className={styles.group}
                style={{ '--reveal-delay': `${Math.min(groupIndex, 8) * 55}ms` } as CSSProperties}
              >
                <div className={styles.groupHead}>
                  <p className={styles.groupLabel}>{centuryTitle(group.year)}</p>
                  <p>{group.list.length} {group.list.length === 1 ? 'record' : 'records'}</p>
                </div>
                <ol className={styles.items}>
                  {group.list.map((entity) => (
                    <li key={entity.id}>
                      <button type="button" className={styles.item} onClick={() => choose(entity.id)} data-selected={entity.id === selected?.id}>
                        <span className={styles.itemDate}>{dateLabel(entity)}</span>
                        <span className={styles.itemName}>{entity.name}</span>
                        <span className={styles.itemMeta}>{entity.entity_type} · {entity.editorial_region?.region ? regionName(entity.editorial_region.region) : 'unclassified'}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </article>
            ))}

            <section data-reveal className={styles.unknown} aria-labelledby="unknown-title">
              <div className={styles.groupHead}>
                <p className={styles.groupLabel} id="unknown-title">Date not established</p>
                <p>{filteredUndated.length} records</p>
              </div>
              <p className={styles.unknownNote}>These records are not placed on the line. No year has been guessed.</p>
              <ol className={styles.items}>
                {filteredUndated.map((entity) => (
                  <li key={entity.id}>
                    <button type="button" className={styles.item} onClick={() => choose(entity.id)} data-selected={entity.id === selected?.id}>
                      <span className={styles.itemDate}>undated</span>
                      <span className={styles.itemName}>{entity.name}</span>
                      <span className={styles.itemMeta}>{entity.entity_type} · {entity.editorial_region?.region ?? 'unclassified'}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          </section>

          <aside data-reveal className={styles.detail} aria-label="Selected record">
            {selected ? (
              <>
                <p className={styles.detailKicker}>{selected.entity_type} · {selected.editorial_region?.region ? regionName(selected.editorial_region.region) : 'unclassified'}</p>
                <h2>{selected.name}</h2>
                <p className={styles.detailDate}>{dateLabel(selected)}</p>
                <p className={styles.detailDescription}>{selected.description}</p>
                <dl>
                  <div><dt>Source</dt><dd>{selected.source_records[0]?.provider ?? 'Not recorded'}</dd></div>
                  <div><dt>Holder / accession</dt><dd>{selected.repository?.accession_number ?? 'Not recorded'}</dd></div>
                </dl>
                <div className={styles.detailActions}>
                  <Link to={`/database?entity=${encodeURIComponent(selected.id)}`}>
                    Open record <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
                  </Link>
                  <Link to={`/museum?entity=${encodeURIComponent(selected.id)}`}>Museum view</Link>
                </div>
              </>
            ) : (
              <p className={styles.empty}>Select a dated record to read its source.</p>
            )}
          </aside>
        </div>

        <p className={styles.footnote}>
          Dates are copied from the source record. A century band is a browse aid, not a claim of
          precise dating. The undated band is deliberately kept outside the chronology.
        </p>
      </div>
    </div>
  );
}
