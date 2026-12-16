import { beforeEach, expect, it, vi } from 'vitest';
import { type FakeStudies, fakeStudies } from '#page/review/fixtures/fake-studies.ts';
import { entry } from '#page/review/fixtures/practice.ts';
import { OTHER_CHAPTER, treeEntries } from './chapters.ts';
import { parseMovetext } from './pgn-tree.ts';
import { DAY_MS, keepRepertoire, storedRepertoire, withFound } from './repertoire.ts';
import { withoutBranch } from './repertoire-tree.ts';
import { connect, STUDY_NAMES } from './sync-connect.ts';
import {
  noteChanged,
  notePruned,
  pushSync,
  stopSync,
  syncShown,
  syncState,
  track,
} from './sync.ts';

const WHITE = 'white123';
const STUDIES = { [WHITE]: STUDY_NAMES.white, black123: STUDY_NAMES.black };
const LAST = Date.UTC(2026, 9, 23, 9);
const ITALIAN = entry({
  moves: ['e4', 'e5', 'Nf3', 'Nc6'],
  answers: ['Bc4'],
  name: 'Italian Game',
  last: LAST,
  due: LAST + DAY_MS,
});

beforeEach(() => {
  stopSync();
  keepRepertoire([ITALIAN]);
});

function recorded(lichess: FakeStudies, name = ITALIAN.name) {
  const chapter = lichess.chapter(WHITE, name);
  expect(chapter).toBeDefined();
  return treeEntries(parseMovetext(chapter?.pgn ?? ''), 'white', name);
}

function pruneItalian(): void {
  const from = ITALIAN.moves;
  keepRepertoire(withoutBranch(storedRepertoire(), 'white', { from, san: 'Bc4' }));
  notePruned('white', [...from, 'Bc4'], [ITALIAN.name]);
}

it('retries a failed prune through connect without bringing the line back', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const lichess = fakeStudies(STUDIES);
  await connect('alice');
  lichess.failing.add(WHITE);
  pruneItalian();
  await pushSync();
  expect(syncShown().failed).toBe(true);
  expect(recorded(lichess)).toEqual([ITALIAN]);
  expect(syncState()?.pruned).toEqual(['white|e4 e5 Nf3 Nc6 Bc4']);

  lichess.failing.clear();
  await track(() => connect('alice'));
  expect(syncShown().failed).toBe(false);
  expect(storedRepertoire()).toEqual([]);
  expect(recorded(lichess)).toEqual([]);
  expect(lichess.chapter(WHITE, ITALIAN.name)?.pgn).not.toContain('Bc4');
  expect(syncState()).toMatchObject({ dirty: [], pruned: [] });
});

function practiceItalian(now: number): void {
  keepRepertoire(withFound(storedRepertoire(), ITALIAN, { answer: 'Bc4', grade: 'good', now }));
  noteChanged('white', ITALIAN.name);
}

/** Lichess has applied the rewrite, but practice hasn't received its reply yet. */
async function pendingWrite() {
  const lichess = fakeStudies(STUDIES);
  await connect('alice');
  const sent = Promise.withResolvers<void>();
  const reply = Promise.withResolvers<void>();
  const send = fetch;
  vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async (...args) => {
    const response = await send(...args);
    sent.resolve();
    await reply.promise;
    return response;
  });
  practiceItalian(LAST + DAY_MS);
  const first = pushSync();
  await sent.promise;
  return { lichess, first, reply: reply.resolve };
}

it('queues another edit to the same opening while its write is pending', async () => {
  const { lichess, first, reply } = await pendingWrite();
  practiceItalian(LAST + 2 * DAY_MS);
  const second = pushSync();
  reply();
  await Promise.all([first, second]);
  expect(recorded(lichess)).toMatchObject([{ seen: 3, last: LAST + 2 * DAY_MS }]);
  expect(syncState()?.dirty).toEqual([]);
});

it('keeps a prune pending when an earlier write to its chapter finishes', async () => {
  const { lichess, first, reply } = await pendingWrite();
  pruneItalian();
  reply();
  await first;
  expect(syncState()).toMatchObject({
    dirty: ['white|Italian Game'],
    pruned: ['white|e4 e5 Nf3 Nc6 Bc4'],
  });
  await pushSync();
  expect(recorded(lichess)).toEqual([]);
  expect(syncState()).toMatchObject({ dirty: [], pruned: [] });
});

it('shares the last of 64 chapters and preserves both families when one is updated', async () => {
  const lichess = fakeStudies(STUDIES);
  const chapters = lichess.studies.get(WHITE);
  for (let i = 0; i < 62; i++) {
    chapters?.push({
      id: `full${String(i).padStart(4, '0')}`,
      name: `Opening ${i}`,
      orientation: 'white',
      pgn: '*',
    });
  }
  const french = entry({
    ...ITALIAN,
    moves: ['e4', 'e6'],
    answers: ['d4'],
    name: 'French Defense',
  });
  const sicilian = entry({
    ...ITALIAN,
    moves: ['e4', 'c5'],
    answers: ['Nf3'],
    name: 'Sicilian Defense',
  });
  keepRepertoire([ITALIAN, french, sicilian]);
  await connect('alice');
  expect(chapters).toHaveLength(64);
  expect(recorded(lichess)).toEqual([ITALIAN]);
  expect(recorded(lichess, OTHER_CHAPTER)).toEqual([french, sicilian]);

  // A second device has practiced only the French.
  stopSync();
  const later = { ...french, seen: 2, last: LAST + DAY_MS };
  keepRepertoire([later]);
  await connect('alice');
  expect(storedRepertoire()).toContainEqual(sicilian);
  expect(chapters).toHaveLength(64);
  expect(recorded(lichess, OTHER_CHAPTER)).toEqual([later, sicilian]);
  expect(syncState()?.dirty).toEqual([]);
});
