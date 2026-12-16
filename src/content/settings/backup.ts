import { z } from 'zod/mini';
import { readStored, replaceStored, StorageKey } from '#shared/storage.ts';
import { extensionVersion, readSynced, writeSynced } from '#content/platform/runtime.ts';
import { firstUndrawable } from '#content/packs/drawable.ts';
import { notifyPackChange } from '#content/packs/library.ts';
import { deletePack, readPacks, writePack } from '#content/packs/store.ts';
import { BACKED_UP_KEYS, type Backup, KEPT_UNLESS_BACKED_UP, makeBackup } from './backup-file.ts';
import { parseSettings } from './settings.ts';
import { SYNC_KEYS, syncItems, unpackSettings } from './synced.ts';

/** A backup of everything kept now. Throws if a storage can't be read. */
export async function createBackup(): Promise<Backup> {
  const stored: Backup['stored'] = {};
  for (const key of BACKED_UP_KEYS) {
    const value = readStored(StorageKey[key], z.string());
    if (value !== null) stored[key] = value;
  }
  // Memory holds the defaults until the storage answers.
  const settings = parseSettings(unpackSettings(await readSynced(SYNC_KEYS)).fields);
  const packs = await readPacks();
  return makeBackup({
    settings,
    stored,
    packs,
    extension: extensionVersion(),
    created: new Date(),
  });
}

type Undo = () => void | Promise<void>;

/** A missing pick goes back to its default, a missing practice record stays. */
function restorePicks(stored: Backup['stored'], undo: Undo[]): void {
  const changes = BACKED_UP_KEYS.flatMap(key => {
    const value = stored[key] ?? null;
    if (value === null && KEPT_UNLESS_BACKED_UP.has(key)) return [];
    const name = StorageKey[key];
    const before = readStored(name, z.string());
    const growth = (value?.length ?? 0) - (before?.length ?? 0);
    return before === value ? [] : [{ name, before, value, growth }];
  });
  // Free room before writing larger values, in either direction.
  for (const { name, before, value } of changes.toSorted(
    (one, other) => one.growth - other.growth,
  )) {
    replaceStored(name, value);
    undo.push(() => replaceStored(name, before));
  }
}

async function restorePacks(packs: Backup['packs'], undo: Undo[]): Promise<void> {
  if (!packs.length) return;
  const broken = await firstUndrawable(packs);
  if (broken) throw new Error(`${broken} can't be drawn`);
  const previous = new Map((await readPacks()).map(pack => [pack.id, pack]));
  for (const pack of packs) {
    const before = previous.get(pack.id);
    await writePack(pack);
    undo.push(() => (before ? writePack(before) : deletePack(pack.id)));
  }
}

/** The three stores can't share a transaction. Undo completed writes if a later one fails. */
export async function restoreBackup(backup: Backup): Promise<void> {
  const synced = syncItems(backup.settings);
  const undo: Undo[] = [];
  try {
    await restorePacks(backup.packs, undo);
    restorePicks(backup.stored, undo);
    await writeSynced(synced);
  } catch (error) {
    for (const revert of undo.toReversed()) {
      try {
        await revert();
      } catch (failure) {
        console.error('[LichessNeo] backup rollback failed', failure);
      }
    }
    throw error;
  }
  if (backup.packs.length) notifyPackChange();
}
