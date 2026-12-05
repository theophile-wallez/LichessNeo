import { describe, expect, it } from 'vitest';
import { blockOf, cssNames, lilaHas, scriptNames } from './names.ts';

describe('cssNames', () => {
  it('takes the classes, ids and Lichess’s own tags of every selector', () => {
    const css =
      'main.round :is(r7lV, i5d) :is(aux8, Z7yx):is(.bfCf, .a1t) { color: red; }\n' +
      '#powerTip .upt__details > span::before, cg-board square.last-move { top: 0; }';
    expect([...cssNames(css)].toSorted()).toEqual(
      [
        'Z7yx',
        'a1t',
        'aux8',
        'bfCf',
        'cg-board',
        'i5d',
        'last-move',
        'powerTip',
        'r7lV',
        'round',
        'square',
        'upt__details',
      ].toSorted(),
    );
  });

  it('leaves out ours, comments, strings, attribute values and keyframes', () => {
    const css =
      '/* .not-a-rule {} */ .ln-ext-card, a[href$=".pgn"] { content: ".x"; }\n' +
      '@keyframes ln-ext-in { from { opacity: 0; } 50% { opacity: 1; } }\n' +
      '@media (min-width: 1020px) { .lobby__table { top: 0; } }';
    expect([...cssNames(css)]).toEqual(['lobby__table']);
  });
});

describe('scriptNames', () => {
  it('takes the classes and ids a string names as a selector', () => {
    const source =
      "queryOne(document, 'main.round a.analysis', HTMLElement);\n" +
      'const tab = `${host.chat} .mchat__tab-active`;';
    expect([...scriptNames(source)].toSorted()).toEqual(['analysis', 'mchat__tab-active', 'round']);
  });

  it('leaves out paths, colors, file names, code in templates and comments', () => {
    const source =
      "import { x } from '#shared/dom.ts';\n" +
      "// The page's `Intl.RelativeTimeFormat`, and it's fine.\n" +
      "const color = '#ffb86c'; const file = 'board.webp'; const url = 'https://lichess.org/#x';\n" +
      "const label = `${state.blockSize} px`; pill.toggleAttribute('hidden', true);";
    expect([...scriptNames(source)]).toEqual([]);
  });
});

describe('lilaHas', () => {
  const lila = new Set(['upt__details', 'paco', 'relay-tour__tabs--', 'sf-level']);

  it('finds a name lila writes whole', () => {
    expect(lilaHas('upt__details', lila)).toBe(true);
    expect(lilaHas('upt__details__row', lila)).toBe(false);
  });

  it('finds a name lila builds from a stem and a key or a number', () => {
    expect(lilaHas('relay-tour__tabs--overview', lila)).toBe(true);
    expect(lilaHas('paco7', lila)).toBe(true);
    expect(lilaHas('sf-level-3', lila)).toBe(true);
    expect(lilaHas('live-ribbon', lila)).toBe(false);
  });
});

describe('blockOf', () => {
  it('is a BEM name’s block', () => {
    expect(blockOf('upt__details__row')).toBe('upt');
    expect(blockOf('learn--run')).toBe('learn');
    expect(blockOf('streamer-list')).toBe('streamer-list');
  });
});
