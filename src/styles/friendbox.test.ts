import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const LICHESS_RULES =
  '#friend_box .friend_box_header { padding: 8px 12px; }' +
  '#friend_box .friend_box_see_all { padding: 6px; }';
const FRIENDBOX_CSS = readFileSync(join(import.meta.dirname, 'friendbox.css'), 'utf8');

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

describe('the friends box header', () => {
  it('lays out the count and see-all button in one flush row', () => {
    const style = document.createElement('style');
    style.textContent = `${LICHESS_RULES}\n${FRIENDBOX_CSS}`;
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
