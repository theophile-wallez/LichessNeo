// The drift check's report, in Markdown: read in a terminal, and as the body of the GitHub
// issue the scheduled workflow keeps open while Lichess has changes to review.

import type { Touch } from './drift.ts';

export interface Gone {
  readonly name: string;
  /** Our files that use it. */
  readonly files: readonly string[];
  /** lila's commit that last changed it, as `sha date subject`, if the clone has it. */
  readonly lastChange: string | null;
}

export interface Drift {
  readonly gone: readonly Gone[];
  /** null when the commits weren't asked for. */
  readonly touches: readonly Touch[] | null;
  /** The lila commit last reviewed. */
  readonly reviewed: string;
}

const LILA = 'https://github.com/lichess-org/lila/commit/';

/** `sha date subject`, the sha a link to lila's commit. */
function commitLink(summary: string): string {
  const [sha = '', ...rest] = summary.split(' ');
  return /^[\da-f]{7,40}$/u.test(sha) ? `[${sha}](${LILA}${sha}) ${rest.join(' ')}` : summary;
}

function goneLines(gone: readonly Gone[]): string[] {
  if (gone.length === 0) return ['Every name our selectors use is still in lila.'];
  const lines = [`## ${gone.length} names our selectors use are gone from lila`, ''];
  for (const { name, files, lastChange } of gone) {
    const more = files.length > 3 ? ` and ${files.length - 3} more` : '';
    lines.push(
      `- \`${name}\`, in ${files
        .slice(0, 3)
        .map(file => `\`${file}\``)
        .join(', ')}${more}`,
    );
    lines.push(`  - last in lila: ${lastChange ? commitLink(lastChange) : 'not this past year'}`);
  }
  return lines;
}

function touchLines(touches: readonly Touch[], reviewed: string): string[] {
  const since = `since [${reviewed.slice(0, 10)}](${LILA}${reviewed})`;
  if (touches.length === 0) return [`No lila commit ${since} changes markup we style.`];
  const lines = [`## ${touches.length} lila commits ${since} change markup we style`, ''];
  for (const { summary, names } of touches)
    lines.push(`- ${commitLink(summary)}: ${names.map(name => `\`${name}\``).join(' ')}`);
  return lines;
}

export const reportMarkdown = ({ gone, touches, reviewed }: Drift): string =>
  [...goneLines(gone), '', ...(touches ? touchLines(touches, reviewed) : [])].join('\n').trim();

/** Whether there is anything for someone to look at. */
export const needsReview = ({ gone, touches }: Drift): boolean =>
  gone.length > 0 || (touches?.length ?? 0) > 0;
