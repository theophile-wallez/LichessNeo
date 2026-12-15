import type { SupportedLang } from './lang.ts';

// A time control in a few words, for a "New 10+5" button: the game page's and the review's.

// A game's clock, in seconds.
export interface Clock {
  readonly initial: number;
  readonly increment: number;
}

const NO_BREAK_SPACE = '\u00a0';

const NEW_PREFIX: Readonly<Record<SupportedLang, string>> = {
  en: 'New',
  fr: 'Nouvelle',
  hi: '\u0928\u092f\u093e',
  ru: '\u041d\u043e\u0432\u0430\u044f',
};

/** Lichess's way of writing a clock: "10+5", "3 min", "30 s". */
export function timeControlText({ initial, increment }: Clock): string {
  const minutes = Number((initial / 60).toFixed(2));
  if (increment !== 0) return `${minutes}+${increment}`;
  return initial < 60 ? `${initial} s` : `${minutes} min`;
}

/** "New 10+5", "Nouvelle 30 s", "\u041d\u043e\u0432\u0430\u044f 10+5". Where it has to wrap, the time control stays whole. */
export function newGameLabel(clock: Clock, lang: SupportedLang): string {
  const text = timeControlText(clock).replaceAll(' ', NO_BREAK_SPACE);
  return `${NEW_PREFIX[lang]} ${text}`;
}
