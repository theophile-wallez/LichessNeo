import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

// Lichess's own rules (ui/lib/css/chat/_discussion.scss): the input's row, and the button
// that cites a broadcast's move.
const LICHESS_RULES =
  '.mchat { display: flex; flex-direction: column; }' +
  '.mchat__say-wrap { display: flex; flex: 0 0 auto; padding: 5px; }' +
  '.mchat__say-wrap .mchat__say { flex: 1 1 auto; min-width: 0; }' +
  '.mchat__position-ref { margin-inline-start: 5px; padding: 0 0.5em; }';

const render = (markup: string): void => {
  const style = document.createElement('style');
  style.textContent =
    LICHESS_RULES + readFileSync(join(import.meta.dirname, 'compose.css'), 'utf8');
  document.head.append(style);
  document.body.innerHTML = `<section class="mchat">${markup}</section>`;
};

const input = (): HTMLInputElement => {
  const element = queryOne(document, '.mchat__say', HTMLInputElement);
  if (!element) throw new Error('no chat input');
  return element;
};

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

describe("the chat's input", () => {
  it("keeps its room inside Lichess's row, rather than adding the row's to it", () => {
    render('<div class="mchat__say-wrap"><input class="mchat__say"></div>');
    const wrap = queryOne(document, '.mchat__say-wrap', HTMLElement);
    if (!wrap) throw new Error('no row');
    expect(getComputedStyle(wrap).padding).toBe('6px 8px 8px');
    expect(getComputedStyle(input()).margin).toBe('0px');
  });

  it('keeps its room on its own, in the markup before the row', () => {
    render('<input class="mchat__say">');
    expect(getComputedStyle(input()).margin).toBe('6px 8px 8px');
  });

  it("puts a broadcast's cite button beside it, round, in the row's gap", () => {
    render(
      '<div class="mchat__say-wrap"><input class="mchat__say">' +
        '<button class="mchat__position-ref"></button></div>',
    );
    const cite = queryOne(document, '.mchat__position-ref', HTMLButtonElement);
    if (!cite) throw new Error('no cite button');
    expect(getComputedStyle(cite).margin).toBe('0px');
    expect(getComputedStyle(cite).borderRadius).toBe('50%');
    expect(getComputedStyle(input()).flexGrow).toBe('1');
  });
});
