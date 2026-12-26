import { afterEach, describe, expect, it, vi } from 'vitest';
import { BoardShapesSchema, DEFAULT_BRUSH_COLORS } from '#shared/board/brushes.ts';
import { flush } from '#shared/testing/timers.ts';
import { z } from 'zod/mini';

// The message the page world hears the board shapes from (#shared/protocol.ts).
const BoardShapesMessage = z.object({
  type: z.literal('ln-ext:board-shapes'),
  shapes: BoardShapesSchema,
});

const PICKED = {
  ...DEFAULT_BRUSH_COLORS,
  arrows: { ...DEFAULT_BRUSH_COLORS.arrows, red: '#112233' },
};

/** A fresh content script, its settings read from `stored`; what it tells the page world. */
async function started(stored: () => unknown): Promise<() => unknown[]> {
  vi.stubGlobal('chrome', {
    runtime: { id: 'test' },
    storage: {
      sync: { get: () => Promise.resolve({ 'ln-ext-settings': stored() }) },
      onChanged: { addListener: () => {} },
    },
  });
  const posted = vi.spyOn(window, 'postMessage').mockImplementation(() => {});
  // The settings are read once per content script.
  vi.resetModules();
  const { boardShapes } = await import('./index.ts');
  boardShapes.start();
  await flush();
  return () =>
    posted.mock.calls
      .map(([message]) => BoardShapesMessage.safeParse(message).data?.shapes)
      .filter(shapes => shapes !== undefined);
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('the board shapes', () => {
  it('keeps the settings’ for the page world, and tells it', async () => {
    const told = await started(() => ({ liveShapes: false, brushColors: PICKED }));
    const shapes = { live: false, colors: PICKED };
    expect(told()).toEqual([shapes]);
    expect(JSON.parse(localStorage.getItem('ln-ext-board-shapes') ?? 'null')).toEqual(shapes);
  });

  it('tells nothing the page world already has', async () => {
    localStorage.setItem(
      'ln-ext-board-shapes',
      JSON.stringify({ live: true, colors: DEFAULT_BRUSH_COLORS }),
    );
    const told = await started(() => ({}));
    expect(told()).toEqual([]);
  });

  it('draws in the default colors when the stored ones can’t be read', async () => {
    const told = await started(() => ({
      liveShapes: false,
      brushColors: { arrows: { green: 'orange' } },
    }));
    expect(told()).toEqual([{ live: false, colors: DEFAULT_BRUSH_COLORS }]);
  });
});
