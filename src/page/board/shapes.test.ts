import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { queryOne } from '#shared/dom.ts';
import { DEFAULT_BRUSH_COLORS } from '#shared/board/brushes.ts';
import { renderBoard } from './fixtures/board-markup.ts';
import { shapes } from './index.ts';
import { setReviewArrows } from './review-arrows.ts';
import labels from './fixtures/legacy-label.json' with { type: 'json' };

const layer = (): HTMLElement | null => queryOne(document, '#ln-ext-shapes', HTMLElement);
const mateLayer = (): HTMLElement | null => queryOne(document, '#ln-ext-mate', HTMLElement);
async function nextFrame(): Promise<void> {
  await vi.advanceTimersByTimeAsync(20);
}

// A draw that writes is a change the observer sees too, so it asks for one more
// frame. Wait for both, so the next draw a test sees is one it caused.
async function untilDrawn(): Promise<void> {
  await nextFrame();
  await nextFrame();
}

// Fool's mate: White's king is mated on e1.
const FOOLS_MATE = {
  id: 'Cd',
  ply: 4,
  fen: 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3',
  san: 'Qh4#',
  children: [],
};

function showMate(): void {
  Object.assign(window, { site: { analysis: { node: { ...FOOLS_MATE } } } });
}

// Started once, as on a page. Each test then draws its own board.
beforeAll(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'Date'] });
  // The label is picked in the page's language when the script starts.
  document.documentElement.lang = 'fr';
  shapes.start();
  document.documentElement.lang = '';
});

afterEach(() => {
  setReviewArrows([]);
  Reflect.deleteProperty(window, 'site');
  document.body.replaceChildren();
});

afterAll(() => {
  vi.useRealTimers();
});

describe('shapes', () => {
  it('draws on the next frame once a board appears', async () => {
    renderBoard({ orientation: 'white', shapes: [] });
    expect(layer()).toBeNull();
    await nextFrame();
    expect(layer()?.parentElement?.tagName).toBe('CG-CONTAINER');
    expect(document.querySelector('cg-container > svg.ln-ext-marks')).not.toBeNull();
  });

  it('draws the review’s arrows as soon as they change', async () => {
    renderBoard({ orientation: 'white', shapes: [] });
    await untilDrawn();
    setReviewArrows([{ orig: 'e2', dest: 'e4', brush: 'best' }]);
    expect(layer()?.innerHTML).toBe('');
    await untilDrawn();
    expect(layer()?.querySelectorAll('polygon')).toHaveLength(1);
    setReviewArrows([]);
    await untilDrawn();
    expect(layer()?.innerHTML).toBe('');
  });

  it('draws again in the colors the content script tells of', async () => {
    renderBoard({
      orientation: 'white',
      shapes: [
        {
          tag: 'line',
          attrs: { stroke: '#15781B', x1: '0.5', y1: '2.5', x2: '0.5', y2: '0.69' },
          hash: '800,800,1,e2,e4,green',
        },
      ],
    });
    await untilDrawn();
    expect(layer()?.innerHTML).toContain('rgba(255,170,0,0.8)');
    const colors = {
      ...DEFAULT_BRUSH_COLORS,
      arrows: { ...DEFAULT_BRUSH_COLORS.arrows, green: '#112233' },
    };
    window.dispatchEvent(
      new MessageEvent('message', {
        data: { type: 'ln-ext:board-shapes', shapes: { live: true, colors } },
        source: window,
      }),
    );
    await untilDrawn();
    expect(layer()?.innerHTML).toContain('rgba(17,34,51,0.8)');
  });

  it('draws again when the board turns round', async () => {
    showMate();
    renderBoard({ orientation: 'white', shapes: [] });
    await untilDrawn();
    expect(mateLayer()?.innerHTML).toContain('--ln-ext-king-column:4;--ln-ext-king-row:7');
    document.querySelector('.cg-wrap')?.classList.replace('orientation-white', 'orientation-black');
    await untilDrawn();
    expect(mateLayer()?.innerHTML).toContain('--ln-ext-king-column:3;--ln-ext-king-row:0');
  });

  it('names the checkmate in the page’s language', async () => {
    showMate();
    renderBoard({ orientation: 'white', shapes: [] });
    await untilDrawn();
    const pip = mateLayer()?.querySelector('.ln-ext-mate__pip');
    expect(pip?.getAttribute('aria-label')).toBe(labels.fr);
  });
});
