import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const SHEETS = ['run.css', 'run-narrow.css'].map(sheet =>
  readFileSync(join(import.meta.dirname, sheet), 'utf8'),
);

// A run with the keyboard move input lila 95e75db draws there, with Lichess's pref for it.
const RUN =
  '<div id="main-wrap"><main><div class="storm storm--play">' +
  '<div class="puz-board main-board"></div><div class="keyboard-move"></div>' +
  '<div class="puz-side"></div></div></main></div>';

function render(width: number, height: number, flags: string): void {
  // happy-dom answers its media queries from the window's own size.
  Reflect.set(window, 'innerWidth', width);
  Reflect.set(window, 'innerHeight', height);
  document.documentElement.dataset['lnExtHas'] = flags;
  const style = document.createElement('style');
  style.textContent = SHEETS.join('\n');
  document.head.append(style);
  document.body.innerHTML = RUN;
}

const areas = (): string => {
  const main = queryOne(document, 'main', HTMLElement);
  if (!main) throw new Error('no main');
  return getComputedStyle(main).gridTemplateAreas.replaceAll('"', "'").replaceAll(/\s+/gu, ' ');
};

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  delete document.documentElement.dataset['lnExtHas'];
});

describe('a Puzzle Storm run', () => {
  it('gives the keyboard move input a row under the panel, not under the board', () => {
    render(1366, 768, 'storm storm-play storm-keyboard');
    expect(areas()).toBe("'board side' 'board kb-move' 'board scores' 'board high' 'board about'");
  });

  it('puts it between the board and the panel on a phone held upright', () => {
    render(390, 844, 'storm storm-play storm-keyboard');
    expect(areas()).toBe("'board' 'kb-move' 'side' 'scores' 'high' 'about'");
  });

  it('leaves no row for it without the input', () => {
    render(1366, 768, 'storm storm-play');
    expect(areas()).not.toContain('kb-move');
  });
});
