import type { Piece, Square } from '#shared/chess/index.ts';
import { isSquarePlan } from '#page/review/coach/idea.ts';
import { squareToken } from '#page/review/comment/tokens.ts';
import { capitalize, definite, definiteObl, pieceName, pieceObl } from './hi-grammar.ts';
import type { QuietPlanSentences, QuietWhy } from './plan-types.ts';
import { squarePlansHi, squareWhyHi } from './hi-square-plans.ts';
import type { Viewer } from './types.ts';

// A king's walk in an ending, a line opened, a piece backed up, a pinned one
// piled up on, the queens' trade.
//
// Takes the viewer rather than a namer, as the Hindi plan files do: the king
// comes to guard "f4 पर प्यादे", and postpositions take the oblique piece.

const on = (piece: Piece, square: Square): string =>
  `${squareToken(square)} पर ${pieceName(piece)}`;

const onObl = (piece: Piece, square: Square): string =>
  `${squareToken(square)} पर ${pieceObl(piece)}`;

const target = (theObl: (piece: Piece) => string, piece: Piece, square: string | null): string =>
  square === null ? theObl(piece) : `${square} पर ${theObl(piece)}`;

const LINES = { file: 'फ़ाइल', rank: 'कतार', diagonal: 'विकर्ण' } as const;

// "फ़ाइल खुल जाती है" is feminine, "विकर्ण खुल जाता है" masculine.
const OPENED = {
  file: 'फ़ाइल खुल जाती है',
  rank: 'कतार खुल जाती है',
  diagonal: 'विकर्ण खुल जाता है',
} as const;

const CLEAR = { file: 'फ़ाइल साफ़ है', rank: 'कतार साफ़ है', diagonal: 'विकर्ण साफ़ है' } as const;

export function quietPlansHi(viewer: Viewer): QuietPlanSentences {
  const the = (piece: Piece): string => definite(viewer, piece);
  const theObl = (piece: Piece): string => definiteObl(viewer, piece);
  return {
    ...squarePlansHi(viewer),
    escorts: (pawn, square) => [
      `राजा पास हुए ${onObl(pawn, square)} की रखवाली करने आता है।`,
      `राजा और पास हुआ प्यादा साथ हैं: ${on(pawn, square)} की रखवाली हो गई।`,
      `राजा पास हुए ${onObl(pawn, square)} के बगल में चलता है, उसका रास्ता साफ़ करता हुआ।`,
    ],
    stopsPasser: (pawn, square) => [
      `राजा पास हुए ${onObl(pawn, square)} को रोकने आता है।`,
      `पास हुआ ${on(pawn, square)} आज़ाद नहीं भागेगा: राजा वहाँ है।`,
      `राजा पास हुए ${onObl(pawn, square)} के रास्ते में खड़ा है।`,
    ],
    opensLine: (slider, line) => [
      `इससे ${theObl(slider)} के लिए ${OPENED[line]}।`,
      `${capitalize(theObl(slider))} के लिए अब ${CLEAR[line]}।`,
      `रास्ता साफ़ है: ${the(slider)} ${LINES[line]} के सहारे दूर तक देख सकता है।`,
    ],
    backs: (piece, square) => {
      const tgt = target(theObl, piece, square);
      return [
        `प्यादा ${tgt} को सहारा देता है।`,
        `${capitalize(tgt)} को अब एक प्यादे का सहारा है।`,
        `${capitalize(tgt)} पर हमला है, और एक प्यादे का सहारा है।`,
      ];
    },
    hitsPinned: (piece, square) => [
      `पिन हुए ${onObl(piece, square)} पर हमलावरों का ढेर लग रहा है।`,
      `पिन हुए ${onObl(piece, square)} पर एक और हमला: एक हमलावर ज़्यादा।`,
      `पिन हुए ${onObl(piece, square)} के पास रक्षकों से ज़्यादा हमलावर हैं।`,
    ],
    queenTrade: declined =>
      declined
        ? [
            'वज़ीर का ट्रेड नहीं: जब सामग्री में पीछे हों, वज़ीर को बोर्ड पर रहने दें।',
            'वज़ीरों का ट्रेड नहीं: सामग्री में पीछे होने पर वज़ीर ही खेल जारी रखता है।',
          ]
        : [
            'वज़ीरों का ट्रेड पेश है: जब आगे हों, हर ट्रेड फ़ायदेमंद है।',
            'सामग्री में आगे? वज़ीर का ट्रेड कर लें!',
            'वज़ीरों के ट्रेड का प्रस्ताव है: कम मोहरे, आसान जीत।',
          ],
  };
}

/** Why a move was played, after its name: "बेहतर था Kf5, पास हुए प्यादे की रखवाली करते हुए।" */
export function quietWhyHi(theObl: (piece: Piece) => string): QuietWhy {
  const square = squareWhyHi(theObl);
  return reason => {
    if (isSquarePlan(reason)) return square(reason);
    if (reason.kind === 'escorts')
      return `पास हुए ${onObl(reason.pawn, reason.square)} की रखवाली करना`;
    if (reason.kind === 'stopsPasser')
      return `पास हुए ${onObl(reason.pawn, reason.square)} को रोकना`;
    if (reason.kind === 'opensLine')
      return `${LINES[reason.line]} ${theObl(reason.slider)} के लिए खोलना`;
    if (reason.kind === 'backs')
      return `एक प्यादे से ${target(theObl, reason.piece, reason.square ?? null)} को सहारा देना`;
    if (reason.kind === 'hitsPinned')
      return `पिन हुए ${onObl(reason.piece, reason.square)} पर हमला बोलना`;
    return reason.declined ? 'वज़ीरों को बोर्ड पर रखना' : 'वज़ीरों का ट्रेड पेश करना';
  };
}
