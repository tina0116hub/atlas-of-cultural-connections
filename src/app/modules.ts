export type ModuleId = 'explore' | 'database' | 'connections' | 'museum' | 'timeline' | 'research';

export interface AtlasModule {
  readonly id: ModuleId;
  readonly path: string;
  readonly kicker: string;
  readonly title: string;
  readonly lead: string;
  readonly status: string;
  readonly body: string;
  readonly capabilities: readonly { readonly title: string; readonly text: string }[];
  readonly note: string;
}

/**
 * The six modules that share the atlas language.
 *
 * The connection graph is implemented (see `/connections`); these pages state
 * honestly what each module will do and what already exists, rather than
 * pretending to be finished products.
 */
export const MODULES: Readonly<Record<ModuleId, AtlasModule>> = {
  explore: {
    id: 'explore',
    path: '/explore',
    kicker: 'Module 01',
    title: 'Explore',
    lead: 'Enter the atlas through a person, a place, a period or a question.',
    status: 'In preparation',
    body: 'Explore is the front door to the knowledge network. It will combine faceted browsing with entity pages: every person, place, object, event, work and concept carries its own description, sources, licence and every connection it takes part in. Filters will stay in the URL so a view can be cited and shared.',
    capabilities: [
      {
        title: 'Faceted browsing',
        text: 'Filter by entity kind, century, region and connection type without losing the thread.',
      },
      {
        title: 'Entity pages',
        text: 'One page per record, with provenance, licence and the evidence grade of every relation.',
      },
      {
        title: 'Shared views',
        text: 'Every search and filter state becomes a citable link, not a transient session.',
      },
    ],
    note: 'Until records pass editorial review, the graph demo is the only explorable dataset on the site.',
  },
  database: {
    id: 'database',
    path: '/database',
    kicker: 'Module 02',
    title: 'Database',
    lead: 'The record behind the atlas: schema, sources, versions and downloads.',
    status: 'Schema published · records pending',
    body: 'The database is a versioned JSON layer, validated before publication and readable without this website. This page will expose the schema field by field, the source register behind each statement, and every released version of the dataset with its checksums and licence.',
    capabilities: [
      {
        title: 'Record browser',
        text: 'Inspect any pilot record with its full provenance trail.',
      },
      {
        title: 'Schema reference',
        text: 'Every field, controlled vocabulary and validation rule, linked to the validator code.',
      },
      {
        title: 'Versioned releases',
        text: 'Download a release with its counts, schema version, generation date and licence.',
      },
    ],
    note: 'The live counts above come from the manifest: a machine-checked museum-derived pilot, with human review pending.',
  },
  connections: {
    id: 'connections',
    path: '/connections',
    kicker: 'Module 03',
    title: 'Connections',
    lead: 'The network of documented relationships between cultures.',
    status: 'Interactive prototype',
    body: 'Connections is the module you can use today. It renders an evidence-graded graph: every edge carries a relation type and a grade, and the demo lets you filter, expand and inspect without ever implying that illustrative data is verified history.',
    capabilities: [
      {
        title: 'Evidence on the edge',
        text: 'Solid, dashed and dotted lines distinguish verified, disputed and inferred connections.',
      },
      {
        title: 'Progressive expansion',
        text: 'Start from a small set of nodes and grow the neighbourhood only where you are looking.',
      },
      {
        title: 'Text alternative',
        text: 'A list view gives the same connections to keyboard and screen-reader users.',
      },
    ],
    note: 'The graph currently runs on a clearly labelled illustrative dataset.',
  },
  museum: {
    id: 'museum',
    path: '/museum',
    kicker: 'Module 04',
    title: 'Museum',
    lead: 'Exhibitions that build an argument from objects, documents and places.',
    status: 'In preparation',
    body: 'The museum layer turns records into curated narratives: a route through objects that moved, the people who carried them and the places they changed. Each object will display the rights statement and credit line recorded at its source — an open text description never implies an open image.',
    capabilities: [
      {
        title: 'Curated exhibitions',
        text: 'Ordered sections with a thesis, not an undifferentiated gallery.',
      },
      {
        title: 'Object captions with rights',
        text: 'Every image carries its own licence, credit and source record.',
      },
      {
        title: 'Guided routes',
        text: 'Walk an itinerary across the map, the timeline and the graph at once.',
      },
    ],
    note: 'No exhibition is published yet; the first one will draw only on reviewed records.',
  },
  timeline: {
    id: 'timeline',
    path: '/timeline',
    kicker: 'Module 05',
    title: 'Timeline',
    lead: 'Four thousand years of contact, read as overlapping lives and journeys.',
    status: 'In preparation',
    body: 'The timeline will show periods, journeys and works on a shared scale, with precision and uncertainty made visible. A year-precision record is never drawn as a single day, and undated records are kept in an explicit unknown band instead of being dropped.',
    capabilities: [
      {
        title: 'Layered periods',
        text: 'Compare political, artistic and scientific periods without collapsing them into one line.',
      },
      {
        title: 'Honest precision',
        text: 'Approximate and disputed dates look different from exact ones.',
      },
      {
        title: 'Linked views',
        text: 'Brush a period and carry the selection into the graph and the map.',
      },
    ],
    note: 'The timeline is in preparation. The pilot supplies dated records, but human review is still pending.',
  },
  research: {
    id: 'research',
    path: '/research',
    kicker: 'Module 06',
    title: 'Research',
    lead: 'Two source-based research themes, with evidence and limits attached.',
    status: 'Research pilot · 2 sources · 13 candidates',
    body: 'The atlas is built to be checked. The research module will publish the methodology, the source register, the evidence grading rules and every dataset release, together with citation guidance that includes the version and retrieval date a reader needs to reproduce a claim.',
    capabilities: [
      {
        title: 'Method',
        text: 'Scope, entity matching, relation judgement and the grading decision procedure.',
      },
      {
        title: 'Source register',
        text: 'Provider, record, retrieval date, licence and attribution for every external record.',
      },
      {
        title: 'Citation and download',
        text: 'A stable citation format and versioned JSON for reuse outside the site.',
      },
    ],
    note: 'Method and source policy are written and enforced by the validator; the public data pages now run on the machine-checked pilot.',
  },
};
