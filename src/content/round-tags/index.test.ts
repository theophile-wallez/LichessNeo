import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KNOWN_ROUND_NAMES, roundToken, type RoundNames } from '#shared/lichess-dom/round-tags.ts';
import { StorageKey } from '#shared/storage.ts';
import { RENAMED, roundMarkup } from './fixtures.ts';

const TICK_MS = 250;
const SHEET = `${roundToken('rmoves')} ${roundToken('move')}.${roundToken('active')}{color:red}`;

/** The feature and its loop afresh, as on a page load. */
async function load(): Promise<{ readonly roundNames: () => RoundNames }> {
  vi.resetModules();
  const feature = await import('./index.ts');
  const { startSyncLoop } = await import('#content/sync-loop.ts');
  feature.roundTags.start();
  startSyncLoop();
  return feature;
}

const sheet = (): string | null | undefined =>
  document.getElementById('ln-ext-round-tags')?.textContent;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('LN_EXT_ROUND_SHEET', SHEET);
  vi.stubGlobal('chrome', {
    runtime: { getURL: (path: string) => `chrome-extension://id/${path}` },
  });
  localStorage.clear();
  document.head.innerHTML = '';
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('the move list under names of Lichess’s new release', () => {
  it('gets our rules under those names, and keeps them for the next page', async () => {
    document.body.innerHTML = roundMarkup({ names: RENAMED, moves: ['e4', 'e5'] });
    const { roundNames } = await load();
    vi.advanceTimersByTime(TICK_MS);
    expect(sheet()).toBe('k2pw w8xc.Rj5s{color:red}');
    expect(roundNames().active).toBe('Rj5s');

    document.head.innerHTML = '';
    document.body.innerHTML = '';
    await load();
    expect(sheet()).toBe('k2pw w8xc.Rj5s{color:red}');
  });

  it('gets no sheet of its own under the names our stylesheets know', async () => {
    document.body.innerHTML = roundMarkup({ names: KNOWN_ROUND_NAMES, moves: ['e4'] });
    await load();
    vi.advanceTimersByTime(TICK_MS);
    expect(sheet()).toBeUndefined();
  });

  it('drops the sheet kept from a page whose names are gone', async () => {
    localStorage.setItem(StorageKey.roundTags, JSON.stringify(RENAMED));
    // The page as served, before Lichess draws its game.
    document.body.innerHTML = '<main class="round"></main>';
    await load();
    expect(sheet()).toBe('k2Pw w8Xc.Rj5s{color:red}');
    document.body.innerHTML = roundMarkup({ names: KNOWN_ROUND_NAMES, moves: ['e4'] });
    vi.advanceTimersByTime(TICK_MS);
    expect(sheet()).toBeUndefined();
  });
});
