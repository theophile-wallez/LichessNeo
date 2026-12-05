import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

// Lichess's own panel ("Moves") keeps the debrief's verdicts in its move list, in place of
// Lichess's glyphs.

const oneLine = (css: string): string => css.replace(/\s+/g, ' ');

const CLASS_COLOR = 'rgb(1, 2, 3)';
const TEXT_COLOR = 'rgb(4, 5, 6)';

function render(mode: string): void {
  const style = document.createElement('style');
  style.textContent = oneLine(readFileSync(join(import.meta.dirname, 'move-list.css'), 'utf8'));
  document.head.append(style);
  document.documentElement.className = `ln-ext-review ln-ext-review-${mode}`;
  document.body.innerHTML =
    `<main class="analyse" style="--ln-ext-text: ${TEXT_COLOR}"><div class="tview2 tview2-column">` +
    `<move id="badged" data-ln-ext-cls="mistake" data-ln-ext-badge style="--ln-ext-class-color: ${CLASS_COLOR}; color: ${TEXT_COLOR}"><san>Nf3</san><glyph>?</glyph></move>` +
    `<move id="plain" data-ln-ext-cls="best" style="color: ${CLASS_COLOR}"><san>e5</san><glyph>?!</glyph></move>` +
    '<move id="unjudged"><san>d4</san><glyph>!</glyph></move>' +
    '</div></main>';
}

function move(id: string): HTMLElement {
  const element = queryOne(document, `#${id}`, HTMLElement);
  if (!element) throw new Error(`no move ${id}`);
  return element;
}

function glyphShown(id: string): boolean {
  const glyph = queryOne(move(id), 'glyph', HTMLElement);
  if (!glyph) throw new Error(`no glyph on ${id}`);
  return getComputedStyle(glyph).display !== 'none';
}

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  document.documentElement.className = '';
});

describe('the move list in Lichess’s panel', () => {
  it('takes the badged move’s class color', () => {
    render('normal');
    expect(getComputedStyle(move('badged')).color).toBe(CLASS_COLOR);
  });

  it('keeps a judged move without a badge in the text color, whatever Lichess’s glyph', () => {
    render('normal');
    expect(getComputedStyle(move('plain')).color).toBe(TEXT_COLOR);
  });

  it('hides Lichess’s glyph on the moves the review judged, and only there', () => {
    render('normal');
    expect(glyphShown('badged')).toBe(false);
    expect(glyphShown('plain')).toBe(false);
    expect(glyphShown('unjudged')).toBe(true);
  });

  it('leaves Lichess’s list alone off the review', () => {
    render('summary');
    expect(glyphShown('badged')).toBe(true);
    expect(getComputedStyle(move('badged')).color).toBe(TEXT_COLOR);
  });
});
