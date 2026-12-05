import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const SHEET = readFileSync(join(import.meta.dirname, 'streamer-list.css'), 'utf8');

// A live streamer's row as lila draws it since 560d5db.
const LIST =
  '<div class="streamer-list"><div class="list live"><div class="streamer">' +
  '<a class="overlay"></a><div class="thumbnail-wrapper"><span class="live"><span>LIVE!</span>' +
  '</span><img class="picture"></div><div class="overview"><span class="streamer-title">' +
  '<h1 class="live">Someone</h1><span class="streamer-lang">English</span></span>' +
  '<p class="headline small">Hi</p><div class="ats"><div class="services">' +
  '<div class="service twitch">Twitch</div></div><p class="at">Currently streaming</p></div>' +
  '</div></div></div></div>';

function render(width: number): void {
  // happy-dom answers its media queries from the window's own size.
  Reflect.set(window, 'innerWidth', width);
  const style = document.createElement('style');
  style.textContent = SHEET;
  document.head.append(style);
  document.body.innerHTML = LIST;
}

const styleOf = (selector: string): CSSStyleDeclaration => {
  const element = queryOne(document, selector, HTMLElement);
  if (!element) throw new Error(`no ${selector}`);
  return getComputedStyle(element);
};

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

describe('the streamers’ list', () => {
  // Lichess hides the picture's box on narrow windows, and lays a ribbon over it while live.
  it('shows the picture in its column, without the live ribbon', () => {
    render(1366);
    expect(styleOf('.thumbnail-wrapper').gridArea).toMatch(/^picture/u);
    expect(styleOf('.thumbnail-wrapper').display).toBe('block');
    expect(styleOf('.thumbnail-wrapper > .live').display).toBe('none');
  });

  it('puts the platforms before what’s on, on one line', () => {
    render(1366);
    expect(styleOf('.ats').gridArea).toMatch(/^on/u);
    expect(styleOf('.ats').flexWrap).toBe('nowrap');
    expect(styleOf('.services').display).toBe('flex');
    expect(styleOf('.service').display).toBe('inline-flex');
  });

  it('lets what’s on wrap under the platforms on a phone', () => {
    render(390);
    expect(styleOf('.ats').flexWrap).toBe('wrap');
  });
});
