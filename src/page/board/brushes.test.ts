import { afterEach, describe, expect, it } from 'vitest';
import { queryAll } from '#shared/dom.ts';
import { DEFAULT_BOARD_SHAPES, type BoardShapes } from '#shared/board/brushes.ts';
import { createShapeDrawer } from './draw.ts';
import { renderBoard, type BoardMarkup } from './fixtures/board-markup.ts';

// The settings' board shapes on the main board: the arrow being dragged (with the
// live drawing off, draw.test.ts), and the colors of the player's brushes.

const fills = (selector: string): (string | null)[] =>
  queryAll(document, selector, Element).map(shape => shape.getAttribute('fill'));
const squares = (): (string | null)[] => fills('svg.ln-ext-marks rect');
const arrows = (): (string | null)[] => fills('#ln-ext-shapes polygon');

function drawn(shapes: BoardShapes, board: NonNullable<BoardMarkup['shapes']>): void {
  const draw = createShapeDrawer({ mateLabel: 'Checkmate', boardShapes: () => shapes });
  renderBoard({ orientation: 'white', shapes: board });
  draw();
}

// A right-button drag from e2, as chessground draws it: a circle while over e2, then the arrow.
const pressed = {
  tag: 'circle' as const,
  attrs: { stroke: '#15781B', opacity: '0.9', cx: '0.5', cy: '2.5', r: '0.47' },
  hash: '800,800,true,e2,green',
};
const dragged = {
  tag: 'line' as const,
  attrs: { stroke: '#15781B', opacity: '0.9', x1: '0.5', y1: '2.5', x2: '0.5', y2: '0.69' },
  hash: '800,800,true,1,e2,e4,green',
};

const line = (stroke: string, opacity: string) => ({
  tag: 'line' as const,
  attrs: { stroke, opacity, x1: '0.5', y1: '2.5', x2: '0.5', y2: '0.69' },
  hash: '800,800,1,e2,e4',
});
const circle = (stroke: string) => ({
  tag: 'circle' as const,
  attrs: { stroke, opacity: '1', cx: '-0.5', cy: '-0.5', r: '0.47' },
  hash: '800,800,d5',
});

afterEach(() => {
  document.documentElement.className = '';
  document.body.replaceChildren();
});

describe('the arrow being dragged', () => {
  it('is drawn as the drag goes', () => {
    drawn(DEFAULT_BOARD_SHAPES, [dragged]);
    expect(arrows()).toEqual(['rgba(255,170,0,0.8)']);
  });

  it('leaves the square the drag starts from unmarked until it’s let go', () => {
    drawn(DEFAULT_BOARD_SHAPES, [pressed]);
    expect(squares()).toEqual([]);
    drawn(DEFAULT_BOARD_SHAPES, [{ ...pressed, hash: '800,800,e2,green' }]);
    expect(squares()).toEqual(['rgba(235,97,80,0.8)']);
  });
});

describe('the brushes’ colors', () => {
  const picked: BoardShapes = {
    live: true,
    colors: {
      arrows: { green: '#102030', red: '#112233', blue: '#445566', yellow: '#778899' },
      squares: { green: '#aabbcc', red: '#ddeeff', blue: '#010203', yellow: '#040506' },
    },
  };

  it('draws each key’s arrows and squares in the colors picked', () => {
    drawn(picked, [
      line('#15781B', '1'),
      line('#882020', '1'),
      line('#003088', '1'),
      line('#e68f00', '1'),
      circle('#15781B'),
      circle('#882020'),
    ]);
    expect(arrows()).toEqual([
      'rgba(16,32,48,0.8)',
      'rgba(17,34,51,0.8)',
      'rgba(68,85,102,0.8)',
      'rgba(119,136,153,0.8)',
    ]);
    expect(squares()).toEqual(['rgba(170,187,204,0.8)', 'rgba(221,238,255,0.8)']);
  });

  it('keeps ours for Lichess’s pale brushes, which share the player’s strokes', () => {
    drawn(picked, [line('#003088', '0.4'), line('#4a4a4a', '1')]);
    expect(arrows()).toEqual(['rgba(72,193,249,0.5)', 'rgba(200,200,200,0.8)']);
  });
});
