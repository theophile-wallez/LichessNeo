import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createCustomElement } from '#shared/dom.ts';
import { renderBoard } from '#page/board/fixtures/board-markup.ts';

afterEach(() => {
  document.documentElement.className = '';
  document.head.replaceChildren();
  document.body.replaceChildren();
});

/** How chessground's piece at the end of a promotion's arrow shows, under `html`'s classes. */
function promotionPiece(classes: string): string {
  const style = document.createElement('style');
  style.textContent = readFileSync(join(import.meta.dirname, 'shapes-promotion.css'), 'utf8');
  document.head.append(style);
  document.documentElement.className = classes;
  const pieces = createCustomElement('cg-auto-pieces');
  pieces.append(createCustomElement('piece', { className: 'queen white' }));
  renderBoard({ orientation: 'white' }).append(pieces);
  return getComputedStyle(pieces).display;
}

describe('the engine’s promotion pieces', () => {
  // Issue #26: the review drops the engine's arrows, and its three promotions piled up on f8.
  it('go with its arrows in the review', () => {
    expect(promotionPiece('ln-ext-shapes ln-ext-review-moves')).toBe('none');
    expect(promotionPiece('ln-ext-shapes ln-ext-review-summary')).toBe('none');
  });

  it('stay beside the arrows the analysis board shows', () => {
    expect(promotionPiece('ln-ext-shapes')).not.toBe('none');
  });
});
