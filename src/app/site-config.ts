import type { LocalizedText } from '../types';

/**
 * Identity, status and navigation for the site.
 *
 * Kept in one place so the wordmark, tagline, phase and route labels always
 * agree between the header, the pages and the metadata.
 */
export const SITE = {
  name: 'ATLAS OF CULTURAL CONNECTIONS',
  nameTranslations: {
    'zh-Hans': '世界文化交流图谱',
    'zh-Hant': '世界文化交流圖譜',
  } as const satisfies LocalizedText,
  subtitle: "A Digital Atlas of Humanity's Shared History",
  tagline: 'Explore the Connections That Shaped Our World.',
  phase: 'Phase 05',
  phaseLabel: 'Final delivery',
  statusLabel: 'Machine-checked pilot',
  version: '0.7.0',
  schemaVersion: '1.2.0',
  schemaPreview: '1.2',
} as const;

export interface NavItem {
  readonly to: string;
  readonly label: string;
  /** Shown in the mobile menu, where there is room for a subtitle. */
  readonly hint: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/explore', label: 'Explore', hint: 'Browse entities, places and periods' },
  { to: '/database', label: 'Database', hint: 'The structured record behind the atlas' },
  { to: '/connections', label: 'Connections', hint: 'The graph of documented relationships' },
  { to: '/museum', label: 'Museum', hint: 'Collection gallery and object records' },
  { to: '/timeline', label: 'Timeline', hint: 'Century-banded chronology' },
  { to: '/research', label: 'Research', hint: 'Source-based research themes' },
];
