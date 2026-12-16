import { onDomReady, queryOne } from '#shared/dom.ts';
import type { Feature } from '#shared/features.ts';
import { currentSettings, onSettings, type Settings } from '#content/settings/settings.ts';
import { buildFavorites, SECTION, showFavorites } from './menu.ts';

// The settings the user pinned (with the star on their settings card,
// stars.ts), in the user menu over its own sub-menus, when there are any.

// The menu's main pane, the one with its sub-menus: not one of those, open in its place.
function mainPane(): { pane: HTMLElement; subs: HTMLElement } | null {
  const app = document.getElementById('dasher_app');
  const subs = app && queryOne(app, ':scope > div > .subs', HTMLElement);
  const pane = subs?.parentElement;
  return subs && pane ? { pane, subs } : null;
}

// Puts the section in the pane, and shows `settings` in it when they changed. Only then: a
// pick redraws its select's button, which wakes the observer before the select's `change`.
function syncMenu(settings?: Settings): void {
  const main = mainPane();
  if (!main) return;
  const shown = settings ?? currentSettings();
  const keys = shown.favoriteSettings;
  const section = queryOne(main.pane, `:scope > .${SECTION}`, HTMLElement);
  if (section?.dataset.lnExtKeys === keys.join(' ')) {
    if (settings) showFavorites(section, settings);
    return;
  }
  section?.remove();
  if (keys.length > 0) main.pane.insertBefore(buildFavorites(keys, shown), main.subs);
}

export const favorites: Feature = {
  name: 'favorites',
  start: () => {
    onSettings(syncMenu);
    // Lichess draws the menu when first opened, and its main pane again on the way back from a
    // sub-menu: watched rather than polled, so the pane never shows without its favorites.
    onDomReady(() => {
      const parent = document.getElementById('dasher_app')?.parentElement;
      if (!parent) return;
      new MutationObserver(() => syncMenu()).observe(parent, { childList: true, subtree: true });
      syncMenu(currentSettings());
    });
  },
};
