import { pieceOnToken } from '#page/review/comment/tokens.ts';
import { capitalize, definiteOn, definiteOnObl } from './hi-grammar.ts';
import type { FactSentences, Named, Viewer } from './types.ts';

// A pin that keeps a piece from taking, said plainly first (a defender that
// can't take back, a sacrifice that can't be taken), then square by square,
// its pieces named on them, "♟d5", as the board draws them.

type PinSentences = Pick<FactSentences, 'offeredPinned' | 'pinnedGuard' | 'pinLine'>;

export function pinsHi(viewer: Viewer): PinSentences {
  const the = (piece: Named): string => definiteOn(viewer, piece);
  return {
    pinnedGuard: (lost, pinned) => [
      `${capitalize(the(lost))} सच में सुरक्षित नहीं: उसे बचाने वाला ${the(pinned)} पिन है।`,
      `${capitalize(the(pinned))} ${definiteOnObl(viewer, lost)} की रक्षा नहीं कर सकता: वह पिन है।`,
    ],
    offeredPinned: (piece, pinned) => [
      `${capitalize(the(piece))} केवल लटका हुआ दिखता है: उसे ले सकने वाला ${the(pinned)} पिन है।`,
      `${capitalize(the(piece))} सच में लिया नहीं जा सकता: ${the(pinned)} पिन है।`,
    ],
    pinLine: ({ pinned, pinner, behind, squares, take, punish }) => {
      const [held, by, lost] = [
        pieceOnToken(pinned, squares.pinned),
        pieceOnToken(pinner, squares.pinner),
        pieceOnToken(behind, squares.behind),
      ];
      return [
        `${by} ${held} को ${lost} से पिन करता है: यदि ${take}, तो ${punish}।`,
        `${held} ${by} द्वारा ${lost} से पिन है: ${take} के बाद, ${punish} उसे ले लेगा।`,
      ];
    },
  };
}
