import { z } from 'zod/mini';

// The settings the user can pin to the user menu, each drawn there in a view of
// its own (views.ts): those worth changing on the fly, not those set once.

export const FavoriteKeySchema = z.enum([
  'uiSounds',
  'sidebarRating',
  'chesscomRating',
  'ratingStakes',
  'coachMotion',
  'coachBoard',
  'analysisCoach',
  'reviewRating',
  'moveBadges',
  'classStyle',
  'gameIntro',
]);

export type FavoriteKey = z.infer<typeof FavoriteKeySchema>;

/** The known keys of `ids`, once each, in their order. */
export function knownFavorites(ids: readonly string[]): FavoriteKey[] {
  const keys = ids.flatMap(id => {
    const key = FavoriteKeySchema.safeParse(id);
    return key.success ? [key.data] : [];
  });
  return [...new Set(keys)];
}

/**
 * The pinned settings, in the order they were pinned. One no longer offered is dropped,
 * not the whole list; missing, it stays undefined, for the settings to seed it.
 */
export const FavoritesSchema = z.optional(
  z.catch(
    z.pipe(
      z.array(z.string()),
      z.transform((ids: string[]) => knownFavorites(ids)),
    ),
    [],
  ),
);

/** `favorites` with `key` pinned last, or without it if it was pinned. */
export const togglePin = (favorites: readonly FavoriteKey[], key: FavoriteKey): FavoriteKey[] =>
  favorites.includes(key) ? favorites.filter(pinned => pinned !== key) : [...favorites, key];
