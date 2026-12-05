import { ArrowUpRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/media/SafeImage';
import { loadEntities, loadManifest } from '../data/loadDataset';
import { REGIONS, TOPICS, regionName } from '../data/topics';
import type { AtlasEntity, AtlasManifest } from '../types';
import styles from './ExplorePage.module.css';

/** Topic and region entry points over the pilot records. */
export function ExplorePage() {
  const [entities, setEntities] = useState<AtlasEntity[]>([]);
  const [manifest, setManifest] = useState<AtlasManifest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const [browseRegion, setBrowseRegion] = useState('all');
  const [topic, setTopic] = useState('all');
  const [era, setEra] = useState('all');
  const [sort, setSort] = useState<'name' | 'date'>('name');

  const firstYear = (entity: AtlasEntity): number | null => {
    const value = entity.start_date ?? entity.end_date;
    if (!value) return null;
    const match = value.match(/-?\d{3,4}/);
    return match ? Number(match[0]) : null;
  };

  const inEra = (entity: AtlasEntity, id: string): boolean => {
    if (id === 'all') return true;
    const year = firstYear(entity);
    if (year === null) return false;
    if (id === 'ancient') return year < 500;
    if (id === 'medieval') return year >= 500 && year < 1500;
    if (id === 'early-modern') return year >= 1500 && year < 1800;
    if (id === 'modern') return year >= 1800;
    return true;
  };

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([loadManifest(controller.signal), loadEntities(controller.signal)])
      .then(([nextManifest, dataset]) => {
        setManifest(nextManifest);
        setEntities(dataset.items);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'Pilot data could not be loaded');
        }
      });
    return () => controller.abort();
  }, []);

  const topicCounts = useMemo(
    () =>
      new Map(
        TOPICS.map((topic) => [
          topic.slug,
          entities.filter((entity) => entity.keywords.includes('topic:' + topic.slug)).length,
        ]),
      ),
    [entities],
  );
  const regionCounts = useMemo(
    () =>
      new Map(
        REGIONS.map((region) => [
          region.slug,
          entities.filter((entity) => entity.editorial_region?.region === region.slug).length,
        ]),
      ),
    [entities],
  );
  const taggedCount = useMemo(
    () => entities.filter((entity) => entity.keywords.some((keyword) => keyword.startsWith('topic:'))).length,
    [entities],
  );
  const multiTaggedCount = useMemo(
    () =>
      entities.filter(
        (entity) => entity.keywords.filter((keyword) => keyword.startsWith('topic:')).length > 1,
      ).length,
    [entities],
  );
  const coveredRegions = [...regionCounts.values()].filter((count) => count > 0).length;
  const unclassified = entities.filter((entity) => !entity.editorial_region?.region).length;
  const featured = useMemo(
    () =>
      entities
        .filter((entity) => entity.media.length > 0 && /topic:/.test(entity.keywords.join(' ')))
        .slice(0, 3),
    [entities],
  );

  const browseEntities = useMemo(() => {
    const text = query.trim().toLowerCase();
    return entities
      .filter((entity) => {
        if (kind !== 'all' && entity.entity_type !== kind) return false;
        if (browseRegion !== 'all' && entity.editorial_region?.region !== browseRegion) return false;
        if (topic !== 'all' && !entity.keywords.includes(`topic:${topic}`)) return false;
        if (!inEra(entity, era)) return false;
        if (!text) return true;
        return `${entity.name} ${entity.description ?? ''} ${entity.cultural_context.label ?? ''}`
          .toLowerCase()
          .includes(text);
      })
      .sort((a, b) => {
        if (sort === 'name') {
          const imagery = (b.media.length > 0 ? 1 : 0) - (a.media.length > 0 ? 1 : 0);
          if (imagery !== 0) return imagery;
          return a.name.localeCompare(b.name);
        }
        const ay = firstYear(a);
        const by = firstYear(b);
        if (ay === null && by === null) return a.name.localeCompare(b.name);
        if (ay === null) return 1;
        if (by === null) return -1;
        return ay - by;
      });
  }, [entities, query, kind, browseRegion, topic, era, sort]);

  return (
    <div className={styles.page}>
      <div className="container container--wide">
        <header className={styles.header}>
          <div className={styles.heroCopy}>
            <p className="eyebrow eyebrow--accent">Module 01 · Explore</p>
            <h1 className={styles.title}>Eight ways into the network</h1>
            <p className={styles.lead}>
              The atlas is organised by the kinds of exchange it studies, not by a single commodity.
              Each topic opens the same machine-checked pilot from a different question.
            </p>
            <p className={styles.meta}>
              {manifest?.counts.entities ?? 0} records · {manifest?.counts.relations ?? 0} connections ·
              schema v{manifest?.schema_version ?? '—'} · human review pending
              {error ? ` · ${error}` : ''}
            </p>
          </div>
          <aside className={styles.coverage} aria-label="Coverage at a glance">
            <p className={styles.coverageLabel}>Coverage at a glance</p>
            <div className={styles.coverageGrid}>
              <div>
                <strong>{manifest?.counts.entities ?? 0}</strong>
                <span>records</span>
              </div>
              <div>
                <strong>{coveredRegions}</strong>
                <span>regions with records</span>
              </div>
              <div>
                <strong>{taggedCount}</strong>
                <span>records with a topic tag</span>
              </div>
              <div>
                <strong>{unclassified}</strong>
                <span>region-unclassified</span>
              </div>
            </div>
            <p className={styles.coverageNote}>
              Museum-derived pilot: {manifest?.counts.entities ?? 0} source-attested records from the Met,
              Cleveland Museum of Art and Rijksmuseum (T1). No curated collection and no human-reviewed
              record yet.
            </p>
          </aside>
        </header>

        <section data-reveal className={styles.browse} aria-labelledby="browse-title">
          <div className={styles.sectionHead}>
            <h2 id="browse-title">Browse the pilot</h2>
            <span>{browseEntities.length} records match. Open a record for its sources and relations.</span>
          </div>
          <div className={styles.browseControls}>
            <input
              type="search"
              aria-label="Search records"
              placeholder="Search names and descriptions"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <select value={kind} onChange={(event) => setKind(event.target.value)} aria-label="Entity kind">
              <option value="all">All kinds</option>
              {[...new Set(entities.map((entity) => entity.entity_type))].sort().map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <select value={browseRegion} onChange={(event) => setBrowseRegion(event.target.value)} aria-label="Region">
              <option value="all">All regions</option>
              {REGIONS.map((region) => <option key={region.slug} value={region.slug}>{region.name}</option>)}
            </select>
            <select value={topic} onChange={(event) => setTopic(event.target.value)} aria-label="Topic">
              <option value="all">All topics</option>
              {TOPICS.map((entry) => <option key={entry.slug} value={entry.slug}>{entry.title}</option>)}
            </select>
            <select value={era} onChange={(event) => setEra(event.target.value)} aria-label="Period">
              <option value="all">All periods</option>
              <option value="ancient">Before 500 CE</option>
              <option value="medieval">500–1500 CE</option>
              <option value="early-modern">1500–1800 CE</option>
              <option value="modern">After 1800 CE</option>
            </select>
            <select value={sort} onChange={(event) => setSort(event.target.value as 'name' | 'date')} aria-label="Sort">
              <option value="name">Sort by name</option>
              <option value="date">Sort by date</option>
            </select>
          </div>
          {error ? <p className={styles.meta}>{error}</p> : null}
          {browseEntities.length === 0 ? (
            <p className={styles.empty}>No records match these filters. Try a broader period or clear the search.</p>
          ) : (
            <div className={styles.browseGrid}>
              {browseEntities.slice(0, 9).map((entity) => (
                <Link key={entity.id} to={`/database?entity=${encodeURIComponent(entity.id)}`} className={styles.browseCard}>
                  <span className={styles.browseImage}>
                    <SafeImage
                      src={entity.media[0]?.thumbnail_url ?? entity.media[0]?.url}
                      alt={entity.name}
                      fallback={entity.name.slice(0, 2)}
                    />
                  </span>
                  <span className={styles.browseType}>{entity.entity_type} · {entity.editorial_region?.region ? regionName(entity.editorial_region.region) : 'unclassified'}</span>
                  <span className={styles.browseTitle}>{entity.name}</span>
                  <span className={styles.browseMeta}>{entity.start_date ?? entity.end_date ?? 'Date not established'}</span>
                </Link>
              ))}
            </div>
          )}
          <Link
            to={`/database?${new URLSearchParams({
              ...(browseRegion !== 'all' ? { region: browseRegion } : {}),
              ...(kind !== 'all' ? { type: kind } : {}),
              ...(topic !== 'all' ? { topic } : {}),
            }).toString()}`}
            className={styles.browseAll}
          >
            Open the full database <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
          </Link>
        </section>

        <section data-reveal aria-labelledby="topics-title">
          <div className={styles.sectionHead}>
            <h2 id="topics-title">Topics</h2>
            <span>
              Tag counts, not unique records: {taggedCount} records carry a tag and {multiTaggedCount}{' '}
              carry more than one. {entities.length - taggedCount} remain untagged.
            </span>
          </div>
          <div className={styles.topics}>
            {TOPICS.map((topic, index) => {
              const count = topicCounts.get(topic.slug) ?? 0;
              return (
                <Link key={topic.slug} to={topic.slug === 'silk-road' ? '/silk-road' : `/database?topic=${topic.slug}`} className={styles.topic}>
                  <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
                  <span className={styles.topicBody}>
                    <span className={styles.topicTitle}>{topic.title}</span>
                    <span className={styles.zh}>{topic.zh}</span>
                    <span className={styles.blurb}>{topic.blurb}</span>
                  </span>
                  <span className={styles.count}>{count}</span>
                  <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>

        <section data-reveal className={styles.columns} aria-labelledby="regions-title">
          <div>
            <div className={styles.sectionHead}>
              <h2 id="regions-title">Regions in the pilot</h2>
              <span>{unclassified} records are unclassified rather than forced into a region.</span>
            </div>
            <ul className={styles.regions}>
              {REGIONS.map((region) => {
                const count = regionCounts.get(region.slug) ?? 0;
                return (
                  <li key={region.slug} data-empty={count === 0}>
                    <Link to={`/database?region=${region.slug}`}>{region.name}</Link>
                    <span>{count}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <div className={styles.sectionHead}>
              <h2>From the collection</h2>
              <span>Three pilot records with open images.</span>
            </div>
            <div className={styles.featured}>
              {featured.map((entity) => (
                <Link key={entity.id} to={`/database?entity=${encodeURIComponent(entity.id)}`} className={styles.card}>
                  {entity.media[0] ? (
                    <img
                      src={entity.media[0].thumbnail_url ?? entity.media[0].url}
                      alt=""
                      loading="lazy"
                    />
                  ) : null}
                  <span className={styles.cardTitle}>{entity.name}</span>
                  <span className={styles.cardMeta}>
                    {entity.media[0]?.credit} · {entity.media[0]?.license.license_id}
                  </span>
                </Link>
              ))}
              {featured.length === 0 ? <p className={styles.meta}>No illustrated records yet.</p> : null}
            </div>
          </div>
        </section>

        <section data-reveal className={styles.note}>
          <h2>How to read this pilot</h2>
          <p>
            The pilot records come from The Metropolitan Museum of Art&apos;s public collection
            API (T1). They document objects, their makers, their current holder and the museum&apos;s
            recorded country of origin. Relations of trade, translation or influence are not
            mass-generated: they need their own sources. Regions with zero records are shown as zero.
          </p>
        </section>
      </div>
    </div>
  );
}
