// A stylesheet read as nested blocks, enough to copy some of its rules elsewhere byte for
// byte. lightningcss would parse it properly, but it rejects selectors newer than it is
// (`::picker(select):popover-open`), and a rule it can't read would be lost without a word.

/** A rule or an at-rule with a block: its prelude, then what its braces hold. */
export interface CssBlock {
  readonly kind: 'block';
  readonly prelude: string;
  readonly body: readonly CssItem[];
}

/** Declarations, or a statement such as `@import …;`. */
export interface CssText {
  readonly kind: 'text';
  readonly text: string;
}

export type CssItem = CssBlock | CssText;

function stringEnd(css: string, start: number): number {
  const quote = css[start];
  for (let i = start + 1; i < css.length; i++) {
    if (css[i] === '\\') i++;
    else if (css[i] === quote) return i + 1;
  }
  return css.length;
}

/** `css` without its comments, strings kept as they are. */
export function withoutComments(css: string): string {
  let out = '';
  let i = 0;
  while (i < css.length) {
    const char = css[i];
    if (char === '"' || char === "'") {
      const end = stringEnd(css, i);
      out += css.slice(i, end);
      i = end;
    } else if (char === '/' && css[i + 1] === '*') {
      const close = css.indexOf('*/', i + 2);
      i = close === -1 ? css.length : close + 2;
    } else {
      out += char;
      i++;
    }
  }
  return out;
}

interface Parsed {
  readonly items: CssItem[];
  /** Past the closing brace of the block read, or the end of the sheet. */
  readonly end: number;
}

function parseItems(css: string, start: number): Parsed {
  const items: CssItem[] = [];
  let piece = start;
  let i = start;
  const pushText = (end: number): void => {
    const text = css.slice(piece, end);
    if (text.trim() !== '') items.push({ kind: 'text', text });
  };
  while (i < css.length) {
    const char = css[i];
    if (char === '"' || char === "'") {
      i = stringEnd(css, i);
    } else if (char === '{') {
      const inner = parseItems(css, i + 1);
      items.push({ kind: 'block', prelude: css.slice(piece, i).trim(), body: inner.items });
      i = piece = inner.end;
    } else if (char === '}') {
      pushText(i);
      return { items, end: i + 1 };
    } else if (char === ';') {
      pushText(i + 1);
      i = piece = i + 1;
    } else {
      i++;
    }
  }
  pushText(css.length);
  return { items, end: css.length };
}

/** The sheet's rules, comments left out. */
export const parseCss = (css: string): CssItem[] => parseItems(withoutComments(css), 0).items;

/** The items back as CSS. */
export const printCss = (items: readonly CssItem[]): string =>
  items
    .map(item =>
      item.kind === 'text' ? item.text.trim() : `${item.prelude}{${printCss(item.body)}}`,
    )
    .join('');

/** A selector list's selectors, split at its commas but those inside parentheses. */
export function splitSelectors(prelude: string): string[] {
  const selectors: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < prelude.length; i++) {
    const char = prelude[i];
    if (char === '"' || char === "'") i = stringEnd(prelude, i) - 1;
    else if (char === '(' || char === '[') depth++;
    else if (char === ')' || char === ']') depth--;
    else if (char === ',' && depth === 0) {
      selectors.push(prelude.slice(start, i).trim());
      start = i + 1;
    }
  }
  selectors.push(prelude.slice(start).trim());
  return selectors.filter(selector => selector !== '');
}
