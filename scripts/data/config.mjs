/**
 * Phase 03 collection configuration.
 *
 * Every region and topic the harvest is balanced against. Countries are the
 * names the Met's `geoLocation` filter accepts; the mapping from a country to a
 * region is editorial, and the pipeline records it in `keywords` as
 * `region:<slug>` rather than pretending the museum supplies a region field.
 */

export const TOPICS = [
  {
    slug: 'silk-road',
    title: 'The Silk Road',
    zh: '丝绸之路',
    blurb: 'Caravans, oases and the overland exchange between East, Central and West Asia.',
    queries: ['silk', 'sogdian', 'central asia'],
  },
  {
    slug: 'tea',
    title: 'The Journey of Tea',
    zh: '茶的旅程',
    blurb: 'Leaf, vessel and habit: a deliberately small pilot inside the wider network.',
    queries: ['tea'],
  },
  {
    slug: 'knowledge',
    title: 'The Spread of Knowledge',
    zh: '知识的传播',
    blurb: 'Astronomy, medicine, paper, printing and the translation of learning.',
    queries: ['astrolabe', 'manuscript', 'medicine', 'printing'],
  },
  {
    slug: 'maritime',
    title: 'Maritime Connections',
    zh: '海上连接',
    blurb: 'Ports, ships and the sea routes that carried objects and people.',
    queries: ['ship', 'port', 'trade', 'ceramic'],
  },
  {
    slug: 'art',
    title: 'Art Across Borders',
    zh: '跨越边界的艺术',
    blurb: 'Textiles, lacquer, carpets and images that travelled and were remade.',
    queries: ['export porcelain', 'carpet', 'lacquer', 'textile'],
  },
  {
    slug: 'religions',
    title: 'Religions in Motion',
    zh: '流动的宗教',
    blurb: 'Buddhist, Christian, Islamic and other traditions, kept distinct.',
    queries: ['buddha', 'quran', 'icon', 'ritual'],
  },
  {
    slug: 'people',
    title: 'People on the Move',
    zh: '迁徙中的人',
    blurb: 'Travellers, merchants, pilgrims, translators and the objects they left.',
    queries: ['portrait', 'pilgrim', 'traveler', 'merchant'],
  },
  {
    slug: 'words',
    title: 'The Movement of Words',
    zh: '文字的流动',
    blurb: 'Scripts, books, calligraphy and the material life of translation.',
    queries: ['calligraphy', 'book', 'folio'],
  },
];

export const REGIONS = [
  { slug: 'east-asia', name: 'East Asia', countries: ['China', 'Japan', 'Korea'] },
  { slug: 'central-asia', name: 'Central Asia', countries: ['Uzbekistan', 'Turkmenistan', 'Tajikistan'] },
  { slug: 'south-asia', name: 'South Asia', countries: ['India', 'Pakistan', 'Nepal'] },
  { slug: 'southeast-asia', name: 'Southeast Asia', countries: ['Indonesia', 'Thailand', 'Vietnam'] },
  { slug: 'west-asia', name: 'West Asia', countries: ['Iran', 'Iraq', 'Turkey', 'Yemen'] },
  { slug: 'north-africa', name: 'North Africa', countries: ['Egypt', 'Morocco', 'Tunisia'] },
  { slug: 'sub-saharan-africa', name: 'Sub-Saharan Africa', countries: ['Nigeria', 'Ghana', 'Mali'] },
  { slug: 'europe', name: 'Europe', countries: ['Italy', 'France', 'Germany', 'Spain', 'England'] },
  { slug: 'north-america', name: 'North America', countries: ['United States', 'Canada'] },
  { slug: 'central-america', name: 'Central America', countries: ['Mexico', 'Guatemala'] },
  { slug: 'south-america', name: 'South America', countries: ['Peru', 'Colombia'] },
  { slug: 'oceania', name: 'Oceania', countries: ['Papua New Guinea', 'Australia', 'New Zealand'] },
];

/** Country name as returned by the Met -> region slug. */
export const COUNTRY_TO_REGION = Object.fromEntries(
  REGIONS.flatMap((region) => region.countries.map((country) => [country.toLowerCase(), region.slug])),
);

/** Keywords that tag an object with a topic. Deliberately conservative. */
export const TOPIC_KEYWORDS = {
  'silk-road': ['silk', 'sogdian', 'silk road', 'caravan', 'central asia'],
  tea: ['tea', 'teapot', 'teacup', 'tea bowl'],
  knowledge: ['astrolabe', 'astronomy', 'medicine', 'medical', 'geometry', 'paper', 'printing', 'manuscript', 'codex'],
  maritime: ['ship', 'port', 'trade', 'ceramic', 'porcelain', 'maritime', 'harbour', 'harbor'],
  art: ['textile', 'carpet', 'lacquer', 'painting', 'porcelain', 'export', 'tapestry', 'silk'],
  religions: ['buddha', 'buddhist', 'quran', 'qur\u2019an', 'icon', 'ritual', 'mosque', 'temple', 'christian', 'islamic', 'jewish', 'hindu'],
  people: ['portrait', 'pilgrim', 'travel', 'merchant', 'ambassador', 'envoy'],
  words: ['calligraphy', 'book', 'folio', 'manuscript', 'codex', 'inscription', 'script'],
};

/** Objects we never want: no image, no date, no place/context. */
export const MIN_OBJECTS = 100;
export const MAX_OBJECTS = 184;
export const PER_REGION = 6;
export const PER_TOPIC = 3;
