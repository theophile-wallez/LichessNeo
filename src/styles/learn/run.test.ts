import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const SHEETS = ['run.css', 'run-narrow.css'].map(sheet =>
  readFileSync(join(import.meta.dirname, sheet), 'utf8'),
);

// A stage as lila draws it since 7f53447: the stage list and the lesson's panel in one box.
const STAGE =
  '<div class="learn learn--run"><div class="learn__main main-board"></div>' +
  '<div class="learn__metadata"><div class="learn__side"><div class="learn__side-map">' +
  '<div class="categ active"><h2>Pieces<i class="chevron"></i></h2><div class="categ_stages">' +
  '<a class="stage ongoing"><img alt=""><span>The rook</span>' +
  '<span class="stage__summary">3 / 7</span></a></div></div></div></div>' +
  '<div class="learn__table"><div class="wrap"></div></div></div></div>';

function render(width: number, height = 768): void {
  // happy-dom answers its media queries from the window's own size.
  Reflect.set(window, 'innerWidth', width);
  Reflect.set(window, 'innerHeight', height);
  const style = document.createElement('style');
  style.textContent = SHEETS.join('\n');
  document.head.append(style);
  document.body.innerHTML = STAGE;
}

const styleOf = (selector: string): CSSStyleDeclaration => {
  const element = queryOne(document, selector, HTMLElement);
  if (!element) throw new Error(`no ${selector}`);
  return getComputedStyle(element);
};

const areas = (): string => styleOf('.learn--run').gridTemplateAreas.replaceAll('"', "'");

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

describe('a Learn stage', () => {
  // Aligned to its start in Lichess's column, the panel shrank to 2px.
  it('keeps the lesson’s panel as wide as its column below 1260px', () => {
    render(1024);
    expect(styleOf('.learn__table').alignSelf).not.toBe('start');
    expect(styleOf('.learn__metadata').alignSelf).toBe('start');
  });

  it('aligns the panel with the board’s top in three columns', () => {
    render(1366);
    expect(styleOf('.learn__table').alignSelf).toBe('start');
  });

  it('puts the stacked panels in Lichess’s right area on phones and tablets', () => {
    render(390, 844);
    expect(areas()).toBe("'main' 'right'");
    render(900, 600);
    expect(areas()).toBe("'main right'");
  });

  it('ends a stage begun with how far it is, and its category with the chevron', () => {
    render(1366);
    expect(styleOf('.stage__summary').marginInlineStart).toBe('auto');
    expect(styleOf('.categ > h2 .chevron').marginInlineStart).toBe('auto');
  });
});
