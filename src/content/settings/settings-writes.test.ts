import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NEO } from '#content/colors/built-in.ts';
import { StorageKey } from '#shared/storage.ts';
import { flush } from '#shared/testing/timers.ts';

// chrome.storage.sync, its reads answered or failed only when the test says so.
const synced = new Map<string, unknown>();
let reads: { resolve: () => void; reject: (error: Error) => void }[] = [];

beforeEach(() => {
  vi.resetModules();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.stubGlobal('chrome', {
    runtime: { id: 'test' },
    storage: {
      sync: {
        get: () =>
          new Promise((resolve, reject) =>
            reads.push({ resolve: () => resolve(Object.fromEntries(synced)), reject }),
          ),
        set: (items: Record<string, unknown>) => {
          for (const [key, value] of Object.entries(items)) synced.set(key, value);
          return Promise.resolve();
        },
      },
      onChanged: { addListener: () => {} },
    },
  });
});

afterEach(() => {
  synced.clear();
  reads = [];
});

const settingsModule = () => import('./settings.ts');
const stored = (): unknown => synced.get('ln-ext-settings');
const size = (key: string, value: unknown): number =>
  new TextEncoder().encode(key + JSON.stringify(value)).length;

/** Answers the oldest read waiting, or fails it. */
async function answer(failed = false): Promise<void> {
  const read = reads.shift();
  if (failed) read?.reject(new Error('blocked'));
  else read?.resolve();
  await flush();
}

describe('the settings’ writes', () => {
  it('keeps a full set of themes and long Unicode replies across a reload within the item quota', async () => {
    const { currentSettings, updateSettings, MAX_CUSTOM_THEMES } = await settingsModule();
    currentSettings();
    await answer();
    const customThemes = Array.from({ length: MAX_CUSTOM_THEMES }, (_, i) => ({
      id: `custom-${i}`,
      name: `Theme ${i}`.padEnd(32, 'x'),
      light: NEO.light,
      dark: NEO.dark,
    }));
    const replies = Array.from({ length: 10 }, (_, i) => String(i).padStart(140, '界'));
    const chatReplies = { start: replies.slice(0, 5), end: replies.slice(5) };
    await updateSettings(settings => ({ ...settings, customThemes, chatReplies }));
    expect(size(StorageKey.settings, currentSettings())).toBeGreaterThan(8192);
    for (const [key, value] of synced) expect(size(key, value)).toBeLessThanOrEqual(8192);
    vi.resetModules();
    const reloaded = await settingsModule();
    reloaded.currentSettings();
    await answer();
    expect(reloaded.currentSettings()).toMatchObject({ customThemes, chatReplies });
  });

  it('reverts a rejected save to the last successful one and reports it', async () => {
    const { currentSettings, saveSetting, onSettingsError } = await settingsModule();
    currentSettings();
    await answer();
    await saveSetting('uiSounds', false);
    const report = vi.fn<() => void>();
    onSettingsError(report);
    vi.spyOn(chrome.storage.sync, 'set').mockRejectedValueOnce(new Error('quota'));
    await saveSetting('uiSounds', true);
    expect(currentSettings().uiSounds).toBe(false);
    expect(stored()).toMatchObject({ uiSounds: false });
    expect(report).toHaveBeenCalledOnce();
  });

  it('wait for the stored settings, and change them rather than the defaults', async () => {
    synced.set('ln-ext-settings', { uiSounds: false, gameIntro: 'salute' });
    const { saveSetting, currentSettings } = await settingsModule();
    currentSettings();
    const saved = saveSetting('coachBoard', false);
    await flush();
    expect(stored()).toEqual({ uiSounds: false, gameIntro: 'salute' });
    await answer();
    await saved;
    expect(stored()).toMatchObject({ uiSounds: false, gameIntro: 'salute', coachBoard: false });
  });

  it('apply each over the one before, when several wait for the read', async () => {
    synced.set('ln-ext-settings', { gameIntro: 'salute' });
    const { saveSetting } = await settingsModule();
    const first = saveSetting('uiSounds', false);
    const second = saveSetting('coachBoard', false);
    await answer();
    await Promise.all([first, second]);
    expect(stored()).toMatchObject({ gameIntro: 'salute', uiSounds: false, coachBoard: false });
  });

  it('try the read again after it failed, and write nothing if that fails too', async () => {
    synced.set('ln-ext-settings', { gameIntro: 'salute' });
    const { saveSetting, currentSettings } = await settingsModule();
    currentSettings();
    await answer(true);
    const saved = saveSetting('uiSounds', false);
    await flush();
    expect(reads).toHaveLength(1);
    await answer(true);
    await saved;
    expect(stored()).toEqual({ gameIntro: 'salute' });
    expect(currentSettings().uiSounds).toBe(true);

    const again = saveSetting('uiSounds', false);
    await flush();
    await answer();
    await again;
    expect(stored()).toMatchObject({ gameIntro: 'salute', uiSounds: false });
  });

  it('leave the listeners alone on a failed read, but say the storage answered', async () => {
    const { onSettings, onSettingsRead, settingsRead } = await settingsModule();
    const changes = vi.fn<() => void>();
    const answered = vi.fn<() => void>();
    onSettings(changes);
    onSettingsRead(answered);
    expect(settingsRead()).toBe(false);
    await answer(true);
    expect(settingsRead()).toBe(true);
    expect(answered).toHaveBeenCalledOnce();
    expect(changes).not.toHaveBeenCalled();
  });

  it('keep a sidebar the user picked, and read one they didn’t as the rail', async () => {
    synced.set('ln-ext-settings', { navigation: 'sidebar', uiSounds: false });
    const { currentSettings, updateSettings } = await settingsModule();
    currentSettings();
    await answer();
    expect(currentSettings().navigation).toBe('rail');
    await updateSettings(settings => ({
      ...settings,
      navigation: 'sidebar',
      navigationPicked: true,
    }));
    expect(stored()).toMatchObject({ navigation: 'sidebar', navigationPicked: true });
    expect(currentSettings().navigation).toBe('sidebar');
  });
});
