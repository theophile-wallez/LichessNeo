import { beforeEach, describe, expect, it, vi } from 'vitest';
import { queryAll, queryOne } from '#shared/dom.ts';
import { MOVE_CLASSES } from '#shared/move-classes.ts';
import { flush } from '#shared/testing/timers.ts';

// chrome.storage.sync, as the settings read and write it.
const synced = new Map<string, unknown>();

beforeEach(() => {
  synced.clear();
  vi.stubGlobal('chrome', {
    i18n: {
      getMessage: (name: string, substitutions: readonly string[] = []) =>
        [name, ...substitutions].join(':'),
    },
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

async function buildCard(stored?: Record<string, unknown>): Promise<HTMLElement> {
  if (stored) synced.set('ln-ext-settings', stored);
  const { buildMoveBadgesCard } = await import('./move-badges-card.ts');
  const list = buildMoveBadgesCard();
  document.body.replaceChildren(list);
  await flush();
  const card = queryOne(list, '.ln-ext-move-badges', HTMLElement);
  if (!card) throw new Error('no card');
  return card;
}

const tile = (card: HTMLElement, moveClass: string): HTMLButtonElement | null =>
  queryOne(card, `[data-ln-ext-class='${moveClass}']`, HTMLButtonElement);

const preset = (card: HTMLElement, kind: 'all' | 'none'): HTMLButtonElement | null =>
  queryOne(card, `[data-ln-ext-preset='${kind}']`, HTMLButtonElement);

const pressed = (card: HTMLElement): string[] =>
  queryAll(card, "[data-ln-ext-class][aria-pressed='true']", HTMLElement).map(
    element => element.dataset.lnExtClass ?? '',
  );

const count = (card: HTMLElement): HTMLElement | null =>
  queryOne(card, '.ln-ext-drawings__count', HTMLElement);

const stored = (): unknown => synced.get('ln-ext-settings');

describe('the move evaluations’ card', () => {
  it('shows every move class until told otherwise', async () => {
    const card = await buildCard();
    expect(pressed(card)).toEqual([...MOVE_CLASSES]);
    expect(preset(card, 'all')?.getAttribute('aria-pressed')).toBe('true');
    expect(preset(card, 'none')?.getAttribute('aria-pressed')).toBe('false');
    expect(count(card)?.hidden).toBe(true);
  });

  it('hides one class, shows how many remain, and clears All and None', async () => {
    const card = await buildCard();
    tile(card, 'book')?.click();
    await flush();
    expect(pressed(card)).not.toContain('book');
    expect(stored()).toMatchObject({ moveBadges: true, moveBadgesHidden: ['book'] });
    expect(preset(card, 'all')?.getAttribute('aria-pressed')).toBe('false');
    expect(preset(card, 'none')?.getAttribute('aria-pressed')).toBe('false');
    expect(count(card)?.hidden).toBe(false);
    expect(count(card)?.textContent).toBe('drawingsCount:9:10');
  });

  it('turns every class off with None and back on with All', async () => {
    const card = await buildCard({ moveBadgesHidden: ['book'] });
    preset(card, 'none')?.click();
    await flush();
    expect(stored()).toMatchObject({ moveBadges: false, moveBadgesHidden: [] });
    expect(pressed(card)).toEqual([]);
    expect(card.dataset.lnExtOn).toBeUndefined();
    preset(card, 'all')?.click();
    await flush();
    expect(stored()).toMatchObject({ moveBadges: true, moveBadgesHidden: [] });
    expect(pressed(card)).toEqual([...MOVE_CLASSES]);
  });

  it('shows the single class picked after None, and returns to None when unchecked', async () => {
    const card = await buildCard({ moveBadges: false });
    expect(preset(card, 'none')?.getAttribute('aria-pressed')).toBe('true');
    tile(card, 'blunder')?.click();
    await flush();
    expect(pressed(card)).toEqual(['blunder']);
    expect(stored()).toMatchObject({
      moveBadges: true,
      moveBadgesHidden: MOVE_CLASSES.filter(moveClass => moveClass !== 'blunder'),
    });
    tile(card, 'blunder')?.click();
    await flush();
    expect(stored()).toMatchObject({ moveBadges: false, moveBadgesHidden: [] });
    expect(preset(card, 'none')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('switches the tile icons between icons and dots when classStyle changes', async () => {
    const card = await buildCard();
    const { saveSetting } = await import('./settings.ts');
    const iconHtml = (): string =>
      queryOne(tile(card, 'best') ?? card, '.ln-ext-move-badge__icon', HTMLElement)?.innerHTML ??
      '';
    const before = iconHtml();
    await saveSetting('classStyle', 'dots');
    await flush();
    const asDot = iconHtml();
    expect(asDot).not.toBe(before);
    await saveSetting('classStyle', 'icons');
    await flush();
    expect(iconHtml()).toBe(before);
  });
});
