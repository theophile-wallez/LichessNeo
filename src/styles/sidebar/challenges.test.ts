import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const read = (path: string): string => readFileSync(join(import.meta.dirname, path), 'utf8');

// Lichess's rules we override (ui/challenge/css/_challenge.scss): the buttons only on hover,
// the hovered row filled and outlined. Then our theme's buttons and the sidebar's dropdowns.
const LICHESS_RULES = `
#challenge-app .challenge .buttons { display: none; }
#challenge-app .challenge:hover { outline: 1px solid #5e6ad2; padding-bottom: 0; }
#challenge-app .challenge .owner .view { display: none; }
`;
const OUR_RULES = [
  '../theme/palette.css',
  '../theme/base.css',
  'donate-and-buttons.css',
  'dropdowns.css',
  'challenges.css',
].map(read);

// A challenge received, then one sent, as Lichess's challenge app draws them.
const CHALLENGE_APP = `<header id="top"><div class="site-buttons"><div class="shown">
<div id="challenge-app" class="links dropdown rendered"><div class="challenges">
  <div class="challenge in"><div class="content"><div class="content__text">
    <span class="head"><a class="user-link online"><icon class="line"></icon>Eresy (1749)</a></span>
    <span class="desc"><span class="is color-icon random"></span> • Casual • 10+0 • Standard</span>
  </div><icon class="perf" data-icon="&#xe002;"></icon></div>
  <div class="buttons"><form><button class="button accept" title="Accept"></button></form>
    <button class="button decline" title="Decline"></button><select class="decline-reason"></select>
  </div></div>
  <div class="challenge out"><div class="content"><div class="content__text">
    <span class="head"><span>Open challenge</span></span></div></div>
  <div class="buttons"><div class="owner"><span class="waiting">Waiting</span>
    <a class="view" title="View"></a></div><button class="button decline" title="Cancel"></button>
  </div></div>
</div></div></div></div></header>`;

function style(selector: string): CSSStyleDeclaration {
  const element = queryOne(document, selector, HTMLElement);
  if (!element) throw new Error(`no ${selector}`);
  return getComputedStyle(element);
}

/** The challenge app at a width, under Lichess's rules and ours. */
function challengesAt(width: number): void {
  // happy-dom answers its media queries from the window's own size.
  Reflect.set(window, 'innerWidth', width);
  const sheet = document.createElement('style');
  sheet.textContent = LICHESS_RULES + OUR_RULES.join('\n');
  document.head.replaceChildren(sheet);
  document.body.innerHTML = CHALLENGE_APP;
}

afterEach(() => {
  document.head.replaceChildren();
  document.body.replaceChildren();
});

describe('the challenges', () => {
  it('shows each challenge’s buttons without a hover', () => {
    challengesAt(1440);
    expect(style('.challenge.in .buttons').display).toBe('flex');
    expect(style('.challenge.out .buttons').display).toBe('flex');
    expect(style('.challenge.out a.view').display).toBe('inline-flex');
  });

  it('draws Decline and Cancel as grey buttons, over the theme’s primary one', () => {
    challengesAt(1440);
    // The grey buttons' hairline edge (theme/base.css), where the primary one has a shadow.
    expect(style('.challenge.in button.accept').boxShadow).not.toMatch(/^inset/u);
    expect(style('.challenge.in button.decline').boxShadow).toMatch(/^inset/u);
    expect(style('.challenge.out button.decline').boxShadow).toMatch(/^inset/u);
  });

  it('opens in the window’s bottom right corner on desktop, not beside the sidebar', () => {
    challengesAt(1440);
    const app = style('#challenge-app');
    expect([app.position, app.right, app.bottom, app.left]).toEqual([
      'fixed',
      '16px',
      '16px',
      'auto',
    ]);
  });

  it('stays under Lichess’s top bar below 1020px', () => {
    challengesAt(800);
    expect(style('#challenge-app').right).not.toBe('16px');
  });
});
