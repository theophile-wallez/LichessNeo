import { DEFAULT_BRUSH_COLORS, rgbOf, type Brush, type BrushColors } from './brushes.ts';

// Our colors for Lichess's brushes, as "r,g,b". They're keyed by the stroke
// color chessground paints with, because the brush names don't reach the svg.

// The brushes a player draws with, in the colors the settings pick (#shared/board/brushes.ts).
const PLAYER_BRUSHES: ReadonlyMap<string, Brush> = new Map([
  ['#15781B', 'green'],
  ['#882020', 'red'],
  ['#003088', 'blue'],
  ['#e68f00', 'yellow'],
]);

// Those only Lichess draws with (studies, the engine's lines).
const LICHESS_BRUSHES: ReadonlyMap<string, string> = new Map([
  ['#4a4a4a', '200,200,200'],
  ['#68217a', '170,110,210'],
  ['#ee2080', '238,32,128'],
  ['#ffffff', '255,255,255'],
]);

function colorOf(stroke: string | null, brushes: BrushColors[keyof BrushColors]): string {
  const brush = PLAYER_BRUSHES.get(stroke ?? '');
  if (brush) return rgbOf(brushes[brush]);
  return LICHESS_BRUSHES.get(stroke ?? '') ?? rgbOf(brushes.green);
}

export const arrowColor = (
  stroke: string | null,
  colors: BrushColors = DEFAULT_BRUSH_COLORS,
): string => colorOf(stroke, colors.arrows);

export const squareColor = (
  stroke: string | null,
  colors: BrushColors = DEFAULT_BRUSH_COLORS,
): string => colorOf(stroke, colors.squares);

/** The Game Review's best move, in green. */
export const REVIEW_COLOR = '159,207,63';
/** The reply that punishes an error, in red. */
export const THREAT_COLOR = '235,88,72';
/** The coach's drawing of a plan, in amber: it stands out on blue boards and brown ones alike. */
export const PLAN_COLOR = '250,180,40';
/** The variation the analysis board follows, among several, in our blue; the others in grey. */
export const VARIATION_PICKED_COLOR = '72,193,249';
export const VARIATION_COLOR = '200,200,200';
/** The engine's move after one played off the game, in Lichess's pale blue. */
export const ENGINE_COLOR = '72,193,249';
