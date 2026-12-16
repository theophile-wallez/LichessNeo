import { zlibSync } from 'fflate';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NEO } from '#content/colors/built-in.ts';
import { StorageKey } from '#shared/storage.ts';
import { createBackup, restoreBackup } from './backup.ts';
import { parseSettings, SettingsSchema, type Settings } from './settings.ts';

vi.mock('#content/packs/store.ts', () => ({ readPacks: () => Promise.resolve([]) }));

const customThemes = Array.from({ length: 24 }, (_, i) => ({
  id: `custom-${i}`,
  name: `Theme ${i}`.padEnd(32, 'x'),
  light: NEO.light,
  dark: NEO.dark,
}));
const replies = Array.from({ length: 10 }, (_, i) => String(i).padStart(140, '界'));
const chatReplies = { start: replies.slice(0, 5), end: replies.slice(5) };
const full = parseSettings({ customThemes, chatReplies, coachMotion: false });
const small = parseSettings({ chatReplies: { end: ['Thanks!'] }, coachBoard: false });

// 0.2.546 compressed the whole object, including settings older versions understand.
function packed(settings: Settings): { zlib: string } {
  const bytes = new TextEncoder().encode(JSON.stringify(settings));
  return { zlib: btoa(String.fromCharCode(...zlibSync(bytes))) };
}

const key = StorageKey.settings;
let items: Record<string, unknown>;
const listeners = new Set<(changes: unknown, area: string) => void>();

function write(values: Record<string, unknown>): Promise<void> {
  const changes: Record<string, unknown> = {};
  for (const [name, newValue] of Object.entries(values)) {
    if (JSON.stringify(items[name]) === JSON.stringify(newValue)) continue;
    changes[name] = { newValue };
    items[name] = newValue;
  }
  if (Object.keys(changes).length) {
    for (const listener of listeners) listener(changes, 'sync');
  }
  return Promise.resolve();
}

beforeEach(() => {
  items = {};
  listeners.clear();
  localStorage.clear();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.stubGlobal('chrome', {
    runtime: { id: 'test', getManifest: () => ({ version: '1' }) },
    storage: {
      sync: { get: () => Promise.resolve({ ...items }), set: write },
      onChanged: {
        addListener: (listener: (changes: unknown, area: string) => void) =>
          listeners.add(listener),
      },
    },
  });
});

// Each tab has its own cache and listeners, but they share the same sync area.
async function openTab() {
  vi.resetModules();
  const tab = await import('./settings.ts');
  const { promise, resolve } = Promise.withResolvers<void>();
  tab.onSettingsRead(resolve);
  await promise;
  return tab;
}

// 0.2.545 knew only the plain schema and rewrote that one key on each change.
function muteInOlderBrowser(): Promise<void> {
  const settings = SettingsSchema.parse(items[key]);
  return write({ [key]: { ...settings, uiSounds: false } });
}

describe('settings shared with an older browser', () => {
  it('keeps themes and replies when the old browser changes only the sounds', async () => {
    const tab = await openTab();
    await tab.updateSettings(() => full);
    await muteInOlderBrowser();
    const expected = { ...full, uiSounds: false };
    expect(tab.currentSettings()).toEqual(expected);
    expect((await openTab()).currentSettings()).toEqual(expected);
  });

  it('keeps oversized themes even when the replies already fit', async () => {
    const themes = customThemes.map(({ id, light, dark }, i) => ({
      id,
      light,
      dark,
      name: String(i).padStart(32, '界'),
    }));
    const quickPairing = Array.from({ length: 12 }, (_, i) => ({
      custom: {
        variant: 'standard',
        rated: true,
        clocks: Array.from({ length: 4 }, (_, j) => ({ minutes: i + 1, increment: j })),
      },
    }));
    const tab = await openTab();
    for (const replies of [small.chatReplies, chatReplies]) {
      const settings = parseSettings({ customThemes: themes, quickPairing, chatReplies: replies });
      await tab.updateSettings(() => settings);
      await muteInOlderBrowser();
      expect((await openTab()).currentSettings()).toEqual({ ...settings, uiSounds: false });
    }
  });

  it('migrates a 0.2.546 save on first read, before any local change', async () => {
    items[key] = packed(full);
    const tab = await openTab();
    expect(tab.currentSettings()).toEqual(full);
    await muteInOlderBrowser();
    expect((await createBackup()).settings).toEqual({ ...full, uiSounds: false });
    expect(tab.currentSettings()).toEqual({ ...full, uiSounds: false });
  });

  it('keeps a rejected migration readable and retries on reload', async () => {
    items[key] = packed(full);
    vi.spyOn(chrome.storage.sync, 'set').mockRejectedValueOnce(new Error('quota'));
    expect((await openTab()).currentSettings()).toEqual(full);
    expect((await createBackup()).settings).toEqual(full);
    const reopened = await openTab();
    await muteInOlderBrowser();
    expect(reopened.currentSettings()).toEqual({ ...full, uiSounds: false });
  });

  it('follows a reply-only change and drops the overflow on a smaller restore', async () => {
    const backup = await createBackup();
    const tab = await openTab();
    await restoreBackup({ ...backup, settings: full });
    const changed = { ...chatReplies, start: chatReplies.start.toReversed() };
    await (await openTab()).saveSetting('chatReplies', changed);
    await muteInOlderBrowser();
    expect(tab.currentSettings()).toEqual({ ...full, chatReplies: changed, uiSounds: false });
    await restoreBackup({ ...backup, settings: small });
    expect(tab.currentSettings()).toEqual(small);
    expect((await createBackup()).settings).toEqual(small);
  });

  it('refuses to overwrite an unreadable overflow with defaults', async () => {
    const tab = await openTab();
    await tab.updateSettings(() => full);
    items['ln-ext-settings-overflow'] = { zlib: '!' };
    const reopened = await openTab();
    const failed = vi.fn<() => void>();
    reopened.onSettingsError(failed);
    await reopened.saveSetting('uiSounds', false);
    expect(failed).toHaveBeenCalledOnce();
    await expect(createBackup()).rejects.toMatchObject({ name: 'InvalidCharacterError' });
  });
});
