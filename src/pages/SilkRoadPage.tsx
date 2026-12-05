import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../components/media/SafeImage';
import { loadEntities, loadRelations } from '../data/loadDataset';
import { regionName } from '../data/topics';
import { ENTITY_TYPE_DEFINITIONS, RELATION_TYPE_DEFINITIONS } from '../types';
import type { AtlasEntity, AtlasRelation } from '../types';
import styles from './SilkRoadPage.module.css';

const NODE_IDS = new Set([
  'place:changan',
  'place:dunhuang',
  'place:kashgar',
  'place:samarkand',
  'place:merv',
  'place:baghdad',
]);

function displayYear(value: string): string {
  const negative = value.startsWith('-');
  const digits = (negative ? value.slice(1) : value).replace(/^0+/, '') || '0';
  return negative ? `${digits} BCE` : `${digits} CE`;
}

function dateLabel(entity: AtlasEntity): string {
  if (!entity.start_date) return 'Date not established';
  return displayYear(entity.start_date);
}

function evidenceLabel(status: string): string {
  return status === 'VERIFIED' ? 'Source-stated' : status === 'DISPUTED' ? 'Disputed' : 'Inferred';
}

/** A topic page built from sourced nodes, not from a hand-drawn route. */
export function SilkRoadPage() {
  const [entities, setEntities] = useState<AtlasEntity[]>([]);
  const [relations, setRelations] = useState<AtlasRelation[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([loadEntities(controller.signal), loadRelations(controller.signal)])
      .then(([entityDataset, relationDataset]) => {
        setEntities(entityDataset.items);
        setRelations(relationDataset.items);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'Silk Road data could not be loaded');
        }
      });
    return () => controller.abort();
  }, []);

  const nodes = useMemo(
    () => entities.filter((entity) => NODE_IDS.has(entity.id)),
    [entities],
  );
  const threads = useMemo(
    () => relations.filter((relation) => relation.id.startsWith('rel:phase08-')),
    [relations],
  );
  const objects = useMemo(
    () =>
      entities
        .filter(
          (entity) =>
            (entity.entity_type === 'OBJECT' || entity.entity_type === 'WORK') &&
            entity.keywords.includes('topic:silk-road') &&
            entity.media.length > 0,
        )
        .sort((a, b) => (a.start_date ?? '9999').localeCompare(b.start_date ?? '9999'))
        .slice(0, 8),
    [entities],
  );
  const datedNodes = useMemo(
    () => nodes.filter((node) => node.start_date).sort((a, b) => (a.start_date ?? '').localeCompare(b.start_date ?? '')),
    [nodes],
  );
  const sources = useMemo(() => {
    const map = new Map<string, { provider: string; url: string | null; citation: string | null; tier: string }>();
    for (const entity of nodes) {
      for (const source of entity.source_records) {
        if (!map.has(source.record_id)) {
          map.set(source.record_id, {
            provider: source.provider,
            url: source.record_url,
            citation: source.citation,
            tier: source.source_tier,
          });
        }
      }
    }
    return [...map.values()];
  }, [nodes]);

  const entityName = (id: string) => entities.find((entity) => entity.id === id)?.name ?? id;

  const relationLabel = (relation: AtlasRelation) => {
    const definition = RELATION_TYPE_DEFINITIONS[relation.relation_type];
    return definition?.label ?? relation.relation_type.replaceAll('_', ' ').toLowerCase();
  };

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className="container container--wide">
          <p className="eyebrow eyebrow--accent">Topic 01 · Silk Road</p>
          <h1 className={styles.title}>
            A network,
            <br />
            not a road.
          </h1>
          <div className={styles.heroGrid}>
            <p className={styles.lead}>
              The Silk Road was not one fixed highway. It was a changing network of routes, oasis
              towns, sea links and people who carried goods, scriptures, technologies and languages
              across Eurasia. This page shows only nodes and links that the cited sources state — not
              a line drawn between dots.
            </p>
            <dl className={styles.stats}>
              <div>
                <dt>Key nodes</dt>
                <dd>{nodes.length}</dd>
              </div>
              <div>
                <dt>Documented links</dt>
                <dd>{threads.length}</dd>
              </div>
              <div>
                <dt>Objects shown</dt>
                <dd>{objects.length} shown</dd>
              </div>
              <div>
                <dt>Sources</dt>
                <dd>{sources.length}</dd>
              </div>
            </dl>
          </div>
          <p className={styles.heroNote}>
            The existing museum pilot is the evidence base. The nine new records on this page add
            places, a person and two processes; they do not turn a museum label into a route.
          </p>
        </div>
      </header>

      {error ? <div className="container"><p className={styles.error}>{error}</p></div> : null}

      <main className={`container ${styles.main}`}>
        <section data-reveal className={styles.section} aria-labelledby="nodes-title">
          <div className={styles.sectionHead}>
            <div>
              <p className="eyebrow">01 · Key nodes</p>
              <h2 id="nodes-title">Places with a documented role</h2>
            </div>
            <p>
              Selection rule: a source explicitly names the place in connection with Silk Road
              exchange, Buddhist transmission or a documented network. Absence from this list is not
              evidence that a place was unimportant.
            </p>
          </div>
          <div className={styles.nodeGrid}>
            {nodes.map((node) => {
              const nodeThreads = threads.filter(
                (relation) => relation.source_id === node.id || relation.target_id === node.id,
              );
              return (
                <article key={node.id} className={styles.nodeCard}>
                  <div className={styles.nodeTop}>
                    <span className={styles.nodeRegion}>{regionName(node.editorial_region?.region ?? '')}</span>
                    <span className={styles.nodeDate}>{dateLabel(node)}</span>
                  </div>
                  <h3>{node.name}</h3>
                  <p>{node.description}</p>
                  <p className={styles.nodeMeta}>
                    {nodeThreads.length} documented link{nodeThreads.length === 1 ? '' : 's'}
                  </p>
                  <div className={styles.nodeActions}>
                    <Link to={`/database?entity=${encodeURIComponent(node.id)}`}>
                      Open record <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" />
                    </Link>
                    {node.source_records[0]?.record_url ? (
                      <a href={node.source_records[0].record_url} target="_blank" rel="noreferrer">
                        Source <ExternalLink size={12} strokeWidth={1.6} aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section data-reveal className={styles.section} aria-labelledby="network-title">
          <div className={styles.sectionHead}>
            <div>
              <p className="eyebrow">02 · Exchange network</p>
              <h2 id="network-title">What the evidence connects</h2>
            </div>
            <p>
              Every link below is a named source statement. “Associated with” does not mean a
              reconstructed road; it means the source documents a relationship between the two
              records. Travel relations record a journey, not a precise itinerary.
            </p>
          </div>
          <div className={styles.threads}>
            {threads.map((relation) => (
              <article key={relation.id} className={styles.thread}>
                <div className={styles.threadTop}>
                  <span className={styles.threadType}>{relationLabel(relation)}</span>
                  <span className={styles.threadEvidence}>{evidenceLabel(relation.evidence_status)}</span>
                </div>
                <h3>
                  <Link to={`/database?entity=${encodeURIComponent(relation.source_id)}`}>
                    {entityName(relation.source_id)}
                  </Link>
                  <span aria-hidden="true"> ↔ </span>
                  <Link to={`/database?entity=${encodeURIComponent(relation.target_id)}`}>
                    {entityName(relation.target_id)}
                  </Link>
                </h3>
                <p>{relation.description}</p>
                <p className={styles.threadNote}>{relation.evidence_note}</p>
                {relation.source_records[0]?.record_url ? (
                  <a href={relation.source_records[0].record_url} target="_blank" rel="noreferrer">
                    Read the source <ExternalLink size={12} strokeWidth={1.6} aria-hidden="true" />
                  </a>
                ) : null}
              </article>
            ))}
          </div>
        </section>

        <section data-reveal className={styles.split} aria-labelledby="timeline-title">
          <div>
            <div className={styles.sectionHead}>
              <div>
                <p className="eyebrow">03 · Historical coordinates</p>
                <h2 id="timeline-title">Dated nodes, not a single chronology</h2>
              </div>
            </div>
            <ol className={styles.timeline}>
              {datedNodes.map((node) => (
                <li key={node.id}>
                  <time>{node.start_date?.startsWith('-') ? displayYear(node.start_date) : displayYear(node.start_date ?? '')}</time>
                  <Link to={`/database?entity=${encodeURIComponent(node.id)}`}>{node.name}</Link>
                  <span>{node.date_note ?? 'Date from the cited source.'}</span>
                </li>
              ))}
            </ol>
          </div>
          <aside className={styles.method} aria-labelledby="method-title">
            <p className="eyebrow">04 · How to read this</p>
            <h2 id="method-title">Evidence, not atmosphere</h2>
            <ul>
              <li>“Source-stated” means a cited T1/T2 source names the relationship.</li>
              <li>“Associated with” is used where the source documents a link but not a direct route or exchange.</li>
              <li>“Travelled to” records a journey, not a reconstructed itinerary.</li>
              <li>No line is drawn on a map: the records do not supply a verified route geometry.</li>
              <li>These records are machine-checked, not human-reviewed.</li>
            </ul>
          </aside>
        </section>

        <section data-reveal className={styles.section} aria-labelledby="objects-title">
          <div className={styles.sectionHead}>
            <div>
              <p className="eyebrow">05 · Objects and cultural evidence</p>
              <h2 id="objects-title">Objects do not prove a route</h2>
            </div>
            <p>
              These are existing museum records with the editorial Silk Road tag. The tag tells you
              why the collection is relevant; it does not prove that the object travelled along a
              particular road.
            </p>
          </div>
          <ul className={styles.objectGrid}>
            {objects.map((entity) => (
              <li key={entity.id}>
                <Link to={`/database?entity=${encodeURIComponent(entity.id)}`}>
                  <span className={styles.objectImage}>
                    <SafeImage
                      src={entity.media[0]?.thumbnail_url ?? entity.media[0]?.url}
                      alt={entity.name}
                      fallback={entity.name.slice(0, 2)}
                    />
                  </span>
                  <span className={styles.objectKind}>
                    {ENTITY_TYPE_DEFINITIONS[entity.entity_type].label} · {entity.start_date ? dateLabel(entity) : 'Date not established'}
                  </span>
                  <strong>{entity.name}</strong>
                  <small>{entity.media[0]?.credit ?? 'Credit not recorded'} · {entity.media[0]?.license.license_id ?? 'Licence not recorded'}</small>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section data-reveal className={styles.sources} aria-labelledby="sources-title">
          <div className={styles.sectionHead}>
            <div>
              <p className="eyebrow">06 · Sources and method</p>
              <h2 id="sources-title">What supports this page</h2>
            </div>
            <p>
              The new records use three research-institution source records and two reference works. T3
              records are orientation only and do not carry a VERIFIED relation.
            </p>
          </div>
          <ul className={styles.sourceList}>
            {sources.map((source) => (
              <li key={`${source.provider}-${source.url}`}>
                <span className={styles.sourceTier}>{source.tier}</span>
                <div>
                  <strong>{source.provider}</strong>
                  {source.citation ? <p>{source.citation}</p> : null}
                  {source.url ? (
                    <a href={source.url} target="_blank" rel="noreferrer">
                      Open source <ExternalLink size={12} strokeWidth={1.6} aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section data-reveal className={styles.crossLinks} aria-labelledby="cross-title">
          <p className="eyebrow">07 · Continue</p>
          <h2 id="cross-title">Follow the network into the atlas</h2>
          <div>
            <Link to="/database?topic=silk-road">Database · 38 Silk Road records <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" /></Link>
            <Link to="/museum">Museum · object collection <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" /></Link>
            <Link to="/connections">Connections · collection graph <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" /></Link>
            <Link to="/timeline">Timeline · dated records <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" /></Link>
            <Link to="/research">Research · sources and limits <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" /></Link>
            <Link to="/explore">Explore · all themes <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
    </div>
  );
}
