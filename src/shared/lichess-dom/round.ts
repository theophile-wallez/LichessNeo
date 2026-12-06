// Lichess's game page (lila's ui/round), as more than one feature finds it. A selector only
// one module uses stays there; one used here and there is named once, here, so a part Lichess
// renames is fixed in one place (the stylesheets name it too: `pnpm lichess:drift` lists them).

export const ROUND_PARTS = {
  page: 'main.round',
  /** The board's box, around chessground's `.cg-wrap`. */
  board: '.round__app__board',
  /** The buttons under the moves: draw, resign, then the game over's follow-up. */
  controls: '.rcontrols',
  /** The game over's buttons: rematch, new opponent, tournament, the analysis link last. */
  followUp: '.rcontrols .follow-up',
  /** In the follow-up, for a player only: a spectator has no rematch. */
  rematch: '.rcontrols .follow-up .rematch',
  /** The result and its status, at the moves' end once the game is over. */
  result: '.result-wrap',
} as const;
