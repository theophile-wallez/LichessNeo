import type { Piece } from '#shared/chess/index.ts';
import type { SquarePlan, SquareReason } from '#page/review/coach/idea.ts';
import { squareToken } from '#page/review/comment/tokens.ts';
import { capitalize, definite, definiteObl } from './hi-grammar.ts';
import type { QuietPlanSentences } from './plan-types.ts';
import type { Viewer } from './types.ts';

// A square taken from a piece, a wing's majority pushed, a king cut off, a
// zugzwang, a fianchetto, a bishop's retreat, a blockade, a storm, a break.
//
// Unlike the English files, which take a namer, these take the viewer: Hindi
// postpositions need the oblique ("आपके घोड़े") where English needs nothing,
// and hi-grammar's definite/definiteObl give both forms from the viewer.

const COUNTS = ['कोई', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ'];
const count = (pawns: number): string => COUNTS[pawns] ?? String(pawns);
const wing = (queenside: boolean): string => (queenside ? 'वज़ीर की तरफ़' : 'राजा की तरफ़');

export function squarePlansHi(viewer: Viewer): Pick<QuietPlanSentences, SquarePlan> {
  const the = (piece: Piece): string => definite(viewer, piece);
  const theObl = (piece: Piece): string => definiteObl(viewer, piece);
  return {
    prevents: preventsWays(the, theObl),
    majority: (queenside, mine, theirs) => [
      `${wing(queenside)} का बहुमत आगे बढ़ता है: ${count(mine)} प्यादे बनाम ${count(theirs)}, एक पास हुआ प्यादा बनने वाला है।`,
      `${capitalize(count(mine))} बनाम ${count(theirs)} ${wing(queenside)} पर: यह बहुमत एक पास हुआ प्यादा बना सकता है।`,
    ],
    cutsOff: file => [
      `हाथी ${file} फ़ाइल के सहारे राजा को काट देता है।`,
      `राजा कट गया है: वह ${file} फ़ाइल पार नहीं कर सकता।`,
      `${file} फ़ाइल पर एक हाथी, और राजा बाहर बंद है।`,
    ],
    zugzwang: [
      'ज़ुग्ज़्वांग: कोई भी चाल चले, कुछ न कुछ खो जाता है।',
      'ज़ुग्ज़्वांग! जो भी अगली चाल हो, कुछ न कुछ खो जाएगा।',
      'पास करने से काम बन जाता, लेकिन शतरंज में पास नहीं होता: ज़ुग्ज़्वांग।',
    ],
    fianchetto: fianchettoWays(viewer),
    pawnBreak: (square, base, king) => {
      if (king)
        return [
          `केंद्र खुलता है, जबकि राजा अभी ${squareToken(king)} पर है: उसके ख़िलाफ़ लाइनें खुलती हैं।`,
          `राजा के अभी ${squareToken(king)} पर होने पर केंद्र में तोड़: लाइनें खोलने का समय।`,
        ];
      return base
        ? [
            `प्यादे का तोड़: यह ${squareToken(square)} पर, श्रृंखला के आधार पर, वार करता है।`,
            `श्रृंखला को उसके आधार पर वार किया जाता है, ${squareToken(square)} पर।`,
          ]
        : [
            `प्यादे का तोड़: यह ${squareToken(square)} के प्यादे को चुनौती देता है।`,
            `${squareToken(square)} के ख़िलाफ़ एक लीवर: प्यादा श्रृंखला पर हमला।`,
          ];
    },
    storm: file => [
      `प्यादे का तूफ़ान शुरू: ${file} प्यादा राजा की ओर बढ़ता है।`,
      `दोनों राजा विपरीत तरफ़ों पर: ${file} प्यादा आगे बढ़ता है।`,
    ],
    blockades: (piece, pawn) => [
      `${capitalize(the(piece))} ${squareToken(pawn)} प्यादे को रोकता है: प्यादा रुका हुआ है, और घोड़े को भगाने वाला कोई प्यादा नहीं।`,
      `सबसे अच्छा अवरोधक: ${the(piece)} ${squareToken(pawn)} प्यादे के ठीक सामने बैठा है।`,
    ],
    makesRetreat: (piece, square) => [
      `इससे ${squareToken(square)} ${theObl(piece)} के लिए खुल जाता है: अगर उसका पीछा किया गया, तो वह वहीं वापस जा सकता है।`,
      `${capitalize(theObl(piece))} को वापस जाने का रास्ता मिलता है: ${squareToken(square)} अब खाली है।`,
    ],
  };
}

// Keeping a piece off a square, with or without a pin to answer.
function preventsWays(
  the: (piece: Piece) => string,
  theObl: (piece: Piece) => string,
): QuietPlanSentences['prevents'] {
  return (piece, square, target, pin) => {
    const kept = `${theObl(piece)} को ${squareToken(square)} से दूर रखता है`;
    return pin
      ? [
          `यह ${kept}, जहाँ वह ${theObl(target)} को पिन करता।`,
          `${theObl(target)} पर कोई पिन नहीं: ${the(piece)} अब ${squareToken(square)} पर नहीं आ सकता।`,
          `रोकथाम: यह ${kept}, और ${the(target)} आज़ाद रहता है।`,
        ]
      : [
          `यह ${kept}, जहाँ वह ${theObl(target)} पर हमला करता।`,
          `रोकथाम: ${the(piece)} ${squareToken(square)} पर नहीं आता, और ${the(target)} सुरक्षित रहता है।`,
        ];
  };
}

// A fianchetto, by what its bishop meets down the long diagonal.
function fianchettoWays(viewer: Viewer): QuietPlanSentences['fianchetto'] {
  const the = (piece: Piece): string => definite(viewer, piece);
  const theObl = (piece: Piece): string => definiteObl(viewer, piece);
  return (piece, aim) => {
    if (aim?.kind === 'target') {
      const aimed =
        aim.target.role === 'pawn'
          ? squareToken(aim.square)
          : `${squareToken(aim.square)} पर ${theObl(aim.target)}`;
      return [
        `फ़िआनचेत्तो, और ${the(piece)} ${aimed} पर नज़र रखता है।`,
        `${capitalize(the(piece))} लंबा विकर्ण लेता है और ${aimed} पर दूर से हमला करता है।`,
      ];
    }
    if (aim?.kind === 'held' && aim.lever)
      return [
        `फ़िआनचेत्तो ${squareToken(aim.square)} के ख़िलाफ़, अभी के लिए मज़बूत: ${squareToken(aim.lever)} पर प्यादा आकर इसे चुनौती देगा।`,
        `${capitalize(the(piece))} ${squareToken(aim.square)} को देख रहा है: अभी मज़बूती से थामा हुआ, जब तक ${squareToken(aim.lever)} पर प्यादा नहीं आता।`,
      ];
    if (aim?.kind === 'held')
      return [
        `फ़िआनचेत्तो, लेकिन ${theObl(piece)} को सख़्त प्रतिरोध मिलता है: ${squareToken(aim.square)} मज़बूती से थामा हुआ है।`,
        `${squareToken(aim.square)} पर प्यादा मज़बूती से थामा हुआ है: लंबा विकर्ण ${theObl(piece)} के लिए बंद रहता है।`,
      ];
    if (aim?.kind === 'behind')
      return [
        `फ़िआनचेत्तो ${squareToken(aim.square)} प्यादे के पीछे: ${the(piece)} विकर्ण खुलने का इंतज़ार करता है।`,
      ];
    return [
      `फ़िआनचेत्तो: ${the(piece)} लंबे विकर्ण पर।`,
      `${capitalize(the(piece))} फ़िआनचेत्तो हुआ है, लंबे विकर्ण की ओर निशाना साधे।`,
    ];
  };
}

/** Why a move was played, for these plans: "बेहतर था h3, ऊँट को g4 से दूर रखना।" */
export function squareWhyHi(theObl: (piece: Piece) => string): (reason: SquareReason) => string {
  return reason => {
    if (reason.kind === 'prevents')
      return `${theObl(reason.piece)} को ${squareToken(reason.square)} से दूर रखना`;
    if (reason.kind === 'majority') return `${wing(reason.queenside)} बहुमत को आगे बढ़ाना`;
    if (reason.kind === 'cutsOff') return `${reason.file} फ़ाइल के सहारे राजा को काटना`;
    if (reason.kind === 'zugzwang') return 'ज़ुग्ज़्वांग में डालना';
    if (reason.kind === 'pawnBreak')
      return reason.king
        ? `राजा के अभी ${squareToken(reason.king)} पर होने पर केंद्र खोलना`
        : `एक प्यादे से ${squareToken(reason.square)} पर वार करना`;
    if (reason.kind === 'storm') return `${reason.file} प्यादे से तूफ़ान`;
    if (reason.kind === 'blockades')
      return `${theObl(reason.piece)} से ${squareToken(reason.pawn)} प्यादे को रोकना`;
    if (reason.kind === 'makesRetreat')
      return `${theObl(reason.piece)} के लिए ${squareToken(reason.square)} खाली करना`;
    return `${theObl(reason.piece)} का फ़िआनचेत्तो`;
  };
}
