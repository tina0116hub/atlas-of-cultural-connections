import { ArrowLeft, ArrowUpRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import styles from './ResearchPage.module.css';

const PAPER_IMAGE = 'https://openaccess-cdn.clevelandart.org/1943.658.a/1943.658.a_web.jpg';
const TEA_IMAGE = 'https://images.metmuseum.org/CRDImages/ad/original/DP107556.jpg';
const TEACUP_IMAGE = 'https://images.metmuseum.org/CRDImages/ad/original/DP23052.jpg';

const PAPER_SOURCE = 'https://www.hist.unibe.ch/e11168/e51695/e1785329/e1785332/GEHBALDBELLINGRADT2025PaperRegimes_ger.pdf';
const TEA_SOURCE = 'https://www.vam.ac.uk/articles/teapots-through-time/';

const paperTimeline = [
  {
    date: 'before 2nd c. BCE',
    title: 'China: paper is invented',
    text: 'Bellingradt and Gehbald place the invention in China and the first production in the early second century BCE.',
    kind: 'source-stated',
    page: 'p. 2',
  },
  {
    date: 'by the 7th c. CE',
    title: 'Korea and Japan',
    text: 'Paper and the art of papermaking had travelled to the Korean kingdom and Japan.',
    kind: 'source-stated',
    page: 'p. 8',
  },
  {
    date: 'around 650 CE',
    title: 'Samarkand and Central Asia',
    text: 'The transfer of papermaking knowledge and technology is placed in the commercial and cultural connections around Samarkand.',
    kind: 'source-stated',
    page: 'p. 8',
  },
  {
    date: '794 CE',
    title: 'Baghdad: first paper mill',
    text: 'The article dates the first paper mill in Baghdad to 794 CE, supplying the Abbasid bureaucracy.',
    kind: 'source-stated',
    page: 'p. 9',
  },
  {
    date: '8th–11th c.',
    title: 'Africa and Europe',
    text: 'Paper reached Africa through merchants in the eighth century; Arab-style paper entered Europe via trade by the eleventh.',
    kind: 'source-stated',
    page: 'p. 9',
  },
  {
    date: 'early 13th c.',
    title: 'Iberia and Italy: a paper age',
    text: 'The authors locate the beginning of a European “paper age” in the Iberian Peninsula and Italy.',
    kind: 'source-stated',
    page: 'p. 9',
  },
  {
    date: 'late 15th–16th c.',
    title: 'The Americas',
    text: 'Paper made of rags arrived with European colonizers; the article distinguishes this from Indigenous amate paper.',
    kind: 'source-stated',
    page: 'pp. 9–10',
  },
];

const teaTimeline = [
  {
    date: '3000+ years ago',
    title: 'Southeast China',
    text: 'The V&A says the tea plant was first discovered and cultivated in southeast China “over 3000 years ago.”',
    kind: 'source-stated',
    page: 'opening',
  },
  {
    date: 'from the 7th c.',
    title: 'Tea bricks cross the Himalayas',
    text: 'Fermented black tea leaves were compressed into bricks and carried to Tibet, Nepal and across the Himalayas.',
    kind: 'source-stated',
    page: 'tea-brick section',
  },
  {
    date: '14th c.',
    title: 'Steeping becomes the norm',
    text: 'The article dates the now-common method of steeping leaves in hot water to the fourteenth century.',
    kind: 'source-stated',
    page: 'opening',
  },
  {
    date: 'first half 17th c.',
    title: 'Europe by sea',
    text: 'Portuguese, Dutch and British traders exported tea from China and Japan by sea; the Dutch and British East India Companies became dominant.',
    kind: 'source-stated',
    page: 'maritime section',
  },
  {
    date: '18th c.',
    title: 'Tea wares and social ritual',
    text: 'European silver, porcelain and Chinoiserie tea wares developed alongside a new social ritual of tea drinking.',
    kind: 'source-stated',
    page: 'design sections',
  },
];

const paperEvidence = [
  {
    label: 'Source-stated',
    title: 'Papermaking began in China',
    text: 'The article states the invention took place in China; the claim is broad, without a precise inventor or find.',
    page: 'p. 7',
  },
  {
    label: 'Source-stated',
    title: 'Samarkand, around 650 — not Talas',
    text: 'The transfer is placed in commercial and cultural connections around Samarkand. The authors call the captive-craftsmen version “outdated.”',
    page: 'p. 8',
    tone: 'contested',
  },
  {
    label: 'Source-stated',
    title: 'Baghdad, 794',
    text: 'The first Baghdad paper mill is dated to 794 CE and linked to the Abbasid bureaucracy.',
    page: 'p. 9',
  },
  {
    label: 'Author’s interpretation',
    title: 'An Islamic Mediterranean infrastructure',
    text: 'The article says the European paper regime was “instigated” by Muslim North Africa’s paper-production infrastructure. The mechanism is not separated into trade, craft mobility or learning.',
    page: 'p. 9',
    tone: 'interpretation',
  },
];

const teaEvidence = [
  {
    label: 'Source-stated',
    title: 'A plant from southeast China',
    text: 'The V&A says the tea plant was first discovered and cultivated there “over 3000 years ago.” The date is broad.',
    page: 'opening',
  },
  {
    label: 'Source-stated',
    title: 'Bricks on the Himalayan routes',
    text: 'Tea bricks were transported to Tibet, Nepal and across the Himalayas; the article names the “tea horse road.”',
    page: 'tea-brick section',
  },
  {
    label: 'Source-stated',
    title: 'Sea export to Europe',
    text: 'Portuguese, Dutch and British traders exported tea by sea in the first half of the seventeenth century. No specific ship or cargo is named.',
    page: 'maritime section',
  },
  {
    label: 'Author’s hedged interpretation',
    title: 'Chinese ewers and English teapots',
    text: 'The pear-shaped English teapot is “thought to have been inspired” by Chinese ewers. The hedge is part of the claim.',
    page: 'design section',
    tone: 'interpretation',
  },
];

function Timeline({
  items,
}: {
  items: readonly { date: string; title: string; text: string; kind: string; page: string }[];
}) {
  return (
    <ol className={styles.timeline}>
      {items.map((item, index) => (
        <li key={`${item.date}-${item.title}`} className={styles.timelineItem}>
          <div className={styles.timelineMarker} aria-hidden="true">
            <span>{String(index + 1).padStart(2, '0')}</span>
          </div>
          <div className={styles.timelineBody}>
            <p className={styles.timelineDate}>{item.date}</p>
            <h4>{item.title}</h4>
            <p>{item.text}</p>
            <p className={styles.timelineMeta}>
              <span>{item.kind}</span> · <span>{item.page}</span>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function EvidenceCard({
  item,
}: {
  item: {
    label: string;
    title: string;
    text: string;
    page: string;
    tone?: string;
  };
}) {
  return (
    <article className={`${styles.evidenceCard} ${item.tone ? styles[item.tone] : ''}`}>
      <p className={styles.evidenceLabel}>{item.label}</p>
      <h4>{item.title}</h4>
      <p>{item.text}</p>
      <p className={styles.evidencePage}>{item.page}</p>
    </article>
  );
}

export function ResearchPage() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroMedia} aria-hidden="true">
          <img src={PAPER_IMAGE} alt="" />
        </div>
        <div className={styles.heroShade} aria-hidden="true" />
        <div className={`container ${styles.heroInner}`}>
          <Link to="/" className={styles.back}>
            <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
            The atlas
          </Link>
          <p className="eyebrow eyebrow--accent">Module 06 · Research</p>
          <h1 className={styles.heroTitle}>
            Research,
            <br />
            <em>before the story.</em>
          </h1>
          <p className={styles.heroLead}>
            Two source-based research themes, published with their evidence and their limits.
            The thirteen cultural-connection candidates behind them remain outside the public graph.
          </p>
          <div className={styles.heroStatus}>
            <span>
              <strong>2</strong> sources opened
            </span>
            <span>
              <strong>13</strong> candidates
            </span>
            <span>
              <strong>0</strong> human-reviewed
            </span>
          </div>
        </div>
      </header>

      <nav className={styles.sectionNav} aria-label="Research themes">
        <div className={`container ${styles.sectionNavInner}`}>
          <span className={styles.navLabel}>Themes</span>
          <a href="#paper">01 · From Mulberry to Rag</a>
          <a href="#tea">02 · Tea, Bricks and Porcelain</a>
          <a href="#research-map">Use the research</a>
          <a href="#method">Method &amp; limits</a>
        </div>
      </nav>

      <main className={`container ${styles.main}`}>
        <section data-reveal className={styles.intro}>
          <p className="eyebrow eyebrow--accent">Research, not a finished atlas</p>
          <h2 className={styles.introTitle}>
            The movement of materials is not the same as a documented route.
          </h2>
          <div className={styles.introGrid}>
            <p>
              These two themes follow paper and tea across regions and centuries. They do not present a
              single line on a map. Each claim is labelled as a source statement, an author’s
              interpretation, or an unresolved question.
            </p>
            <p>
              The public Connections graph still contains only collection facts: holdings, attributions
              and museum-recorded countries. The thirteen research candidates are kept in staging. They
              are not published, not human-reviewed and not drawn as edges.
            </p>
          </div>
        </section>

        <section data-reveal id="research-map" className={styles.researchMap} aria-labelledby="research-map-title">
          <div className={styles.researchMapHead}>
            <p className="eyebrow eyebrow--accent">Use the research</p>
            <h2 id="research-map-title" className={styles.introTitle}>
              Follow a question into the atlas.
            </h2>
            <p>
              Research does not create new graph edges. These links carry the same evidence vocabulary
              into the database, the collection, the graph and the timeline.
            </p>
          </div>
          <div className={styles.researchMapGrid}>
            <Link to="/silk-road">
              <span>Topic</span>
              <strong>Silk Road network</strong>
              <small>Sourced nodes, people and documented links; no reconstructed route.</small>
            </Link>
            <Link to="/database?topic=knowledge">
              <span>Database</span>
              <strong>Knowledge records</strong>
              <small>Paper, printing, astrology and the material book.</small>
            </Link>
            <Link to="/database?topic=tea">
              <span>Database</span>
              <strong>Tea records</strong>
              <small>The four objects currently tagged Tea, with their source limits.</small>
            </Link>
            <Link to="/museum">
              <span>Museum</span>
              <strong>Object collection</strong>
              <small>Only illustrated, licensed records; curated paths are filters, not complete shows.</small>
            </Link>
            <Link to="/connections">
              <span>Connections</span>
              <strong>Collection graph</strong>
              <small>Holding, attribution and recorded-country facts; exchange claims remain under review.</small>
            </Link>
            <Link to="/timeline">
              <span>Timeline</span>
              <strong>Dated evidence</strong>
              <small>Dated records and an explicit band for records without a usable date.</small>
            </Link>
          </div>
        </section>

        <section data-reveal id="paper" className={styles.theme} aria-labelledby="paper-title">
          <div className={styles.themeHead}>
            <p className="eyebrow eyebrow--accent">Theme 01 · Paper</p>
            <h2 id="paper-title" className={styles.themeTitle}>
              From Mulberry to Rag
            </h2>
            <p className={styles.themeSubtitle}>
              Paper, knowledge and the making of a Eurasian medium
            </p>
          </div>

          <figure className={styles.visual}>
            <img
              src={PAPER_IMAGE}
              alt="Illuminated text page from the Great Mongol Shahnama, Iran, 1330–35"
              loading="eager"
            />
            <figcaption>
              <span>Bahram Gur Arrives at the House of a Merchant, text page, 1330–35. Iran, Tabriz.</span>
              <span>Cleveland Museum of Art, 1943.658.a · CC0</span>
            </figcaption>
          </figure>

          <div className={styles.themeGrid}>
            <div>
              <p className={styles.dropCap}>
                Paper began as a material problem: how to make a cheap, flexible surface from plant
                fibres. The answer travelled. Bellingradt and Gehbald follow it from China through
                Central Asia, the Abbasid world and the Mediterranean, and then across the Atlantic.
              </p>
              <p>
                The article is a synthesis. It gives regional attestations and broad causal language,
                not a merchant’s itinerary. That distinction is the theme.
              </p>
            </div>
            <aside className={styles.questionBox} aria-label="Research questions">
              <p className={styles.boxLabel}>Questions</p>
              <ol>
                <li>How did papermaking move from China into Central Asia?</li>
                <li>What changed in the craft when it moved?</li>
                <li>Was transmission carried by trade, religion, migration, or all three?</li>
                <li>Where does the evidence stop?</li>
              </ol>
            </aside>
          </div>

          <div className={styles.actorStrip}>
            <div>
              <p className={styles.boxLabel}>Concepts &amp; objects</p>
              <p>Papermaking; paper; rags and textile waste; the manuscript page as a later paper object.</p>
            </div>
            <div>
              <p className={styles.boxLabel}>Actors</p>
              <p>Merchants, Buddhist monks and migrants — named only as groups by the source. No individual is named, so no individual is invented here.</p>
            </div>
            <div>
              <p className={styles.boxLabel}>Places</p>
              <p>China, the Korean kingdom, Japan, Central Asia/Samarkand, Baghdad, North Africa, Iberia/Italy, the Americas.</p>
            </div>
          </div>

          <div className={styles.subhead}>
            <p className={styles.subheadLabel}>Chronology</p>
            <h3>Seven nodes, not one route</h3>
          </div>
          <Timeline items={paperTimeline} />

          <div className={styles.subhead}>
            <p className={styles.subheadLabel}>Geographic horizons</p>
            <h3>Regions named by the source</h3>
          </div>
          <ul className={styles.horizons} aria-label="Regions in the paper theme">
            {['China', 'Korean kingdom', 'Japan', 'Central Asia', 'West Asia', 'North Africa', 'Europe', 'The Americas'].map((region) => (
              <li key={region}>{region}</li>
            ))}
          </ul>

          <div className={styles.subhead}>
            <p className={styles.subheadLabel}>Evidence</p>
            <h3>What the source supports — and what it does not</h3>
          </div>
          <div className={styles.evidenceGrid}>
            {paperEvidence.map((item) => (
              <EvidenceCard key={item.title} item={item} />
            ))}
          </div>

          <div className={styles.contested}>
            <p className={styles.contestedLabel}>Disputed narrative · 751</p>
            <h3>The Talas captives story is called “outdated.”</h3>
            <p>
              The article says the older version — Arab armies capturing papermaking technology at
              Samarkand — is outdated. It places the transfer in commercial and cultural connections
              around Samarkand from about 650 CE. No Talas relation is published here.
            </p>
            <p className={styles.contestedSource}>Bellingradt/Gehbald, p. 8</p>
          </div>

          <div className={styles.themeGrid}>
            <div className={styles.limits}>
              <p className={styles.boxLabel}>What the source does not give</p>
              <ul>
                <li>No named merchant, cargo, workshop or route.</li>
                <li>No single China→Samarkand→Baghdad→Europe itinerary.</li>
                <li>No proof that papermaking was manufactured everywhere paper was used.</li>
                <li>No independent corroboration in this research phase.</li>
              </ul>
            </div>
            <details className={styles.sourceDetails}>
              <summary>Source &amp; citation <span>Open</span></summary>
              <p>
                Daniel Bellingradt and Agnes Gehbald, “Paper Regimes of the Publishing World: A Bird’s
                Eye View on the Materiality of Global Book History,” <em>Globalgeschichte / Global
                History</em> 3, no. 2 (2025): 1–28.
              </p>
              <p>
                DOI 10.13173/GG.3.2.001 · CC BY-SA 4.0 · pp. 8–10 read in full.
              </p>
              <a href={PAPER_SOURCE} target="_blank" rel="noreferrer">
                Open the article <ExternalLink size={13} strokeWidth={1.6} aria-hidden="true" />
              </a>
            </details>
          </div>
        </section>

        <section data-reveal id="tea" className={styles.theme} aria-labelledby="tea-title">
          <div className={styles.themeHead}>
            <p className="eyebrow eyebrow--accent">Theme 02 · Tea</p>
            <h2 id="tea-title" className={styles.themeTitle}>
              Tea, Bricks and Porcelain
            </h2>
            <p className={styles.themeSubtitle}>A drink that travelled</p>
          </div>

          <div className={styles.teaVisualGrid}>
            <figure className={`${styles.visual} ${styles.visualTall}`}>
              <img
                src={TEA_IMAGE}
                alt="Silver tea caddy, England, 1762–63"
                loading="eager"
              />
              <figcaption>
                <span>Tea Caddy, 1762–63. England.</span>
                <span>The Metropolitan Museum of Art, 59.30a, b · CC0</span>
              </figcaption>
            </figure>
            <figure className={styles.visual}>
              <img
                src={TEACUP_IMAGE}
                alt="Porcelain teacup, United States, about 1876–80"
                loading="eager"
              />
              <figcaption>
                <span>Teacup, ca. 1876–80. United States.</span>
                <span>The Metropolitan Museum of Art, 2025.794.11 · CC0</span>
              </figcaption>
            </figure>
          </div>

          <div className={styles.themeGrid}>
            <div>
              <p className={styles.dropCap}>
                Tea is a plant, a processed leaf, a brick, a commodity and a social ritual. The V&A
                follows all of them: cultivation in southeast China, the overland brick trade to the
                Himalayas, the seventeenth-century sea trade to Europe and the design of the teapot.
              </p>
              <p>
                The essay is a curatorial overview. It gives broad movement claims but no ship, cargo
                or object provenance. The hedge in its design claim is part of the evidence.
              </p>
            </div>
            <aside className={styles.questionBox} aria-label="Research questions">
              <p className={styles.boxLabel}>Questions</p>
              <ol>
                <li>Where does the V&amp;A place tea’s domestication?</li>
                <li>How did tea bricks cross the Himalayas?</li>
                <li>When did maritime export to Europe begin?</li>
                <li>Which design claims are stated, and which are hedged?</li>
              </ol>
            </aside>
          </div>

          <div className={styles.actorStrip}>
            <div>
              <p className={styles.boxLabel}>Concepts &amp; objects</p>
              <p>Tea plant; tea bricks; tea as a commodity; Chinese ewer; English pear-shaped teapot; porcelain cup.</p>
            </div>
            <div>
              <p className={styles.boxLabel}>Actors</p>
              <p>Portuguese, Dutch and British traders; the Dutch and British East India Companies. The article names no individual merchant or captain.</p>
            </div>
            <div>
              <p className={styles.boxLabel}>Places</p>
              <p>Southeast China, Tibet, Nepal, the Himalayan routes, China/Japan, and Europe.</p>
            </div>
          </div>

          <div className={styles.subhead}>
            <p className={styles.subheadLabel}>Chronology</p>
            <h3>Plant, brick, cup, commodity</h3>
          </div>
          <Timeline items={teaTimeline} />

          <div className={styles.subhead}>
            <p className={styles.subheadLabel}>Geographic horizons</p>
            <h3>Three different journeys</h3>
          </div>
          <ul className={styles.horizons} aria-label="Regions in the tea theme">
            {['Southeast China', 'Tibet', 'Nepal', 'Himalayas', 'China / Japan', 'Europe'].map((region) => (
              <li key={region}>{region}</li>
            ))}
          </ul>

          <div className={styles.subhead}>
            <p className={styles.subheadLabel}>Evidence</p>
            <h3>Four claims, four limits</h3>
          </div>
          <div className={styles.evidenceGrid}>
            {teaEvidence.map((item) => (
              <EvidenceCard key={item.title} item={item} />
            ))}
          </div>

          <div className={styles.themeGrid}>
            <div className={styles.limits}>
              <p className={styles.boxLabel}>What the source does not give</p>
              <ul>
                <li>No specific object’s trade route or provenance.</li>
                <li>No named ship, cargo, invoice or merchant.</li>
                <li>No single origin date or single diffusion route.</li>
                <li>No second independent source in this phase.</li>
              </ul>
            </div>
            <details className={styles.sourceDetails}>
              <summary>Source &amp; citation <span>Open</span></summary>
              <p>
                Victoria and Albert Museum, “Teapot design through time,” V&amp;A Stories, last updated
                3 November 2025.
              </p>
              <p>Curatorial essay, no byline or bibliography · images individually credited.</p>
              <a href={TEA_SOURCE} target="_blank" rel="noreferrer">
                Open the article <ExternalLink size={13} strokeWidth={1.6} aria-hidden="true" />
              </a>
            </details>
          </div>
        </section>

        <section data-reveal id="method" className={styles.method} aria-labelledby="method-title">
          <p className="eyebrow eyebrow--accent">Method &amp; limits</p>
          <h2 id="method-title" className={styles.methodTitle}>
            What this page is — and is not
          </h2>
          <div className={styles.methodGrid}>
            <div>
              <p>
                This is a research display built from two opened sources. It is not a completed global
                history, and the themes are not exhibitions of reviewed records.
              </p>
              <p>
                The 13 candidate relations are kept in staging. A review found four clean keeps, six that
                need revision and three to hold. None has been published, independently corroborated or
                human-reviewed.
              </p>
              <p>
                The Connections graph therefore continues to show collection facts only. An Exchange
                network would be empty until a candidate passes review.
              </p>
            </div>
            <dl className={styles.methodStats}>
              <div>
                <dt>Sources opened</dt>
                <dd>2</dd>
              </div>
              <div>
                <dt>Candidate relations</dt>
                <dd>13</dd>
              </div>
              <div>
                <dt>Human-reviewed</dt>
                <dd>0</dd>
              </div>
              <div>
                <dt>In the public graph</dt>
                <dd>0</dd>
              </div>
            </dl>
          </div>
          <div className={styles.methodActions}>
            <Link to="/connections" className={styles.primaryAction}>
              See what the public graph contains
              <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
            </Link>
            <p>
              Collection facts and cultural-exchange candidates are different kinds of claim. The atlas
              must keep them visibly separate.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
