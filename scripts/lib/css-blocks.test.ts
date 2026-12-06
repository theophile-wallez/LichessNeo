import { describe, expect, it } from 'vitest';
import { parseCss, printCss, splitSelectors, withoutComments } from './css-blocks.ts';

describe('parseCss', () => {
  it('reads rules, nested rules and at-rules as blocks, declarations as text', () => {
    const items = parseCss('@media (width > 1px) { .a { color: red; & .b { top: 0 } } }');
    expect(items).toEqual([
      {
        kind: 'block',
        prelude: '@media (width > 1px)',
        body: [
          {
            kind: 'block',
            prelude: '.a',
            body: [
              { kind: 'text', text: ' color: red;' },
              { kind: 'block', prelude: '& .b', body: [{ kind: 'text', text: ' top: 0 ' }] },
            ],
          },
        ],
      },
    ]);
  });

  it('prints them back without comments, a brace in a string kept', () => {
    const css = "/* Head { */\n.a::before {\n  content: '}{'; /* why */\n}\n";
    expect(printCss(parseCss(css))).toBe(".a::before{content: '}{';}");
  });
});

describe('withoutComments', () => {
  it('keeps a comment-like string', () => {
    expect(withoutComments(".a { content: '/* x */' } /* y */")).toBe(".a { content: '/* x */' } ");
  });
});

describe('splitSelectors', () => {
  it('splits at the list’s commas, not those inside parentheses or strings', () => {
    expect(splitSelectors(":is(a, b) c, d[title='e, f'], g")).toEqual([
      ':is(a, b) c',
      "d[title='e, f']",
      'g',
    ]);
  });
});
