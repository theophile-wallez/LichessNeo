import { pieceOnToken } from '#page/review/comment/tokens.ts';
import { capitalize, isFeminine, ownedOn } from './ru-grammar.ts';
import type { FactSentences, Named, Viewer } from './types.ts';

// A pin that keeps a piece from taking, said plainly first (a defender that
// can't take back, a sacrifice that can't be taken), then square by square,
// its pieces named on them, "♟d5", as the board draws them.

type PinSentences = Pick<FactSentences, 'offeredPinned' | 'pinnedGuard' | 'pinLine'>;

export function pinsRu(viewer: Viewer): PinSentences {
  const the = (named: Named): string => ownedOn(viewer, named);
  const theAcc = (named: Named): string => ownedOn(viewer, named, 'acc');
  return {
    pinnedGuard: (lost, pinned) => {
      const lostFem = isFeminine(lost.piece);
      return [
        `${capitalize(the(lost))} на самом деле не защищён${lostFem ? 'а' : ''}: ${the(pinned)} в связке.`,
        `${capitalize(the(pinned))} не может защищать ${theAcc(lost)}: связка.`,
      ];
    },
    offeredPinned: (piece, pinned) => {
      const pieceFem = isFeminine(piece.piece);
      const pinnedFem = isFeminine(pinned.piece);
      return [
        `${capitalize(the(piece))} лишь кажется висящ${pieceFem ? 'ей' : 'им'}: ${the(pinned)}, котор${pinnedFem ? 'ая могла' : 'ый мог'} бы взять, в связке.`,
        `${capitalize(theAcc(piece))} на самом деле нельзя забрать: ${the(pinned)} в связке.`,
      ];
    },
    pinLine: ({ pinned, pinner, behind, squares, take, punish }) => {
      const [held, by, lost] = [
        pieceOnToken(pinned, squares.pinned),
        pieceOnToken(pinner, squares.pinner),
        pieceOnToken(behind, squares.behind),
      ];
      const pron = isFeminine(behind) ? 'её' : 'его';
      const bound = isFeminine(pinned) ? 'связана' : 'связан';
      return [
        `${by} связывает ${held} с ${lost}: если ${take}, то ${punish}.`,
        `${held} ${bound} с ${lost} фигурой ${by}: после ${take} ${punish} забирает ${pron}.`,
      ];
    },
  };
}
