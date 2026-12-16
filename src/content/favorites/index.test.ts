import { beforeEach, describe, expect, it, vi } from 'vitest';
import { queryAll, queryOne } from '#shared/dom.ts';
import { flush } from '#shared/testing/timers.ts';
import { parseSettings, updateSettings } from '#content/settings/settings.ts';
import { favorites } from './index.ts';

// chrome.storage.sync, as the settings read and write it: the sounds off, two favorites pinned.
const synced = new Map<string, unknown>([
  [
    'ln-ext-settings',
    {
      uiSounds: false,
      sidebarRating: 'mostPlayed',
      favoriteSettings: ['uiSounds', 'sidebarRating'],
    },
  ],
]);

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

// The user menu's main pane as Lichess draws it once opened: its links, sub-menus and ping.
const MAIN_PANE = `<div>
  <div class="links"><a class="user-link" href="/@/someone">Profile</a></div>
  <div class="subs"><button class="sub language">Language</button><button class="sub">Sound</button></div>
  <div class="status"></div>
</div>`;

const app = (): HTMLElement => {
  const element = document.getElementById('dasher_app');
  if (!element) throw new Error('no menu');
  return element;
};
const section = (): HTMLElement | null => queryOne(app(), '.ln-ext-favs', HTMLElement);
const stored = () => parseSettings(synced.get('ln-ext-settings'));

// The menu's frame is in the page from the start: the feature watches it once.
document.body.innerHTML = '<div class="dasher"><div id="dasher_app" class="dropdown"></div></div>';
favorites.start();

async function openMenu(): Promise<void> {
  app().replaceChildren();
  await flush();
  app().innerHTML = MAIN_PANE;
  await flush();
}

describe('the user menu’s favorites', () => {
  it('list the pinned settings over the sub-menus, in their order', async () => {
    await openMenu();
    expect(section()?.nextElementSibling?.classList.contains('subs')).toBe(true);
    const rows = queryAll(app(), '.ln-ext-fav', HTMLElement).map(row => row.dataset.lnExtSetting);
    expect(rows).toEqual(['uiSounds', 'sidebarRating']);
  });

  it('flip a switch from anywhere on its row', async () => {
    await openMenu();
    queryOne(app(), "[data-ln-ext-setting='uiSounds'] .ln-ext-fav__name", HTMLElement)?.click();
    expect(stored().uiSounds).toBe(true);
    await flush();
    const button = queryOne(app(), "[data-ln-ext-setting='uiSounds'] .ln-ext-switch", HTMLElement);
    expect(button?.getAttribute('aria-checked')).toBe('true');
  });

  it('keep a choice the menu redraws before its change', async () => {
    await openMenu();
    const select = queryOne(app(), '.ln-ext-fav__select', HTMLSelectElement);
    if (!select) throw new Error('no select');
    select.value = 'blitz';
    // Chrome redraws the select's button with the pick, waking the menu's observer, then
    // sends the change.
    select.append(document.createElement('span'));
    await flush();
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(stored().sidebarRating).toBe('blitz');
  });

  it('leave a sub-menu alone, and go once nothing is pinned', async () => {
    await openMenu();
    app().innerHTML = '<div class="sub board"><button class="head">Board</button></div>';
    await flush();
    expect(section()).toBeNull();
    app().innerHTML = MAIN_PANE;
    await flush();
    expect(section()).not.toBeNull();
    await updateSettings(settings => ({ ...settings, favoriteSettings: [] }));
    expect(section()).toBeNull();
  });
});
