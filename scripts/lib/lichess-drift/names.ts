// The names our selectors reach Lichess's markup by: its classes, ids and custom tags, as our
// stylesheets and scripts write them. Pure, so the drift check can test it alone.

import { PREFIX } from '#shared/prefix.ts';
import { stringLiterals } from './literals.ts';

// HTML's and SVG's own elements, which aren't Lichess's to rename. Any other tag in a selector
// is one of Lichess's (`group`, `signal`, chessground's `cg-board`, the round's obfuscated ones).
const STANDARD_TAGS = new Set(
  (
    'a abbr address article aside audio b blockquote body br button canvas caption circle cite ' +
    'code col dd defs details dialog div dl dt em fieldset figcaption figure footer form g h1 ' +
    'h2 h3 h4 h5 h6 head header hr html i iframe img input label legend li line ' +
    'lineargradient link main mark mask menu meta nav ol optgroup option output p path ' +
    'picture polygon polyline pre progress q rect s script section select small source span ' +
    'selectedcontent stop strong style sub summary sup svg table tbody td template text ' +
    'textarea tfoot th ' +
    'thead time title tr u ul use video'
  ).split(' '),
);

// A file the CSS names (`.svg`) or a number's decimals, not a class.
const NOT_A_NAME = /^(?:css|js|json|map|mjs|png|svg|ts|webp|woff2?|zip)$/u;

const isOurs = (name: string): boolean => name.startsWith(PREFIX);

// `#ffb86c` is a color, not an id.
const isColor = (match: string, name: string): boolean =>
  match.endsWith(`#${name}`) && /^(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/iu.test(name);

/** Drops comments, strings, attribute selectors and the keyframes' steps. */
function selectorText(css: string): string[] {
  const bare = css
    .replaceAll(/\/\*[\s\S]*?\*\//gu, '')
    .replaceAll(/'[^']*'|"[^"]*"/gu, "''")
    .replaceAll(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/gu, '');
  const preludes: string[] = [];
  for (const match of bare.matchAll(/([^{};]+)\{/gu)) {
    const prelude = match[1]?.trim() ?? '';
    if (prelude.startsWith('@') || prelude === '') continue;
    preludes.push(prelude.replaceAll(/\[[^\]]*\]/gu, ''));
  }
  return preludes;
}

/** The custom tags of a selector: type selectors HTML and SVG don't have. */
function tagsOf(selector: string): string[] {
  // Pseudo-classes and elements go, their arguments (`:is(…)`) stay.
  const plain = selector.replaceAll(/::?[a-z-]+/gu, ' ');
  const tags: string[] = [];
  for (const match of plain.matchAll(/(?:^|[\s>+~,(])([A-Za-z][\w-]*)(?=$|[\s>+~,().#:])/gu)) {
    const tag = match[1] ?? '';
    if (!STANDARD_TAGS.has(tag.toLowerCase())) tags.push(tag);
  }
  return tags;
}

/** The classes, ids and custom tags a stylesheet's selectors name, ours left out. */
export function cssNames(css: string): Set<string> {
  const names = new Set<string>();
  for (const selector of selectorText(css)) {
    for (const match of selector.matchAll(/[.#](-?[A-Za-z_][\w-]*)/gu)) names.add(match[1] ?? '');
    for (const tag of tagsOf(selector)) names.add(tag);
  }
  return new Set([...names].filter(name => name !== '' && !isOurs(name)));
}

/**
 * The classes and ids a script's string literals name as selectors (`'.upt__info'`,
 * `'main.round a.analysis'`). Paths, URLs and import specifiers are left out.
 */
export function scriptNames(source: string): Set<string> {
  const names = new Set<string>();
  for (const literal of stringLiterals(source)) {
    const text = literal.replaceAll(/\[[^\]]*\]/gu, '');
    // A path, a URL or an import: its dots and hashes are a file's or a fragment's.
    if (text.includes('/')) continue;
    for (const match of text.matchAll(/(?:^|[\s>+~,(:\w-])[.#]([A-Za-z_][\w-]*)/gu)) {
      const name = match[1] ?? '';
      if (!isOurs(name) && !NOT_A_NAME.test(name) && !isColor(match[0], name)) names.add(name);
    }
  }
  return names;
}

/** The block of a BEM name: `upt` for `upt__details__row`, `learn` for `learn--run`. */
export const blockOf = (name: string): string => name.split(/__|--/u)[0] ?? name;

/**
 * Whether lila still has a name. Names lila builds (`stage.${status}`, `paco${n}`,
 * `relay-tour__tabs--${key}`, `${name}-${key}`) appear as their stem: a prefix ending at a
 * `-` or `_`, or the name without its number.
 */
export function lilaHas(name: string, lilaWords: ReadonlySet<string>): boolean {
  if (lilaWords.has(name)) return true;
  const stem = /^(.*?[A-Za-z])[-_]?\d+$/u.exec(name)?.[1];
  if (stem !== undefined && lilaWords.has(stem)) return true;
  for (let end = name.length - 1; end > 0; end--)
    if ('-_'.includes(name[end - 1] ?? '') && lilaWords.has(name.slice(0, end))) return true;
  return false;
}
