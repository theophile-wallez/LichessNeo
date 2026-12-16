import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

// Lichess's own rule (ui/lib/css/form/_radio.scss, %metal-bg), whose sheet loads after ours.
const LICHESS_RULE =
  'group.radio { padding: 3px; gap: 3px; ' +
  'background-image: linear-gradient(to bottom, #333, #2a2a2a); }';

// happy-dom expands the `background` shorthand only once its variable has a value.
const COLORS = ':root { --ln-ext-neutral-1: rgb(1, 2, 3); --ln-ext-setup-track: rgb(4, 5, 6); }';

const GROUP =
  '<group class="radio"><div><input type="radio" id="a" checked><label for="a">Fast</label></div>' +
  '<div><input type="radio" id="b"><label for="b">Slow</label></div></group>';

function groupStyle(markup: string): CSSStyleDeclaration {
  const style = document.createElement('style');
  style.textContent =
    COLORS + readFileSync(join(import.meta.dirname, 'setup-options.css'), 'utf8') + LICHESS_RULE;
  document.head.append(style);
  document.body.innerHTML = markup;
  const group = queryOne(document, 'group.radio', HTMLElement);
  if (!group) throw new Error('no group');
  return getComputedStyle(group);
}

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

describe('a radio group', () => {
  it("keeps its track under the picked option, over Lichess's metal", () => {
    const style = groupStyle(`<main class="account">${GROUP}</main>`);
    expect(style.backgroundImage).not.toContain('gradient');
    expect(style.backgroundColor).toBe('rgb(1, 2, 3)');
    expect(style.padding).toBe('4px');
  });

  it("keeps the game setup's own track", () => {
    const style = groupStyle(`<div class="game-setup">${GROUP}</div>`);
    expect(style.backgroundImage).not.toContain('gradient');
    expect(style.backgroundColor).toBe('rgb(4, 5, 6)');
  });
});
