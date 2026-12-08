import { describe, expect, it } from 'vitest';
import { played, record } from '#page/review/fixtures/played.ts';
import { en } from '#page/review/i18n/en.ts';
import { fr } from '#page/review/i18n/fr.ts';
import { findings } from './fact.ts';

// What the better move is said to have done, against the move played: the
// other piece to take with, not the danger both moves left nor the line both
// opened, a pawn taken as a pawn once the kings are out, a trade into a won
// pawn ending.

const PLAY = /@[ab]:[^\]]*/g;

/** The fact on `uci` from `fen`, played for `best`, which kept `kept` of White's chances. */
function factOf(fen: string, [uci, best]: [string, string], [kept, left]: [number, number]) {
  const move = played({ fen, uci, before: record(kept, [best]), after: record(left, ['e8d8']) });
  return findings(move, en).fact?.text.replace(PLAY, '');
}

describe('the better move', () => {
  it('takes with the other piece, by its square', () => {
    const fen = '4k3/8/8/R2n4/8/8/8/3R2K1 w - - 0 1';
    const text = factOf(fen, ['a5d5', 'd1d5'], [80, 60]);
    expect(text).toMatch(
      /\[\[m:w:Rdxd5\]\], taking with the \[\[p:wr\]\]rook on \[\[s:d1\]\] instead/,
    );
  });

  it('isn’t said to save the piece the move played saved too', () => {
    const fen = '4k3/8/8/4p3/3N4/8/8/4K3 w - - 0 1';
    expect(factOf(fen, ['d4f5', 'd4b3'], [60, 55])).not.toMatch(/danger|harm/);
    expect(factOf(fen, ['e1d2', 'd4b3'], [60, 55])).toMatch(/out of danger/);
  });

  it('says the pin the better move kept, where both moves saved the piece', () => {
    // a6 chases the bishop pinning the knight: Ba4 keeps the pin, Bf1 drops it.
    const fen = '4q1k1/8/p1n5/1B6/8/8/8/6K1 w - - 0 1';
    const text = factOf(fen, ['b5f1', 'b5a4'], [60, 55]);
    expect(text).toMatch(/keeping the \[\[p:bn\]\]knight pinned to the \[\[p:bq\]\]queen/);
    expect(text).not.toMatch(/danger|harm/);
  });

  it('isn’t said to open the line the move played opened too', () => {
    // BqY9XBzt, 15… d6: d5 frees the bishop on c8, and so did d6.
    const fen = 'r1b2rk1/pp1p1ppp/8/4B3/3P4/1PPBP3/5PPP/R3K2R b KQ - 0 15';
    expect(factOf(fen, ['d7d6', 'd7d5'], [30, 34])).not.toMatch(/diagonal/);
    expect(factOf(fen, ['h7h6', 'd7d5'], [30, 34])).toMatch(/opening the diagonal/);
  });

  it('takes a pawn by the king as a pawn in an endgame', () => {
    const endgame = '6k1/8/7p/8/8/8/7R/6K1 w - - 0 1';
    expect(factOf(endgame, ['g1f1', 'h2h6'], [80, 60])).toMatch(/taking the \[\[p:bp\]\]pawn/);
    const middlegame = 'q5k1/8/7p/8/8/8/7R/Q5K1 w - - 0 1';
    expect(factOf(middlegame, ['g1f1', 'h2h6'], [80, 60])).toMatch(/king/);
  });

  it('trades into a won pawn ending', () => {
    // Rxd8 Kxd8 leaves two pawns against one; Rc1 keeps the rooks on.
    const move = played({
      fen: '3r4/4k1p1/8/8/8/8/5PP1/3R2K1 w - - 0 1',
      uci: 'd1c1',
      before: record(95, ['d1d8', 'e7d8', 'g1f1', 'd8e7']),
      after: record(70, ['d8d2', 'g1f1']),
    });
    expect(findings(move, en).fact?.text.replace(PLAY, '')).toBe(
      'Better was [[m:w:Rxd8]], trading into a won pawn ending.',
    );
    expect(findings(move, fr).fact?.text.replace(PLAY, '')).toBe(
      'Il fallait jouer [[m:w:Rxd8]], qui menait à une finale de pions gagnée.',
    );
  });
});
