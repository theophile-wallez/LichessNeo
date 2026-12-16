import { beforeEach, describe, expect, it, vi } from 'vitest';
import { html } from '#shared/html.ts';
import { queryAll, queryOne } from '#shared/dom.ts';
import { flush } from '#shared/testing/timers.ts';
import { parseSettings } from '#content/settings/settings.ts';
import { buildSwitchList } from '#content/settings/switch-list.ts';
import { addFavoriteStars } from './stars.ts';

// chrome.storage.sync, as the settings read and write it, with nothing pinned yet.
const synced = new Map<string, unknown>([['ln-ext-settings', { favoriteSettings: [] }]]);

beforeEach(() => {
  vi.stubGlobal('chrome', {
    i18n: { getMessage: (name: string) => name },
    runtime: { id: 'test' },
    storage: {
      sync: {
        get: (key: string) => Promise.resolve({ [key]: synced.get(key) }),
        set: (items: Record<string, unknown>) => {
          for (const [key, value] of Object.entries(items)) synced.set(key, value);
          return Promise.resolve();
        },
      },
      onChanged: { addListener: () => {} },
    },
  });
});

// A card that can be a favorite, and the roundness' slider, which can't.
const roundness = html`<div class="ln-ext-setting" data-ln-ext-setting="roundness">
  <div class="ln-ext-setting__text"><h2 class="ln-ext-setting__title">settingRoundness</h2></div>
</div>`;

async function buildPage(): Promise<HTMLElement> {
  const page = buildSwitchList(
    [{ key: 'uiSounds', title: 'settingUiSounds', body: 'settingUiSoundsBody' }],
    roundness,
  );
  addFavoriteStars(page);
  await flush();
  return page;
}

const starOf = (page: HTMLElement): HTMLButtonElement | null =>
  queryOne(page, "[data-ln-ext-setting='uiSounds'] .ln-ext-fav-star", HTMLButtonElement);
const pinned = (): unknown => parseSettings(synced.get('ln-ext-settings')).favoriteSettings;

describe('the settings’ favorite stars', () => {
  it('star the cards that can be favorites, beside their title', async () => {
    const page = await buildPage();
    expect(queryAll(page, '.ln-ext-fav-star', HTMLButtonElement)).toHaveLength(1);
    const head = starOf(page)?.parentElement;
    expect(head?.classList.contains('ln-ext-setting__head')).toBe(true);
    expect(head?.firstElementChild?.textContent).toBe('settingUiSounds');
    expect(starOf(page)?.getAttribute('aria-label')).toBe('favoritePin');
  });

  it('pin a setting to the menu, and unpin it', async () => {
    const page = await buildPage();
    starOf(page)?.click();
    expect(pinned()).toEqual(['uiSounds']);
    expect(starOf(page)?.dataset.lnExtPinned).toBe('');
    expect(starOf(page)?.getAttribute('aria-label')).toBe('favoriteUnpin');
    starOf(page)?.click();
    expect(pinned()).toEqual([]);
    expect(starOf(page)?.dataset.lnExtPinned).toBeUndefined();
  });
});
