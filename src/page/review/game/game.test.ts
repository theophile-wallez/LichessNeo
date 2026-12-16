import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod/mini';
import { StoredRecordCodec } from '#page/review/evaluation/stored.ts';
import { fixtureGame } from '#page/review/fixtures/review-script.ts';
import { UNIT_CASES } from '#page/review/fixtures/unit-cases.ts';
import { builtSession, fakeGame, newSession } from '#page/review/fixtures/unit-review.ts';
import type { JudgedMove } from '#page/review/session.ts';
import { type Analysed, DEFAULT_REVIEW_ENGINE } from '#shared/review-engine/options.ts';
import { nearly } from '#shared/testing/numbers.ts';
import { urgentPositions } from './analyse-game.ts';
import { nextJob } from './analyse-records.ts';
import { cacheRecords, readCachedRecords } from './cache.ts';
import { lookUpCloud } from './cloud-lookup.ts';
import { newRecordsWork, type RecordsRun, type RecordsWork } from './records.ts';
import { readExport } from './export.ts';
import { seedBooks } from './work.ts';
// What the original script built from the same records.
import legacy from './fixtures/legacy.json' with { type: 'json' };

afterEach(() => {
  Reflect.deleteProperty(window, 'site');
  localStorage.clear();
});

const STANDARD: Analysed = { depth: 16, engine: 'light' };

const short = (color: string): string => (color === 'white' ? 'w' : 'b');

const PHASE_KEYS: Readonly<Record<string, string>> = {
  opening: 'o',
  tactics: 't',
  strategy: 's',
  endgame: 'e',
};

const byLegacyKeys = <T>(
  record: Readonly<Record<string, T>>,
  keys: (key: string) => string,
): Record<string, T> =>
  Object.fromEntries(Object.entries(record).map(([key, value]) => [keys(key), value]));

const moveOf = (move: JudgedMove | undefined): unknown =>
  move && {
    ply: move.ply,
    cls: move.moveClass,
    loss: move.loss,
    accuracy: move.accuracy,
    best: move.best,
    previous: move.previousMove ? [move.previousMove.ply, move.previousMove.moveClass] : null,
  };

describe('refresh', () => {
  it.each(UNIT_CASES.builds.map((build, i) => [build.game, build, legacy.builds[i]]))(
    'builds %s’s review as the original did',
    (_, build, expected) => {
      const session = builtSession(build);
      const { review, progress, version, revealed } = session.view;
      if (!review) throw new Error('no review');
      const rating = review.rating;
      const port = {
        moves: [...review.moves].map(moveOf),
        draft: [...review.draft].map(moveOf),
        total: review.total,
        complete: review.complete,
        positions: z.encode(z.array(z.nullable(StoredRecordCodec)), [...review.positions]),
        accuracy: byLegacyKeys(review.accuracy, short),
        counts: byLegacyKeys(review.counts, short),
        rating:
          rating &&
          Object.fromEntries(
            Object.entries(rating).map(([color, player]) => [
              short(color),
              player && {
                elo: player.elo,
                phases: byLegacyKeys(player.phases, key => PHASE_KEYS[key] ?? key),
              },
            ]),
          ),
        progress,
        version,
        revealed: [...revealed],
      };
      // Holes and undefined as JSON has them, as the recording does.
      expect(JSON.parse(JSON.stringify(port))).toEqual(nearly(expected));
    },
  );
});

describe('nextJob', () => {
  it.each(UNIT_CASES.jobs.map((job, i) => [i, job, legacy.jobs[i]]))(
    'picks job %i as the original did',
    (_, job, expected) => {
      const { fixture, ctrl, facade } = fakeGame(job.game);
      ctrl.jumpToMain(job.ply);
      const session = newSession();
      session.work.nodes = facade.mainline;
      for (const i of job.deep) session.work.deep[i] = fixture.records[i];
      for (const i of job.rough) session.work.rough[i] = fixture.records[i];
      session.work.cloudAt = job.cloudAt ?? Infinity;
      const { work } = session;
      const urgent = urgentPositions(work, job.mode, facade);
      const found = nextJob({ work, urgent, draft: true });
      expect(found && [found.index, found.deep]).toEqual(expected);
    },
  );
});

describe('nextJob without a draft', () => {
  it('searches at full depth only, from the start, around the cloud', () => {
    const work = newRecordsWork(fixtureGame('opera').nodes);
    expect(nextJob({ work, urgent: [], draft: true })).toEqual({ index: 0, deep: false });
    expect(nextJob({ work, urgent: [], draft: false })).toEqual({ index: 0, deep: true });
    work.cloudAt = 0;
    expect(nextJob({ work, urgent: [], draft: false })).toEqual({ index: 4, deep: true });
  });
});

describe('the game’s export', () => {
  it('reads the opening, its code and the server analysis, White’s view', () => {
    const text = JSON.stringify({
      opening: { ply: 7, name: 'Italian Game', eco: 'C50' },
      analysis: [{ eval: 30 }, { mate: 2 }, { mate: -1 }, {}, { eval: -500 }],
    });
    const found = readExport(text, 5);
    expect(found?.bookPly).toBe(7);
    expect(found?.openingName).toBe('Italian Game');
    expect(found?.openingEco).toBe('C50');
    expect(found?.rough[1]).toMatchObject({ cp: 30, secondLineWinChance: null, best: null });
    const noLine = { secondLineWinChance: null, best: null };
    expect(found?.rough[2]).toEqual({ mate: 2, whiteWinChance: 100, ...noLine });
    expect(found?.rough[3]).toEqual({ mate: -1, whiteWinChance: 0, ...noLine });
    expect(found?.rough[4]).toBeUndefined();
    // Past the game's last position.
    expect(found?.rough[5]).toBeUndefined();
  });

  it('reads what it can of an odd one, and nothing of an error page', () => {
    expect(readExport('{"opening":{"ply":"3"},"analysis":7}', 10)).toEqual({
      bookPly: 0,
      openingName: '',
      openingEco: '',
      rough: [],
    });
    expect(readExport('<!doctype html>', 10)).toBeNull();
  });
});

describe('seedBooks', () => {
  it('marks the game’s book moves for the moves played off it, the last one named', () => {
    const { fixture, facade } = fakeGame('opera');
    const session = newSession();
    session.work.nodes = facade.mainline;
    session.work.bookPly = 2;
    session.view.openingName = 'Open Game';
    seedBooks(session);
    const fen = (i: number): string => fixture.nodes[i]?.fen ?? '';
    expect(session.live.books.get(fen(1))).toEqual({ book: true, name: '', eco: '' });
    expect(session.live.books.get(fen(2))).toEqual({ book: true, name: 'Open Game', eco: '' });
    expect(session.live.books.get(fen(3))).toEqual({ book: false, name: '', eco: '' });
    expect(session.live.books.has(fen(0))).toBe(false);
  });
});

describe('the cache', () => {
  it('keeps a finished game’s records under the original’s key and format, and reads back only a whole game', () => {
    const records = [
      { cp: 20, whiteWinChance: 51.8, secondLineWinChance: 50, best: 'e2e4' },
      { mate: -2, whiteWinChance: 0, secondLineWinChance: null, best: null },
    ];
    cacheRecords({ gameId: 'abcdefgh', positions: 2, records, analysed: STANDARD });
    expect(localStorage.getItem('ln-ext-review:abcdefgh:2:v3')).toBe(
      '[{"cp":20,"wp":51.8,"wp2":50,"best":"e2e4"},{"mate":-2,"wp":0,"wp2":null,"best":null}]',
    );
    expect(readCachedRecords('abcdefgh', 2, STANDARD)?.records).toEqual(records);
    expect(readCachedRecords('abcdefgh', 3, STANDARD)).toBeNull();
    localStorage.setItem('ln-ext-review:abcdefgh:3:v3', '[1,2,3]');
    expect(readCachedRecords('abcdefgh', 3, STANDARD)).toBeNull();
  });
});

/** A run of the analysis over `work`, its engines never asked for. */
const cloudRun = (work: RecordsWork): RecordsRun => ({
  gameId: 'operaaaa',
  chess960: false,
  options: DEFAULT_REVIEW_ENGINE,
  work,
  engines: () => Promise.reject(new Error('no engine')),
  whenFree: () => Promise.resolve(),
  draft: true,
  onFailure: () => {},
});

describe('the cloud', () => {
  it('takes the opening’s positions it knows, and stops after three misses', async () => {
    const { fixture, facade } = fakeGame('opera');
    const session = newSession();
    session.work.nodes = facade.mainline;
    const known = new Set([0, 1, 3].map(i => fixture.nodes[i]?.fen ?? ''));
    const asked: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn<(url: string) => Promise<Response>>(async url => {
        const fen = decodeURIComponent(/fen=([^&]+)/.exec(url)?.[1] ?? '');
        asked.push(fen);
        return known.has(fen)
          ? Response.json({ pvs: [{ moves: 'e1h1 e8g8', cp: 12 }] })
          : new Response('', { status: 404 });
      }),
    );
    await lookUpCloud(cloudRun(session.work));
    expect(asked).toHaveLength(7);
    expect(session.work.deep.flatMap((record, i) => (record ? [i] : []))).toEqual([0, 1, 3]);
    // White's view, castling in the engine's notation.
    expect(session.work.deep[1]).toMatchObject({ cp: 12, best: 'e1g1' });
    expect(session.work.cloudAt).toBe(Infinity);
  });

  it('uses shallow or unmeasured answers only for the draft of a deeper review', async () => {
    const work = newRecordsWork(fixtureGame('opera').nodes.slice(0, 3));
    const answers = [
      { depth: 19, pvs: [{ moves: 'e2e4', cp: 24 }] },
      { pvs: [{ moves: 'e7e5', cp: 16 }] },
      { depth: 22, pvs: [{ moves: 'g1f3', cp: 28 }] },
    ];
    vi.stubGlobal('fetch', async () => Response.json(answers.shift()));
    await lookUpCloud({ ...cloudRun(work), options: { ...DEFAULT_REVIEW_ENGINE, depth: 20 } });
    expect(work.rough).toMatchObject([{ best: 'e2e4' }, { best: 'e7e5' }]);
    expect(work.cloud).toEqual(new Set([2]));
    expect(work.deep[2]).toMatchObject({ best: 'g1f3' });
    expect(work.depths[2]).toBe(22);
    expect(nextJob({ work, urgent: [], draft: true })).toEqual({ index: 0, deep: true });
  });

  it('does not give a new run the previous run’s late reply', async () => {
    const work = newRecordsWork(fixtureGame('opera').nodes.slice(0, 2));
    vi.stubGlobal('fetch', async () =>
      Response.json({ depth: 22, pvs: [{ moves: 'e2e4', cp: 30 }] }),
    );
    let superseded = false;
    const reply = lookUpCloud({ ...cloudRun(work), superseded: () => superseded });
    superseded = true;
    work.cloudAt = 1;
    await reply;
    expect(work.deep).toEqual([]);
    expect(work.cloudAt).toBe(1);
  });

  it('ends at a refusal', async () => {
    const { facade } = fakeGame('opera');
    const session = newSession();
    session.work.nodes = facade.mainline;
    const fetch = vi.fn<() => Promise<Response>>(async () => new Response('', { status: 429 }));
    vi.stubGlobal('fetch', fetch);
    await lookUpCloud(cloudRun(session.work));
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
