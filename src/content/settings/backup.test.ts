import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Pack } from '#shared/packs/pack.ts';
import { fakePack } from '#shared/testing/packs.ts';
import { writePack } from '#content/packs/store.ts';
import { createBackup, restoreBackup } from './backup.ts';
import { readBackup } from './backup-file.ts';
import { parseSettings } from './settings.ts';

// happy-dom has no IndexedDB. Keep the files by id so a failed restore can be read back.
const packs = new Map<string, Pack>();
vi.mock('#content/packs/store.ts', () => ({
  readPacks: () => Promise.resolve([...packs.values()]),
  writePack: vi.fn<(pack: Pack) => Promise<void>>(pack => {
    packs.set(pack.id, pack);
    return Promise.resolve();
  }),
  deletePack: (id: string) => {
    packs.delete(id);
    return Promise.resolve();
  },
}));

const WOOD = fakePack('ann/packs/main/wood/');
const CLICKS = fakePack('ann/packs/main/clicks/', ['sound']);
const synced = new Map<string, unknown>();
const sync = vi.fn<(items: Record<string, unknown>) => Promise<void>>(items => {
  for (const [key, value] of Object.entries(items)) synced.set(key, value);
  return Promise.resolve();
});

beforeEach(() => {
  packs.clear();
  synced.clear();
  localStorage.clear();
  vi.mocked(writePack).mockClear();
  vi.stubGlobal('chrome', {
    runtime: { id: 'test', getManifest: () => ({ version: '2.4.12' }) },
    storage: {
      sync: {
        get: (key: string) => Promise.resolve({ [key]: synced.get(key) }),
        set: sync,
      },
      onChanged: { addListener: () => {} },
    },
  });
});

describe('the settings’ backup', () => {
  it('holds the synced settings, the picks and the packs, not the caches', async () => {
    synced.set('ln-ext-settings', { gameIntro: 'off' });
    localStorage.setItem('ln-ext-board', WOOD.id);
    localStorage.setItem('ln-ext-custom-board', '{"light":"#eeeeee"}');
    localStorage.setItem('ln-ext-review-index', '[]');
    packs.set(WOOD.id, WOOD);
    const backup = await createBackup();
    expect(backup.settings).toEqual({ ...parseSettings({}), gameIntro: 'off' });
    expect(backup.stored).toEqual({ board: WOOD.id, customBoard: '{"light":"#eeeeee"}' });
    expect(backup.packs).toEqual([WOOD]);
    expect(backup.extension).toBe('2.4.12');
  });

  it('puts every pick back, and a pick the file hasn’t back to its default', async () => {
    localStorage.setItem('ln-ext-name', 'Ann');
    localStorage.setItem('ln-ext-review-index', '[]');
    synced.set('ln-ext-settings', { uiSounds: false });
    const backup = await createBackup();
    localStorage.clear();
    synced.clear();
    localStorage.setItem('ln-ext-board', 'other');
    localStorage.setItem('ln-ext-review-index', '[1]');
    await restoreBackup({ ...backup, packs: [WOOD] });
    expect(localStorage.getItem('ln-ext-name')).toBe('Ann');
    expect(localStorage.getItem('ln-ext-board')).toBeNull();
    expect(localStorage.getItem('ln-ext-review-index')).toBe('[1]');
    expect(synced.get('ln-ext-settings')).toEqual({ ...parseSettings({}), uiSounds: false });
    expect([...packs.values()]).toEqual([WOOD]);
    expect(localStorage.getItem('ln-ext-packs-changed')).not.toBeNull();
  });

  it('carries opening practice’s records through the file, not its link to the account’s studies', async () => {
    const records = {
      'ln-ext-practice-settings': '{"moves":"book"}',
      'ln-ext-practice-repertoire': '{"white":[]}',
      'ln-ext-practice-progress': '{"days":["2026-10-20"]}',
    };
    for (const [key, value] of Object.entries(records)) localStorage.setItem(key, value);
    localStorage.setItem('ln-ext-practice-sync', '{"studies":{"white":"a","black":"b"}}');
    const file = readBackup(JSON.stringify(await createBackup()));
    if (!file) throw new Error('no backup read back');
    expect(file.stored).toEqual({
      practiceSettings: records['ln-ext-practice-settings'],
      practiceRepertoire: records['ln-ext-practice-repertoire'],
      practiceProgress: records['ln-ext-practice-progress'],
    });
    localStorage.clear();
    await restoreBackup(file);
    for (const [key, value] of Object.entries(records))
      expect(localStorage.getItem(key)).toBe(value);
    expect(localStorage.getItem('ln-ext-practice-sync')).toBeNull();
  });

  it('keeps the practice records here when the file was made before it held them', async () => {
    localStorage.setItem('ln-ext-name', 'Ann');
    const older = await createBackup();
    localStorage.setItem('ln-ext-practice-progress', '{"days":["2026-10-20"]}');
    localStorage.setItem('ln-ext-board', 'other');
    await restoreBackup(older);
    expect(localStorage.getItem('ln-ext-practice-progress')).toBe('{"days":["2026-10-20"]}');
    expect(localStorage.getItem('ln-ext-board')).toBeNull();
  });

  it('rejects an undecodable board before writing even the first pack', async () => {
    const broken = {
      ...fakePack(WOOD.id, ['board']),
      board: { image: 'data:image/png;base64,AAAA' },
    };
    const file = readBackup(JSON.stringify({ ...(await createBackup()), packs: [CLICKS, broken] }));
    if (!file) throw new Error('no backup read back');
    vi.spyOn(HTMLImageElement.prototype, 'decode').mockRejectedValueOnce(
      new Error('EncodingError'),
    );
    await expect(restoreBackup(file)).rejects.toThrow(`The board of “${WOOD.name}”`);
    expect(writePack).not.toHaveBeenCalled();
    expect(synced.size).toBe(0);
  });

  it('puts a removed pick and a replaced pack back when local storage fills up', async () => {
    const backup = await createBackup();
    const original = { ...WOOD, name: 'Original' };
    packs.set(original.id, original);
    localStorage.setItem('ln-ext-board', original.id);
    const storage = localStorage;
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.getItem(key),
      removeItem: (key: string) => storage.removeItem(key),
      setItem: (key: string, value: string) => {
        if (key === 'ln-ext-name') throw new DOMException('full', 'QuotaExceededError');
        storage.setItem(key, value);
      },
    });
    const file = { ...backup, stored: { name: 'Ann' }, packs: [WOOD] };
    await expect(restoreBackup(file)).rejects.toThrow('full');
    expect(localStorage.getItem('ln-ext-board')).toBe(original.id);
    expect([...packs.values()]).toEqual([original]);
    expect(synced.size).toBe(0);
  });

  it('undoes changed and new picks and packs if the synced settings fail', async () => {
    const backup = await createBackup();
    localStorage.setItem('ln-ext-name', 'Bob');
    packs.set(WOOD.id, WOOD);
    sync.mockRejectedValueOnce(new Error('sync quota'));
    const stored = { name: 'Ann', sounds: CLICKS.id };
    const replacement = { ...WOOD, name: 'Replacement' };
    await expect(
      restoreBackup({ ...backup, stored, packs: [replacement, CLICKS] }),
    ).rejects.toThrow('sync quota');
    expect(localStorage.getItem('ln-ext-name')).toBe('Bob');
    expect(localStorage.getItem('ln-ext-sounds')).toBeNull();
    expect(localStorage.getItem('ln-ext-packs-changed')).toBeNull();
    expect([...packs.values()]).toEqual([WOOD]);
  });

  it('changes nothing if a pack can’t be kept', async () => {
    localStorage.setItem('ln-ext-board', 'other');
    const backup = await createBackup();
    vi.mocked(writePack).mockRejectedValueOnce(new Error('quota'));
    await expect(restoreBackup({ ...backup, stored: {}, packs: [WOOD] })).rejects.toThrow('quota');
    expect(localStorage.getItem('ln-ext-board')).toBe('other');
    expect(synced.has('ln-ext-settings')).toBe(false);
  });
});
