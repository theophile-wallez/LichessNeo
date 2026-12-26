import { z } from 'zod/mini';
import { HiddenDrawingsSchema } from '#shared/coach-drawings.ts';
import { HiddenClassesSchema } from '#shared/move-classes.ts';
import { BrushColorsSchema, DEFAULT_BRUSH_COLORS } from '#shared/board/brushes.ts';
import { isConnected, onSyncedChange, readSynced, writeSynced } from '#content/platform/runtime.ts';
import { CustomThemeSchema, DEFAULT_THEME, ThemePicksSchema } from '#content/colors/themes.ts';
import { RatingPickSchema } from '#content/sidebar/top-rating.ts';
import {
  DEFAULT_END_ANIMATION,
  DEFAULT_END_RESULTS,
  EndAnimationSchema,
  EndResultsSchema,
} from '#shared/end-animation.ts';
import { DEFAULT_INTRO, IntroKindSchema } from '#content/game/intro/kinds.ts';
import { DEFAULT_WIN_COLOR, WinColorSchema } from '#content/board-wave/win-colors.ts';
import { CardPicksSchema } from '#content/pages/speed-cards/picks.ts';
import { ChatRepliesSchema, DEFAULT_REPLIES } from '#content/game/chat-replies.ts';
import { DEFAULT_REVIEW_ENGINE, ReviewEngineSchema } from '#shared/review-engine/options.ts';
import { FavoritesSchema, type FavoriteKey } from '#content/favorites/keys.ts';
import { SYNC_KEYS, syncItems, unpackSettings } from './synced.ts';

// The extension's settings (the account page's Lichess Neo section),
// kept in chrome.storage.sync so they follow the user to their other
// browsers. Read once, then kept up to date as they change in any tab.

/** The editor's limit. The byte limit also depends on the other settings (synced.ts). */
export const MAX_CUSTOM_THEMES = 24;

/**
 * The nav from 1020px (content/sidebar), the default first: a rail of icons with their labels,
 * a sidebar on the left, one with the open section's pages listed under it, or a header across
 * the top.
 */
export const NavigationSchema = z.enum(['rail', 'sidebar', 'unfolded', 'header']);
export const DEFAULT_NAVIGATION = 'rail';

/** The review's badges for its good tiers (#page/review/classes/glyphs.ts). */
export const ClassStyleSchema = z.enum(['icons', 'dots']);

const SettingsFields = z.object({
  /** The interface's own sounds (content/ui/sounds.ts), not Lichess's nor a pack's. */
  uiSounds: z.prefault(z.boolean(), true),
  /** The coaches play as 3D mascots; off, they stay their still images (content/coach). */
  coachMotion: z.prefault(z.boolean(), true),
  /** The coach judging each move on the free analysis board; off, Lichess's own panel shows. */
  analysisCoach: z.prefault(z.boolean(), true),
  /** The coach drawing what it explains on the board (a pawn's square); off, it only says it. */
  coachBoard: z.prefault(z.boolean(), true),
  /** How the review draws best, excellent and good moves: icons, or three, two and one dots. */
  classStyle: z.catch(ClassStyleSchema, 'icons'),
  /** The review's move evaluation indicators on the board, move list and graph (move-badges-card.ts). */
  moveBadges: z.prefault(z.boolean(), true),
  /** The move classes kept off while move indicators are on (move-badges-card.ts). */
  moveBadgesHidden: HiddenClassesSchema,
  /** The rating the review says each side played at, under its accuracy (content/review-rating). */
  reviewRating: z.prefault(z.boolean(), false),
  /** The kinds of the coach's drawing kept off the board while it draws the rest (drawings-card.ts). */
  coachDrawingsHidden: HiddenDrawingsSchema,
  /** The arrow a player drags on the board drawn as it goes, as Lichess does; off, once let go. */
  liveShapes: z.prefault(z.boolean(), true),
  /** The colors of the arrows and squares a player draws, by the keys held (board-shapes-card.ts). */
  brushColors: z.catch(BrushColorsSchema, DEFAULT_BRUSH_COLORS),
  navigation: z.catch(NavigationSchema, DEFAULT_NAVIGATION),
  /** Whether the user picked the nav in the settings (navigation-row.ts), not just kept the default. */
  navigationPicked: z.prefault(z.boolean(), false),
  /** The speed whose rating the sidebar shows beside the player's name (content/sidebar). */
  sidebarRating: z.catch(RatingPickSchema, 'mostPlayed'),
  /** The home's quick pairing cards, in their order (content/pages/speed-cards). */
  quickPairing: CardPicksSchema,
  /** Every rating shown as on Chess.com, a switch of the ratings' settings (content/chesscom-ratings). */
  chesscomRating: z.prefault(z.boolean(), false),
  /** Lichess's clock bar, hidden unless picked on Lichess's preferences page (content/clock-bar). */
  clockBar: z.prefault(z.boolean(), false),
  /** What each outcome of a rated game in play does to the ratings (content/game/stakes). */
  ratingStakes: z.prefault(z.boolean(), true),
  /** The players' intro at a game's start, or none (content/game/intro). */
  gameIntro: z.catch(IntroKindSchema, DEFAULT_INTRO),
  /** What plays over the board as the player's game ends (#shared/end-animation.ts). */
  endAnimation: z.catch(EndAnimationSchema, DEFAULT_END_ANIMATION),
  /** After which of the player's results it plays. */
  endResults: z.catch(EndResultsSchema, DEFAULT_END_RESULTS),
  /** The colours of a win's wave (content/board-wave/win-colors.ts). */
  endWinColor: z.catch(WinColorSchema, DEFAULT_WIN_COLOR),
  /** The chat's quick replies at a game's start and end, in place of Lichess's (content/game). */
  chatReplies: z.catch(ChatRepliesSchema, DEFAULT_REPLIES),
  /** The color theme of Lichess's light scheme and of its dark one (content/colors). */
  colorThemes: z.prefault(ThemePicksSchema, { light: DEFAULT_THEME, dark: DEFAULT_THEME }),
  /** The Debrief's depth and engines (#shared/review-engine), kept for the page world too. */
  reviewEngine: z.catch(ReviewEngineSchema, DEFAULT_REVIEW_ENGINE),
  /** The themes the user made. Unreadable, they're dropped rather than every setting. */
  customThemes: z.catch(z.array(CustomThemeSchema).check(z.maxLength(MAX_CUSTOM_THEMES)), []),
  /** The settings pinned to the user menu (content/favorites). */
  favoriteSettings: FavoritesSchema,
});

type Fields = z.infer<typeof SettingsFields>;

// Every save stores every setting, so the sidebar, the default before the rail, was kept by
// all who saved anything: unless picked, it reads as today's default.
const withDefaultNavigation = (settings: Fields): Fields =>
  settings.navigationPicked || settings.navigation !== 'sidebar'
    ? settings
    : { ...settings, navigation: DEFAULT_NAVIGATION };

// Before the favorites, the Chess.com ratings were the switch users asked to reach from the
// menu (issue #63): those who have them on find it pinned.
const withDefaults = (fields: Fields) => {
  const settings = withDefaultNavigation(fields);
  const seeded: FavoriteKey[] = settings.chesscomRating ? ['chesscomRating'] : [];
  return { ...settings, favoriteSettings: settings.favoriteSettings ?? seeded };
};

export const SettingsSchema = z.pipe(SettingsFields, z.transform(withDefaults));

export type Settings = z.infer<typeof SettingsSchema>;

const DEFAULTS: Settings = SettingsSchema.parse({});

/** The stored settings; the defaults for any that's missing or unreadable. */
export function parseSettings(value: unknown): Settings {
  return SettingsSchema.safeParse(value).data ?? DEFAULTS;
}

let current: Settings = DEFAULTS;
let saved: Settings = DEFAULTS;
let saveFailed: () => void = () => {};
let loaded = false;
let read = false;
// Whether the stored settings were read: a write is made of them, never of the defaults.
let readOk = false;
let reading: Promise<boolean> = Promise.resolve(false);
const listeners = new Set<(settings: Settings) => void>();
const readListeners = new Set<() => void>();

function update(next: Settings): void {
  current = next;
  for (const listener of listeners) listener(next);
}

let synced: Record<string, unknown> = {};
let pending: Record<string, unknown> | undefined;

// A quota failure must not prevent the user from reading or exporting the original.
async function migrateSettings(settings: Settings): Promise<void> {
  try {
    await writeSynced(syncItems(settings));
  } catch (error) {
    console.warn('[LichessNeo] settings not migrated', error);
    saveFailed();
  }
}

function accept(items: Record<string, unknown>): void {
  synced = items;
  const { fields, migrate } = unpackSettings(items);
  saved = migrate ? SettingsSchema.parse(fields) : parseSettings(fields);
  readOk = true;
  update(saved);
  if (migrate && current === saved) void migrateSettings(saved);
}

// A failed read leaves the defaults without telling the settings' listeners: what keeps a
// copy of them (the nav's, the coach's) keeps the one it has.
async function readSettings(): Promise<boolean> {
  try {
    pending = {};
    const items = await readSynced(SYNC_KEYS);
    Object.assign(items, pending);
    // A migration can immediately notify us of the new overflow item.
    pending = undefined;
    accept(items);
    return true;
  } catch (error) {
    pending = undefined;
    console.warn('[LichessNeo] settings unread', error);
    return false;
  } finally {
    read = true;
    for (const listener of readListeners) listener();
  }
}

// A content script left behind by a reload of the extension can't reach its storage.
function load(): void {
  if (loaded || !isConnected()) return;
  loaded = true;
  reading = readSettings();
  onSyncedChange(SYNC_KEYS, changes => {
    if (pending) {
      Object.assign(pending, changes);
      return;
    }
    // After a failed read, a single changed key isn't a complete snapshot.
    if (!readOk) {
      reading = readSettings();
      return;
    }
    try {
      accept(Object.assign(synced, changes));
    } catch (error) {
      console.warn('[LichessNeo] settings unread', error);
      readOk = false;
      reading = Promise.resolve(false);
    }
  });
}

/** The settings as last read: the defaults until the storage answers. */
export function currentSettings(): Settings {
  load();
  return current;
}

/**
 * Whether the storage has answered (or failed to, or can't be reached): until then, the
 * settings are the defaults.
 */
export function settingsRead(): boolean {
  load();
  return read || !isConnected();
}

/** Calls `listener` with the settings each time they're read or changed. */
export function onSettings(listener: (settings: Settings) => void): void {
  load();
  listeners.add(listener);
}

/** Lets the page's toaster report a failed change, including from the favorites menu. */
export function onSettingsError(listener: () => void): void {
  saveFailed = listener;
}

/** Calls `listener` once the storage has answered, or failed to. */
export function onSettingsRead(listener: () => void): void {
  load();
  readListeners.add(listener);
}

// Waits for the read, tried again if it failed: callers that wait on the same failed read
// share the one retry, so each change applies over the one before.
async function readBeforeWrite(): Promise<boolean> {
  load();
  const attempt = reading;
  if (await attempt) return true;
  if (reading === attempt && isConnected()) reading = readSettings();
  return reading;
}

/** Saves the settings `change` makes of the current ones, once those are read. */
export async function updateSettings(change: (settings: Settings) => Settings): Promise<void> {
  // Once read, at once: the controls show the change in the same frame.
  if (!readOk && !(await readBeforeWrite())) return saveFailed();
  const changed = change(current);
  if (changed === current) return;
  const next = SettingsSchema.parse(changed);
  update(next);
  try {
    await writeSynced(syncItems(next));
    saved = next;
  } catch (error) {
    console.warn('[LichessNeo] settings not saved', error);
    // A later change may already be on its way, including this one.
    if (current === next) {
      update(saved);
      saveFailed();
    }
  }
}

export const saveSetting = <K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> =>
  updateSettings(settings => ({ ...settings, [key]: value }));
