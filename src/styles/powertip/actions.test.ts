import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const SHEET = readFileSync(join(import.meta.dirname, 'actions.css'), 'utf8');

// The card's foot as lila draws it since 62f07b8: a row per fact, its name then its value.
const CARD =
  '<div id="powerTip"><div class="upt__details">' +
  '<div class="upt__details__row"><span>Games played</span><span>3,962</span></div>' +
  '<div class="upt__details__row"><span>Time spent playing</span><span>135 hours</span></div>' +
  '</div></div>';

const styleOf = (selector: string): CSSStyleDeclaration => {
  const element = queryOne(document, selector, HTMLElement);
  if (!element) throw new Error(`no ${selector}`);
  return getComputedStyle(element);
};

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

describe('the player card’s details', () => {
  it('stacks a row per fact, its name and value at either end', () => {
    const style = document.createElement('style');
    style.textContent = SHEET;
    document.head.append(style);
    document.body.innerHTML = CARD;
    expect(styleOf('.upt__details').flexDirection).toBe('column');
    expect(styleOf('.upt__details__row').display).toBe('flex');
    expect(styleOf('.upt__details__row').justifyContent).toBe('space-between');
  });
});
