import { z } from 'zod/mini';

// The verdicts a move can get, in the summary's order, and the settings filter
// that shows or hides them one by one.

export const MOVE_CLASSES = [
  'brilliant',
  'great',
  'book',
  'best',
  'excellent',
  'good',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
] as const;

export const MoveClassSchema = z.enum(MOVE_CLASSES);
export type MoveClass = z.infer<typeof MoveClassSchema>;

// Lichess's own annotation colors (--c-mistake, --c-blunder…), its good-move
// green a little lighter, but ours for a brilliant move (azure) and an
// inaccuracy (indigo), which Lichess draws in two blues too close to tell apart;
// the three good tiers in greys, under the annotated ones.
export const CLASS_COLORS: Readonly<Record<MoveClass, string>> = {
  brilliant: '#1ec8f0',
  great: '#77ba2c',
  book: '#ba9978',
  best: '#a3a1ad',
  excellent: '#96949f',
  good: '#8a8893',
  inaccuracy: '#8b8cf8',
  mistake: '#e69d00',
  miss: '#de7cd3',
  blunder: '#df5353',
};

/** The move classes the user hid. One unknown, kept by a later version, hides none rather than all. */
export const HiddenClassesSchema = z.catch(z.array(MoveClassSchema), []);

/** Whether the review shows a verdict of `moveClass`: move indicators on, and that class not hidden. */
export const showsClass = (
  {
    badges,
    hiddenClasses,
  }: { readonly badges: boolean; readonly hiddenClasses: readonly MoveClass[] },
  moveClass: MoveClass,
): boolean => badges && !hiddenClasses.includes(moveClass);
