import { afterEach, describe, expect, it } from 'vitest';
import { currentGameId } from './current-game.ts';

const LINK = '<a class="fbt analysis" href="/game/tvgame12/black/analysis#12"></a>';

afterEach(() => {
  document.body.innerHTML = '';
  history.replaceState(null, '', '/');
});

describe('currentGameId', () => {
  it('reads TV’s game from the move list’s analysis link', () => {
    history.replaceState(null, '', '/tv/blitz');
    document.body.innerHTML = `<main class="round"><r7lV><MaXN>${LINK}</MaXN></r7lV></main>`;
    expect(currentGameId()).toBe('tvgame12');
  });

  // Lichess renames the list's tags now and then: the link is found without them.
  it('finds the link in a list whose tags it doesn’t know', () => {
    history.replaceState(null, '', '/tv');
    document.body.innerHTML = `<main class="round"><Q9zz><W4kk>${LINK}</W4kk></Q9zz></main>`;
    expect(currentGameId()).toBe('tvgame12');
  });

  it('falls back on the path where there is no link yet', () => {
    history.replaceState(null, '', '/game/abcdefgh');
    document.body.innerHTML = '<main class="round"></main>';
    expect(currentGameId()).toBe('abcdefgh');
  });
});
