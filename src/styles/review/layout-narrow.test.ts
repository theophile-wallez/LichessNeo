import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

// Below 1020px, move by move, a phone shows the board and the coach's first lines together:
// the coach's card right under the review's controls, the graph and the moments at its foot,
// one-line player bars, and the board's tools at the end of the controls' row.

const SHEETS = [
  join(import.meta.dirname, '..', 'analysis', 'layout-narrow.css'),
  join(import.meta.dirname, '..', 'analysis', 'board-tools.css'),
  join(import.meta.dirname, 'layout-narrow.css'),
];

const oneLine = (css: string): string => css.replace(/\s+/g, ' ');

function render(mode: string, width: number): HTMLElement {
  Reflect.set(window, 'innerWidth', width);
  const style = document.createElement('style');
  style.textContent = SHEETS.map(sheet => oneLine(readFileSync(sheet, 'utf8'))).join('\n');
  document.head.append(style);
  const root = document.documentElement;
  root.className = `ln-ext-review ln-ext-review-${mode}`;
  root.dataset.lnExtHas = 'analyse analyse-game';
  document.body.innerHTML =
    '<main class="analyse"><div class="ln-ext-player ln-ext-player--top"></div>' +
    '<div class="ln-ext-captured ln-ext-captured--top"></div><div class="ln-ext-board-tools"></div>' +
    '<div id="ln-ext-review"><div class="ln-ext-review__graph-box"></div>' +
    '<div class="ln-ext-moments"></div><div class="ln-ext-coach"></div></div></main>';
  const main = queryOne(document, 'main.analyse', HTMLElement);
  if (!main) throw new Error('no analysis page');
  return main;
}

function styleOf(selector: string): CSSStyleDeclaration {
  const element = queryOne(document, selector, HTMLElement);
  if (!element) throw new Error(`no ${selector}`);
  return getComputedStyle(element);
}

/** The grid's areas, top to bottom. */
const areas = (main: HTMLElement): string[] =>
  [...getComputedStyle(main).gridTemplateAreas.matchAll(/'([^']+)'|"([^"]+)"/g)].map(
    match => match[1] ?? match[2] ?? '',
  );

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  document.documentElement.className = '';
  delete document.documentElement.dataset.lnExtHas;
  Reflect.set(window, 'innerWidth', 1024);
});

describe('the move-by-move review on a phone', () => {
  it('puts the coach’s card right under the controls, before the tools, tabs and moves', () => {
    const order = areas(render('moves', 390));
    expect(order.slice(order.indexOf('board'), order.indexOf('tools') + 1)).toEqual([
      'board',
      'user-bot',
      'rctrl',
      'rtop',
      'controls',
      'kb-move',
      'rmodes',
      'tools',
    ]);
  });

  it('keeps the summary under its tabs', () => {
    const order = areas(render('summary', 390));
    expect(order.indexOf('rmodes')).toBeLessThan(order.indexOf('rtop'));
  });

  it('ends the coach’s card with the graph and the key moments', () => {
    render('moves', 390);
    expect(styleOf('.ln-ext-review__graph-box').order).toBe('1');
    expect(styleOf('.ln-ext-moments').order).toBe('1');
    expect(styleOf('.ln-ext-coach').order).not.toBe('1');
  });

  it('draws one-line player bars, and keeps the coach’s first lines in view', () => {
    const main = render('moves', 390);
    expect(getComputedStyle(main).getPropertyValue('--ln-ext-bar').trim()).toBe('32px');
    expect(getComputedStyle(main).getPropertyValue('--ln-ext-below-board').trim()).toBe('190px');
    expect(styleOf('.ln-ext-player').marginTop).toBe('6px');
    expect(styleOf('.ln-ext-captured').justifySelf).toBe('end');
  });

  it('ends the controls’ row with the board’s tools', () => {
    render('moves', 390);
    expect(styleOf('.ln-ext-board-tools').gridArea).toMatch(/^rctrl\b/);
  });

  it('leaves the summary’s bars and board as they were', () => {
    const main = render('summary', 390);
    expect(getComputedStyle(main).getPropertyValue('--ln-ext-bar').trim()).toBe('56px');
    expect(getComputedStyle(main).getPropertyValue('--ln-ext-below-board').trim()).toBe('84px');
    expect(styleOf('.ln-ext-board-tools').gridArea).toMatch(/^controls\b/);
  });

  it('changes nothing from 1020px', () => {
    render('moves', 1020);
    expect(styleOf('.ln-ext-review__graph-box').order).not.toBe('1');
    expect(styleOf('.ln-ext-board-tools').gridArea).not.toMatch(/^rctrl\b/);
  });
});
