import { beforeEach, describe, expect, it, vi } from 'vitest';
import { queryAll, queryOne } from '#shared/dom.ts';
import { DEFAULT_BRUSH_COLORS } from '#shared/board/brushes.ts';
import { flush } from '#shared/testing/timers.ts';

// chrome.storage.sync, as the settings read and write it.
const synced = new Map<string, unknown>();

beforeEach(() => {
  synced.clear();
  vi.stubGlobal('chrome', {
    i18n: { getMessage: (name: string) => name },
    runtime: { id: 'test' },
    storage: {
      sync: {
        get: () => Promise.resolve(Object.fromEntries(synced)),
        set: (items: Record<string, unknown>) => {
          for (const [key, value] of Object.entries(items)) synced.set(key, value);
          return Promise.resolve();
        },
      },
      onChanged: { addListener: () => {} },
    },
  });
  vi.resetModules();
});

async function buildCards(stored?: Record<string, unknown>): Promise<HTMLElement> {
  if (stored) synced.set('ln-ext-settings', stored);
  const { buildBoardShapesCards } = await import('./board-shapes-card.ts');
  const list = buildBoardShapesCards();
  document.body.replaceChildren(list);
  await flush();
  return list;
}

const swatch = (list: HTMLElement, kind: string, brush: string): HTMLInputElement => {
  const input = queryOne(
    list,
    `.ln-ext-brushes__swatch[data-ln-ext-kind='${kind}'][data-ln-ext-brush='${brush}'] input`,
    HTMLInputElement,
  );
  if (!input) throw new Error(`no ${kind} swatch for ${brush}`);
  return input;
};

const reset = (list: HTMLElement): HTMLButtonElement | null =>
  queryOne(list, '.ln-ext-brushes__reset', HTMLButtonElement);

const storedColors = (): unknown => {
  const settings = synced.get('ln-ext-settings');
  return settings && typeof settings === 'object' && 'brushColors' in settings
    ? settings.brushColors
    : undefined;
};

function pick(input: HTMLInputElement, color: string, event: 'input' | 'change'): void {
  input.value = color;
  input.dispatchEvent(new Event(event, { bubbles: true }));
}

describe('the board shapes’ cards', () => {
  it('has the live drawing’s switch, on until switched off', async () => {
    const list = await buildCards();
    const live = queryOne(list, "[data-ln-ext-setting='liveShapes'] .ln-ext-switch", HTMLElement);
    expect(live?.getAttribute('aria-checked')).toBe('true');
    live?.click();
    await flush();
    expect(synced.get('ln-ext-settings')).toMatchObject({ liveShapes: false });
  });

  it('shows a swatch per key for the arrows and the squares, in the colors kept', async () => {
    const colors = {
      ...DEFAULT_BRUSH_COLORS,
      squares: { ...DEFAULT_BRUSH_COLORS.squares, blue: '#010203' },
    };
    const list = await buildCards({ brushColors: colors });
    expect(queryAll(list, '.ln-ext-brushes__swatch input', HTMLInputElement)).toHaveLength(8);
    expect(swatch(list, 'arrows', 'green').value).toBe('#ffaa00');
    expect(swatch(list, 'squares', 'blue').value).toBe('#010203');
    expect(reset(list)?.disabled).toBe(false);
  });

  it('follows the picker as it’s dragged, and saves the color once picked', async () => {
    const list = await buildCards();
    const input = swatch(list, 'arrows', 'red');
    pick(input, '#123456', 'input');
    await flush();
    expect(input.closest('label')?.style.getPropertyValue('--ln-ext-swatch')).toBe('#123456');
    expect(storedColors()).toBeUndefined();
    pick(input, '#123456', 'change');
    await flush();
    expect(storedColors()).toEqual({
      ...DEFAULT_BRUSH_COLORS,
      arrows: { ...DEFAULT_BRUSH_COLORS.arrows, red: '#123456' },
    });
    expect(reset(list)?.disabled).toBe(false);
  });

  it('puts the default colors back, and has nothing to reset then', async () => {
    const list = await buildCards();
    expect(reset(list)?.disabled).toBe(true);
    pick(swatch(list, 'squares', 'green'), '#000000', 'change');
    await flush();
    reset(list)?.click();
    await flush();
    expect(storedColors()).toEqual(DEFAULT_BRUSH_COLORS);
    expect(swatch(list, 'squares', 'green').value).toBe('#eb6150');
    expect(reset(list)?.disabled).toBe(true);
  });
});
