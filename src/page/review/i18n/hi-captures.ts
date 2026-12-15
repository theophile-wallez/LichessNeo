import type { Color, Piece } from '#shared/chess/index.ts';
import {
  capitalize,
  definite,
  indefinite,
  indefiniteObl,
  indefiniteOn,
  partyOf,
  pieceName,
} from './hi-grammar.ts';
import type { FactSentences, Viewer } from './types.ts';

// What a capture does: take back, win material, maybe only for a while, trade.
// The piece taken goes by its square when it was one of several, "the c6 [pawn]".
type CaptureSentences = Pick<
  FactSentences,
  | 'takesBack'
  | 'winsForFree'
  | 'retakeCosts'
  | 'winsBack'
  | 'winsMaterial'
  | 'givenBack'
  | 'compensation'
  | 'trades'
>;

// A piece won where taking back loses more: a king can't take a guarded piece
// back, and a piece like the one taken is a second one lost.
const retakeCostsHi =
  (the: (piece: Piece) => string): FactSentences['retakeCosts'] =>
  (piece, square, defender) => {
    if (defender.role === 'king')
      return [
        `इससे ${indefiniteOn(piece, square)} मिलता है: राजा वापस नहीं ले सकता।`,
        `${capitalize(indefiniteOn(piece, square))} जीता: राजा उसे वापस नहीं ले सकता।`,
      ];
    if (defender.role === piece.role)
      return [
        `इससे ${indefiniteOn(piece, square)} मिलता है: वापस लेने से एक और ${pieceName(defender)} खोना पड़ेगा।`,
        `${capitalize(indefiniteOn(piece, square))} जीता: वापस लेने से बस एक और ${pieceName(defender)} खोता है।`,
      ];
    return [
      `इससे ${indefiniteOn(piece, square)} मिलता है: वापस लेने से ${the(defender)} खोना पड़ेगा।`,
      `${capitalize(indefiniteOn(piece, square))} जीता, क्योंकि वापस लेने से ${the(defender)} खोता है।`,
    ];
  };

// Material a side behind takes back, level with the other again or not yet.
const winsBackHi: FactSentences['winsBack'] = (piece, square, level) =>
  level
    ? [
        `इससे ${indefiniteOn(piece, square)} वापस मिलता है: सामग्री फिर समान है।`,
        `सामग्री फिर समान, ${indefiniteOn(piece, square)} वापस जीता।`,
      ]
    : [
        `इससे ${indefiniteOn(piece, square)} वापस मिलता है।`,
        `${capitalize(indefiniteOn(piece, square))} वापस जीता।`,
      ];

// A piece won for the other side's play, or won with the other side winning anyway.
const compensationHi =
  (viewer: Viewer): FactSentences['compensation'] =>
  (piece, square, color, winning) => {
    const taker = partyOf(viewer, color);
    if (winning)
      return [
        `${capitalize(indefiniteOn(piece, square))} जीता, लेकिन इससे कुछ नहीं बदलता: ${taker.name} अभी भी जीत ${taker.you ? 'रहे हैं' : 'रहा है'}।`,
      ];
    return [
      `${capitalize(indefiniteOn(piece, square))} जीता, लेकिन ${taker.dative} इसके बदले पर्याप्त खेल मिलता है।`,
      `${capitalize(indefiniteOn(piece, square))} गिरता है, एक कीमत पर: ${taker.dative} बदले में खेल मिलता है।`,
    ];
  };

export function capturesHi(viewer: Viewer): CaptureSentences {
  const the = (piece: Piece): string => definite(viewer, piece);
  return {
    takesBack: square => [
      `${square} पर वापस लिया गया।`,
      `अपेक्षित रूप से ${square} पर वापसी।`,
      `${square} पर स्वाभाविक वापसी।`,
    ],
    winsForFree: (piece, square) => [
      `मुफ़्त में ${indefiniteOn(piece, square)}।`,
      `इससे मुफ़्त में ${indefiniteOn(piece, square)} मिलता है।`,
      `मुफ़्त सामग्री: ${indefiniteOn(piece, square)}, बदले में कुछ नहीं।`,
      `${capitalize(indefiniteOn(piece, square))} लिया गया, और बदले में कुछ नहीं गया।`,
    ],
    retakeCosts: retakeCostsHi(the),
    winsBack: winsBackHi,
    winsMaterial: (won, given, square) => [
      `इससे ${indefiniteObl(given)} के बदले ${indefiniteOn(won, square)} मिलता है।`,
      `${capitalize(indefiniteObl(given))} के बदले ${indefiniteOn(won, square)}: एक अच्छा सौदा।`,
      `${indefinite(given)} देकर ${indefiniteOn(won, square)} जीतना: एक बढ़िया सौदा।`,
    ],
    givenBack: (piece, square, color: Color) => {
      const taker = partyOf(viewer, color);
      return [
        `${capitalize(indefiniteOn(piece, square))} गिरता है, लेकिन ${taker.name} सामग्री वापस जीत ${taker.you ? 'लेते हैं' : 'लेता है'}।`,
        `${indefiniteOn(piece, square)} लेने से अंत में कुछ नहीं मिलता: ${taker.name} उसे वापस पा ${taker.you ? 'लेते हैं' : 'लेता है'}।`,
      ];
    },
    compensation: compensationHi(viewer),
    trades: (taken, ahead) => {
      if (ahead)
        return [
          'जब सामग्री में आगे हों, हर आदान-प्रदान जीत के करीब लाता है।',
          'एक आदान-प्रदान, और कम मोहरों के साथ अतिरिक्त सामग्री ज़्यादा मायने रखती है।',
          'आगे होने पर सरलीकरण: कम मोहरे, कम चिंताएँ।',
        ];
      if (taken.role === 'queen')
        return [
          'दोनों वज़ीर बोर्ड से निकल जाते हैं।',
          'दोनों वज़ीर बोर्ड से बाहर।',
          'वज़ीर हटने पर खेल शांत हो जाता है।',
        ];
      return [
        `एक उचित आदान-प्रदान: ${the(taken)} बोर्ड से बाहर।`,
        `${capitalize(the(taken))} बदल लिया गया।`,
        `एक बराबर के आदान-प्रदान में ${the(taken)} निकल जाता है।`,
      ];
    },
  };
}
