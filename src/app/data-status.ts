/**
 * One vocabulary for data status across the site.
 *
 * The Met records are machine-checked and source-attested, but no human has
 * completed scholarly review. Never call them simply "published".
 */
export const DATA_STATUS = {
  label: 'Machine-checked museum-derived pilot',
  shortLabel: 'Machine-checked pilot',
  review: 'Human review pending',
  reviewDetail:
    'Automated QA has checked structure, sources and licences. Independent human review has not been completed.',
  source: 'Met, Cleveland Museum of Art and Rijksmuseum records (T1)',
  collections: 'No curated collections yet',
} as const;

export function pilotLine(entities: number, relations: number): string {
  return `${entities} records · ${relations} connections · machine-checked pilot · human review pending`;
}

export function collectionLine(collections: number): string {
  return collections === 0 ? DATA_STATUS.collections : `${collections} curated collections`;
}
