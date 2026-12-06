import { describe, expect, it } from 'vitest';
import { played, record } from '#page/review/fixtures/played.ts';
import { en } from '#page/review/i18n/en.ts';
import { findings } from './fact.ts';

// lichess.org/game/s1sf46hH, issue #26: 15...Bg6?? attacks the queen, 16.exf6!! leaves
// it there, and 18.exf8=Q+ takes a rook with a pawn the f8 rook takes back.

const bishopAttacks = played({
  fen: '2rq1rk1/1p2bppp/p4n2/3pP2b/8/PBNQ4/1P3PPP/R1B1R1K1 b - - 1 15',
  uci: 'h5g6',
  ply: 30,
  before: record(55, ['c8c7']),
  after: record(85, ['e5f6']),
});

describe('a piece left to be taken', () => {
  const move = played({
    fen: '2rq1rk1/1p2bppp/p4nb1/3pP3/8/PBNQ4/1P3PPP/R1B1R1K1 w - - 2 16',
    uci: 'e5f6',
    ply: 31,
    before: record(85, ['e5f6']),
    after: record(86, ['g6d3']),
    previousMove: bishopAttacks,
  });

  it('is a brilliant sacrifice, which names the piece left', () => {
    expect(move.moveClass).toBe('brilliant');
    const queen = { role: 'queen', color: 'white' } as const;
    expect(en.facts.offered(queen, 'black')).toContain(findings(move, en).fact?.text);
  });
});

describe('a promotion that takes', () => {
  it('risks only its pawn', () => {
    const move = played({
      fen: '2r2rk1/1p1qPppp/p7/3p4/8/PBNb4/1P3PPP/R1B1R1K1 w - - 1 18',
      uci: 'e7f8q',
      ply: 35,
      before: record(90, ['e7f8q']),
      after: record(90, ['c8f8']),
    });
    expect(move.moveClass).toBe('best');
  });
});
