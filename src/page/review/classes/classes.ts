import type { CoachMood } from '#shared/coach.ts';
import { CLASS_COLORS, MOVE_CLASSES, type MoveClass } from '#shared/move-classes.ts';

// The verdicts a move can get, in the summary's order.
export { CLASS_COLORS, MOVE_CLASSES, type MoveClass };

/** From best to worst: a mate verdict only ever makes a move's class worse. Book has no rank. */
export const RANK: readonly MoveClass[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
];

/** The summary's rows before its chevron is opened; a brilliant move joins them when there is one. */
export const SUMMARY_ROWS: ReadonlySet<MoveClass> = new Set<MoveClass>([
  'great',
  'best',
  'excellent',
  'mistake',
  'miss',
  'blunder',
]);

/** The classes marked on the evaluation graph. */
export const GRAPH_DOTS: ReadonlySet<MoveClass> = new Set<MoveClass>([
  'brilliant',
  'great',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
]);

/** Move list badges; book only shows on the last book move. */
export const LIST_BADGES: ReadonlySet<MoveClass> = new Set<MoveClass>([...GRAPH_DOTS, 'book']);

/** Moves that need no correction: no best-move arrow or button. */
export const GOOD: ReadonlySet<MoveClass> = new Set<MoveClass>([
  'brilliant',
  'great',
  'best',
  'book',
]);

/** The moves the coach corrects: everything below good. */
export const isError = (moveClass: MoveClass): boolean =>
  !GOOD.has(moveClass) && moveClass !== 'excellent' && moveClass !== 'good';

const MOODS: Partial<Record<MoveClass, CoachMood>> = {
  brilliant: 'delight',
  great: 'delight',
  best: 'happy',
  excellent: 'happy',
  inaccuracy: 'doubt',
  mistake: 'worry',
  miss: 'sad',
  blunder: 'angry',
};

/** How the coach's face reacts to a verdict; null keeps it neutral. */
export const classMood = (moveClass: MoveClass): CoachMood | null => MOODS[moveClass] ?? null;
