import {
  ROUND_ASSETS_TOKEN,
  ROUND_ROLES,
  ROUND_TAGS,
  roundToken,
  type RoundRole,
} from '#shared/lichess-dom/round-tags.ts';
import { parseCss, printCss, splitSelectors, type CssItem } from './css-blocks.ts';

// The rules of our stylesheet that name the game move list's tags, with each name in a
// token: content/round-tags fills them in with the names a page uses, the day Lichess
// renames its tags, so the move list keeps its look until a release names them.

const escape = (text: string): string => text.replaceAll(/[$()*+.?[\\\]^{|}]/gu, '\\$&');

/** A tag's names, as type selectors in any case, or the active move's class. */
function namePattern(role: RoundRole): RegExp {
  const names = ROUND_TAGS[role].map(escape).join('|');
  return role === 'active'
    ? new RegExp(String.raw`(?<=\.)(?:${names})(?![\w-])`, 'gu')
    : new RegExp(String.raw`(?<![\w.#:[\-])(?:${names})(?![\w-])`, 'giu');
}

const PATTERNS = ROUND_ROLES.map(role => ({ role, pattern: namePattern(role) }));

const namesAPart = (selector: string): boolean =>
  PATTERNS.some(({ pattern }) => {
    pattern.lastIndex = 0;
    return pattern.test(selector);
  });

/** Group rules, which hold rules: kept around those that name a part. */
const GROUP = /^@(?:media|supports|container|layer|scope|starting-style)\b/u;

/**
 * The rules among `items` that name a part, with what they hold. A rule naming one in some
 * of its selectors keeps only those; a rule naming none keeps its nested rules that do.
 */
function namingRules(items: readonly CssItem[]): CssItem[] {
  const kept: CssItem[] = [];
  for (const item of items) {
    if (item.kind === 'text') continue;
    const { prelude, body } = item;
    if (prelude.startsWith('@') && !GROUP.test(prelude)) continue;
    const naming = prelude.startsWith('@') ? [] : splitSelectors(prelude).filter(namesAPart);
    if (naming.length > 0) {
      kept.push({ kind: 'block', prelude: naming.join(','), body });
      continue;
    }
    const inner = namingRules(body);
    if (inner.length > 0) kept.push({ kind: 'block', prelude, body: inner });
  }
  return kept;
}

const EXTENSION_BASE = 'chrome-extension://__MSG_@@extension_id__/';

/** The rules of `css` that name the move list's tags, with tokens for their names. */
export function roundSheet(css: string): string {
  let sheet = printCss(namingRules(parseCss(css))).replaceAll(EXTENSION_BASE, ROUND_ASSETS_TOKEN);
  for (const { role, pattern } of PATTERNS) sheet = sheet.replace(pattern, roundToken(role));
  const missing = ROUND_ROLES.filter(role => !sheet.includes(roundToken(role)));
  if (missing.length > 0)
    throw new Error(`No rule of the stylesheet names the move list's ${missing.join(', ')}`);
  return sheet;
}
