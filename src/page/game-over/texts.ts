import type { Color } from '#shared/chess/types.ts';
import { pageLocale, supportedLang, type SupportedLang } from '#shared/lang.ts';
import type { MoveClass } from '#page/review/classes/classes.ts';
import type { EndReason, Result } from './outcome.ts';
import { en } from './texts-en.ts';
import { fr } from './texts-fr.ts';
import { hi } from './texts-hi.ts';
import { ru } from './texts-ru.ts';

// The game over's words, in the page's language (English otherwise), as the
// review's. The card's buttons are Lichess's own.

export interface GameOverTexts {
  /** The card's title, naming the opponent the player beat. */
  readonly title: (result: Result, opponent: string) => string;
  /** The title for someone who didn't play the game: who won, null for a draw. */
  readonly watchedTitle: (winner: Color | null) => string;
  /** The result in a word, over the title. */
  readonly results: Readonly<Record<Result, string>>;
  /** Under the player's accuracy. */
  readonly accuracy: string;
  /** Under the title: how it ended, '' when the status doesn't say. */
  readonly reasons: Readonly<Record<EndReason, string>>;
  readonly winner: string;
  /** On the loser's king, or on both kings for a draw. */
  readonly kingLabels: Readonly<Record<EndReason, string>>;
  readonly drawLabel: string;
  readonly analysing: string;
  /** The coach once the moves are counted; `accuracy` is formatted, null without a move. */
  readonly verdict: (result: Result, accuracy: string | null) => string;
  readonly failed: string;
  readonly anonymous: string;
  /** The card's chevrons: folding it down to the buttons under it, and back. */
  readonly fold: { readonly hide: string; readonly show: string };
  /** Under a count on the card, the number apart: "meilleurs coups", "coup manqué". */
  readonly countLabel: (moveClass: MoveClass, count: number) => string;
}

const TEXTS: Readonly<Record<SupportedLang, GameOverTexts>> = { en, fr, hi, ru };

export const gameOverTexts = (): GameOverTexts => TEXTS[supportedLang()];

/**
 * An accuracy of 0 to 100 as the page's language writes a percentage: "87,3 %", "87.3%".
 * Rounded to the tenth as the review rounds it (toFixed), so that both show 88.8 for
 * 88.85, where Intl alone would say 88.9.
 */
export const formatAccuracy = (accuracy: number, fractionDigits?: number): string =>
  new Intl.NumberFormat(pageLocale(), {
    style: 'percent',
    minimumFractionDigits: fractionDigits ?? 0,
    maximumFractionDigits: fractionDigits ?? 1,
  }).format(Number(accuracy.toFixed(1)) / 100);

/** The tenths `formatAccuracy` writes for an accuracy: none for a whole one. */
export const accuracyDecimals = (accuracy: number): number =>
  Number(accuracy.toFixed(1)) % 1 === 0 ? 0 : 1;
