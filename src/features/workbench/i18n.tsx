import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { ArtifactRelationKind } from './artifacts';

export type Lang = 'zh' | 'en';

export interface UiCopy {
  readonly brand: string;
  readonly subtitle: string;
  readonly searchPlaceholder: string;
  readonly searchLabel: string;
  readonly filters: string;
  readonly closeFilters: string;
  readonly resetAll: string;
  readonly theme: string;
  readonly country: string;
  readonly civilization: string;
  readonly objectType: string;
  readonly function: string;
  readonly museum: string;
  readonly all: string;
  readonly selected: string;
  readonly artifacts: string;
  readonly relations: string;
  readonly visible: string;
  readonly relationTypes: string;
  readonly allRelations: string;
  readonly clearRelations: string;
  readonly fit: string;
  readonly zoomIn: string;
  readonly zoomOut: string;
  readonly graph: string;
  readonly loading: string;
  readonly loadError: string;
  readonly retry: string;
  readonly empty: string;
  readonly emptyHint: string;
  readonly detailEmpty: string;
  readonly detailHint: string;
  readonly selectArtifact: string;
  readonly type: string;
  readonly date: string;
  readonly material: string;
  readonly accession: string;
  readonly source: string;
  readonly official: string;
  readonly openOfficial: string;
  readonly related: string;
  readonly relatedCount: string;
  readonly basis: string;
  readonly noRelations: string;
  readonly collapse: string;
  readonly expand: string;
  readonly language: string;
  readonly clear: string;
  readonly statsLine: string;
  readonly networkHint: string;
  readonly mobileFilters: string;
  readonly mobileDetail: string;
  readonly close: string;
  readonly sourceCount: string;
  readonly metadataBasis: string;
  readonly showAll: string;
  readonly showFocus: string;
  readonly groupingNote: string;
}

const ZH: UiCopy = {
  brand: 'ATLAS',
  subtitle: '跨文化文物关系图谱',
  searchPlaceholder: '搜索文物、文明、博物馆或主题…',
  searchLabel: '搜索文物',
  filters: '筛选',
  closeFilters: '收起筛选',
  resetAll: '清除全部筛选',
  theme: '主题',
  country: '国家 / 地区',
  civilization: '文明',
  objectType: '文物类型',
  function: '功能',
  museum: '博物馆',
  all: '全部',
  selected: '已选',
  artifacts: '文物',
  relations: '关系',
  visible: '当前显示',
  relationTypes: '关系类型',
  allRelations: '全部关系',
  clearRelations: '只看全部',
  fit: '适配画布',
  zoomIn: '放大',
  zoomOut: '缩小',
  graph: '关系网络',
  loading: '正在整理文物关系…',
  loadError: '数据加载失败。',
  retry: '重试',
  empty: '没有符合条件的文物',
  emptyHint: '减少筛选项，或清除搜索后重试。',
  detailEmpty: '选择一件文物',
  detailHint: '点击网络中的缩略图，查看馆藏信息、来源链接与可解释的关系。',
  selectArtifact: '文物详情',
  type: '文物类型',
  date: '年代',
  material: '材质',
  accession: '藏品编号',
  source: '来源',
  official: '官方馆藏页面',
  openOfficial: '查看博物馆原件',
  related: '关联文物',
  relatedCount: '条关系',
  basis: '关系依据',
  noRelations: '暂无同组关系。',
  collapse: '收起',
  expand: '展开',
  language: 'English',
  clear: '清除',
  statsLine: '件文物 · 条可解释关系',
  networkHint: '拖拽平移 · 滚轮缩放 · 点击查看详情',
  mobileFilters: '筛选',
  mobileDetail: '详情',
  close: '关闭',
  sourceCount: '件',
  showAll: '显示全部',
  showFocus: '返回精选',
  groupingNote: '节点边框颜色按文明分组；筛选与详情显示具体文明。',
  metadataBasis: '分类依据：馆藏名称与馆藏元数据；仅用于比较，不表示历史传播。',
};

const EN: UiCopy = {
  brand: 'ATLAS',
  subtitle: 'An Interactive Network of Cultural Artifacts',
  searchPlaceholder: 'Search artifacts, civilizations, museums, themes…',
  searchLabel: 'Search artifacts',
  filters: 'Filters',
  closeFilters: 'Hide filters',
  resetAll: 'Clear all filters',
  theme: 'Theme',
  country: 'Country / region',
  civilization: 'Civilization',
  objectType: 'Object type',
  function: 'Function',
  museum: 'Museum',
  all: 'All',
  selected: 'selected',
  artifacts: 'artifacts',
  relations: 'relations',
  visible: 'Visible',
  relationTypes: 'Relation types',
  allRelations: 'All relations',
  clearRelations: 'Show all',
  fit: 'Fit',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  graph: 'Relationship network',
  loading: 'Assembling artifact relationships…',
  loadError: 'The dataset could not be loaded.',
  retry: 'Retry',
  empty: 'No artifacts match these filters',
  emptyHint: 'Remove a filter, or clear the search and try again.',
  detailEmpty: 'Select an artifact',
  detailHint: 'Click a thumbnail in the network to read its collection record, source link and explained relationships.',
  selectArtifact: 'Artifact record',
  type: 'Object type',
  date: 'Date',
  material: 'Medium',
  accession: 'Accession',
  source: 'Source',
  official: 'Official collection record',
  openOfficial: 'View at the museum',
  related: 'Related artifacts',
  relatedCount: 'relations',
  basis: 'Why this edge exists',
  noRelations: 'No same-group relations.',
  collapse: 'Collapse',
  expand: 'Expand',
  language: '中文',
  clear: 'Clear',
  statsLine: 'artifacts · explained relations',
  networkHint: 'Drag to pan · scroll to zoom · click for details',
  mobileFilters: 'Filters',
  mobileDetail: 'Details',
  close: 'Close',
  sourceCount: '',
  showAll: 'Show all',
  showFocus: 'Back to focus',
  groupingNote: 'Node border colours group artifacts by civilization; filters and details give the recorded attribution.',
  metadataBasis: 'Classification is based on the recorded object name and metadata; it is for comparison, not a claim of historical transmission.',
};

export const RELATION_UI: Readonly<
  Record<ArtifactRelationKind, { zh: string; en: string; color: string }>
> = {
  SAME_CIVILIZATION: { zh: '同一文明', en: 'Same civilization', color: '#d3ad6a' },
  SAME_MUSEUM: { zh: '同一博物馆', en: 'Same museum', color: '#8fa8b4' },
  SAME_OBJECT_TYPE: { zh: '同一器物类型', en: 'Same object type', color: '#63b6a7' },
  SAME_FUNCTION: { zh: '同一功能', en: 'Same function', color: '#c78b5d' },
  SHARED_THEME: { zh: '共享主题', en: 'Shared theme', color: '#b2a1d4' },
};

interface LanguageState {
  readonly lang: Lang;
  readonly copy: UiCopy;
  readonly setLang: (lang: Lang) => void;
  readonly toggle: () => void;
  readonly relLabel: (kind: ArtifactRelationKind) => string;
}

const LanguageContext = createContext<LanguageState | null>(null);

function initialLang(): Lang {
  try {
    const stored = window.localStorage.getItem('atlas-workbench-lang');
    if (stored === 'en' || stored === 'zh') return stored;
  } catch {
    // localStorage can be disabled; Chinese remains the default.
  }
  return 'zh';
}

export function LanguageProvider({ children }: { readonly children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem('atlas-workbench-lang', next);
    } catch {
      // Non-blocking preference persistence.
    }
  }, []);

  const value = useMemo<LanguageState>(
    () => ({
      lang,
      copy: lang === 'zh' ? ZH : EN,
      setLang,
      toggle: () => setLang(lang === 'zh' ? 'en' : 'zh'),
      relLabel: (kind) => RELATION_UI[kind][lang],
    }),
    [lang, setLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageState {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider');
  return value;
}
