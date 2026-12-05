import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const SHEET = readFileSync(join(import.meta.dirname, 'home.css'), 'utf8');

const BUTTONS =
  '<main class="racer-home"><div class="racer-home__buttons">' +
  '<form class="racer-home__lobby"><button class="button">Public</button></form>' +
  '<form class="racer-home__create"><button class="button">Friends</button></form>' +
  '<form class="racer-home__practice"><button class="button">Practice</button></form>' +
  '</div></main>';

const backgroundOf = (selector: string): string => {
  const button = queryOne(document, `${selector} .button`, HTMLElement);
  if (!button) throw new Error(`no ${selector}`);
  return getComputedStyle(button).background;
};

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

describe('Puzzle Racer’s buttons', () => {
  // lila fadda7d added the practice: the public race stays the one warm button.
  it('draws the practice in glass, as the race with friends', () => {
    const style = document.createElement('style');
    style.textContent = SHEET;
    document.head.append(style);
    document.body.innerHTML = BUTTONS;
    expect(backgroundOf('.racer-home__practice')).toBe(backgroundOf('.racer-home__create'));
    expect(backgroundOf('.racer-home__practice')).not.toBe(backgroundOf('.racer-home__lobby'));
  });
});
