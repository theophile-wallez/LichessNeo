import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

// Below 1020px, move by move, a phone shows the board, the coach's card and the controls
// together, as a phone app does: the controls held at the screen's foot with the board's
// tools, the card between them and the board, the graph and the moments at its foot, and
// one-line player bars. A phone's board stays as wide as the screen.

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
    '<div class="ln-ext-moments"></div><div class="ln-ext-coach"></div></div>' +
    '<div id="ln-ext-review-controls"></div></main>';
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

  it('draws one-line player bars, and keeps a phone’s board as wide as the screen', () => {
    const main = render('moves', 390);
    expect(getComputedStyle(main).getPropertyValue('--ln-ext-bar').trim()).toBe('32px');
    expect(getComputedStyle(main).getPropertyValue('--ln-ext-board-floor')).toContain('100vw');
    expect(styleOf('.ln-ext-player').marginTop).toBe('6px');
    expect(styleOf('.ln-ext-captured').justifySelf).toBe('end');
  });

  it('holds the controls and the board’s tools at the screen’s foot', () => {
    render('moves', 390);
    expect(styleOf('#ln-ext-review-controls').position).toBe('fixed');
    expect(styleOf('#ln-ext-review-controls').bottom).toBe('0px');
    expect(styleOf('.ln-ext-board-tools').position).toBe('fixed');
  });

  it('holds the coach’s card to the room they leave, its words scrolling inside', () => {
    render('moves', 390);
    expect(styleOf('.ln-ext-coach').maxHeight).not.toBe('none');
    expect(styleOf('.ln-ext-coach').maxHeight).toBe(styleOf('.ln-ext-coach').minHeight);
  });

  it('leaves the summary’s bars, board and controls as they were', () => {
    const main = render('summary', 390);
    expect(getComputedStyle(main).getPropertyValue('--ln-ext-bar').trim()).toBe('56px');
    expect(getComputedStyle(main).getPropertyValue('--ln-ext-below-board').trim()).toBe('84px');
    expect(getComputedStyle(main).getPropertyValue('--ln-ext-board-floor').trim()).toBe('280px');
    expect(styleOf('.ln-ext-board-tools').position).not.toBe('fixed');
    expect(styleOf('.ln-ext-coach').maxHeight).toMatch(/^(none|)$/);
  });

  it('changes nothing from 1020px', () => {
    render('moves', 1020);
    expect(styleOf('.ln-ext-review__graph-box').order).not.toBe('1');
    expect(styleOf('#ln-ext-review-controls').position).not.toBe('fixed');
    expect(styleOf('.ln-ext-board-tools').position).not.toBe('fixed');
  });
});
