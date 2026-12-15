import type { Piece } from '#shared/chess/index.ts';
import { squareToken } from '#page/review/comment/tokens.ts';
import { capitalize, definite, definiteObl, pieceName, pieceObl } from './hi-grammar.ts';
import type { Reason } from '#page/review/coach/idea.ts';
import type { PlanSentences } from './plan-types.ts';
import type { Viewer } from './types.ts';

// The piece a pin holds is its own side's: named once whose they are, not twice.
const bare = (piece: Piece): string => pieceObl(piece);

// What a move sets up against the other side's pieces.
//
// Takes the viewer rather than a namer, as the Hindi plan files do: subjects
// take the nominative, postpositions the oblique.
export function tacticPlansHi(
  viewer: Viewer,
): Pick<
  PlanSentences,
  | 'chases'
  | 'developsWithTempo'
  | 'traps'
  | 'attacksPawn'
  | 'pins'
  | 'discovery'
  | 'fileBattery'
  | 'diagonalBattery'
> {
  const the = (piece: Piece): string => definite(viewer, piece);
  const theObl = (piece: Piece): string => definiteObl(viewer, piece);
  return {
    ...chasesHi(the, theObl),
    attacksPawn: (pawn, square, outnumbered) => {
      const named = `${squareToken(square)} पर ${pieceName(pawn)}`;
      const namedObl = `${squareToken(square)} पर ${pieceObl(pawn)}`;
      if (outnumbered)
        return [
          `${namedObl} पर रक्षा से ज़्यादा हमले होते हैं।`,
          `${namedObl} पर दबाव: रक्षकों से ज़्यादा हमलावर।`,
          `${namedObl} के लिए एक हमलावर ज़्यादा।`,
        ];
      return [
        `यह ${namedObl} पर हमला करता है, और उसकी कोई रक्षा नहीं।`,
        `${namedObl} पर हमला है, और उसकी रक्षा करने वाला कोई नहीं।`,
        `${named} अकेला छूट गया है: उसकी रक्षा करने वाला कोई नहीं।`,
      ];
    },
    fileBattery: (mover, partner, halfOpen) => {
      const file = halfOpen ? 'आधी-खुली फ़ाइल' : 'खुली फ़ाइल';
      return [
        `${capitalize(the(mover))} ${theObl(partner)} के साथ ${file} पर क़तार में आता है: एक बैटरी।`,
        `${capitalize(the(mover))} और ${the(partner)} ${file} पर एक बैटरी बनाते हैं।`,
        `${capitalize(the(mover))} ${theObl(partner)} के साथ ${file} पर जुड़ता है: दोहरा दबाव।`,
      ];
    },
    diagonalBattery: (mover, partner, target) => [
      `${capitalize(the(mover))} ${theObl(partner)} के साथ पंक्ति बनाता है, ${theObl(target)} की ओर निशाना साधे: एक बैटरी।`,
      `${capitalize(the(mover))} और ${the(partner)} ${theObl(target)} की ओर निशाना साधे हुए एक बैटरी बनाते हैं।`,
      `${capitalize(the(mover))} ${theObl(partner)} के साथ विकर्ण पर जुड़ता है, दोनों ${theObl(target)} की ओर।`,
    ],
    pins: (piece, behind) => [
      `${capitalize(the(piece))} ${bare(behind)} से पिन है।`,
      `एक पिन: ${the(piece)} ${bare(behind)} को उजागर किए बिना नहीं हिल सकता।`,
      `${capitalize(the(piece))} ${bare(behind)} के सामने फँसा हुआ है।`,
    ],
    discovery: (slider, screen, target) => {
      const blow = target.role === 'king' ? 'खुली शह' : 'खुला हमला';
      return [
        `${capitalize(the(slider))} ${theObl(screen)} के पीछे ${theObl(target)} पर पंक्ति बनाता है: बस ${theObl(screen)} को हिलना है, और ${blow}।`,
        `एक बैटरी: ${the(slider)} ${theObl(screen)} के पीछे, ${theObl(target)} की ओर।`,
        `${capitalize(theObl(screen))} को बस हिलना है, और ${the(slider)} ${theObl(target)} पर टूट पड़ता है।`,
      ];
    },
  };
}

// A piece attacked, maybe with nowhere to go.
function chasesHi(
  the: (piece: Piece) => string,
  theObl: (piece: Piece) => string,
): Pick<PlanSentences, 'chases' | 'developsWithTempo' | 'traps'> {
  const subj = (piece: Piece, square: string | null): string =>
    square === null ? the(piece) : `${square} पर ${the(piece)}`;
  const obj = (piece: Piece, square: string | null): string =>
    square === null ? theObl(piece) : `${square} पर ${theObl(piece)}`;
  return {
    chases: (piece, square) => {
      const target = obj(piece, square);
      return [
        `हमला ${target} पर है और उसे हिलना होगा।`,
        `यह ${target} पर हमला करता है, समय पाता हुआ।`,
        `एक चाल का फ़ायदा: ${target} को हिलना होगा।`,
      ];
    },
    developsWithTempo: (piece, target, square) => {
      const hit = obj(target, square);
      return [
        `समय के साथ विकास: ${the(piece)} बाहर आता है और ${hit} पर हमला करता है।`,
        `${capitalize(the(piece))} समय का फ़ायदा लेकर खेल में आता है: ${hit} को हिलना होगा।`,
      ];
    },
    traps: (piece, square) => {
      const target = subj(piece, square);
      return [
        `${capitalize(target)} फँस गया है: जाने के लिए कोई घर नहीं।`,
        `यह ${obj(piece, square)} को फँसा देता है: कोई सुरक्षित घर नहीं बचा।`,
      ];
    },
  };
}

// A piece nothing defends isn't only chased: it's there to be taken.
export function chaseWhyHi(
  reason: Extract<Reason, { readonly kind: 'chases' }>,
  piece: string,
): string {
  const at = reason.square ? `${reason.square} पर ` : '';
  if (reason.trapped) return `${at}${piece} को फँसाना`;
  if (reason.undefended) return `${at}बिना रक्षा के ${pieceObl(reason.piece)} पर हमला करना`;
  return `${at}${piece} पर एक चाल का फ़ायदा लेना`;
}

export function pawnWhyHi({
  piece,
  square,
  outnumbered,
}: Extract<Reason, { kind: 'attacksPawn' }>): string {
  const named = `${squareToken(square)} पर ${pieceObl(piece)}`;
  return outnumbered ? `${named} पर हमलावरों का ढेर लगाना` : `बिना रक्षा के ${named} पर हमला करना`;
}
