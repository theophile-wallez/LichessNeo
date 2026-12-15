import { supportedLang, type SupportedLang } from '#shared/lang.ts';
import { en, english } from './en.ts';
import { fr, french } from './fr.ts';
import { hi, hindi } from './hi.ts';
import { ru, russian } from './ru.ts';
import type { ReviewLanguage, Viewer } from './types.ts';

const WATCHER: Readonly<Record<SupportedLang, ReviewLanguage>> = { en, fr, hi, ru };

const FOR_VIEWER: Readonly<Record<SupportedLang, (viewer: Viewer) => ReviewLanguage>> = {
  en: english,
  fr: french,
  hi: hindi,
  ru: russian,
};

/**
 * The review's language: the page's when supported, English otherwise, the
 * coach speaking to `viewer` of their own moves.
 */
export function pageLanguage(viewer: Viewer = null): ReviewLanguage {
  const lang = supportedLang();
  return viewer === null ? WATCHER[lang] : FOR_VIEWER[lang](viewer);
}
