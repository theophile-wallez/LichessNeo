import { describe, expect, it } from 'vitest';
import { KNOWN_ROUND_NAMES } from '#shared/lichess-dom/round-tags.ts';
import { discoverRoundNames } from './discover.ts';
import { RENAMED, roundMarkup, type RoundMarkupOptions } from './fixtures.ts';

function discover(options: RoundMarkupOptions): ReturnType<typeof discoverRoundNames> {
  document.body.innerHTML = roundMarkup(options);
  const app = document.querySelector('.round__app');
  if (!app) throw new Error('no round app');
  return discoverRoundNames(app);
}

const lower = (names: Record<string, string>): Record<string, string> =>
  Object.fromEntries(
    Object.entries(names).map(([role, name]) => [
      role,
      role === 'active' ? name : name.toLowerCase(),
    ]),
  );

describe('the move list’s names', () => {
  it('are told from where each part stands, whatever Lichess calls them', () => {
    expect(discover({ names: RENAMED, moves: ['e4', 'e5', 'Nf3'] })).toEqual(lower({ ...RENAMED }));
    expect(discover({ names: KNOWN_ROUND_NAMES, moves: ['d4', 'd5'] })).toEqual(
      lower({ ...KNOWN_ROUND_NAMES }),
    );
  });

  it('are found in a phone’s row of moves too', () => {
    expect(discover({ names: RENAMED, phone: true, moves: ['e4'] })).toEqual(lower({ ...RENAMED }));
  });

  it('leave out the parts not drawn yet', () => {
    expect(discover({ names: RENAMED })).toEqual({
      rmoves: 'k2pw',
      rbuttons: 'hq7',
      moves: 'zt4e',
    });
  });

  it('leave out the active class while no move is on the board, or more than one has a class', () => {
    document.body.innerHTML = roundMarkup({ names: RENAMED, moves: ['e4', 'e5'] });
    const marked = document.querySelector('w8Xc.Rj5s');
    marked?.removeAttribute('class');
    const app = document.querySelector('.round__app');
    if (!app) throw new Error('no round app');
    expect(discoverRoundNames(app).active).toBeUndefined();
    for (const move of document.querySelectorAll('w8Xc')) move.className = 'Rj5s';
    expect(discoverRoundNames(app).active).toBeUndefined();
  });

  it('are none without a move list (a screen reader’s page)', () => {
    document.body.innerHTML =
      '<main class="round"><div class="round__app"><div class="nvui"></div></div></main>';
    const app = document.querySelector('.round__app');
    expect(app && discoverRoundNames(app)).toEqual({});
  });
});
