// The game page's move list is drawn in tags Lichess renames every few months on purpose
// (lila's ui/round/src/view/replay.ts), and its new names reach lichess.org within a day,
// sooner than a release of ours clears the stores' review. Our stylesheets name the ones
// below; the build copies the rules that name them into a sheet whose names are left blank
// (scripts/lib/round-sheet.ts), and content/round-tags fills it in with the names a game
// page really uses, when they aren't these.

/** What each of the move list's renamed parts is. */
export type RoundRole = 'rmoves' | 'rbuttons' | 'moves' | 'index' | 'move' | 'active';

export const ROUND_ROLES: readonly RoundRole[] = [
  'rmoves',
  'rbuttons',
  'moves',
  'index',
  'move',
  'active',
];

/**
 * The names our stylesheets use for each part, Lichess's current one first: the one before
 * stays a few months, for the tabs still on its former release. `active` is a class, the
 * rest are tags.
 */
export const ROUND_TAGS: Readonly<Record<RoundRole, readonly [string, ...string[]]>> = {
  // The move list and its buttons.
  rmoves: ['r7lV', 'i5d'],
  // The buttons over it: the analysis board, the first, previous, next and last moves.
  rbuttons: ['MaXN', 'bo3'],
  // The moves, in rows of a number and two moves.
  moves: ['DV2X', 'aPp'],
  index: ['UkxZ', 'qZM'],
  move: ['aux8', 'Z7yx'],
  // The move on the board.
  active: ['bfCf', 'a1t'],
};

export const ROUND_TOKEN_PREFIX = 'ln-ext-round-tag-';

/** What stands for a part's name in the build's sheet, until it's filled in. */
export const roundToken = (role: RoundRole): string => `${ROUND_TOKEN_PREFIX}${role}`;

/** What stands in the sheet for the extension's base URL: a page's `<style>` has no id to fill. */
export const ROUND_ASSETS_TOKEN = `${ROUND_TOKEN_PREFIX}assets/`;

/** The names a page uses, those of ours when a part couldn't be told. */
export type RoundNames = Readonly<Record<RoundRole, string>>;

export const KNOWN_ROUND_NAMES: RoundNames = {
  rmoves: ROUND_TAGS.rmoves[0],
  rbuttons: ROUND_TAGS.rbuttons[0],
  moves: ROUND_TAGS.moves[0],
  index: ROUND_TAGS.index[0],
  move: ROUND_TAGS.move[0],
  active: ROUND_TAGS.active[0],
};

/** Whether our stylesheets already style this name of a part: a tag's in any case, as HTML. */
export const isKnownRoundName = (role: RoundRole, name: string): boolean =>
  ROUND_TAGS[role].some(known =>
    role === 'active' ? known === name : known.toLowerCase() === name.toLowerCase(),
  );

/** A selector for a part under each of its names, ours and `also`. */
export function roundSelector(role: RoundRole, also?: string): string {
  const names = [...new Set([...ROUND_TAGS[role], ...(also === undefined ? [] : [also])])];
  return `:is(${names.map(name => (role === 'active' ? `.${name}` : name)).join(', ')})`;
}
