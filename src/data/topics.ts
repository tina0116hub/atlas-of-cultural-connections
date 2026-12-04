/** Editorial taxonomy shared by Explore, Database and Connections. */

export interface TopicDefinition {
  readonly slug: string;
  readonly title: string;
  readonly zh: string;
  readonly blurb: string;
}

export const TOPICS: readonly TopicDefinition[] = [
  { slug: 'silk-road', title: 'The Silk Road', zh: '丝绸之路', blurb: 'Caravans, oases and overland exchange across Eurasia.' },
  { slug: 'tea', title: 'The Journey of Tea', zh: '茶的旅程', blurb: 'Leaf, vessel and habit, held deliberately small.' },
  { slug: 'knowledge', title: 'The Spread of Knowledge', zh: '知识的传播', blurb: 'Astronomy, medicine, paper and the translation of learning.' },
  { slug: 'maritime', title: 'Maritime Connections', zh: '海上连接', blurb: 'Ports, ships and the sea routes that carried objects.' },
  { slug: 'art', title: 'Art Across Borders', zh: '跨越边界的艺术', blurb: 'Textiles, lacquer and images that travelled and were remade.' },
  { slug: 'religions', title: 'Religions in Motion', zh: '流动的宗教', blurb: 'Buddhist, Christian, Islamic and other traditions, kept distinct.' },
  { slug: 'people', title: 'People on the Move', zh: '迁徙中的人', blurb: 'Travellers, merchants, pilgrims and translators.' },
  { slug: 'words', title: 'The Movement of Words', zh: '文字的流动', blurb: 'Scripts, books and the material life of translation.' },
];

export const REGIONS: readonly { readonly slug: string; readonly name: string }[] = [
  { slug: 'east-asia', name: 'East Asia' },
  { slug: 'central-asia', name: 'Central Asia' },
  { slug: 'south-asia', name: 'South Asia' },
  { slug: 'southeast-asia', name: 'Southeast Asia' },
  { slug: 'west-asia', name: 'West Asia' },
  { slug: 'north-africa', name: 'North Africa' },
  { slug: 'sub-saharan-africa', name: 'Sub-Saharan Africa' },
  { slug: 'europe', name: 'Europe' },
  { slug: 'mediterranean', name: 'Mediterranean' },
  { slug: 'north-america', name: 'North America' },
  { slug: 'central-america', name: 'Central America' },
  { slug: 'south-america', name: 'South America' },
  { slug: 'oceania', name: 'Oceania' },
];

export function topicTitle(slug: string): string {
  return TOPICS.find((topic) => topic.slug === slug)?.title ?? slug;
}

export function regionName(slug: string): string {
  return REGIONS.find((region) => region.slug === slug)?.name ?? slug;
}
