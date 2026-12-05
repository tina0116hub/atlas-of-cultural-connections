import { ArrowRight, ArrowUpRight, Compass, Landmark, Network } from 'lucide-react';
import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { SITE } from '../app/site-config';
import { InteractiveEarth } from '../components/earth/InteractiveEarth';
import { TOPICS } from '../data/topics';
import { useAtlasManifest } from '../hooks/useAtlasManifest';
import { ENTITY_TYPE_DEFINITIONS, ENTITY_TYPES, EVIDENCE_STATUSES } from '../types';
import type { EvidenceStatus } from '../types';
import { describeEvidence } from '../utils/evidence';
import styles from './HomePage.module.css';

interface Portal {
  readonly to: string;
  readonly title: string;
  readonly text: string;
  readonly cta: string;
  readonly icon: ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean }>;
}

const PORTALS: readonly Portal[] = [
  {
    to: '/explore',
    title: 'Explore the world',
    text: 'Browse people, places, objects and works across regions and periods; every record opens onto its sources.',
    cta: 'Enter Explore',
    icon: Compass,
  },
  {
    to: '/museum',
    title: 'Enter the museum',
    text: 'Browse the image-bearing collection by place and period. Every image shows its credit and licence.',
    cta: 'Visit the museum',
    icon: Landmark,
  },
  {
    to: '/connections',
    title: 'Read the connections',
    text: 'Open the graph of current holdings, attributions and recorded countries. Cultural-exchange claims remain under review.',
    cta: 'Open the graph',
    icon: Network,
  },
];

const EVIDENCE_CLASS: Readonly<Record<EvidenceStatus, string>> = {
  VERIFIED: styles.evidenceVerified ?? '',
  DISPUTED: styles.evidenceDisputed ?? '',
  INFERRED: styles.evidenceInferred ?? '',
};

/** Landing page: cinematic map, clear routes into the platform, honest status. */
export function HomePage() {
  const state = useAtlasManifest();

  const releaseLine =
    state.status === 'ready'
      ? `${state.manifest.counts.entities} entities · ${state.manifest.counts.relations} connections · ${state.manifest.counts.collections} curated collections`
      : state.status === 'error'
        ? 'Data manifest unavailable'
        : 'Reading the data manifest…';

  return (
    <>
      <section className={styles.hero}>
        <InteractiveEarth />

        <div className={`container container--wide ${styles.heroInner}`}>
          <div className={styles.heroTop}>
            <p className={styles.heroKicker}>
              <span className={styles.kickerRule} aria-hidden="true" />
              A digital atlas of cultural exchange
            </p>

            <h1 className={styles.title}>
              <span className={styles.titleSmall}>Atlas of</span>
              <span className={styles.titleLine}>Cultural</span>
              <span className={styles.titleLine}>
                <span className={styles.titleAccent}>Connections</span>
              </span>
            </h1>
          </div>

          <div className={styles.heroBottom}>
            <div className={styles.heroLead}>
              <p className={styles.chinese} lang="zh-Hans">
                {SITE.nameTranslations['zh-Hans']}
              </p>
              <p className={styles.subtitle}>{SITE.subtitle}</p>
              <p className={styles.tagline}>{SITE.tagline}</p>
              <p className={styles.intro}>
                The pilot publishes museum collection records and the sources behind them. Its research
                themes ask how people, objects, texts and ideas moved; cultural-exchange claims are kept
                separate and marked as under review.
              </p>

              <div className={styles.ctaRow}>
                <Link to="/explore" className={styles.ctaPrimary}>
                  Explore the atlas
                  <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
                </Link>
                <Link to="/connections" className={styles.ctaGhost}>
                  Open the connection graph
                  <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <dl className={styles.heroFacts}>
              <div>
                <dt>Scope</dt>
                <dd>Eight kinds of record · every region and period</dd>
              </div>
              <div>
                <dt>Method</dt>
                <dd>Every relation graded verified, disputed or inferred</dd>
              </div>
              <div>
                <dt>Release</dt>
                <dd>{releaseLine}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section data-reveal className={styles.premise} aria-labelledby="premise-heading">
        <div className={`container ${styles.premiseGrid}`}>
          <div className={styles.premiseLeft}>
            <p className="eyebrow">The premise</p>
            <h2 id="premise-heading" className={styles.premiseTitle}>
              A network,
              <br />
              not a list.
            </h2>
          </div>
          <div className={styles.premiseRight}>
            <p className={styles.premiseLead}>
              No culture developed in isolation. Silk moved west, paper moved east, numerals and
              medicines crossed languages, and every one of those movements left a trace in a
              document, an object or a building.
            </p>
            <p className={styles.premiseBody}>
              The atlas records those traces as a graph: people, places, objects, events, works and
              concepts, joined by typed relationships. Each edge states what kind of connection it
              is, how strong the evidence is and why — because a beautiful network is worthless if
              it cannot be checked.
            </p>
            <Link to="/connections" className={styles.inlineLink}>
              See how the evidence is graded
              <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section data-reveal className={styles.portalsSection} aria-labelledby="portals-heading">
        <div className="container container--wide">
          <div className={styles.sectionHead}>
            <div>
              <p className="eyebrow">Ways in</p>
              <h2 id="portals-heading" className={styles.sectionTitle}>
                Three doors into the atlas
              </h2>
            </div>
            <p className={styles.sectionNote}>
              Different ways of asking the same question: how did this idea, object or person get
              here?
            </p>
          </div>

          <ul className={styles.portals}>
            {PORTALS.map((portal, index) => {
              const Icon = portal.icon;
              return (
                <li key={portal.to} className={styles.portalItem}>
                  <Link to={portal.to} className={styles.portal}>
                    <div className={styles.portalTop}>
                      <span className={styles.portalIndex}>{String(index + 1).padStart(2, '0')}</span>
                      <span className={styles.portalIcon}>
                        <Icon size={20} strokeWidth={1.4} aria-hidden={true} />
                      </span>
                    </div>
                    <h3 className={styles.portalTitle}>{portal.title}</h3>
                    <p className={styles.portalText}>{portal.text}</p>
                    <span className={styles.portalCta}>
                      {portal.cta}
                      <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <nav className={styles.moduleIndex} aria-label="All six modules">
            <span className={styles.moduleIndexLabel}>All six modules</span>
            <Link to="/explore">Explore</Link>
            <Link to="/database">Database</Link>
            <Link to="/connections">Connections</Link>
            <Link to="/museum">Museum</Link>
            <Link to="/timeline">Timeline</Link>
            <Link to="/research">Research</Link>
          </nav>
        </div>
      </section>

      <section data-reveal className={styles.themeSection} aria-labelledby="themes-heading">
        <div className="container">
          <div className={styles.sectionHead}>
            <div>
              <p className="eyebrow">Start with a question</p>
              <h2 id="themes-heading" className={styles.sectionTitle}>
                Eight themes, one pilot
              </h2>
            </div>
            <p className={styles.sectionNote}>
              Each theme is a filter into the same source-attested records. Small themes stay visibly
              small; none is padded with unrelated objects.
            </p>
          </div>
          <ul className={styles.themeLinks}>
            {TOPICS.map((topic, index) => (
              <li key={topic.slug}>
                <Link to={topic.slug === 'silk-road' ? '/silk-road' : `/database?topic=${topic.slug}`}>
                  <span className={styles.themeIndex}>{String(index + 1).padStart(2, '0')}</span>
                  <span>
                    <strong>{topic.title}</strong>
                    <small>{topic.blurb}</small>
                  </span>
                  <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-reveal className={styles.typesSection} aria-labelledby="types-heading">
        <div className="container">
          <div className={styles.sectionHead}>
            <div>
              <p className="eyebrow">The record</p>
              <h2 id="types-heading" className={styles.sectionTitle}>
                What the atlas records
              </h2>
            </div>
            <p className={styles.sectionNote}>
              Eight kinds of entity, one shared model. A relation is only recorded when a source
              supports it.
            </p>
          </div>

          <ul className={styles.types}>
            {ENTITY_TYPES.map((type, index) => (
              <li key={type} className={styles.type}>
                <span className={styles.typeIndex} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className={styles.typeTitle}>{ENTITY_TYPE_DEFINITIONS[type].label}</h3>
                <p className={styles.typeText}>{ENTITY_TYPE_DEFINITIONS[type].definition}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-reveal className={styles.evidenceSection} aria-labelledby="evidence-heading">
        <div className={`container ${styles.evidenceGrid}`}>
          <div>
            <p className="eyebrow">Evidence</p>
            <h2 id="evidence-heading" className={styles.sectionTitle}>
              Every connection carries
              <br />
              its own certainty.
            </h2>
            <p className={styles.evidenceLead}>
              Plausible links do not become facts because they appear in a good story. A relation is
              graded, and the grade travels with it into every view.
            </p>
          </div>

          <ul className={styles.evidenceList}>
            {EVIDENCE_STATUSES.map((status) => {
              const definition = describeEvidence(status);
              return (
                <li key={status} className={styles.evidenceItem}>
                  <span className={`${styles.badge} ${EVIDENCE_CLASS[status]}`}>
                    {definition.label}
                  </span>
                  <p className={styles.evidenceText}>{definition.description}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section data-reveal className={styles.closing}>
        <div className={`container ${styles.closingInner}`}>
          <p className="eyebrow">Status</p>
          <h2 className={styles.closingTitle}>A machine-checked pilot, not a finished atlas.</h2>
          <p className={styles.closingText}>
            {state.status === 'ready'
              ? `The current release holds ${state.manifest.counts.entities} records, ${state.manifest.counts.relations} connections and ${state.manifest.counts.collections} curated collections. Every record is source-attested, but independent human review is still pending. The demo graph is a separate dataset and is never counted here.`
              : 'Every record is source-attested; independent human review is still pending.'}
          </p>
          <div className={styles.closingActions}>
            <Link to="/research" className={styles.ctaPrimary}>
              Read the method
              <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
            </Link>
            <Link to="/database" className={styles.ctaGhost}>
              Inspect the database
              <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
