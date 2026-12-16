import { z } from 'zod/mini';
import { setData } from '#shared/dom.ts';
import type { Feature } from '#shared/features.ts';
import { readStored, StorageKey, writeStored } from '#shared/storage.ts';
import {
  DEFAULT_NAVIGATION,
  NavigationSchema,
  onSettings,
  type Settings,
} from '#content/settings/settings.ts';

// What Lichess's header turns into from 1020px, as the settings pick: the sidebar,
// with the open section's pages under it or not, folded to its icons or not
// (collapse.ts); a rail, folded for good with its labels under its icons; or a
// header across the top (styles/sidebar). Both choices are kept in the page's
// storage and read at document_start, so a page never shows another shape first.

type Navigation = Settings['navigation'];

export const isCollapsed = (): boolean =>
  readStored(StorageKey.sidebarCollapsed, z.literal('1')) !== null;

const keptNavigation = (): Navigation | null => readStored(StorageKey.navigation, NavigationSchema);

const storedNavigation = (): Navigation => keptNavigation() ?? DEFAULT_NAVIGATION;

// Words of `data-ln-ext-sidebar`: the rail takes the folded sidebar's rules (collapsed.css).
function shape(navigation: Navigation): string | null {
  if (navigation === 'header') return 'header';
  if (navigation === 'rail') return 'collapsed rail';
  if (isCollapsed()) return 'collapsed';
  return navigation === 'unfolded' ? 'unfolded' : null;
}

/** Marks <html> with the shape to show, in `data-ln-ext-sidebar`. */
export function showNavigation(): void {
  setData(document.documentElement, 'lnExtSidebar', shape(storedNavigation()));
}

// The copy is kept even when it's the default, so a later default can't show first.
function followSettings(settings: Settings): void {
  const { navigation } = settings;
  if (navigation !== keptNavigation()) writeStored(StorageKey.navigation, navigation);
  // Another tab can update the shared copy before this document hears the change.
  const next = shape(navigation);
  if ((document.documentElement.dataset.lnExtSidebar ?? null) === next) return;
  setData(document.documentElement, 'lnExtSidebar', next);
  // The board moved: chessground keeps its old bounds until a scroll clears them.
  document.dispatchEvent(new Event('scroll'));
}

export const navigation: Feature = {
  name: 'navigation',
  start: () => {
    showNavigation();
    onSettings(followSettings);
  },
};
