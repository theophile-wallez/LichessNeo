import { z } from 'zod/mini';
import {
  readStoredJson,
  removeStored,
  StorageKey,
  storedKeys,
  writeStoredJson,
} from '#shared/storage.ts';
import type { PositionRecord } from '#page/review/evaluation/score.ts';
import { StoredRecordCodec, StoredRecordSchema } from '#page/review/evaluation/stored.ts';
import { prefixed } from '#shared/prefix.ts';
import { type Analysed, AnalysedSchema, covers } from '#shared/review-engine/options.ts';

// Each game's records at full depth: kept once its analysis is complete, so
// opening the game again shows its review at once, and kept as they come in
// under another key, so a reload doesn't start the analysis over. It's
// Lichess's storage too: only the games analysed last are kept. They're kept
// with the depth and engine they were found with: records shallower than the
// settings ask for are found again.

/** Bump to drop every cached review, when the records' meaning changes (2: with their lines, 3: longer). */
const CACHE_VERSION = 3;
/** Cached games kept, finished or not. */
const MAX_GAMES = 200;

// Before the settings, every game was analysed at depth 16 on the light engine,
// and its records were kept alone.
const LEGACY: Analysed = { depth: 16, engine: 'light' };

const DepthsSchema = z.optional(z.array(z.nullable(z.int().check(z.minimum(0)))));
const withAnalysed = <T>(records: z.ZodMiniType<T>) =>
  z.union([
    z.pipe(
      records,
      z.transform(found => ({ analysed: LEGACY, records: found })),
    ),
    z.object({ analysed: AnalysedSchema, records, depths: DepthsSchema }),
  ]);

const CachedSchema = withAnalysed(z.array(StoredRecordCodec));
// A position without a record is written as null.
const BareSchema = z.array(z.optional(StoredRecordCodec));
const WrittenSchema = z.object({
  analysed: AnalysedSchema,
  records: BareSchema,
  depths: DepthsSchema,
});
const ProgressSchema = withAnalysed(z.array(z.nullable(StoredRecordCodec)));
const IndexSchema = z.array(z.string());

const threatsKey = (gameId: string, positions: number): string =>
  StorageKey.reviewThreats(gameId, positions, CACHE_VERSION);
const cacheKey = (gameId: string, positions: number): string =>
  StorageKey.reviewCache(gameId, positions, CACHE_VERSION);
const progressKey = (gameId: string, positions: number): string =>
  StorageKey.reviewProgress(gameId, positions, CACHE_VERSION);

const isCurrent = (key: string): boolean => key.endsWith(`:v${CACHE_VERSION}`);

// The threats of an older version: they're in no index, so they're looked for
// once a page.
let threatsSwept = false;

function sweepThreats(): void {
  if (threatsSwept) return;
  threatsSwept = true;
  for (const key of storedKeys(`${prefixed('review-threats')}:`))
    if (!isCurrent(key)) removeStored(key);
}

/** The index as stored, or, the first time, built from the caches already there. */
function readIndex(): string[] {
  sweepThreats();
  const index = readStoredJson(StorageKey.reviewIndex, IndexSchema);
  if (index) {
    for (const key of index.filter(key => !isCurrent(key))) removeStored(key);
    return index.filter(isCurrent);
  }
  const cached = [
    ...storedKeys(`${prefixed('review')}:`),
    ...storedKeys(`${prefixed('review-progress')}:`),
  ];
  for (const key of cached.filter(key => !isCurrent(key))) removeStored(key);
  return cached.filter(isCurrent);
}

// A game's threats go with its records, under the same game and positions.
function dropGame(key: string): void {
  removeStored(key);
  const [, gameId, positions] = key.split(':');
  if (gameId && positions) removeStored(threatsKey(gameId, Number(positions)));
}

/** Marks `key` as opened last, dropping `dropped` and the games past the cap. */
function remember(key: string, dropped?: string): void {
  try {
    const index = readIndex().filter(known => known !== key && known !== dropped);
    index.push(key);
    for (const old of index.splice(0, Math.max(0, index.length - MAX_GAMES))) dropGame(old);
    writeStoredJson(StorageKey.reviewIndex, index);
  } catch {
    // A blocked storage: nothing is cached anyway.
  }
}

export interface CachedRecords {
  readonly records: readonly (PositionRecord | undefined)[];
  readonly analysed: Analysed;
  readonly depths?: readonly (number | null)[] | undefined;
}

/** A longer search is needed only where the old one fell short. */
export function reusable(game: CachedRecords, wanted: Analysed): CachedRecords | null {
  const { analysed, depths } = game;
  // Old reviews kept the requested depth, not whether the time limit cut it short.
  // They still serve the standard review, but can't prove a deeper search's budget.
  if (!depths && wanted.cap !== undefined && wanted.depth > LEGACY.depth) return null;
  if (depths?.length && depths.length !== game.records.length) return null;
  if (covers(analysed, wanted)) return game;
  if (!depths) return null;
  const records = game.records.map((record, i) => {
    const depth = depths[i];
    if (depth === null && record?.best === null) return record;
    return depth != null && covers({ ...analysed, depth }, wanted) ? record : undefined;
  });
  return records.some(Boolean) ? { ...game, records } : null;
}

/** The finished review, else the positions that already meet the settings. */
export function readCachedRecords(
  gameId: string,
  positions: number,
  wanted: Analysed,
): CachedRecords | null {
  const key = cacheKey(gameId, positions);
  const cached = readStoredJson(key, CachedSchema);
  const finished = cached?.records.length === positions ? reusable(cached, wanted) : null;
  if (finished?.records.every(Boolean)) {
    remember(key);
    return finished;
  }
  const saving = progressKey(gameId, positions);
  const progress = readStoredJson(saving, ProgressSchema);
  if (progress?.records.length === positions) {
    const records = progress.records.map(record => record ?? undefined);
    const usable = reusable({ ...progress, records }, wanted);
    if (usable) {
      remember(saving);
      return usable;
    }
  }
  if (finished) remember(key);
  return finished;
}

export interface CachedGame extends CachedRecords {
  readonly gameId: string;
  readonly positions: number;
}

// The standard review keeps its old format when every position reached that depth.
function written({ positions, records, analysed, depths }: CachedGame): unknown {
  const padded = Array.from({ length: positions }, (_, i) => records[i]);
  const standard = analysed.depth === LEGACY.depth && analysed.engine === LEGACY.engine;
  if (standard && !analysed.target && !depths?.some(depth => depth !== LEGACY.depth))
    return z.encode(BareSchema, padded);
  const reached = depths?.length
    ? padded.map((record, i) => (record ? (depths[i] ?? null) : null))
    : undefined;
  return z.encode(WrittenSchema, { analysed, records: padded, depths: reached });
}

/** Keeps the records found so far of a game whose analysis isn't complete. */
export function cacheProgress(game: CachedGame): void {
  const key = progressKey(game.gameId, game.positions);
  writeStoredJson(key, written(game));
  remember(key);
}

/** Keeps a game's records once its analysis is complete. */
export function cacheRecords(game: CachedGame): void {
  const progress = progressKey(game.gameId, game.positions);
  removeStored(progress);
  writeStoredJson(cacheKey(game.gameId, game.positions), written(game));
  remember(cacheKey(game.gameId, game.positions), progress);
}

/** Forgets a game's records, to be found again; its threats stay. */
export function dropCachedRecords(gameId: string, positions: number): void {
  removeStored(cacheKey(gameId, positions));
  removeStored(progressKey(gameId, positions));
}

// By position: the threat with the other side to move, false when there's none
// worth reading (or nothing to search), null when it isn't searched yet.
const ThreatsSchema = z.array(z.union([z.literal(false), z.null(), StoredRecordSchema]));

export type CachedThreat = PositionRecord | false | null;

/** The threats searched around a game's positions, by position. */
export function readCachedThreats(gameId: string, positions: number): CachedThreat[] {
  const stored = readStoredJson(threatsKey(gameId, positions), ThreatsSchema);
  if (stored?.length !== positions) return [];
  return stored.map(entry => (entry ? z.decode(StoredRecordCodec, entry) : entry));
}

/** Keeps the threats searched so far around a game's positions. */
export function cacheThreats(gameId: string, threats: readonly CachedThreat[]): void {
  const written = threats.map(entry => (entry ? z.encode(StoredRecordCodec, entry) : entry));
  writeStoredJson(threatsKey(gameId, threats.length), written);
}
