import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

// A long comment runs around the coach below 1020px: on a card view/coach-wrap.ts marks, the
// coach floats and the words are plain blocks, which a flex box or an `align-content` of its
// own would keep off the float as a whole.

const SHEETS = ['bubble.css', 'bubble-parts.css', 'coach-wrap.css'];

function render(width: number): void {
  Reflect.set(window, 'innerWidth', width);
  const style = document.createElement('style');
  style.textContent = SHEETS.map(sheet =>
    readFileSync(join(import.meta.dirname, sheet), 'utf8').replace(/\s+/g, ' '),
  ).join('\n');
  document.head.append(style);
  document.body.innerHTML =
    '<div id="ln-ext-review"><div class="ln-ext-coach" data-ln-ext-wrap>' +
    '<button class="ln-ext-coach__avatar"></button><div class="ln-ext-bubble">' +
    '<div class="ln-ext-bubble__row"></div><div class="ln-ext-bubble__body"></div></div></div></div>';
}

function styleOf(selector: string): CSSStyleDeclaration {
  const element = queryOne(document, selector, HTMLElement);
  if (!element) throw new Error(`no ${selector}`);
  return getComputedStyle(element);
}

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  Reflect.set(window, 'innerWidth', 1024);
});

describe('the coach’s card below 1020px', () => {
  it('floats the coach and lets the words run around it', () => {
    render(390);
    expect(styleOf('.ln-ext-coach__avatar').float).toBe('left');
    expect(styleOf('.ln-ext-bubble').display).toBe('block');
    expect(styleOf('.ln-ext-bubble__body').display).toBe('block');
    expect(styleOf('.ln-ext-bubble__body').alignContent).toBe('normal');
    expect(styleOf('.ln-ext-bubble__body').overflow).toBe('visible');
  });

  it('keeps the card as it is from 1020px', () => {
    render(1020);
    expect(styleOf('.ln-ext-coach__avatar').float).not.toBe('left');
    expect(styleOf('.ln-ext-bubble__body').display).toBe('flex');
  });
});
