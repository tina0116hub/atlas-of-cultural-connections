import type { LanguageTag, LocalizedText } from '../types';

/**
 * Pick the best available rendering of a localised string.
 *
 * Order: requested language, then fallback language, then whatever translation
 * exists. Returns `null` when the record genuinely has no text, so callers can
 * show "not recorded" instead of an empty line — the atlas never fabricates a
 * translation to fill a gap.
 */
export function pickLocalized(
  text: LocalizedText | null | undefined,
  language: LanguageTag = 'en',
  fallback: LanguageTag = 'en',
): string | null {
  if (!text) return null;

  const preferred = text[language];
  if (preferred?.trim()) return preferred;

  const secondary = text[fallback];
  if (secondary?.trim()) return secondary;

  for (const value of Object.values(text)) {
    if (value?.trim()) return value;
  }

  return null;
}
