import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const LICHESS_HEADER_RULES =
  '#friend_box .friend_box_header { padding: 8px 12px; }' +
  '#friend_box .friend_box_see_all { padding: 6px; }';
const LICHESS_BUTTON_RULES =
  '.site-buttons .link { display: block; }' +
  '#friend_box .friend_box_button > svg { font-size: 1.3em; margin-top: -3px; }';
const FRIENDBOX_CSS = readFileSync(join(import.meta.dirname, 'friendbox.css'), 'utf8');

// happy-dom computes no pseudo-element, drops `mask` and misreads multi-line rules.
const forHappyDom = (css: string): string =>
  css
    .replace(/\s+/g, ' ')
    .replaceAll(/::before/gu, ' > .before')
    .replaceAll(/\bmask:/gu, '--mask:');

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

describe('the friends box header', () => {
  it('lays out the count and see-all button in one flush row', () => {
    const style = document.createElement('style');
    style.textContent = `${LICHESS_HEADER_RULES}\n${FRIENDBOX_CSS}`;
    document.head.append(style);
    document.body.innerHTML =
      '<div id="friend_box"><div class="friend_box_title">' +
      '<div class="friend_box_header">' +
      '<span class="friend_box_count"><strong>3</strong> friends online</span>' +
      '<a class="friend_box_see_all" href="/@/me/following"></a>' +
      '</div></div></div>';
    const header = queryOne(document, '.friend_box_header', HTMLElement);
    const count = queryOne(document, '.friend_box_count', HTMLElement);
    const seeAll = queryOne(document, '.friend_box_see_all', HTMLElement);
    if (!header || !count || !seeAll) throw new Error('missing friend box parts');
    expect(getComputedStyle(header).display).toBe('flex');
    expect(getComputedStyle(header).padding).toBe('0px');
    expect(getComputedStyle(count).flexGrow).toBe('1');
    expect(getComputedStyle(seeAll).width).toBe('28px');
    expect(getComputedStyle(seeAll).height).toBe('28px');
  });
});

function mountButton(attributes: string, inner: string): void {
  const style = document.createElement('style');
  style.textContent = forHappyDom(`${LICHESS_BUTTON_RULES}\n${FRIENDBOX_CSS}`);
  document.head.append(style);
  document.body.innerHTML =
    '<div class="site-buttons"><div id="friend_box">' +
    `<button type="button" class="friend_box_button toggle link"${attributes}>` +
    `<span class="before"></span>${inner}</button></div></div>`;
}

describe('the friends box button', () => {
  // lila ad2e7e3e replaced data-icon="\e080" with an inline SVG.
  it('hides Lichess’s inline SVG and paints our Hugeicon instead', () => {
    mountButton(
      '',
      '<svg width="1em" height="1em"><use href="/assets/images/icons/friends.svg#icon"></use></svg>',
    );
    const button = queryOne(document, '#friend_box .friend_box_button', HTMLButtonElement);
    const before = queryOne(document, '#friend_box .friend_box_button > .before', HTMLElement);
    const svg = queryOne(document, '#friend_box .friend_box_button > svg', SVGElement);
    if (!button || !before || !svg) throw new Error('missing friend box button parts');
    const buttonStyle = getComputedStyle(button);
    const beforeStyle = getComputedStyle(before);
    expect(getComputedStyle(svg).display).toBe('none');
    expect(buttonStyle.display).toBe('flex');
    expect(buttonStyle.alignItems).toBe('center');
    expect(buttonStyle.justifyContent).toBe('center');
    // happy-dom resolves 1.3em against the default 16px font size.
    expect(beforeStyle.width).toBe('20.8px');
    expect(beforeStyle.height).toBe('20.8px');
    expect(beforeStyle.getPropertyValue('--mask')).toContain('user-multiple.svg');
  });

  // Tabs on Lichess's former release keep the [data-icon="\e080"] glyph rule.
  it('leaves Lichess’s former data-icon button alone', () => {
    mountButton(' data-icon="&#xe080;"', '');
    const button = queryOne(document, '#friend_box .friend_box_button', HTMLButtonElement);
    const before = queryOne(document, '#friend_box .friend_box_button > .before', HTMLElement);
    if (!button || !before) throw new Error('missing friend box button parts');
    expect(getComputedStyle(button).display).toBe('block');
    expect(getComputedStyle(before).getPropertyValue('--mask')).toBe('');
  });
});
