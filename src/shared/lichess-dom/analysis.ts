// Lichess's analysis pages (lila's ui/analyse: the analysis board, studies, broadcasts,
// practice), as more than one feature finds them (see round.ts).

export const ANALYSIS_PARTS = {
  page: 'main.analyse',
  /** The board's box, around chessground's `.cg-wrap`. */
  board: '.analyse__board',
  /** Under the board: the computer analysis, the FEN and PGN, a study's info. */
  underboard: '.analyse__underboard',
} as const;
