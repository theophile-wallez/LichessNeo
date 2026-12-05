// The string literals of a script, read the way the language does: an apostrophe in a comment
// or a quote in another string doesn't open one. A template's `${…}` is code: a space stands
// for it.

const QUOTES = new Set(["'", '"', '`']);

/** Where the comment starting at `at` ends, or `at` when none starts there. */
function commentEnd(source: string, at: number): number {
  if (source.startsWith('//', at)) {
    const end = source.indexOf('\n', at);
    return end === -1 ? source.length : end;
  }
  if (source.startsWith('/*', at)) {
    const end = source.indexOf('*/', at + 2);
    return end === -1 ? source.length : end + 2;
  }
  return at;
}

/** Where a template's `${…}` that opens at `at` closes, past its `}`. */
function expressionEnd(source: string, at: number): number {
  let depth = 0;
  for (let i = at; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}' && --depth === 0) return i + 1;
  }
  return source.length;
}

/** The literal that opens at `at`, and where it ends. */
function literalAt(source: string, at: number): { readonly text: string; readonly end: number } {
  const quote = source[at];
  let text = '';
  let i = at + 1;
  while (i < source.length && source[i] !== quote) {
    if (source[i] === '\\') {
      text += source[i + 1] ?? '';
      i += 2;
    } else if (quote === '`' && source.startsWith('${', i)) {
      text += ' ';
      i = expressionEnd(source, i + 1);
    } else if (quote !== '`' && source[i] === '\n') break;
    else text += source[i++];
  }
  return { text, end: i + 1 };
}

export function stringLiterals(source: string): string[] {
  const literals: string[] = [];
  let i = 0;
  while (i < source.length) {
    const afterComment = commentEnd(source, i);
    if (afterComment !== i) i = afterComment;
    else if (QUOTES.has(source[i] ?? '')) {
      const { text, end } = literalAt(source, i);
      literals.push(text);
      i = end;
    } else i++;
  }
  return literals;
}
