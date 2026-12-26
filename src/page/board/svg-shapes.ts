import { queryAll } from '#shared/dom.ts';
import type { Point } from '#shared/geometry.ts';
import { DEFAULT_BRUSH_COLORS, type BrushColors } from '#shared/board/brushes.ts';
import {
  arrowColor,
  squareColor,
  VARIATION_COLOR,
  VARIATION_PICKED_COLOR,
} from '#shared/board/colors.ts';

// Chessground's own shapes, read back from its svg: a circle per marked
// square, a line per arrow. Their coordinates are already in square units
// with the orientation applied, and a game page has no other source (it
// exposes no controller, so no `state.drawable`).

interface Shape {
  /** "r,g,b" */
  readonly color: string;
  readonly opacity: number;
}

export interface SquareFill extends Shape {
  readonly at: Point;
}

export interface Arrow extends Shape {
  readonly from: Point;
  readonly to: Point;
}

const DEFAULT_VIEW_BOX = '-4 -4 8 8';

// Each shape's group is hashed as width, height, then whether it's
// "hilited" (how chessground draws the one being dragged) or about to be
// erased; its falsy parts are left out.
const hashOf = (element: Element): string[] =>
  (element.parentElement?.getAttribute('cgHash') ?? '').split(',');

const isBeingDrawn = (element: Element): boolean => hashOf(element)[2] === 'true';

// A shape a press is over, which a release there would erase, is dimmed to 0.6
// of its brush's opacity until the pointer leaves it: we keep it as it was.
const PENDING_ERASE_OPACITY = 0.6;

// Chessground draws its engine arrows in pale brushes (opacity 0.4) and the
// shape being dragged at 0.9: only the former should look faint.
function opacityOf(element: Element): number {
  const drawn = Number(element.getAttribute('opacity') ?? 1);
  const pending = hashOf(element)[2] === 'pendingErase';
  return (pending ? drawn / PENDING_ERASE_OPACITY : drawn) < 0.7 ? 0.5 : 0.8;
}

export interface ReadOptions {
  /** During the Game Review, Lichess's engine arrows give way to the review's. */
  readonly reviewing: boolean;
  /** The arrow being dragged is drawn too; otherwise only once it's let go. */
  readonly live: boolean;
  /** The colors of the player's brushes. */
  readonly colors: BrushColors;
}

type Center = (element: Element, xName: string, yName: string) => Point;

// An arrow's ends are pulled in from the square centers: round back to them.
function centerIn(svg: Element): Center {
  const viewBox = svg.getAttribute('viewBox') ?? '';
  const [originX = 0, originY = 0] = (viewBox === '' ? DEFAULT_VIEW_BOX : viewBox)
    .split(/\s+/)
    .map(Number);
  return (element, xName, yName) => [
    Math.floor(Number(element.getAttribute(xName)) - originX) + 0.5,
    Math.floor(Number(element.getAttribute(yName)) - originY) + 0.5,
  ];
}

// Lichess's variation arrows, one per move that follows when there are
// several, under the pieces: white over an outline in the branch's color,
// blue for the one picked (its hash's hilite), grey for the others.
const PICKED_BRANCH = '#3291ff';

function variationColor(hash: string, stroke: string | null): string {
  const [, , , , , brush, hilite] = hash.split(',');
  if (brush !== 'variation') return arrowColor(stroke);
  return hilite === PICKED_BRANCH ? VARIATION_PICKED_COLOR : VARIATION_COLOR;
}

/** The arrows of chessground's layer under the pieces, Lichess's variation arrows, in our colors. */
export function readVariations(svg: Element): Arrow[] {
  const center = centerIn(svg);
  return queryAll(svg, 'g[cgHash]', Element).flatMap(group => {
    // The white body comes last, over its outline.
    const body = queryAll(group, 'line', Element).at(-1);
    if (!body) return [];
    const color = variationColor(group.getAttribute('cgHash') ?? '', body.getAttribute('stroke'));
    return [{ from: center(body, 'x1', 'y1'), to: center(body, 'x2', 'y2'), color, opacity: 0.6 }];
  });
}

export function readShapes(
  svg: Element,
  { reviewing, live, colors }: ReadOptions,
): { fills: SquareFill[]; arrows: Arrow[] } {
  const center = centerIn(svg);
  const isEngineShape = (element: Element): boolean => reviewing && opacityOf(element) < 0.8;
  const shown = (element: Element, whileDragged: boolean): boolean =>
    (whileDragged || !isBeingDrawn(element)) && !isEngineShape(element);
  // Lichess's pale brushes (the engine's) share their strokes with the player's: they keep ours.
  const colorsOf = (element: Element): BrushColors =>
    opacityOf(element) < 0.8 ? DEFAULT_BRUSH_COLORS : colors;

  // The shape being dragged starts as a circle on the square the drag started from: filled at
  // once, it flashed at the start of every arrow, so a square is marked once it's let go.
  const fills = queryAll(svg, 'circle', Element)
    .filter(circle => shown(circle, false))
    .map(circle => ({
      at: center(circle, 'cx', 'cy'),
      color: squareColor(circle.getAttribute('stroke'), colorsOf(circle)),
      opacity: opacityOf(circle),
    }));
  const arrows = queryAll(svg, 'line', Element)
    .filter(line => shown(line, live))
    .map(line => ({
      from: center(line, 'x1', 'y1'),
      to: center(line, 'x2', 'y2'),
      color: arrowColor(line.getAttribute('stroke'), colorsOf(line)),
      opacity: opacityOf(line),
    }));
  return { fills, arrows };
}
