import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DATA_STATUS } from '../app/data-status';
import { SafeImage } from '../components/media/SafeImage';
import { keywordTag, loadEntities, loadManifest, loadRelations } from '../data/loadDataset';
import { REGIONS, TOPICS, regionName } from '../data/topics';
import {
  ENTITY_TYPE_DEFINITIONS,
  type AtlasEntity,
  type AtlasManifest,
  type AtlasRelation,
  type EntityType,
} from '../types';
import styles from './DatabasePage.module.css';

const TYPE_ORDER: EntityType[] = [
  'OBJECT',
  'WORK',
  'PERSON',
  'PLACE',
  'ORGANIZATION',
  'EVENT',
  'CONCEPT',
  'SPECIES',
];

function yearOf(value: string | null): number | null {
  if (!value) return null;
  const match = value.match(/-?\d{4}/);
  return match ? Number(match[0]) : null;
}

function centuryOf(entity: AtlasEntity): string | null {
  const year = yearOf(entity.start_date);
  if (year === null) return null;
  if (year > 0) return `${Math.ceil(year / 100)}th century CE`;
  return `${Math.ceil(Math.abs(year) / 100)}th century BCE`;
}

function dateLabel(entity: AtlasEntity): string {
  if (!entity.start_date && !entity.end_date) return 'Date not established';
  const start = entity.start_date ? entity.start_date.replace(/^0+/, '').replace(/^-0+/, '−') : '?';
  if (!entity.end_date || entity.end_date === entity.start_date) return start;
  return `${start} – ${entity.end_date.replace(/^0+/, '')}`;
}

function regionOf(entity: AtlasEntity): string | null {
  return entity.editorial_region?.region ?? keywordTag(entity.keywords, 'region:');
}

function groupingKey(entity: AtlasEntity, imageCounts: ReadonlyMap<string, number>): string {
  const image = entity.media[0]?.url;
  if (image && (imageCounts.get(image) ?? 0) > 1) return `image:${image}`;
  if (/one of a pair|pair\b/i.test(entity.name)) return `pair:${entity.name.toLowerCase()}`;
  return `entity:${entity.id}`;
}

function topicsOf(entity: AtlasEntity): string[] {
  return entity.keywords
    .filter((keyword) => keyword.startsWith('topic:'))
    .map((keyword) => keyword.slice('topic:'.length));
}

function topicOf(entity: AtlasEntity): string | null {
  return topicsOf(entity)[0] ?? null;
}

/** The pilot database: browse, filter and read the evidence of every record. */
export function DatabasePage() {
  const [params] = useSearchParams();
  const [manifest, setManifest] = useState<AtlasManifest | null>(null);
  const [entities, setEntities] = useState<AtlasEntity[]>([]);
  const [relations, setRelations] = useState<AtlasRelation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<string>(params.get('type') ?? 'all');
  const [region, setRegion] = useState<string>(params.get('region') ?? 'all');
  const [topic, setTopic] = useState<string>(params.get('topic') ?? 'all');
  const [century, setCentury] = useState<string>('all');
  const [provider, setProvider] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(params.get('entity'));

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      loadManifest(controller.signal),
      loadEntities(controller.signal),
      loadRelations(controller.signal),
    ])
      .then(([nextManifest, entityDataset, relationDataset]) => {
        setManifest(nextManifest);
        setEntities(entityDataset.items);
        setRelations(relationDataset.items);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'Pilot data could not be loaded');
        }
      });
    return () => controller.abort();
  }, []);

  // Deep links can change while this route is already mounted (e.g. from Explore).
  // Keep the visible filters in sync with the URL instead of only reading it once.
  useEffect(() => {
    setType(params.get('type') ?? 'all');
    setRegion(params.get('region') ?? 'all');
    setTopic(params.get('topic') ?? 'all');
    setSelectedId(params.get('entity'));
  }, [params]);

  const centuries = useMemo(() => {
    const values = new Set<string>();
    for (const entity of entities) {
      const value = centuryOf(entity);
      if (value) values.add(value);
    }
    return [...values].sort((a, b) => {
      const parse = (value: string) => {
        const number = Number(value.match(/\d+/)?.[0] ?? 0);
        return value.includes('BCE') ? -number : number;
      };
      return parse(a) - parse(b);
    });
  }, [entities]);

  const providers = useMemo(
    () => [...new Set(entities.flatMap((entity) => entity.source_records.map((record) => record.provider)))].sort(),
    [entities],
  );
  const topicsPresent = useMemo(
    () => TOPICS.filter((candidate) => entities.some((entity) => topicsOf(entity).includes(candidate.slug))),
    [entities],
  );
  const regionsPresent = useMemo(
    () =>
      REGIONS.filter((candidate) =>
        entities.some((entity) => regionOf(entity) === candidate.slug),
      ),
    [entities],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return entities
      .filter((entity) => {
        if (type !== 'all' && entity.entity_type !== type) return false;
        if (region !== 'all' && regionOf(entity) !== region) return false;
        if (topic !== 'all' && !topicsOf(entity).includes(topic)) return false;
        if (century !== 'all' && centuryOf(entity) !== century) return false;
        if (provider !== 'all' && !entity.source_records.some((record) => record.provider === provider)) return false;
        if (needle && !`${entity.name} ${entity.description ?? ''}`.toLowerCase().includes(needle)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [entities, type, region, topic, century, provider, query]);

  const selected = filtered.find((entity) => entity.id === selectedId) ?? null;
  const imageCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entity of entities) {
      const url = entity.media[0]?.url;
      if (url) counts.set(url, (counts.get(url) ?? 0) + 1);
    }
    return counts;
  }, [entities]);

  const groups = useMemo(() => {
    const map = new Map<string, AtlasEntity[]>();
    for (const entity of filtered) {
      const key = groupingKey(entity, imageCounts);
      const list = map.get(key) ?? [];
      list.push(entity);
      map.set(key, list);
    }
    return [...map.entries()].map(([key, members]) => ({ key, members }));
  }, [filtered, imageCounts]);
  const selectedRelations = selected
    ? relations.filter(
        (relation) => relation.source_id === selected.id || relation.target_id === selected.id,
      )
    : [];

  const resetFilters = () => {
    setQuery('');
    setType('all');
    setRegion('all');
    setTopic('all');
    setCentury('all');
    setProvider('all');
    setSelectedId(null);
  };

  const cardFor = (entity: AtlasEntity) => (
    <button
      key={entity.id}
      type="button"
      className={styles.card}
      data-selected={entity.id === selectedId}
      onClick={() => setSelectedId(entity.id)}
    >
      <SafeImage
        src={entity.media[0]?.thumbnail_url ?? entity.media[0]?.url}
        alt={entity.name}
        loading="lazy"
        className={styles.cardImage}
        fallback="No image"
      />
      <span className={styles.cardBody}>
        <span className={styles.cardKind}>
          {ENTITY_TYPE_DEFINITIONS[entity.entity_type].label} · {dateLabel(entity)}
        </span>
        <span className={styles.cardTitle}>{entity.name}</span>
        <span className={styles.cardMeta}>
          {regionOf(entity)
            ? REGIONS.find((item) => item.slug === regionOf(entity))?.name
            : 'Region unclassified'}
          {topicOf(entity)
            ? ` · ${TOPICS.find((item) => item.slug === topicOf(entity))?.title}`
            : ''}
        </span>
        <span className={styles.cardAccession}>
          {entity.repository?.accession_number
            ? `${entity.repository.accession_number} · ${entity.source_records[0]?.provider ?? 'source'}`
            : `${entity.source_records[0]?.provider ?? 'Source'} · source-attested`}
        </span>
      </span>
    </button>
  );

  return (
    <div className={styles.page}>
      <div className="container container--wide">
        <header className={styles.header}>
          <div>
            <p className="eyebrow eyebrow--accent">Module 02 · Database</p>
            <h1 className={styles.title}>The museum-derived pilot</h1>
          </div>
          <p className={styles.meta}>
            {manifest?.counts.entities ?? 0} entities · {manifest?.counts.relations ?? 0} connections ·
            schema v{manifest?.schema_version ?? '—'}
          </p>
        </header>
        <p className={styles.lead}>
          Every record below carries a museum source record and a separate licence. The set is
          machine-checked, not human-reviewed: open a record to read exactly what the source states.
        </p>
        <p className={styles.statusBanner} role="note">
          <strong>{DATA_STATUS.label}</strong> · {DATA_STATUS.review} · {DATA_STATUS.source}
          {' · '}
          {manifest?.counts.collections ?? 0} curated collections
        </p>

        <div data-reveal className={styles.filters}>
          <label className={styles.search}>
            <Search size={15} strokeWidth={1.7} aria-hidden="true" />
            <input
              type="search"
              value={query}
              placeholder="Search names and descriptions"
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={13} strokeWidth={1.8} aria-hidden="true" />
              </button>
            ) : null}
          </label>
          <select value={type} onChange={(event) => setType(event.target.value)} aria-label="Entity kind">
            <option value="all">All kinds</option>
            {TYPE_ORDER.filter((kind) => entities.some((entity) => entity.entity_type === kind)).map(
              (kind) => (
                <option key={kind} value={kind}>
                  {ENTITY_TYPE_DEFINITIONS[kind].label}
                </option>
              ),
            )}
          </select>
          <select value={region} onChange={(event) => setRegion(event.target.value)} aria-label="Region">
            <option value="all">All regions</option>
            {regionsPresent.map((candidate) => (
              <option key={candidate.slug} value={candidate.slug}>
                {candidate.name}
              </option>
            ))}
          </select>
          <select value={provider} onChange={(event) => setProvider(event.target.value)} aria-label="Source">
            <option value="all">All sources</option>
            {providers.map((candidate) => (
              <option key={candidate} value={candidate}>
                {candidate}
              </option>
            ))}
          </select>
          <select value={topic} onChange={(event) => setTopic(event.target.value)} aria-label="Topic">
            <option value="all">All topics</option>
            {topicsPresent.map((candidate) => (
              <option key={candidate.slug} value={candidate.slug}>
                {candidate.title}
              </option>
            ))}
          </select>
          <select value={century} onChange={(event) => setCentury(event.target.value)} aria-label="Century">
            <option value="all">All periods</option>
            {centuries.map((candidate) => (
              <option key={candidate} value={candidate}>
                {candidate}
              </option>
            ))}
          </select>
          <button type="button" className={styles.reset} onClick={resetFilters}>
            Reset
          </button>
        </div>

        <p className={styles.count} role="status">
          {filtered.length} of {entities.length} records
          {error ? ` · ${error}` : ''}
        </p>

        <div data-reveal className={styles.workspace}>
          <ul className={styles.list}>
            {groups.map((group) =>
              group.members.length === 1 ? (
                <li key={group.key}>{cardFor(group.members[0]!)}</li>
              ) : (
                <li key={group.key} className={styles.group}>
                  <div className={styles.groupHeader}>
                    <span>
                      {group.key.startsWith('image:')
                        ? `Shared museum photograph · ${group.members.length} catalogue objects`
                        : `Paired objects · ${group.members.length} records`}
                    </span>
                    <span>
                      {group.members
                        .map((member) => member.repository?.accession_number)
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                  <div className={styles.groupGrid}>{group.members.map(cardFor)}</div>
                </li>
              ),
            )}
          </ul>

          <aside className={styles.detail} aria-label="Record details">
            {!selected ? (
              <div className={styles.empty}>
                <p>Select a record to read its description, sources and licence.</p>
                <p className={styles.emptyHint}>
                  This pilot set is museum-sourced: objects, works, makers, places and the
                  holding institution. It is not the whole atlas.
                </p>
              </div>
            ) : (
              <article className={styles.record}>
                <div className={styles.recordTop}>
                  <p className={styles.recordKind}>{ENTITY_TYPE_DEFINITIONS[selected.entity_type].label}</p>
                  <button type="button" onClick={() => setSelectedId(null)} aria-label="Close record">
                    <X size={15} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </div>
                <h2>{selected.name}</h2>
                <p className={styles.recordMeta}>
                  {dateLabel(selected)}
                  {selected.place_kind ? ' · ' + selected.place_kind : ''}
                </p>
                {selected.media[0] ? (
                  <figure className={styles.figure}>
                    <SafeImage
                      src={selected.media[0].thumbnail_url ?? selected.media[0].url}
                      alt={selected.media[0].caption.en ?? selected.name}
                      loading="lazy"
                      className={styles.figureImage}
                      fallback="No image"
                    />
                    <figcaption>
                      {selected.media[0].credit} · {selected.media[0].license.license_id}
                      {selected.media[0].license.license_url ? (
                        <>
                          {' '}
                          <a href={selected.media[0].license.license_url} target="_blank" rel="noreferrer">
                            licence
                          </a>
                        </>
                      ) : null}
                    </figcaption>
                  </figure>
                ) : (
                  <p className={styles.note}>No image supplied by the source record.</p>
                )}
                <p className={styles.description}>{selected.description}</p>
                {selected.cultural_context.label ? (
                  <p className={styles.note}>
                    Cultural attribution: {selected.cultural_context.label}.{' '}
                    {selected.cultural_context.note}
                  </p>
                ) : null}
                {selected.creator_attribution ? (
                  <p className={styles.note}>
                    Maker attribution: {selected.creator_attribution.label} ·{' '}
                    {selected.creator_attribution.role}. {selected.creator_attribution.note}
                  </p>
                ) : null}
                {selected.editorial_region ? (
                  <p className={styles.note}>
                    Browse region: {selected.editorial_region.region ? regionName(selected.editorial_region.region) : 'unclassified'} ·{' '}
                    {selected.editorial_region.basis}. {selected.editorial_region.note}
                  </p>
                ) : null}
                {selected.repository?.accession_number ? (
                  <p className={styles.note}>
                    Accession {selected.repository.accession_number} · {selected.repository.note}
                  </p>
                ) : null}

                <h3 className={styles.sectionTitle}>Sources</h3>
                <ul className={styles.sources}>
                  {selected.source_records.map((source) => (
                    <li key={`${source.provider}-${source.record_id}`}>
                      <span className={styles.tier}>{source.source_tier}</span>
                      {source.record_url ? (
                        <a href={source.record_url} target="_blank" rel="noreferrer">
                          {source.provider} · {source.record_id}
                        </a>
                      ) : (
                        <span>
                          {source.provider} · {source.record_id}
                        </span>
                      )}
                      <span className={styles.citation}>{source.citation}</span>
                    </li>
                  ))}
                </ul>
                <p className={styles.note}>
                  Record text licence: {selected.license?.license_id ?? 'unresolved'}. Image licences
                  are recorded per image above. Status: machine-checked pilot, human review pending;
                  the source statement is not an independent scholarly verification.
                </p>

                <h3 className={styles.sectionTitle}>Connections</h3>
                <p className={styles.note}>
                  {selectedRelations.length} pilot relation
                  {selectedRelations.length === 1 ? '' : 's'} connect this record to others.
                </p>
                <ul className={styles.related}>
                  {selectedRelations.slice(0, 8).map((relation) => {
                    const otherId =
                      relation.source_id === selected.id ? relation.target_id : relation.source_id;
                    const other = entities.find((entity) => entity.id === otherId);
                    return (
                      <li key={relation.id}>
                        <button type="button" onClick={() => setSelectedId(otherId)}>
                          {relation.relation_type.replace(/_/g, ' ').toLowerCase()} ·{' '}
                          {other?.name ?? otherId}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </article>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
