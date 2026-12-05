import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const SHEET = readFileSync(join(import.meta.dirname, 'tournaments.css'), 'utf8');

// In December lila puts its recap's link, with a sparkle of its own, in the swag's place.
const SUPPORT =
  '<main class="lobby"><div class="lobby__support">' +
  '<a class="lobby__support-link lobby__support-link--recap" href="/recap">' +
  '<svg class="lobby__support-link__sparkle"></svg>' +
  '<span class="lobby__support-link__text"><strong>Recap</strong><span>Ready</span></span>' +
  '</a></div></main>';

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

describe('the home’s support links', () => {
  it('draws the recap’s sparkle on a tile like the other links’ icons, still', () => {
    const style = document.createElement('style');
    style.textContent = SHEET;
    document.head.append(style);
    document.body.innerHTML = SUPPORT;
    const sparkle = queryOne(document, '.lobby__support-link__sparkle', SVGElement);
    if (!sparkle) throw new Error('no sparkle');
    const tile = getComputedStyle(sparkle);
    expect(tile.width).toBe('56px');
    expect(tile.borderRadius).toBe('14px');
    expect(tile.transform).toBe('none');
  });
});
