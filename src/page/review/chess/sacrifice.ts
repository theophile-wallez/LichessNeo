import {
  attackedSquares,
  type Board,
  isInCheck,
  parseFen,
  parseSquare,
  type Piece,
  PIECE_VALUES,
  type Square,
} from '#shared/chess/index.ts';
import { isHanging } from './material.ts';
import { destinations, moved } from './moves.ts';

// A sacrifice, as a brilliant move needs one: the piece a move puts down, or
// leaves where it stood, for the opponent to take for less than it's worth.

/** The piece a sacrifice offers, and where. */
export interface Offer {
  readonly square: Square;
  readonly piece: Piece;
}

/** A position, and the move that led to it when there was one. */
interface Reached {
  readonly fen: string;
  readonly uci?: string | undefined;
}

/** Whether the piece on `from` has an empty square to go to where it isn't lost. */
export function escapes(board: Board, from: Square, piece: Piece): boolean {
  return destinations(board, from, piece).some(to => {
    const after = moved(board, from, to);
    return !board.has(to) && !isInCheck(after, piece.color) && !isHanging(after, to, piece);
  });
}

// A pawn risks only itself, promoted or not, and a king can't be offered.
const offerable = (piece: Piece): boolean => piece.role !== 'pawn' && piece.role !== 'king';

interface Move {
  readonly before: Board;
  readonly after: Board;
  readonly from: Square;
  readonly to: Square;
  /** Where the opponent's last move went, if known. */
  readonly threat: Square | null;
  /** What the move takes, which a piece worth no more is only traded for. */
  readonly captured: number;
}

function movedOffer({ before, after, from, to, captured }: Move): Offer | null {
  const mover = before.get(from);
  const piece = after.get(to);
  if (!mover || !piece || !offerable(mover)) return null;
  return PIECE_VALUES[piece.role] > captured && isHanging(after, to, piece)
    ? { square: to, piece }
    : null;
}

/**
 * Whether leaving the piece on `square` to be taken was a choice: the move put
 * it there, or the opponent's last move went for it and it could have stepped
 * away. One left hanging for a while is a trade not taken up, or a slip.
 */
function leftByChoice({ before, threat }: Move, square: Square, piece: Piece): boolean {
  if (!isHanging(before, square, piece)) return true;
  const fresh = threat !== null && attackedSquares(before, threat).includes(square);
  return fresh && escapes(before, square, piece);
}

/**
 * The dearest piece the move leaves to be taken, by choice: not out of check,
 * nor given up to save the moved piece, worth as much.
 */
function leftOffer(move: Move): Offer | null {
  const { before, after, from, to, captured } = move;
  const mover = before.get(from);
  if (!mover || isInCheck(before, mover.color)) return null;
  const rescued = isHanging(before, from, mover) ? PIECE_VALUES[mover.role] : 0;
  const left = [...after]
    .filter(([square, piece]) => square !== to && piece.color === mover.color && offerable(piece))
    .filter(([, piece]) => PIECE_VALUES[piece.role] > Math.max(captured, rescued))
    .filter(([square, piece]) => isHanging(after, square, piece))
    .filter(([square, piece]) => leftByChoice(move, square, piece))
    .map(([square, piece]): Offer => ({ square, piece }));
  const dearest = left.toSorted(
    (first, second) => PIECE_VALUES[second.piece.role] - PIECE_VALUES[first.piece.role],
  );
  return dearest[0] ?? null;
}

/**
 * The piece a move sacrifices: the one it moves, or one it leaves standing,
 * that the opponent can take for something cheaper, or for free, and not just
 * in a trade. Null when it offers nothing.
 */
export function sacrificed(previous: Reached, position: Reached): Offer | null {
  const before = parseFen(previous.fen).board;
  const after = parseFen(position.fen).board;
  const uci = position.uci ?? '';
  const from = parseSquare(uci.slice(0, 2));
  const to = parseSquare(uci.slice(2, 4));
  if (!from || !to) return null;
  const taken = before.get(to);
  const threat = parseSquare(previous.uci?.slice(2, 4) ?? '');
  const captured = taken ? PIECE_VALUES[taken.role] : 0;
  const move = { before, after, from, to, threat, captured };
  return movedOffer(move) ?? leftOffer(move);
}

export const isSacrifice = (previous: Reached, position: Reached): boolean =>
  sacrificed(previous, position) !== null;
