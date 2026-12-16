import { z } from 'zod/mini';
import { type Color, COLORS } from '#shared/chess/types.ts';
import { readStoredJson, removeStored, StorageKey, writeStoredJson } from '#shared/storage.ts';
import {
  type Chapter,
  chapterKey,
  type ChapterWrite,
  chapterWrites,
  toMinute,
  treeEntries,
  withEntries,
} from './chapters.ts';
import { parsePgn, writeMovetext } from './pgn-tree.ts';
import {
  type Entry,
  entryKey,
  keepRepertoire,
  mergedEntries,
  storedRepertoire,
} from './repertoire.ts';
import { prunedTree, withoutPruned } from './sync-prune.ts';
import { exportStudy, importChapter, replaceChapter } from './study-api.ts';

// The repertoire's copy in the user's Lichess studies, one per side, so that it
// follows their account: read once a visit and merged with the local copy, each
// position as it was last played; the chapters changed written back once a line
// ends. The local copy stays the one practice reads.

const SyncSchema = z.object({
  /** The private study of each side. */
  studies: z.object({ white: z.string(), black: z.string() }),
  /** The opening families changed since last written, as `side|chapter`. */
  dirty: z.array(z.string()),
  /** The lines the user removed, as `side|moves`, the last move the one removed: gone from the studies too. */
  pruned: z.optional(z.array(z.string())),
});

export type SyncState = z.infer<typeof SyncSchema>;

let chapters: Chapter[] | null = null;
/** Only these families still match the copy being written. Later edits stay dirty. */
let unchanged = new Set<string>();
/** A read is on its way, or done: the page asks on each of its renders. */
let started = false;
let queue: Promise<void> = Promise.resolve();
let failed = false;
let busy = false;
let listener: () => void = () => {};

export function syncState(): SyncState | null {
  try {
    return readStoredJson(StorageKey.practiceSync, SyncSchema);
  } catch {
    return null;
  }
}

export const keepSyncState = (state: SyncState): void =>
  writeStoredJson(StorageKey.practiceSync, state);

/** Where the copy stands, for the page to show. */
export const syncShown = (): { on: boolean; busy: boolean; failed: boolean } => ({
  on: syncState() !== null,
  busy,
  failed,
});

/** What to call when the copy's state, or the repertoire, changes. */
export const onSync = (call: () => void): void => {
  listener = call;
};

/** Stops keeping the copy: the studies stay the user's. */
export function stopSync(): void {
  removeStored(StorageKey.practiceSync);
  chapters = null;
  started = false;
  failed = false;
}

/** One task at a time, each after the last, its failure shown until the next succeeds. */
export function track(task: () => Promise<void>): Promise<void> {
  const run = async (): Promise<void> => {
    busy = true;
    listener();
    try {
      await task();
      failed = false;
    } catch (error) {
      console.warn('[LichessNeo] practice sync failed', error);
      failed = true;
    }
    busy = false;
    listener();
  };
  queue = queue.then(run);
  return queue;
}

/** A request's studies may have been disconnected while it was away. */
function currentState(state: SyncState): SyncState | null {
  const now = syncState();
  return now && COLORS.every(side => now.studies[side] === state.studies[side]) ? now : null;
}

async function readChapters(state: SyncState): Promise<Chapter[]> {
  const read = await Promise.all(
    COLORS.map(async side => {
      const games = parsePgn(await exportStudy(state.studies[side]));
      return games.flatMap(({ tags, tree }) => {
        const name = tags.get('ChapterName');
        const id = tags.get('ChapterURL')?.split('/').at(-1);
        return name && id ? [{ side, id, name, tree }] : [];
      });
    }),
  );
  return read.flat();
}

/** The chapters of the positions the study has older, or not at all: to write. */
function staleChapters(own: readonly Entry[], read: readonly Entry[]): string[] {
  const readAt = new Map(read.map(entry => [entryKey(entry), entry.last]));
  // The study keeps times to the minute.
  return own
    .filter(entry => (readAt.get(entryKey(entry)) ?? -1) < toMinute(entry.last))
    .map(entry => chapterKey(entry.side, entry.name));
}

async function writeChapter(
  state: SyncState,
  { side, name, chapter, keys }: ChapterWrite,
  own: readonly Entry[],
): Promise<boolean> {
  const entries = own.filter(entry => keys.has(chapterKey(entry.side, entry.name)));
  if (!chapter && entries.length === 0) return false;
  // Cut old branches before adding moves: a line can be practiced again before Retry.
  const base = chapter ? prunedTree(state, side, chapter.tree) : null;
  const tree = withEntries(base, entries);
  const pgn = writeMovetext(tree);
  if (chapter) {
    await replaceChapter(state.studies[side], chapter.id, pgn);
    chapter.tree = tree;
    return false;
  }
  await importChapter(state.studies[side], { name, pgn, orientation: side });
  return true;
}

async function push(state: SyncState, known: Chapter[]): Promise<void> {
  // An import can reach Lichess even when its reply doesn't. Retry from a fresh export.
  chapters = null;
  const own = storedRepertoire();
  unchanged = new Set(state.dirty);
  const writes = COLORS.flatMap(side => chapterWrites(side, known, state.dirty));
  const added: ChapterWrite[] = [];
  for (const write of writes) {
    if (await writeChapter(state, write, own)) added.push(write);
    if (!currentState(state)) return;
  }
  // A chapter added gets its id from the study, read again.
  const updated = added.length ? await readChapters(state) : known;
  const now = currentState(state);
  if (!now) return;
  for (const { side, name } of added) {
    if (!updated.some(chapter => chapter.side === side && chapter.name === name))
      throw new Error(`Chapter missing after import: ${name}`);
  }
  const dirty = new Set(now.dirty);
  for (const { keys } of writes) {
    for (const key of keys) if (unchanged.delete(key)) dirty.delete(key);
  }
  keepSyncState({ ...now, dirty: [...dirty], pruned: dirty.size ? now.pruned : [] });
  if (unchanged.size) throw new Error('No room for a new chapter in the study');
  chapters = updated;
}

/** Reads the studies, then writes what they lack: within a task. */
export async function syncNow(): Promise<void> {
  const state = syncState();
  if (!state) return;
  started = true;
  chapters = null;
  const known = await readChapters(state);
  // Practice can change the repertoire, including pruning lines, during the read.
  const now = currentState(state);
  if (!now) return;
  const all = known.flatMap(({ tree, side, name }) => treeEntries(tree, side, name));
  const read = withoutPruned(now, all);
  const merged = mergedEntries(storedRepertoire(), read);
  keepRepertoire(merged);
  const dirty = new Set([...now.dirty, ...staleChapters(merged, read)]);
  if (now.pruned?.length) {
    // A branch cut locally may also run through chapters this device hadn't seen.
    const kept = new Set(read);
    for (const entry of all) if (!kept.has(entry)) dirty.add(chapterKey(entry.side, entry.name));
  }
  const pending = { ...now, dirty: [...dirty] };
  keepSyncState(pending);
  await push(pending, known);
}

/** Reads the studies once a visit, then writes what they lack. */
export function startSync(): Promise<void> {
  if (started) return queue;
  started = true;
  return track(syncNow);
}

/** A position of `side` in the opening `name` changed: its chapter is to write. */
export function noteChanged(side: Color, name: string): void {
  const state = syncState();
  const key = chapterKey(side, name);
  unchanged.delete(key);
  if (state && !state.dirty.includes(key))
    keepSyncState({ ...state, dirty: [...state.dirty, key] });
}

/** Lines removed by the user: their chapters are to write without them. */
export function notePruned(side: Color, line: readonly string[], names: readonly string[]): void {
  const state = syncState();
  if (!state) return;
  const keys = names.map(name => chapterKey(side, name));
  for (const key of keys) unchanged.delete(key);
  keepSyncState({
    ...state,
    dirty: [...new Set([...state.dirty, ...keys])],
    pruned: [...(state.pruned ?? []), `${side}|${line.join(' ')}`],
  });
}

/** A line can end while the previous one is being written. Check again when it's our turn. */
export function pushSync(): Promise<void> {
  if (!syncState()?.dirty.length) return queue;
  return track(async () => {
    const state = syncState();
    if (!state?.dirty.length) return;
    if (chapters) await push(state, chapters);
    else await syncNow();
  });
}
