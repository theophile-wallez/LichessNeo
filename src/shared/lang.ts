/** The languages the extension speaks: English, French, Hindi and Russian. */
export type SupportedLang = 'en' | 'fr' | 'hi' | 'ru';

/** The page's language, as Lichess sets it on <html> (`fr`, `en-US`, `hi-IN`, `ru-RU`…). */
export const pageLang = (): string => document.documentElement.lang;

/** The supported language matching `lang` (defaulting to the page's), or English. */
export function supportedLang(lang = pageLang()): SupportedLang {
  if (lang.startsWith('fr')) return 'fr';
  if (lang.startsWith('hi')) return 'hi';
  if (lang.startsWith('ru')) return 'ru';
  return 'en';
}

export const isFrench = (): boolean => supportedLang() === 'fr';

/** The page's language for `Intl`, or undefined (the browser's) when the page sets none. */
export function pageLocale(): string | undefined {
  const lang = pageLang();
  // Intl throws on an empty locale.
  return lang === '' ? undefined : lang;
}
