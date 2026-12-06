import { describe, expect, it } from 'vitest';
import { sacrificed } from './sacrifice.ts';

// lichess.org/game/s1sf46hH, issue #26: 15...Bg6 attacks the queen, 16. exf6 leaves
// it there, and 18. exf8=Q+ takes a rook with a pawn that Rxf8 takes back.
const BEFORE_EXF6 = '2rq1rk1/1p2bppp/p4nb1/3pP3/8/PBNQ4/1P3PPP/R1B1R1K1 w - - 2 16';
const AFTER_EXF6 = '2rq1rk1/1p2bppp/p4Pb1/3p4/8/PBNQ4/1P3PPP/R1B1R1K1 b - - 0 16';

describe('sacrificed', () => {
  it('sees no sacrifice in a pawn that promotes on a defended square', () => {
    const before = {
      fen: '2r2rk1/1p1qPppp/p7/3p4/8/PBNb4/1P3PPP/R1B1R1K1 w - - 1 18',
      uci: 'd8d7',
    };
    const after = {
      fen: '2r2Qk1/1p1q1ppp/p7/3p4/8/PBNb4/1P3PPP/R1B1R1K1 b - - 0 18',
      uci: 'e7f8q',
    };
    expect(sacrificed(before, after)).toBeNull();
  });

  it('finds the queen left to a threat the opponent just made', () => {
    const offer = sacrificed({ fen: BEFORE_EXF6, uci: 'h5g6' }, { fen: AFTER_EXF6, uci: 'e5f6' });
    expect(offer).toEqual({ square: 'd3', piece: { color: 'white', role: 'queen' } });
  });

  it('leaves out a piece hanging since before the opponent’s move', () => {
    // The same queen, were Bg6 an older threat: a slip, or a trade not taken up.
    const before = { fen: BEFORE_EXF6, uci: 'a7a6' };
    expect(sacrificed(before, { fen: AFTER_EXF6, uci: 'e5f6' })).toBeNull();
  });

  it('finds the piece a move uncovers', () => {
    // ...g6 opens the long diagonal: Bf6 now takes the h8 rook.
    const before = { fen: 'r1bqkb1r/ppp1p1pp/n2p1B2/8/1PP5/P4N2/3PPPPP/RN1QKB1R b KQkq - 0 7' };
    const after = {
      fen: 'r1bqkb1r/ppp1p2p/n2p1Bp1/8/1PP5/P4N2/3PPPPP/RN1QKB1R w KQkq - 0 8',
      uci: 'g7g6',
    };
    expect(sacrificed(before, after)).toEqual({
      square: 'h8',
      piece: { color: 'black', role: 'rook' },
    });
  });

  it('sees no sacrifice in a king stepping out of check', () => {
    // Be5+ skewers the king to the b8 rook: Kc8 has no choice but to leave it.
    const before = { fen: '1r6/ppk5/n4p2/2p1B2p/2P1P3/P7/7P/5RNK b - - 0 25', uci: 'f4e5' };
    const after = { fen: '1rk5/pp6/n4p2/2p1B2p/2P1P3/P7/7P/5RNK w - - 1 26', uci: 'c7c8' };
    expect(sacrificed(before, after)).toBeNull();
  });

  it('sees no sacrifice in saving the queen from a fork', () => {
    const before = { fen: '6k1/8/2n5/8/1R1Q4/8/8/6K1 w - - 0 1', uci: 'e7c6' };
    const after = { fen: '6k1/8/2n5/8/1R5Q/8/8/6K1 b - - 1 1', uci: 'd4h4' };
    expect(sacrificed(before, after)).toBeNull();
  });

  it('sees no sacrifice in a piece that has nowhere to go', () => {
    // ...Ra8 attacks the a7 bishop, which b6 and the rook's rank shut in.
    const before = { fen: 'r3k3/B1p5/1p6/8/8/8/8/4K3 w - - 1 1', uci: 'd8a8' };
    const after = { fen: 'r3k3/B1p5/1p6/8/8/8/4K3/8 b - - 2 1', uci: 'e1e2' };
    expect(sacrificed(before, after)).toBeNull();
  });

  it('still finds the piece the move puts where it can be taken', () => {
    // Bxh7+: the bishop takes a pawn the king takes back.
    const before = { fen: 'rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 7' };
    const after = {
      fen: 'rnbq1rk1/pppn1ppB/4p3/3pP3/1b1P4/2N2N2/PPP2PPP/R1BQK2R b KQ - 0 7',
      uci: 'd3h7',
    };
    expect(sacrificed(before, after)).toEqual({
      square: 'h7',
      piece: { color: 'white', role: 'bishop' },
    });
  });
});
