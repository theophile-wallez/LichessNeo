import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const PALETTE = ':root { --ln-ext-red: #f25f5c; --ln-ext-white: #ffffff; }';
const LICHESS_RULES = '.relay-card__crowd::before { color: #629924; }';
const CARDS_CSS = readFileSync(join(import.meta.dirname, 'cards.css'), 'utf8');

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

function mount(markup: string): void {
  const style = document.createElement('style');
  style.textContent = `${PALETTE}\n${LICHESS_RULES}\n${CARDS_CSS}`;
  document.head.append(style);
  document.body.innerHTML = markup;
}

describe('broadcast cards', () => {
  it('pins LIVE over the thumbnail and puts the viewer count in red on the info line', () => {
    mount(
      '<div class="relay-card relay-card--live">' +
        '<div class="relay-card__thumbnail"><span class="relay-card__live">LIVE</span></div>' +
        '<div class="relay-card__body"><div class="relay-card__info">' +
        '<span class="relay-card__round">Round 1</span>' +
        '<span class="relay-card__crowd">1,284</span>' +
        '</div></div></div>',
    );
    const live = queryOne(document, '.relay-card__live', HTMLElement);
    const crowd = queryOne(document, '.relay-card__crowd', HTMLElement);
    if (!live || !crowd) throw new Error('missing card parts');
    expect(getComputedStyle(live).position).toBe('absolute');
    expect(getComputedStyle(live).top).toBe('8px');
    expect(getComputedStyle(crowd).color).toBe('#f25f5c');
    expect(getComputedStyle(crowd).marginInlineStart).toBe('auto');
  });

  it('keeps the legacy inline LIVE pill when crowd sits inside .relay-card__live', () => {
    mount(
      '<div class="relay-card relay-card--live"><div class="relay-card__body">' +
        '<div class="relay-card__info"><span class="relay-card__live">LIVE' +
        '<span class="relay-card__crowd">420</span></span></div></div></div>',
    );
    const live = queryOne(document, '.relay-card__live', HTMLElement);
    const crowd = queryOne(document, '.relay-card__crowd', HTMLElement);
    if (!live || !crowd) throw new Error('missing legacy card parts');
    expect(getComputedStyle(live).position).toBe('relative');
    expect(getComputedStyle(crowd).color).toBe('#ffffff');
  });
});
