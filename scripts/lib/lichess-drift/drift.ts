// How our selectors stand against lila: the names it dropped, and the commits that changed
// markup we style without dropping a name (a box wrapped in another, a part moved).

import { blockOf, lilaHas } from './names.ts';
import type { LilaCommit } from './lila.ts';

/** Each name our selectors use, and the files that use it. */
export type Uses = ReadonlyMap<string, readonly string[]>;

/** Our names lila no longer has, those allowed on purpose left out, in order. */
export const vanished = (
  uses: Uses,
  lilaWords: ReadonlySet<string>,
  allowed: ReadonlySet<string>,
): string[] =>
  [...uses.keys()].filter(name => !allowed.has(name) && !lilaHas(name, lilaWords)).toSorted();

// A word like `text` or `active` is in every other commit: only a name with a dash or an
// underscore says which markup a line is.
const isTelling = (name: string): boolean => /[-_]/u.test(name);

const isBem = (name: string): boolean => /__|--/u.test(name);

export interface Touch {
  readonly summary: string;
  /** Our names, or names of their blocks, on the lines it changed. */
  readonly names: readonly string[];
}

/**
 * The commits whose changed lines hold one of our telling names, or a name of the same BEM
 * block as one of ours (a new `racer-home__practice` beside our `racer-home__buttons`).
 */
export function touching(commits: readonly LilaCommit[], uses: Uses): Touch[] {
  const telling = new Set([...uses.keys()].filter(isTelling));
  const blocks = new Set([...uses.keys()].filter(isBem).map(blockOf));
  const touches: Touch[] = [];
  for (const { summary, lines } of commits) {
    const names = new Set<string>();
    for (const line of lines)
      for (const [word] of line.matchAll(/[A-Za-z_][\w-]*/gu))
        if (telling.has(word) || (isBem(word) && blocks.has(blockOf(word)))) names.add(word);
    if (names.size > 0) touches.push({ summary, names: [...names].toSorted() });
  }
  return touches;
}
