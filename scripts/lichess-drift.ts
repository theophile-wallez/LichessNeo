// Checks our selectors against lila, Lichess's source, so a change on Lichess's side shows
// before users see a page break: node scripts/lichess-drift.ts [--lila <dir>] [--mark]
//
// It fails on the names our selectors use that lila no longer has (a class renamed, the move
// list's tags rotated, an id drawn at random), and lists the commits since the last review
// that changed lines holding our names: markup moved or wrapped, which no name says.
// --mark records lila's sha as reviewed, once each listed commit has been looked at;
// --report <file> writes the report there when it holds something to look at.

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
import { needsReview, reportMarkdown, type Drift } from './lib/lichess-drift/report.ts';
import { fromRoot, ROOT } from './lib/paths.ts';
import { mainCheckout } from './lib/worktree.ts';

const { values } = parseArgs({
  options: {
    lila: { type: 'string' },
    ref: { type: 'string', default: 'origin/master' },
    offline: { type: 'boolean', default: false },
    'names-only': { type: 'boolean', default: false },
    mark: { type: 'boolean', default: false },
    report: { type: 'string' },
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

const lila = lilaDir();
if (!values.offline) fetchLila(lila);
const ref = values.ref;
const state = readState();
const uses = ourUses();
const names = vanished(uses, lilaWords(lila, ref), new Set(Object.keys(state.allowed)));
const drift: Drift = {
  gone: names.map(name => ({
    name,
    files: uses.get(name) ?? [],
    lastChange: lastChange(lila, ref, name),
  })),
  touches: values['names-only'] ? null : touching(commitsSince(lila, state.reviewed, ref), uses),
  reviewed: state.reviewed,
};
const report = reportMarkdown(drift);
console.log(report);
// Written only when there is something to look at: the workflow keeps its issue open meanwhile.
if (values.report !== undefined && needsReview(drift)) writeFileSync(values.report, `${report}\n`);
if (values.mark) {
  const reviewed = resolve(lila, ref);
  writeFileSync(STATE_FILE, `${JSON.stringify({ ...state, reviewed }, null, 2)}\n`);
  console.log(`\nMarked lila ${reviewed.slice(0, 10)} as reviewed.`);
}
process.exitCode = names.length > 0 ? 1 : 0;
