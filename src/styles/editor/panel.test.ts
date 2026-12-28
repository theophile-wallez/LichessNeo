import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

// Lichess's editor engine card rules since lila bdfc0fb00c (ui/editor/css/_tools.scss),
// which clipped the bottom edge of the progress and win bars and rounded corners inside our panel.
const LICHESS_RULES =
  '.board-editor__tools .ceval-wrap { border-radius: 7px; box-shadow: 0 2px 2px rgb(0 0 0 / 0.08); }' +
  '.board-editor__tools .ceval-wrap .ceval { border-radius: 7px; overflow: hidden; }' +
  '.board-editor__tools .ceval-wrap .ceval:not(:last-child) { border-radius: 7px 7px 0 0; }' +
  '.board-editor__tools .ceval-wrap .pv_box { border-radius: 0 0 7px 7px; overflow: hidden; }';
const PANEL_CSS = readFileSync(join(import.meta.dirname, 'panel.css'), 'utf8');

// happy-dom misreads some rules the formatter spreads over several lines.
const oneLine = (css: string): string => css.replace(/\s+/g, ' ');

function mount(inner: string): void {
  const style = document.createElement('style');
  style.textContent = `${LICHESS_RULES}\n${oneLine(PANEL_CSS)}`;
  document.head.replaceChildren(style);
  document.body.innerHTML = `<div class="board-editor"><div class="board-editor__tools">${inner}</div></div>`;
}

function styleOf(selector: string): CSSStyleDeclaration {
  const element = queryOne(document, selector, HTMLElement);
  if (!element) throw new Error(`no ${selector}`);
  return getComputedStyle(element);
}

afterEach(() => {
  document.head.replaceChildren();
  document.body.replaceChildren();
});

describe('the editor’s engine header', () => {
  it('strips Lichess’s inner corners, shadow, and clip when lines are shown', () => {
    mount('<div class="ceval-wrap"><div class="ceval"></div><div class="pv_box"></div></div>');
    const wrap = styleOf('.ceval-wrap');
    const ceval = styleOf('.ceval');
    const pvBox = styleOf('.pv_box');
    expect(wrap.borderRadius).toBe('0px');
    expect(wrap.boxShadow).toBe('none');
    expect(ceval.overflow).toBe('visible');
    expect(ceval.borderRadius).toBe('11px 11px 0px 0px');
    expect(pvBox.overflow).toBe('visible');
    expect(pvBox.borderRadius).toBe('0px');
  });

  it('keeps the bottom corners flat and unclipped when the engine is off', () => {
    mount('<div class="ceval-wrap"><div class="ceval"></div></div>');
    const ceval = styleOf('.ceval');
    expect(ceval.overflow).toBe('visible');
    expect(ceval.borderRadius).toBe('11px 11px 0px 0px');
  });

  it('leaves the panel card its own top corners', () => {
    mount('<div class="ceval-wrap"><div class="ceval"></div></div>');
    expect(styleOf('.board-editor__tools').borderRadius).toBe('12px 12px 0px 0px');
  });
});
