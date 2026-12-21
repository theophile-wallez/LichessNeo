import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

// The editor's castling rights, as chips over the checkboxes Lichess draws
// since lila 22e3cf42.

const SHEET = join(import.meta.dirname, 'fields.css');

// happy-dom misreads some rules the formatter spreads over several lines.
const oneLine = (css: string): string => css.replace(/\s+/g, ' ');

/** One right as Lichess's editor draws it. */
function right(id: string, notation: string): string {
  return (
    `<div class="castling-check"><span class="form-check__input">` +
    `<input id="editor-castling-${id}" type="checkbox">` +
    `<label class="form-check__label" for="editor-castling-${id}"></label></span>` +
    `<label class="castling-label" for="editor-castling-${id}">${notation}</label></div>`
  );
}

function input(id: string): HTMLInputElement {
  const element = queryOne(document, `#editor-castling-${id}`, HTMLInputElement);
  if (!element) throw new Error(`no input ${id}`);
  return element;
}

function chip(id: string): CSSStyleDeclaration {
  const element = queryOne(document, `.castling-label[for='editor-castling-${id}']`, HTMLElement);
  if (!element) throw new Error(`no chip ${id}`);
  return getComputedStyle(element);
}

beforeEach(() => {
  const style = document.createElement('style');
  style.textContent = oneLine(readFileSync(SHEET, 'utf8'));
  document.head.replaceChildren(style);
  document.body.innerHTML =
    '<main class="board-editor"><div class="castling"><strong>Castling rights</strong>' +
    '<div class="castling-table"><span class="castling-color-name">White</span>' +
    `${right('K', 'O-O')}${right('Q', 'O-O-O')}</div></div></main>`;
});

afterEach(() => {
  document.head.replaceChildren();
  document.body.innerHTML = '';
});

describe('the en passant menu', () => {
  // Lichess's width (lila's ui/editor/css/_tools.scss) cut its label and its chevron.
  it('is wider than Lichess makes it', () => {
    const lichess = document.createElement('style');
    lichess.textContent = '.board-editor__tools .metadata .enpassant select { width: 9ch; }';
    document.head.prepend(lichess);
    document.body.innerHTML =
      '<div class="board-editor"><div class="board-editor__tools"><div class="metadata">' +
      '<div class="enpassant"><select><option value=""></option></select></div></div></div></div>';
    const select = queryOne(document, 'select', HTMLSelectElement);
    if (!select) throw new Error('no select');
    expect(getComputedStyle(select).width).toBe('110px');
  });
});

describe('the editor’s castling rights', () => {
  it('lay out a side’s name and its two rights on one row', () => {
    const table = queryOne(document, '.castling-table', HTMLElement);
    if (!table) throw new Error('no table');
    expect(getComputedStyle(table).gridTemplateColumns).toBe('auto 1fr 1fr');
  });

  it('hide Lichess’s checkbox but keep it in the page, for the keyboard', () => {
    const box = queryOne(document, '.castling-check .form-check__input', HTMLElement);
    if (!box) throw new Error('no checkbox');
    const style = getComputedStyle(box);
    expect(style.display).not.toBe('none');
    expect(style.clipPath).toBe('inset(50%)');
  });

  it('draw each right as a chip that lights up when on', () => {
    // happy-dom keeps a computed style once read: read each chip after the change only.
    input('K').checked = true;
    expect(chip('K').height).toBe('32px');
    expect(chip('K').boxShadow).toContain('inset');
    expect(chip('Q').boxShadow).toBe('');
  });

  it('dim a right the position rules out', () => {
    input('Q').disabled = true;
    expect(chip('Q').opacity).toBe('0.4');
    expect(chip('K').opacity).not.toBe('0.4');
  });
});
