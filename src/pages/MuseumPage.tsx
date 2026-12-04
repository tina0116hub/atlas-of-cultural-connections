import { ArrowUpRight, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SafeImage } from '../components/media/SafeImage';
import { loadEntities } from '../data/loadDataset';
import { regionName } from '../data/topics';
import type { AtlasEntity } from '../types';
import styles from './MuseumPage.module.css';

const TYPES = ['all', 'OBJECT', 'WORK'] as const;

function displayYear(value: string): string {
  return value.startsWith('-') ? `${value.slice(1)} BCE` : `${value} CE`;
}

function dateLabel(entity: AtlasEntity): string {
  if (entity.start_date && entity.end_date) return `${displayYear(entity.start_date)} – ${displayYear(entity.end_date)}`;
  if (entity.start_date) return `From ${displayYear(entity.start_date)}`;
  if (entity.end_date) return `Before ${displayYear(entity.end_date)}`;
  return 'Date not established';
}

function firstYear(entity: AtlasEntity): number | null {
  const value = entity.start_date ?? entity.end_date;
  if (!value) return null;
  const match = value.match(/-?\d{3,4}/);
  return match ? Number(match[0]) : null;
}

export function MuseumPage() {
  const [entities, setEntities] = useState<AtlasEntity[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('all');
  const [kind, setKind] = useState<(typeof TYPES)[number]>('all');
  const [sort, setSort] = useState<'date' | 'name'>('date');
  const [params, setParams] = useSearchParams();

  useEffect(() => {
    const controller = new AbortController();
    loadEntities(controller.signal)
      .then((dataset) => setEntities(dataset.items))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Museum data could not be loaded');
      });
    return () => controller.abort();
  }, []);

  const illustrated = useMemo(
    () => entities.filter((entity) => entity.media.length > 0 && entity.media[0]?.url),
    [entities],
  );

  const regions = useMemo(
    () =>
      [...new Set(illustrated.map((entity) => entity.editorial_region?.region).filter(Boolean))].sort() as string[],
    [illustrated],
  );

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    return illustrated
      .filter((entity) => {
        if (kind !== 'all' && entity.entity_type !== kind) return false;
        if (region !== 'all' && entity.editorial_region?.region !== region) return false;
        if (!text) return true;
        return `${entity.name} ${entity.description ?? ''} ${entity.cultural_context.label ?? ''}`
          .toLowerCase()
          .includes(text);
      })
      .sort((a, b) => {
        if (sort === 'name') return a.name.localeCompare(b.name);
        const ay = firstYear(a);
        const by = firstYear(b);
        if (ay === null && by === null) return a.name.localeCompare(b.name);
        if (ay === null) return 1;
        if (by === null) return -1;
        return ay - by;
      });
  }, [illustrated, query, kind, region, sort]);

  const selectedId = params.get('entity');
  const selected =
    illustrated.find((entity) => entity.id === selectedId) ?? filtered[0] ?? illustrated[0] ?? null;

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
            <p className="eyebrow eyebrow--accent">Module 04 · Museum</p>
            <h1 className={styles.title}>The museum of<br />objects</h1>
          </div>
          <p className={styles.lead}>
            A visual entrance to the pilot collection: objects, works and the institutions that hold
            them. Images are shown only where the source record supplies a licence and credit.
          </p>
        </header>

        {error ? <p className={styles.error}>{error}</p> : null}

        {selected ? (
          <section className={styles.feature} aria-label="Selected object">
            <div className={styles.featureImage}>
              <SafeImage
                src={selected.media[0]?.url}
                alt={selected.name}
                loading="eager"
                fallback={selected.name.slice(0, 2)}
              />
              <p>{selected.media[0]?.credit ?? 'Credit not recorded'} · {selected.media[0]?.license.license_id ?? 'Licence not recorded'}</p>
            </div>
            <div className={styles.featureBody}>
              <p className={styles.kicker}>
                {selected.entity_type} · {selected.editorial_region?.region ? regionName(selected.editorial_region.region) : 'unclassified'}
              </p>
              <h2>{selected.name}</h2>
              <p className={styles.date}>{dateLabel(selected)}</p>
              <p className={styles.description}>{selected.description}</p>
              <dl className={styles.facts}>
                <div>
                  <dt>Holder</dt>
                  <dd>{selected.repository?.accession_number ?? 'Not recorded'}</dd>
                </div>
                <div>
                  <dt>Source</dt>
                  <dd>{selected.source_records[0]?.provider ?? 'Not recorded'}</dd>
                </div>
                <div>
                  <dt>Licence</dt>
                  <dd>{selected.media[0]?.license.license_id ?? 'Not recorded'}</dd>
                </div>
              </dl>
              <div className={styles.featureActions}>
                <Link to={`/database?entity=${encodeURIComponent(selected.id)}`}>
                  Open the record <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
                </Link>
                <Link to={`/connections?node=${encodeURIComponent(selected.id)}`}>
                  See its connections
                </Link>
              </div>
            </div>
          </section>
        ) : (
          <p className={styles.empty}>No image-bearing records are available.</p>
        )}

        <section className={styles.controls} aria-label="Filter museum objects">
          <label className={styles.search}>
            <Search size={15} strokeWidth={1.6} aria-hidden="true" />
            <span className={styles.srOnly}>Search the museum</span>
            <input
              type="search"
              placeholder="Search objects, places, makers"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <select value={kind} onChange={(event) => setKind(event.target.value as (typeof TYPES)[number])} aria-label="Object kind">
            {TYPES.map((type) => (
              <option key={type} value={type}>{type === 'all' ? 'All object kinds' : type}</option>
            ))}
          </select>
          <select value={region} onChange={(event) => setRegion(event.target.value)} aria-label="Region">
            <option value="all">All regions</option>
            {regions.map((slug) => <option key={slug} value={slug}>{regionName(slug)}</option>)}
          </select>
          <select value={sort} onChange={(event) => setSort(event.target.value as 'date' | 'name')} aria-label="Sort">
            <option value="date">Sort by date</option>
            <option value="name">Sort by name</option>
          </select>
          <span className={styles.count}>{filtered.length} of {illustrated.length} illustrated</span>
        </section>

        <section aria-labelledby="museum-grid-title">
          <div className={styles.sectionHead}>
            <h2 id="museum-grid-title">Objects with an open image</h2>
            <p>Each card links to its full record and its source licence. The image may be cropped here; the record shows the original.</p>
          </div>
          {filtered.length === 0 ? (
            <p className={styles.empty}>No objects match these filters. Clear a filter or search for a different term.</p>
          ) : (
            <ul className={styles.grid}>
              {filtered.map((entity) => (
                <li key={entity.id} data-selected={entity.id === selected?.id}>
                  <button type="button" className={styles.card} onClick={() => choose(entity.id)}>
                    <span className={styles.cardImage}>
                      <SafeImage
                        src={entity.media[0]?.thumbnail_url ?? entity.media[0]?.url}
                        alt={entity.name}
                        loading="lazy"
                        fallback={entity.name.slice(0, 2)}
                      />
                    </span>
                    <span className={styles.cardBody}>
                      <span className={styles.cardType}>{entity.entity_type} · {entity.editorial_region?.region ? regionName(entity.editorial_region.region) : 'unclassified'}</span>
                      <span className={styles.cardTitle}>{entity.name}</span>
                      <span className={styles.cardMeta}>{dateLabel(entity)}</span>
                      <span className={styles.cardMeta}>{entity.media[0]?.license.license_id ?? 'Licence unknown'} · {entity.media[0]?.credit ?? 'Credit unknown'}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.note}>
          <p className="eyebrow eyebrow--accent">Reading the museum</p>
          <p>
            These objects are <strong>collection records</strong>. Their images, dates, materials and
            holders are source-attested; their relations in Connections are current holding, attribution
            or recorded country — not a claim that the object travelled or influenced another culture.
          </p>
        </section>
      </div>
    </div>
  );
}
