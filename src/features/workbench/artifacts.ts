import { dataUrl, keywordTag } from '../../data/loadDataset';
import type { AtlasEntity, AtlasRelation, LocalizedText, MediaReference } from '../../types';
import { CULTURE_ZH } from './cultureLabels';
import { CULTURE_GROUP_ZH } from './cultureGroups';
import { CULTURE_DISPLAY_ZH } from './cultureDisplayOverrides';

export type ArtifactRelationKind =
  | 'SAME_CIVILIZATION'
  | 'SAME_MUSEUM'
  | 'SAME_OBJECT_TYPE';

export interface RelationDefinition {
  readonly labelZh: string;
  readonly labelEn: string;
  readonly descriptionZh: string;
  readonly color: string;
  readonly lineStyle: 'solid' | 'dashed' | 'dotted';
}

export const RELATION_DEFINITIONS: Readonly<Record<ArtifactRelationKind, RelationDefinition>> = {
  SAME_CIVILIZATION: {
    labelZh: '同一文化来源',
    labelEn: 'Same cultural source',
    descriptionZh: '两条馆藏记录的文化来源相同；不代表历史传播或影响。',
    color: '#d3ad6a',
    lineStyle: 'solid',
  },
  SAME_MUSEUM: {
    labelZh: '同一博物馆',
    labelEn: 'Same museum',
    descriptionZh: '两件文物由同一机构收藏；仅表示当前收藏关系。',
    color: '#8fa8b4',
    lineStyle: 'dashed',
  },
  SAME_OBJECT_TYPE: {
    labelZh: '同一器物类型',
    labelEn: 'Same object type',
    descriptionZh: '依据馆藏名称的编辑分类；用于比较，不表示传播。',
    color: '#63b6a7',
    lineStyle: 'solid',
  },
};

export type ObjectTypeKey =
  | 'vessel'
  | 'clothing'
  | 'textile'
  | 'jewellery'
  | 'sculpture'
  | 'painting'
  | 'print'
  | 'manuscript'
  | 'arms'
  | 'instrument'
  | 'architecture'
  | 'furniture'
  | 'seal'
  | 'cosmetic'
  | 'other';

export interface TypeLabel {
  readonly zh: string;
  readonly en: string;
}

export const OBJECT_TYPE_LABELS: Readonly<Record<ObjectTypeKey, TypeLabel>> = {
  vessel: { zh: '饮食器与容器', en: 'Vessels & containers' },
  clothing: { zh: '服饰', en: 'Clothing' },
  textile: { zh: '织物与地毯', en: 'Textiles & carpets' },
  jewellery: { zh: '首饰与人体装饰', en: 'Jewellery & adornment' },
  sculpture: { zh: '雕塑与造像', en: 'Sculpture & figures' },
  painting: { zh: '绘画', en: 'Paintings' },
  print: { zh: '版画与摄影', en: 'Prints & photographs' },
  manuscript: { zh: '手稿与书籍', en: 'Manuscripts & books' },
  arms: { zh: '兵器与甲胄', en: 'Arms & armour' },
  instrument: { zh: '乐器与响器', en: 'Instruments & bells' },
  architecture: { zh: '建筑构件', en: 'Architectural elements' },
  furniture: { zh: '家具与陈设', en: 'Furniture & furnishings' },
  seal: { zh: '印章与钱币', en: 'Seals & coins' },
  cosmetic: { zh: '文具与妆具', en: 'Stationery & cosmetics' },
  other: { zh: '其他器物', en: 'Other objects' },
};

export type FunctionKey =
  | 'nourishment'
  | 'adornment'
  | 'belief'
  | 'knowledge'
  | 'architecture'
  | 'warfare'
  | 'music'
  | 'display'
  | 'exchange'
  | 'daily'
  | 'other';

export const FUNCTION_LABELS: Readonly<Record<FunctionKey, TypeLabel>> = {
  nourishment: { zh: '饮食与储藏', en: 'Food & storage' },
  adornment: { zh: '人体装饰', en: 'Adornment' },
  belief: { zh: '信仰与礼仪', en: 'Belief & ritual' },
  knowledge: { zh: '知识与图像', en: 'Knowledge & images' },
  architecture: { zh: '建筑与环境', en: 'Architecture' },
  warfare: { zh: '武备', en: 'Warfare' },
  music: { zh: '音乐与仪式', en: 'Music & ritual' },
  display: { zh: '陈设与收纳', en: 'Display & storage' },
  exchange: { zh: '权力与交换', en: 'Power & exchange' },
  daily: { zh: '日常生活', en: 'Daily life' },
  other: { zh: '其他', en: 'Other' },
};

export const TOPIC_LABELS: Readonly<Record<string, TypeLabel>> = {
  art: { zh: '艺术', en: 'Art' },
  knowledge: { zh: '知识', en: 'Knowledge' },
  maritime: { zh: '海洋', en: 'Maritime' },
  people: { zh: '人物', en: 'People' },
  religions: { zh: '宗教', en: 'Religions' },
  'silk-road': { zh: '丝绸之路', en: 'Silk Road' },
  tea: { zh: '茶', en: 'Tea' },
  words: { zh: '文字', en: 'Words' },
};

const CORE_REGIONS: Readonly<Record<string, TypeLabel>> = {
  'east-asia': { zh: '东亚', en: 'East Asia' },
  'south-asia': { zh: '南亚', en: 'South Asia' },
  islamic: { zh: '伊斯兰文化区', en: 'Islamic cultural region' },
  'europe-classical-medieval': { zh: '欧洲古典与中世纪', en: 'Classical & medieval Europe' },
  africa: { zh: '非洲', en: 'Africa' },
  americas: { zh: '美洲原住民文化区', en: 'Indigenous Americas' },
};

const CIVILIZATION_LABELS: Readonly<Record<string, TypeLabel>> = {
  china: { zh: '中国', en: 'China' },
  india: { zh: '印度', en: 'India' },
  iran: { zh: '伊朗', en: 'Iran' },
  japan: { zh: '日本', en: 'Japan' },
  korea: { zh: '朝鲜半岛', en: 'Korea' },
  egypt: { zh: '埃及', en: 'Egypt' },
  peru: { zh: '秘鲁', en: 'Peru' },
  tibet: { zh: '西藏', en: 'Tibet' },
  turkey: { zh: '土耳其', en: 'Turkey' },
  uzbekistan: { zh: '乌兹别克斯坦', en: 'Uzbekistan' },
  syria: { zh: '叙利亚', en: 'Syria' },
  iraq: { zh: '伊拉克', en: 'Iraq' },
  greece: { zh: '希腊', en: 'Greece' },
  rome: { zh: '罗马', en: 'Rome' },
  byzantium: { zh: '拜占庭', en: 'Byzantium' },
  france: { zh: '法国', en: 'France' },
  italy: { zh: '意大利', en: 'Italy' },
  spain: { zh: '西班牙', en: 'Spain' },
  portugal: { zh: '葡萄牙', en: 'Portugal' },
  belgium: { zh: '比利时', en: 'Belgium' },
  switzerland: { zh: '瑞士', en: 'Switzerland' },
  austria: { zh: '奥地利', en: 'Austria' },
  poland: { zh: '波兰', en: 'Poland' },
  russia: { zh: '俄罗斯', en: 'Russia' },
  england: { zh: '英国', en: 'England' },
  netherlands: { zh: '荷兰', en: 'Netherlands' },
  germany: { zh: '德国', en: 'Germany' },
  usa: { zh: '美国', en: 'United States' },
  mexico: { zh: '墨西哥', en: 'Mexico' },
  thailand: { zh: '泰国', en: 'Thailand' },
  cambodia: { zh: '柬埔寨', en: 'Cambodia' },
  indonesia: { zh: '印度尼西亚', en: 'Indonesia' },
  nepal: { zh: '尼泊尔', en: 'Nepal' },
  pakistan: { zh: '巴基斯坦', en: 'Pakistan' },
  afghanistan: { zh: '阿富汗', en: 'Afghanistan' },
  'central-asia': { zh: '中亚', en: 'Central Asia' },
  ecuador: { zh: '厄瓜多尔', en: 'Ecuador' },
  guatemala: { zh: '危地马拉', en: 'Guatemala' },
  australia: { zh: '澳大利亚', en: 'Australia' },
  nigeria: { zh: '尼日利亚', en: 'Nigeria' },
  'papua-new-guinea': { zh: '巴布亚新几内亚', en: 'Papua New Guinea' },
  yemen: { zh: '也门', en: 'Yemen' },
  'silk-road': { zh: '丝绸之路', en: 'Silk Road' },
  islamic: { zh: '伊斯兰世界', en: 'Islamic world' },
  ottoman: { zh: '奥斯曼', en: 'Ottoman' },
  unknown: { zh: '未标注', en: 'Unspecified' },
  ...CORE_REGIONS,
};

const MUSEUM_LABELS: Readonly<Record<string, TypeLabel>> = {
  'org:metropolitan-museum-of-art': { zh: '大都会艺术博物馆', en: 'The Metropolitan Museum of Art' },
  'org:cleveland-museum-of-art': { zh: '克利夫兰艺术博物馆', en: 'Cleveland Museum of Art' },
  'org:art-institute-of-chicago': { zh: '芝加哥艺术博物馆', en: 'Art Institute of Chicago' },
};

/** The node rim encodes the public holding institution, with a visible legend. */
export const MUSEUM_COLORS: Readonly<Record<string, string>> = {
  'org:metropolitan-museum-of-art': '#d0a04d',
  'org:cleveland-museum-of-art': '#78aab4',
  'org:art-institute-of-chicago': '#c79b88',
};

export function museumColor(museumId: string | null | undefined): string {
  return MUSEUM_COLORS[museumId ?? ''] ?? '#6f7f80';
}

export interface Artifact {
  readonly id: string;
  readonly name: string;
  readonly titleZh: string;
  readonly titleZhSource: string;
  readonly nameTranslations: LocalizedText;
  readonly entityType: 'OBJECT' | 'WORK';
  readonly entity: AtlasEntity;
  readonly thumb: string;
  readonly image: string | null;
  readonly museumId: string | null;
  readonly museum: TypeLabel;
  readonly civilizationKey: string;
  readonly civilizationRaw: string | null;
  readonly cultureGroup: string;
  readonly cultureDisplayZh: string;
  readonly civilization: TypeLabel;
  readonly country: string | null;
  readonly countryZh: string | null;
  readonly objectType: ObjectTypeKey;
  readonly objectTypeLabel: TypeLabel;
  readonly sourceClassification: string | null;
  readonly functionKey: FunctionKey;
  readonly functionLabel: TypeLabel;
  readonly themes: readonly string[];
  readonly themeLabels: readonly TypeLabel[];
  readonly dateLabel: string | null;
  readonly startYear: number | null;
  readonly material: string | null;
  readonly accession: string | null;
  readonly sourceUrl: string | null;
  readonly sourceLabel: string;
  readonly officialDescription: string | null;
  readonly sourceCulture: string | null;
  readonly sourceGeography: string | null;
  readonly classificationSource: string | null;
  readonly quality: boolean;
}

export interface ArtifactRelation {
  readonly id: string;
  readonly source: string;
  readonly target: string;
  readonly kind: ArtifactRelationKind;
  readonly basis: string;
  readonly basisEn: string;
  readonly value: string;
  readonly groupSize: number;
  readonly crossCivilization: boolean;
}

export interface ArtifactGraph {
  readonly artifacts: readonly Artifact[];
  readonly relations: readonly ArtifactRelation[];
  readonly byId: ReadonlyMap<string, Artifact>;
  readonly relationsByArtifact: ReadonlyMap<string, readonly ArtifactRelation[]>;
  readonly stats: {
    readonly artifacts: number;
    readonly relations: number;
    readonly museums: number;
    readonly civilizations: number;
    readonly byKind: Readonly<Record<ArtifactRelationKind, number>>;
  };
}

export function imageSlug(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-|-$/g, '');
}

const PLACEHOLDER_THUMB =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#17252a"/><circle cx="48" cy="48" r="29" fill="none" stroke="#9d8a68" stroke-width="1.4"/><path d="M28 58l12-14 9 10 7-8 12 12v8H28z" fill="#9d8a68" opacity=".8"/><circle cx="57" cy="33" r="5" fill="#c6a165"/></svg>',
  );

const TYPE_RULES: readonly [ObjectTypeKey, RegExp][] = [
  ['manuscript', /\b(manuscript|qur.?an|book|album|scroll|codex|leaf from|folio|gospel|sutra|treatise)\b/i],
  ['print', /\b(print|photograph|photo|engraving|etching|lithograph|woodblock)\b/i],
  ['painting', /\b(painting|portrait|landscape|view of|scene|miniature|watercolour|watercolor|drawing)\b/i],
  ['jewellery', /\b(earring|earrings|necklace|bracelet|ring|brooch|pendant|jewelry|jewellery|armlet|diadem|tiara|hair ornament|tore)\b/i],
  ['clothing', /\b(robe|coat|dress|ensemble|jacket|waistcoat|skirt|shawl|veil|cap|hat|shoe|boot|glove|apron|sash|tunic|costume|collar|belt|girdle)\b/i],
  ['textile', /\b(textile|carpet|rug|tapestry|fabric|silk panel|cover|quilt|embroidery)\b/i],
  ['vessel', /\b(plate|dish|bowl|cup|vase|jar|bottle|ewer|pitcher|teapot|pot|basin|urn|beaker|goblet|tazza|vessel|container|flask|kettle|stem ?cup)\b/i],
  ['arms', /\b(armor|armour|shield|sword|dagger|knife|helmet|halberd|spear|bow|quiver|saddle|shaffron|horse's head defense|crossbow|mail)\b/i],
  ['instrument', /\b(bell|drum|flute|lyre|harp|lute|instrument|chime|gong|astrolabe|compass|globe|sundial|clock|measuring)\b/i],
  ['sculpture', /\b(buddha|bodhisattva|figure|statue|sculpture|head|bust|relief|stele|mask|amulet|idol|deity|apsara|guardian|lion|dragon|angel)\b/i],
  ['architecture', /\b(architectural|pillar|bracket|railing|gateway|gate|tile|brick|column|capital|door|window|frieze)\b/i],
  ['furniture', /\b(box|chest|cabinet|table|chair|stool|screen|lamp|candlestand|candlestick|mirror|stand|shelf|case)\b/i],
  ['seal', /\b(seal|coin|medal|token|weight)\b/i],
  ['cosmetic', /\b(paint box|cosmetic|palette|comb|fan|stationery|ink)\b/i],
];

const FUNCTION_BY_TYPE: Readonly<Record<ObjectTypeKey, FunctionKey>> = {
  vessel: 'nourishment',
  clothing: 'adornment',
  textile: 'adornment',
  jewellery: 'adornment',
  sculpture: 'belief',
  painting: 'knowledge',
  print: 'knowledge',
  manuscript: 'knowledge',
  arms: 'warfare',
  instrument: 'music',
  architecture: 'architecture',
  furniture: 'display',
  seal: 'exchange',
  cosmetic: 'daily',
  other: 'other',
};

const CIVILIZATION_ALIASES: Readonly<Record<string, string>> = {
  chinese: 'china',
  china: 'china',
  indian: 'india',
  india: 'india',
  iranian: 'iran',
  iran: 'iran',
  persian: 'iran',
  japanese: 'japan',
  japan: 'japan',
  korean: 'korea',
  korea: 'korea',
  egyptian: 'egypt',
  egypt: 'egypt',
  peruvian: 'peru',
  peru: 'peru',
  ecuadoran: 'ecuador',
  ecuador: 'ecuador',
  guatemalan: 'guatemala',
  guatemala: 'guatemala',
  australian: 'australia',
  australia: 'australia',
  nigerian: 'nigeria',
  nigeria: 'nigeria',
  'papua new guinean': 'papua-new-guinea',
  yemeni: 'yemen',
  yemen: 'yemen',
  tibetan: 'tibet',
  tibet: 'tibet',
  turkish: 'turkey',
  turkey: 'turkey',
  uzbek: 'uzbekistan',
  uzbekistan: 'uzbekistan',
  syrian: 'syria',
  syria: 'syria',
  iraqi: 'iraq',
  iraq: 'iraq',
  greek: 'greece',
  greece: 'greece',
  roman: 'rome',
  rome: 'rome',
  byzantine: 'byzantium',
  french: 'france',
  france: 'france',
  italian: 'italy',
  italy: 'italy',
  spanish: 'spain',
  spain: 'spain',
  portuguese: 'portugal',
  portugal: 'portugal',
  belgian: 'belgium',
  belgium: 'belgium',
  swiss: 'switzerland',
  switzerland: 'switzerland',
  austrian: 'austria',
  austria: 'austria',
  polish: 'poland',
  poland: 'poland',
  russian: 'russia',
  russia: 'russia',
  english: 'england',
  british: 'england',
  dutch: 'netherlands',
  netherlands: 'netherlands',
  german: 'germany',
  germany: 'germany',
  american: 'usa',
  'united states': 'usa',
  mexican: 'mexico',
  mexico: 'mexico',
  thai: 'thailand',
  thailand: 'thailand',
  khmer: 'cambodia',
  cambodia: 'cambodia',
  indonesian: 'indonesia',
  indonesia: 'indonesia',
  nepalese: 'nepal',
  nepal: 'nepal',
  pakistani: 'pakistan',
  pakistan: 'pakistan',
  afghan: 'afghanistan',
  afghanistan: 'afghanistan',
  'central asian': 'central-asia',
  'silk road': 'silk-road',
  islamic: 'islamic',
  ottoman: 'ottoman',
};

const COUNTRY_ALIASES: Readonly<Record<string, string>> = {
  netherlands: 'Netherlands',
  france: 'France',
  italy: 'Italy',
  'united states': 'United States',
  usa: 'United States',
  america: 'United States',
  china: 'China',
  india: 'India',
  iran: 'Iran',
  japan: 'Japan',
  egypt: 'Egypt',
  peru: 'Peru',
  turkey: 'Turkey',
  uzbekistan: 'Uzbekistan',
  syria: 'Syria',
  iraq: 'Iraq',
  greece: 'Greece',
  england: 'England',
  'great britain': 'England',
  germany: 'Germany',
  mexico: 'Mexico',
  thailand: 'Thailand',
  cambodia: 'Cambodia',
  indonesia: 'Indonesia',
  nepal: 'Nepal',
  pakistan: 'Pakistan',
  afghanistan: 'Afghanistan',
  russia: 'Russia',
  spain: 'Spain',
  portugal: 'Portugal',
  belgium: 'Belgium',
  switzerland: 'Switzerland',
  austria: 'Austria',
  poland: 'Poland',
  'new zealand': 'New Zealand',
  'papua new guinea': 'Papua New Guinea',
  nigeria: 'Nigeria',
  australia: 'Australia',
  guatemala: 'Guatemala',
  yemen: 'Yemen',
};

const KNOWN_COUNTRY_LABELS = new Set([
  'China', 'India', 'Iran', 'Japan', 'Korea', 'Egypt', 'Peru', 'Tibet', 'Turkey',
  'Uzbekistan', 'Syria', 'Iraq', 'Greece', 'Italy', 'France', 'England',
  'United Kingdom', 'Germany', 'Mexico', 'Thailand', 'Cambodia', 'Indonesia',
  'Nepal', 'Pakistan', 'Afghanistan', 'Russia', 'Spain', 'Portugal', 'Belgium',
  'Switzerland', 'Austria', 'Poland', 'United States', 'Guatemala', 'Bolivia',
  'Honduras', 'New Zealand', 'Aotearoa New Zealand', 'Papua New Guinea', 'Nigeria',
  'Ghana', 'Sudan', 'Israel', 'Yemen', 'Australia', 'Hungary', 'Philippines',
]);

const COUNTRY_ZH: Readonly<Record<string, string>> = {
  China: '中国',
  India: '印度',
  Iran: '伊朗',
  Japan: '日本',
  Korea: '朝鲜半岛',
  Egypt: '埃及',
  Peru: '秘鲁',
  Tibet: '西藏',
  Uzbekistan: '乌兹别克斯坦',
  Turkey: '土耳其',
  Syria: '叙利亚',
  Iraq: '伊拉克',
  Greece: '希腊',
  Italy: '意大利',
  France: '法国',
  England: '英国',
  'United Kingdom': '英国',
  Netherlands: '荷兰',
  Germany: '德国',
  'United States': '美国',
  Mexico: '墨西哥',
  Thailand: '泰国',
  Cambodia: '柬埔寨',
  Indonesia: '印度尼西亚',
  Nepal: '尼泊尔',
  Pakistan: '巴基斯坦',
  Afghanistan: '阿富汗',
  Russia: '俄罗斯',
  Yemen: '也门',
  'New Zealand': '新西兰',
  'Aotearoa New Zealand': '新西兰（奥特亚罗瓦）',
  'Papua New Guinea': '巴布亚新几内亚',
  Nigeria: '尼日利亚',
  Ghana: '加纳',
  Sudan: '苏丹',
  Israel: '以色列',
  Australia: '澳大利亚',
  Guatemala: '危地马拉',
  Bolivia: '玻利维亚',
  Honduras: '洪都拉斯',
  Spain: '西班牙',
  Portugal: '葡萄牙',
  Belgium: '比利时',
  Switzerland: '瑞士',
  Austria: '奥地利',
  Poland: '波兰',
  Hungary: '匈牙利',
  Philippines: '菲律宾',
};

function cleanCivilization(label: string | null): {
  key: string;
  raw: string | null;
  country: string | null;
} {
  if (!label) return { key: 'unknown', raw: null, country: null };
  const raw = label.trim();
  const cleaned = raw
    .replace(/\([^)]*\)/g, '')
    .replace(/\b(probably|possibly|reportedly|attributed to|school of)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const first = cleaned.split(',')[0]?.trim().toLowerCase() ?? '';
  // A country name is not a civilization. Keep it as a country/region value,
  // while adjective forms such as "Chinese" or "Indian" remain cultural labels.
  const country = COUNTRY_ALIASES[first] ?? COUNTRY_ALIASES[cleaned.toLowerCase()] ?? null;
  if (country) return { key: 'unknown', raw, country };
  const key = CIVILIZATION_ALIASES[first] ?? CIVILIZATION_ALIASES[cleaned.toLowerCase()] ?? 'unknown';
  return { key, raw, country: null };
}

function sourceTypeKey(sourceType: string | null): ObjectTypeKey | null {
  if (!sourceType) return null;
  const value = sourceType.toLowerCase();
  if (/painting|drawing/.test(value)) return 'painting';
  if (/print|photograph/.test(value)) return 'print';
  if (/manuscript|book/.test(value)) return 'manuscript';
  if (/sculpt|figur|statue|statuette/.test(value)) return 'sculpture';
  if (/jewel|adornment/.test(value)) return 'jewellery';
  if (/textile|carpet|rug/.test(value)) return 'textile';
  if (/costume|cloth|robe|dress|accessor/.test(value)) return 'clothing';
  // Broad material words such as "Ceramic" or "Metalwork" do not identify
  // an object class reliably (a ceramic can be a vessel or a figure), so they
  // fall through to the name/description rules.
  if (/vessel|bowl|vase|plate|dish|teapot|ewer|pitcher|drinking vessel/.test(value)) return 'vessel';
  if (/armor|arms|weapon/.test(value)) return 'arms';
  if (/instrument|musical|bell/.test(value)) return 'instrument';
  if (/architect|column|pillar/.test(value)) return 'architecture';
  if (/furniture|woodwork/.test(value)) return 'furniture';
  if (/seal|coin|medal/.test(value)) return 'seal';
  return null;
}

function classifyType(
  name: string,
  description: string | null,
  entityType: 'OBJECT' | 'WORK',
  sourceType: string | null = null,
): ObjectTypeKey {
  const official = sourceTypeKey(sourceType);
  if (official) return official;
  const haystack = `${name} ${description ?? ''}`;
  for (const [key, pattern] of TYPE_RULES) {
    if (pattern.test(haystack)) return key;
  }
  return entityType === 'WORK' ? 'painting' : 'other';
}

function extractMaterial(description: string | null): string | null {
  if (!description) return null;
  const labeled = description.match(/(?:Medium|Materials?)\s*:\s*([^.;]+)/i);
  if (labeled?.[1]) return labeled[1].trim();
  const cleveland = description.match(/\b(?:Oil|Canvas|Cotton|Silk|Bronze|Gold|Silver|Jade|Wood|Stone|Ceramic|Porcelain|Ink|Paper)\b[^.]{3,100}/i);
  return cleveland?.[0]?.trim() ?? null;
}

function parseYear(value: string | null): number | null {
  if (!value) return null;
  const match = value.match(/-?\d{3,4}/);
  if (!match) return null;
  const year = Number(match[0]);
  return Number.isFinite(year) ? year : null;
}

function dateLabel(entity: AtlasEntity): string | null {
  if (!entity.start_date && !entity.end_date) return null;
  const start = entity.start_date ?? '';
  const end = entity.end_date ?? '';
  if (start && end && start !== end) return `${start}–${end}`;
  return start || end;
}

function sourceOf(entity: AtlasEntity): { url: string | null; label: string } {
  const provider = entity.source_records[0]?.provider ?? '未记录';
  const external = entity.external_identifiers.find((item) => Boolean(item.url) && /^https?:/i.test(item.url ?? ''));
  if (external) return { url: external.url, label: provider };
  const record = entity.source_records.find((item) => item.record_url);
  if (record?.record_url) return { url: record.record_url, label: provider };
  return { url: null, label: provider };
}

function normalizeCountry(value: string | null): string | null {
  if (!value) return null;
  const normalized = value
    .replace(/^attributed to\s+/i, '')
    .replace(/^present-day\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  // Keep the filter from showing two Chinese labels for the same country.
  if (normalized === 'Aotearoa New Zealand') return 'New Zealand';
  if (normalized === 'England') return 'United Kingdom';
  return normalized;
}

export function buildArtifactGraph(
  entities: readonly AtlasEntity[],
  relations: readonly AtlasRelation[],
): ArtifactGraph {
  const byEntityId = new Map(entities.map((entity) => [entity.id, entity]));
  const countryByArtifact = new Map<string, string>();
  for (const relation of relations) {
    if (relation.relation_type !== 'SOURCE_RECORDED_COUNTRY') continue;
    const target = byEntityId.get(relation.target_id);
    if (target?.entity_type === 'PLACE') countryByArtifact.set(relation.source_id, target.name);
  }

  const artifacts: Artifact[] = entities
    .filter((entity) => entity.entity_type === 'OBJECT' || entity.entity_type === 'WORK')
    .map((entity) => {
      const sourceType = keywordTag(entity.keywords, 'source-type:');
      const typeKey = classifyType(
        entity.name,
        entity.description,
        entity.entity_type as 'OBJECT' | 'WORK',
        sourceType,
      );
      const functionKey = /astrolabe|globe|compass|sundial|clock|measuring/i.test(entity.name)
        ? 'knowledge'
        : FUNCTION_BY_TYPE[typeKey];
      const civ = cleanCivilization(entity.cultural_context.label);
      const taxonomy = entity.taxonomy;
      const rawThemes = entity.keywords
        .filter((keyword) => keyword.startsWith('topic:'))
        .map((keyword) => keyword.slice(6));
      const coreKey = taxonomy?.civilization || taxonomy?.source_culture || null;
      const media: MediaReference | undefined = entity.media.find((item) => item.is_primary) ?? entity.media[0];
      const source = sourceOf(entity);
      const museumId = entity.repository?.organization_id ?? null;
      const rawCountry = normalizeCountry(
        taxonomy?.country_region ?? countryByArtifact.get(entity.id) ?? null,
      );
      const country = rawCountry && KNOWN_COUNTRY_LABELS.has(rawCountry) ? rawCountry : null;
      const sourceCulture = taxonomy?.source_culture ?? null;
      const cultureZh = sourceCulture
        ? (CULTURE_DISPLAY_ZH[sourceCulture] ?? CULTURE_ZH[sourceCulture] ?? null)
        : null;
      const cultureDisplayZh = cultureZh || sourceCulture || '未标注';
      const cultureGroup = sourceCulture ? (CULTURE_GROUP_ZH[sourceCulture] || cultureDisplayZh) : '未标注';
      const sourceGeography = taxonomy?.source_geography ?? null;
      // Main display admission: official source URL, real image field, official
      // classification, and a traceable core-region assignment. Records that do
      // not meet all four stay in the archive JSON but not in the graph.
      const hasSourceContext = Boolean(
        coreKey || taxonomy?.source_culture || taxonomy?.source_geography || taxonomy?.country_region,
      );
      // Core-region records enter on their region evidence. AIC has no culture
      // field; it may enter only as a country/place record, never as a guessed
      // civilization. The first-version display cap is 1,000.
      const quality = Boolean(
        hasSourceContext &&
          (media?.url || museumId === 'org:art-institute-of-chicago') &&
          source.url &&
          sourceType &&
          entity.repository?.accession_number,
      );
      return {
        id: entity.id,
        name: entity.name,
        titleZh: (entity.name_translations as { zh?: string } | undefined)?.zh ?? '',
        titleZhSource: ((entity.name_translations as { zh?: string } | undefined)?.zh ? 'translated' : 'unverified'),
        nameTranslations: entity.name_translations,
        entityType: entity.entity_type as 'OBJECT' | 'WORK',
        entity,
        thumb: media ? dataUrl(`thumbs/${imageSlug(entity.id)}.webp`) : PLACEHOLDER_THUMB,
        image: media ? dataUrl(`thumbs/${imageSlug(entity.id)}.webp`) : null,
        museumId,
        museum: museumId
          ? (MUSEUM_LABELS[museumId] ?? { zh: museumId, en: museumId })
          : { zh: '未记录', en: 'Unrecorded' },
        civilizationKey: coreKey ?? 'unknown',
        civilizationRaw: sourceCulture ?? sourceGeography ?? civ.raw,
        cultureGroup,
        cultureDisplayZh,
        civilization:
          cultureZh
            ? { zh: cultureZh, en: coreKey ?? 'Unspecified' }
            : CIVILIZATION_LABELS[coreKey ?? 'unknown'] ??
              { zh: coreKey ?? '未标注', en: coreKey ?? 'Unspecified' },
        country,
        countryZh: country ? (COUNTRY_ZH[country] ?? country) : null,
        objectType: typeKey,
        objectTypeLabel: OBJECT_TYPE_LABELS[typeKey],
        sourceClassification: taxonomy?.source_classification ?? null,
        functionKey,
        functionLabel: FUNCTION_LABELS[functionKey],
        themes: rawThemes,
        themeLabels: rawThemes.map((theme) => TOPIC_LABELS[theme] ?? { zh: theme, en: theme }),
        dateLabel: dateLabel(entity),
        startYear: parseYear(entity.start_date),
        material:
          (entity.keywords.includes('catalogue-open-data') && entity.notes ? entity.notes : null) ??
          extractMaterial(entity.description),
        accession: entity.repository?.accession_number ?? null,
        sourceUrl: source.url,
        sourceLabel: source.label,
        officialDescription: taxonomy?.official_description ?? null,
        sourceCulture,
        sourceGeography,
        classificationSource: taxonomy?.classification_source ?? null,
        quality,
      };
    })
    .filter((artifact) => artifact.quality)
    .filter((artifact, index, list) => list.findIndex((candidate) => candidate.id === artifact.id) === index);

  // First-version scope: all 1,000 selected records are displayable. Ordering
  // keeps core regions first, then described records, for a readable initial view.
  const orderedArtifacts = [...artifacts].sort((a, b) => {
    const core = Number(a.civilizationKey !== 'unknown') - Number(b.civilizationKey !== 'unknown');
    if (core !== 0) return -core;
    const described = Number(Boolean(a.officialDescription)) - Number(Boolean(b.officialDescription));
    if (described !== 0) return -described;
    return a.id.localeCompare(b.id);
  });
  const displayedArtifacts = orderedArtifacts.slice(0, 1000);
  const artifactById = new Map(displayedArtifacts.map((artifact) => [artifact.id, artifact]));
  const relationKeys = new Set<string>();
  const relationList: ArtifactRelation[] = [];

  const addGroupEdges = (
    kind: ArtifactRelationKind,
    groupKey: (artifact: Artifact) => string | null,
    groupLabel: (artifact: Artifact) => string,
    maxNeighbours: number,
  ) => {
    const groups = new Map<string, Artifact[]>();
    for (const artifact of artifacts) {
      const key = groupKey(artifact);
      if (!key) continue;
      const group = groups.get(key) ?? [];
      group.push(artifact);
      groups.set(key, group);
    }
    for (const group of groups.values()) {
      if (group.length < 2) continue;
      const sorted = [...group].sort(
        (a, b) =>
          (a.startYear ?? Number.MAX_SAFE_INTEGER) - (b.startYear ?? Number.MAX_SAFE_INTEGER) ||
          a.name.localeCompare(b.name) ||
          a.id.localeCompare(b.id),
      );
      for (let i = 0; i < sorted.length; i += 1) {
        for (let step = 1; step <= Math.min(maxNeighbours, sorted.length - 1); step += 1) {
          const a = sorted[i]!;
          const b = sorted[(i + step) % sorted.length]!;
          if (a.id === b.id) continue;
          const source = a.id < b.id ? a : b;
          const target = a.id < b.id ? b : a;
          const key = `${kind}:${source.id}:${target.id}`;
          if (relationKeys.has(key)) continue;
          relationKeys.add(key);
          const label = groupLabel(a);
          const cross = source.civilizationKey !== target.civilizationKey;
          relationList.push({
            id: `derived:${key}`,
            source: source.id,
            target: target.id,
            kind,
            value: label,
            groupSize: group.length,
            crossCivilization: cross,
            basis:
              kind === 'SAME_CIVILIZATION'
                ? `馆藏文化来源均为「${label}」；代表边，仅表示同组，不表示历史传播。`
                : kind === 'SAME_MUSEUM'
                  ? `同为「${label}」收藏；代表边，仅表示当前收藏机构相同。`
                  : `器物类型均为「${label}」（依据馆藏名称的编辑分类）。`,
            basisEn:
              kind === 'SAME_CIVILIZATION'
                ? `Same recorded cultural attribution; representative edge within a group of ${group.length}, not a claim of historical transmission.`
                : kind === 'SAME_MUSEUM'
                  ? `Same current holding institution; representative edge within a group of ${group.length}.`
                  : `Same object type from the editorial classification of the museum object name; for comparison, not a transmission claim.`,
          });
        }
      }
    }
  };

  addGroupEdges(
    'SAME_CIVILIZATION',
    (artifact) => (artifact.civilizationKey === 'unknown' ? null : artifact.civilizationKey),
    (artifact) => (artifact.civilization.zh || artifact.civilizationRaw || '未标注'),
    2,
  );
  addGroupEdges(
    'SAME_MUSEUM',
    (artifact) => artifact.museumId,
    (artifact) => artifact.museum.zh,
    1,
  );
  addGroupEdges(
    'SAME_OBJECT_TYPE',
    (artifact) => artifact.sourceClassification || artifact.objectType,
    (artifact) => artifact.sourceClassification || artifact.objectTypeLabel.zh,
    3,
  );
  const relationsByArtifact = new Map<string, ArtifactRelation[]>();
  for (const relation of relationList) {
    for (const id of [relation.source, relation.target]) {
      const list = relationsByArtifact.get(id) ?? [];
      list.push(relation);
      relationsByArtifact.set(id, list);
    }
  }

  const byKind = Object.fromEntries(
    (Object.keys(RELATION_DEFINITIONS) as ArtifactRelationKind[]).map((kind) => [
      kind,
      relationList.filter((relation) => relation.kind === kind).length,
    ]),
  ) as Record<ArtifactRelationKind, number>;

  return {
    artifacts,
    relations: relationList,
    byId: artifactById,
    relationsByArtifact,
    stats: {
      artifacts: artifacts.length,
      relations: relationList.length,
      museums: new Set(artifacts.map((artifact) => artifact.museumId).filter(Boolean)).size,
      civilizations: new Set(
        artifacts.map((artifact) => artifact.civilizationKey).filter((key) => key !== 'unknown'),
      ).size,
      byKind,
    },
  };
}
