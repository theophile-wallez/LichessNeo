import type { PassedTrait } from '#page/review/coach/passed-pawns.ts';
import type { Piece } from '#shared/chess/index.ts';
import {
  isLineReason,
  isPlain,
  isQuietReason,
  type LineReason,
  type PlainReason,
  type Reason,
} from '#page/review/coach/idea.ts';
import { squareToken } from '#page/review/comment/tokens.ts';
import { definiteObl, pairOfObl, pieceObl } from './hi-grammar.ts';
import { quietWhyHi } from './hi-quiet-plans.ts';
import { chaseWhyHi, pawnWhyHi } from './hi-tactic-plans.ts';
import type { Viewer } from './types.ts';

// Why a move was played, as a participle after its name: "Better was Nf6,
// developing your knight."

// The piece a pin holds is its own side's: named once whose they are, not twice.
// Oblique, since every use here is before a postposition (को, से, का, की, पर).
const bare = (piece: Piece): string => definiteObl(null, piece);

const TRAIT_HI = {
  connected: 'जुड़ा हुआ',
  protected: 'सुरक्षित',
  outside: 'बाहरी',
};

const passedWhy = (made: boolean, trait: PassedTrait | null): string =>
  made ? `${trait ? TRAIT_HI[trait] + ' ' : ''}पास हुआ प्यादा बनाना` : 'पास हुए प्यादे को आगे बढ़ाना';

const PLAIN_REASONS: Readonly<Record<PlainReason, string>> = {
  doublesRooks: 'दोनों हाथियों को एक साथ लाना',
  seventhRank: 'हाथी को सातवीं पंक्ति पर रखना',
  rooksOnSeventh: 'सातवीं पंक्ति पर दोनों हाथियों को लाना',
  rookLift: 'हाथी को राजा की ओर ऊपर उठाना',
  minorityAttack: 'अल्पमत हमला शुरू करना',
  philidor: 'फ़िलिडोर रक्षा की स्थापना',
  connectsRooks: 'दोनों हाथियों को जोड़ना',
  centralKing: 'राजा को केंद्र की ओर लाना',
  center: 'केंद्र पर कब्ज़ा',
  fightsCenter: 'केंद्र के लिए संघर्ष',
  supportsCenter: 'केंद्र का समर्थन',
  castles: 'कैसलिंग करके राजा को सुरक्षित करना',
  behindPasser: 'पास हुए प्यादे के पीछे हाथी रखना',
  blocksPasser: 'पास हुए प्यादे को रोकना',
  luft: 'राजा को साँस लेने की जगह देना',
  space: 'जगह हासिल करना',
  opposition: 'ऑपोज़िशन लेना',
  distantOpposition: 'दूरी से ऑपोज़िशन लेना',
  keySquare: 'एक कुंजी घर तक पहुँचना',
  cornerDraw: 'कोने तक पहुँचना, हाथी प्यादे के विरुद्ध ड्रॉ',
  bridge: 'ल्यूकेना की स्थिति का पुल बनाना',
  vancura: 'वान्कुरा रक्षा की स्थापना',
  checks: 'शह के साथ',
  discoveredCheck: 'खुली शह के साथ',
  pawnEnding: 'जीते हुए प्यादा एंडगेम में बदलना',
};

type PieceReason = Extract<Reason, { readonly piece: Piece }>;

function pinWhy({ kept, behind }: Extract<PieceReason, { kind: 'pins' }>, piece: string): string {
  return kept ? `${piece} को ${bare(behind)} से पिन रखना` : `${piece} को ${bare(behind)} से पिन करना`;
}

// The side moving names its own pieces plainly, but for the reader's: "developing
// your knight", the opponent "developing the knight", not "the opponent's".
const OWN_KINDS: ReadonlySet<string> = new Set([
  'develops',
  'outpost',
  'saves',
  'guards',
  'centralizes',
  'takesWith',
]);

type Namer = (piece: Piece) => string;

function pieceWhy(reason: PieceReason, the: Namer, own: Namer): string {
  const piece = OWN_KINDS.has(reason.kind) ? own(reason.piece) : the(reason.piece);
  if (reason.kind === 'develops') return `${piece} का विकास`;
  if (reason.kind === 'outpost') return `${piece} को एक चौकी पर स्थापित करना`;
  if (reason.kind === 'chases') return chaseWhyHi(reason, piece);
  if (reason.kind === 'attacksPawn') return pawnWhyHi(reason);
  if (reason.kind === 'pins') return pinWhy(reason, piece);
  if (reason.kind === 'saves') return `${piece} को खतरे से बाहर निकालना`;
  if (reason.kind === 'guards')
    return reason.square ? `${reason.square} पर ${piece} की रक्षा` : `${piece} की रक्षा`;
  if (reason.kind === 'centralizes') return `${piece} को केंद्रित करना`;
  return takesWhyHi(reason, piece);
}

// The queens traded, a piece traded off, pawns exchanged on their square.
function tradeWhyHi({ piece, square }: Extract<Reason, { kind: 'trades' }>, named: string): string {
  if (piece.role === 'queen') return 'वज़ीरों का आदान-प्रदान';
  return piece.role === 'pawn' ? `${squareToken(square)} पर आदान-प्रदान` : `${named} का आदान-प्रदान`;
}

// A capture, its piece by its square when it's one of several, or a trade.
function takesWhyHi(reason: PieceReason, piece: string): string {
  if (reason.kind === 'takesWith')
    return reason.square
      ? `इसके बजाय ${reason.square} के ${pieceObl(reason.piece)} से लेना`
      : `इसके बजाय ${piece} से लेना`;
  if (reason.kind === 'trades') return tradeWhyHi(reason, piece);
  if (reason.kind === 'takes' && reason.square)
    return `${reason.square} के ${pieceObl(reason.piece)} को लेना`;
  return `${piece} को लेना`;
}

// An open file taken, or a battery: with the queen there already, a rook
// lines up with it rather than taking the file.
function lineWhy(reason: LineReason, the: Namer, own: Namer): string {
  if (reason.kind === 'facesKing') return `${own(reason.piece)} को ${the(reason.king)} के सामने लाना`;
  if (reason.kind === 'diagonalBattery')
    return `${own(reason.partner)} के साथ एक बैटरी बनाना, ${the(reason.target)} पर निशाना`;
  const file = `${reason.halfOpen ? 'आधी-खुली' : 'खुली'} फ़ाइल`;
  if (reason.kind === 'fileBattery') return `${own(reason.partner)} के साथ ${file} पर एक बैटरी बनाना`;
  if (reason.kind === 'preparesBattery')
    return `${own(reason.partner)} के साथ ${file} पर एक बैटरी तैयार करना`;
  if (reason.contested) return `${file} के लिए लड़ना`;
  return reason.king ? `${file} पर ${the(reason.king)} के सामने कब्ज़ा` : `${file} पर कब्ज़ा`;
}

// What the better move did, after its name: "Better was Nf6, developing your knight."
// A participle says a move still to come as well.
export function whyHi(viewer: Viewer): (reason: Reason) => string {
  const the = (piece: Piece): string => definiteObl(viewer, piece);
  const own = (piece: Piece): string => (piece.color === viewer ? the(piece) : bare(piece));
  const quiet = quietWhyHi(the);
  const why = (reason: Reason): string => {
    if (isPlain(reason)) return PLAIN_REASONS[reason.kind];
    if (isQuietReason(reason)) return quiet(reason, false);
    if (reason.kind === 'both') return `${why(reason.first)} और ${why(reason.second)}`;
    if (reason.kind === 'discovery')
      return reason.target.role === 'king'
        ? 'खुली शह की तैयारी'
        : `${the(reason.target)} पर एक खुला हमला तैयार करना`;
    if (reason.kind === 'doubleThreat')
      return `एक साथ मात और ${the(reason.target)} पर खतरा, और केवल एक को ही बचाया जा सकता है`;
    if (isLineReason(reason)) return lineWhy(reason, the, own);
    if ('piece' in reason) return pieceWhy(reason, the, own);
    if (reason.kind === 'passedPawn') return passedWhy(reason.made, reason.trait);
    if (reason.kind === 'fork') return `${pairOfObl(viewer, reason.first, reason.second)} पर फोर्क`;
    if (reason.kind === 'attacksKing') return `${the(reason.king)} पर हमला`;
    if (reason.kind === 'outruns') return `${the(reason.king)} से आगे निकलना`;
    if (reason.kind === 'entersSquare') return `${the(reason.king)} को प्यादे के दायरे में लाना`;
    return `${reason.material} जीतना`;
  };
  return why;
}
