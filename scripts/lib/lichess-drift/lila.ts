// What a checkout of lila (github.com/lichess-org/lila) says, read through git so any ref
// can be asked without checking it out.

import { execFileSync } from 'node:child_process';

// Where lila keeps its markup and its styles: the views, the Scala templates, the stylesheets.
const SOURCES = ['ui', 'modules', 'app', 'public', ':!**/i18n/**', ':!translation/**'];

const git = (lila: string, args: readonly string[]): string =>
  execFileSync('git', ['-C', lila, ...args], { encoding: 'utf8', maxBuffer: 1 << 30 });

/** Every word in lila's sources at `ref`: the names it can draw, and their stems. */
export function lilaWords(lila: string, ref: string): Set<string> {
  const words = git(lila, [
    'grep',
    '-h',
    '-o',
    '-I',
    '-E',
    '[A-Za-z_][A-Za-z0-9_-]*',
    ref,
    '--',
    ...SOURCES,
  ]);
  return new Set(words.split('\n').map(word => word.slice(word.lastIndexOf(':') + 1)));
}

/**
 * The commit that last added or removed `name` in the past year up to `ref`, as
 * `sha date subject`. A whole history's search takes seconds per name.
 */
export function lastChange(lila: string, ref: string, name: string): string | null {
  const line = git(lila, [
    'log',
    '-1',
    '--since=1.year',
    `-S${name}`,
    '--format=%h %ad %s',
    '--date=short',
    ref,
    '--',
    ...SOURCES,
  ]);
  return line.trim() || null;
}

export interface LilaCommit {
  readonly summary: string;
  /** The lines it added or removed. */
  readonly lines: readonly string[];
}

const RECORD = '\u001e';
const FIELD = '\u001f';

/** The commits from `from` to `ref`, oldest first, each with the lines it changed. */
export function commitsSince(lila: string, from: string, ref: string): LilaCommit[] {
  const log = git(lila, [
    'log',
    '--reverse',
    '-p',
    '-U0',
    `--format=${RECORD}%h %ad %s${FIELD}`,
    '--date=short',
    `${from}..${ref}`,
    '--',
    ...SOURCES,
  ]);
  return log
    .split(RECORD)
    .filter(Boolean)
    .map(record => {
      const [summary = '', patch = ''] = record.split(FIELD);
      const lines = patch
        .split('\n')
        .filter(line => /^[-+](?![-+]{2} )/u.test(line))
        .map(line => line.slice(1));
      return { summary, lines };
    });
}

/** The full sha `ref` stands for. */
export const resolve = (lila: string, ref: string): string => git(lila, ['rev-parse', ref]).trim();

/** Brings the checkout's remote branches up to date. */
export function fetchLila(lila: string): void {
  git(lila, ['fetch', '--quiet', 'origin']);
}
