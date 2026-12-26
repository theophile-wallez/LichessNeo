import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const PUZZLE_CSS = [
  'layout.css',
  'menu.css',
  'status-banner.css',
  'controls.css',
  '../panel-outline.css',
  'zen.css',
]
  .map(sheet => readFileSync(join(import.meta.dirname, sheet), 'utf8').replace(/\s+/g, ' '))
  .join('\n');

const PUZZLE_DOM =
  '<main class="puzzle">' +
  '<div class="puzzle__side"></div>' +
  '<button class="ln-ext-puzzle-menu" type="button"></button>' +
  '<div class="puzzle__tools">' +
  '<div class="puzzle__feedback after"><div class="ln-ext-puzzle-result" data-ln-ext-sign="up">' +
  '<span class="ln-ext-puzzle-result__change"><span class="ln-ext-puzzle-result__diff">+5</span></span>' +
  '</div></div>' +
  '<div class="puzzle__moves areplay"></div>' +
  '<div class="puzzle__controls"></div>' +
  '</div>' +
  '<div class="puzzle__session"></div>' +
  '</main>';

afterEach(() => {
  Reflect.set(window, 'innerWidth', 1024);
  document.documentElement.className = '';
  document.head.innerHTML = '';
  document.body.className = '';
  document.body.innerHTML = '';
});

function mountPuzzle(zen: boolean): void {
  Reflect.set(window, 'innerWidth', 1280);
  const style = document.createElement('style');
  style.textContent = PUZZLE_CSS;
  document.head.append(style);
  document.body.className = zen ? 'zenable zen' : 'zenable';
  document.body.innerHTML = PUZZLE_DOM;
}

const displayOf = (selector: string): string => {
  const element = queryOne(document, selector, HTMLElement);
  if (!element) throw new Error(`no ${selector}`);
  return getComputedStyle(element).display;
};

describe('puzzle Zen mode', () => {
  it('hides side info, settings cog, session chips, controls, moves and rating change', () => {
    mountPuzzle(true);
    expect(displayOf('.puzzle__side')).toBe('none');
    expect(displayOf('.ln-ext-puzzle-menu')).toBe('none');
    expect(displayOf('.puzzle__session')).toBe('none');
    expect(displayOf('.puzzle__controls')).toBe('none');
    expect(displayOf('.puzzle__moves.areplay')).toBe('none');
    expect(displayOf('.ln-ext-puzzle-result__change')).toBe('none');
    expect(displayOf('.puzzle__tools')).not.toBe('none');
  });

  it('keeps the puzzle panel parts visible when Zen mode is off', () => {
    mountPuzzle(false);
    expect(displayOf('.puzzle__side')).not.toBe('none');
    expect(displayOf('.ln-ext-puzzle-menu')).not.toBe('none');
    expect(displayOf('.puzzle__session')).not.toBe('none');
    expect(displayOf('.ln-ext-puzzle-result__change')).toBe('flex');
  });
});
