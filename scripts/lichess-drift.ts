// Checks our selectors against lila, Lichess's source, so a change on Lichess's side shows
// before users see a page break: node scripts/lichess-drift.ts [--lila <dir>] [--mark]
//
// It fails on the names our selectors use that lila no longer has (a class renamed, the move
// list's tags rotated, an id drawn at random), and lists the commits since the last review
// that changed lines holding our names: markup moved or wrapped, which no name says.
// --mark records lila's sha as reviewed, once each listed commit has been looked at.

import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { z } from 'zod/mini';
import { parseJson } from '#shared/json.ts';
import { touching, vanished, type Uses } from './lib/lichess-drift/drift.ts';
import {
  commitsSince,
  fetchLila,
  lastChange,
  lilaWords,
  resolve,
} from './lib/lichess-drift/lila.ts';
import { cssNames, scriptNames } from './lib/lichess-drift/names.ts';
import { fromRoot, ROOT } from './lib/paths.ts';
import { mainCheckout } from './lib/worktree.ts';

const { values } = parseArgs({
  options: {
    lila: { type: 'string' },
    ref: { type: 'string', default: 'origin/master' },
    offline: { type: 'boolean', default: false },
    'names-only': { type: 'boolean', default: false },
    mark: { type: 'boolean', default: false },
  },
});

const STATE_FILE = fromRoot('scripts/lichess-drift.json');

const StateSchema = z.object({
  /** The last lila commit whose changes were reviewed. */
  reviewed: z.string(),
  /** Names lila's sources don't hold that our selectors use on purpose, and why. */
  allowed: z.record(z.string(), z.string()),
});

function readState(): z.infer<typeof StateSchema> {
  const state = parseJson(readFileSync(STATE_FILE, 'utf8'), StateSchema);
  if (!state) throw new Error(`${STATE_FILE} doesn't hold a valid state`);
  return state;
}

function lilaDir(): string {
  const dir = values.lila ?? process.env['LILA_DIR'] ?? path.join(mainCheckout(), '..', 'lila');
  if (!existsSync(path.join(dir, '.git')))
    throw new Error(
      `No lila checkout in ${dir}: clone github.com/lichess-org/lila there, or pass --lila <dir>.`,
    );
  return dir;
}

/** Each name our stylesheets and scripts use, with the files that use it. */
function ourUses(): Uses {
  const uses = new Map<string, string[]>();
  const sources = [
    ...globSync('src/styles/**/*.css', { cwd: ROOT }).map(file => ({ file, read: cssNames })),
    ...globSync('src/**/*.ts', {
      cwd: ROOT,
      exclude: ['**/*.test.ts', '**/fixtures/**', 'src/shared/testing/**'],
    }).map(file => ({ file, read: scriptNames })),
  ];
  for (const { file, read } of sources)
    for (const name of read(readFileSync(path.join(ROOT, file), 'utf8')))
      uses.set(name, [...(uses.get(name) ?? []), file]);
  return uses;
}

function reportVanished(names: readonly string[], uses: Uses, lila: string, ref: string): void {
  if (names.length === 0) {
    console.log('Every name our selectors use is still in lila.');
    return;
  }
  console.log(`${names.length} names our selectors use are gone from lila:`);
  for (const name of names) {
    const files = uses.get(name) ?? [];
    const more = files.length > 3 ? ` and ${files.length - 3} more` : '';
    console.log(`\n  ${name}  (${files.slice(0, 3).join(', ')}${more})`);
    console.log(
      `    last in lila: ${lastChange(lila, ref, name) ?? 'not changed this past year, or not in this clone’s history'}`,
    );
  }
}

function reportTouches(uses: Uses, lila: string, from: string, ref: string): void {
  const touches = touching(commitsSince(lila, from, ref), uses);
  console.log(
    `\n${touches.length} lila commits since ${from.slice(0, 10)} change markup we style:`,
  );
  for (const { summary, names } of touches) console.log(`  ${summary}\n    ${names.join(' ')}`);
}

const lila = lilaDir();
if (!values.offline) fetchLila(lila);
const ref = values.ref;
const state = readState();
const uses = ourUses();
const names = vanished(uses, lilaWords(lila, ref), new Set(Object.keys(state.allowed)));
reportVanished(names, uses, lila, ref);
if (!values['names-only']) reportTouches(uses, lila, state.reviewed, ref);
if (values.mark) {
  const reviewed = resolve(lila, ref);
  writeFileSync(STATE_FILE, `${JSON.stringify({ ...state, reviewed }, null, 2)}\n`);
  console.log(`\nMarked lila ${reviewed.slice(0, 10)} as reviewed.`);
}
process.exitCode = names.length > 0 ? 1 : 0;
