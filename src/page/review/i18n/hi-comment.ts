import { conceptsHi } from './hi-concepts.ts';
import type { Color, Piece } from '#shared/chess/index.ts';
import { capitalize, definite, definiteObl, pairOfObl, partyOf, type Party } from './hi-grammar.ts';
import { routinesHi } from './hi-routines.ts';
import { betterMovesHi } from './hi-better.ts';
import { capturesHi } from './hi-captures.ts';
import { lineFactsHi } from './hi-lines.ts';
import { pinsHi } from './hi-pins.ts';
import { plansHi } from './hi-plans.ts';
import type { FactSentences, Viewer, Ways } from './types.ts';

/** "आप", "प्रतिद्वंद्वी", "सफ़ेद": a side at the start of a sentence. */
const subject = (party: Party): string => capitalize(party.name);

// A mate given, let in, slowed down or missed.
type MateSentences = Pick<
  FactSentences,
  | 'checkmate'
  | 'matedIn'
  | 'heldOutLonger'
  | 'canForceMate'
  | 'matesNow'
  | 'mateFollows'
  | 'mateUnstoppable'
  | 'wouldForceMate'
  | 'mateInOne'
>;

// A mate in one, missed.
const inOne = (best: string): Ways => [
  `${best} एक चाल में मात थी।`,
  `${best} से एक चाल में मात थी।`,
  `${best} तुरंत मात कर देती।`,
];

function wouldForceMateHi(best: string, line: string | null, moves: number | null): Ways {
  if (line !== null) return [`अनिवार्य मात संभव थी: ${line}।`, `मात बोर्ड पर थी: ${line}।`];
  return moves === null
    ? [
        `${best} से अनिवार्य मात होती।`,
        `अनिवार्य मात थी, ${best} से शुरू।`,
        `${best} अनिवार्य मात की ओर ले जाता।`,
      ]
    : [
        `${best} से ${moves} चालों में अनिवार्य मात होती।`,
        `${moves} चालों में मात थी, ${best} से शुरू।`,
        `${best} ${moves} चालों में अनिवार्य मात की ओर ले जाता।`,
      ];
}

function matesHi(viewer: Viewer): MateSentences {
  return {
    checkmate: color => {
      const party = partyOf(viewer, color);
      const nm =
        viewer === null ? `${color === 'white' ? 'सफ़ेद' : 'काला'} राजा` : `${party.possM} राजा`;
      const obl =
        viewer === null ? `${color === 'white' ? 'सफ़ेद' : 'काले'} राजा` : `${party.possObl} राजा`;
      return [
        `शह और मात: ${obl} के पास जाने को कोई जगह नहीं।`,
        `मात! ${capitalize(nm)} पकड़ा गया।`,
        'शह और मात, और खेल खत्म।',
      ];
    },
    matedIn: (best, moves) =>
      moves === 1
        ? inOne(best)
        : [
            `${best} ने ${moves} चालों में मात दी।`,
            `${best} से ${moves} चालों में मात थी।`,
            `${moves} चालों में मात ${best} से शुरू हुई।`,
          ],
    heldOutLonger: best => [
      `${best} ने ज़्यादा देर तक सामना किया।`,
      `${best} मात को टाल देता।`,
      `${best} के साथ, राजा ज़्यादा देर टिकता।`,
    ],
    canForceMate: (color, reply) => {
      const party = partyOf(viewer, color);
      return [
        `${subject(party)} अब मात दे ${party.you ? 'सकते हैं' : 'सकता है'}, ${reply} से शुरू होकर।`,
        `यह अनिवार्य मात देता है, ${reply} से शुरू।`,
        `${reply} अब अनिवार्य मात शुरू करता है।`,
      ];
    },
    matesNow: reply => [
      `यह ${reply} का मौका देता है, और मात हो जाती है।`,
      `अब ${reply} तुरंत मात कर देता है।`,
      `${reply} को अब कुछ नहीं रोक सकता, और मात है।`,
    ],
    wouldForceMate: wouldForceMateHi,
    mateFollows: line => [`मात अनिवार्य रूप से आती है: ${line}।`, `मात रास्ते में है: ${line}।`],
    mateUnstoppable: line => [
      `अब मात को कुछ नहीं रोक सकता: ${line}।`,
      `मात अब टाली नहीं जा सकती: ${line}।`,
    ],
    mateInOne: inOne,
  };
}

// What an error lets the opponent do: take a piece, fork, play a move.
type LossSentences = Pick<
  FactSentences,
  'leftUndefended' | 'answersAndWins' | 'allowsFork' | 'goesBack' | 'canPlay' | 'yourAnswer'
>;

function lossesHi(viewer: Viewer): LossSentences {
  const party = (color: Color): Party => partyOf(viewer, color);
  const the = (piece: Piece): string => definite(viewer, piece);
  return {
    leftUndefended: ({ piece, square, reply }) => [
      `${square} पर ${the(piece)} बिना रक्षा के रह जाता है: ${reply} उसे जीत लेता है।`,
      `${square} पर ${definiteObl(viewer, piece)} की अब कोई रक्षा नहीं है: ${reply} उसे ले लेता है।`,
      `${square} पर ${the(piece)} लटका हुआ है, और ${reply} उसे उठा लेता है।`,
    ],
    answersAndWins: (color, { piece, square, reply }) => {
      const taker = party(color);
      return [
        `${subject(taker)} ${reply} से जवाब ${taker.you ? 'देते हैं' : 'देता है'} और ${square} पर ${definiteObl(viewer, piece)} को जीत ${taker.you ? 'लेते हैं' : 'लेता है'}।`,
        `इसके बाद ${reply} आता है, जो ${square} पर ${definiteObl(viewer, piece)} को जीत लेता है।`,
        `${reply} के बाद, ${square} पर ${the(piece)} हाथ से निकल जाता है।`,
      ];
    },
    allowsFork: (reply, first, second) => [
      `यह ${reply} का मौका देता है, ${pairOfObl(viewer, first, second)} पर एक फोर्क।`,
      `अब ${reply} ${pairOfObl(viewer, first, second)} पर फोर्क करता है।`,
      `यह सीधे ${reply} के जाल में फँसता है, ${pairOfObl(viewer, first, second)} पर फोर्क।`,
    ],
    goesBack: (piece, square, reply) => [
      `${reply} के बाद, ${definiteObl(viewer, piece)} को ${square} पर वापस जाना बेहतर है: समय गँवाना।`,
      `समय गँवाना: ${reply} के बाद, ${the(piece)} सीधे ${square} पर वापस जाता है।`,
      `${reply}, और ${the(piece)} ${square} पर वापस जाता है: समय की बर्बादी।`,
    ],
    canPlay: ({ side, reply, why, played, next }) => {
      const party = partyOf(viewer, side);
      const dative = party.dative;
      const what = `${why ? `, ${why}` : ''}${next ? `, और ${next} आता है` : ''}`;
      // After the better move, "That" would point at it: the error is named instead.
      if (played !== null)
        return [
          `${played} के बाद, ${reply} आता है${what}।`,
          `${played} ने ${dative} ${reply} खेलने का मौका दिया${what}।`,
          `${played} से ${reply} संभव हो गया${what}।`,
        ];
      if (what)
        return [
          `यह ${dative} ${reply} खेलने का मौका देता है${what}।`,
          `अब ${reply} आता है${what}।`,
          `यह ${reply} का मौका देता है${what}।`,
        ];
      return [
        `यह ${dative} ${reply} खेलने का मौका देता है।`,
        `${reply} संभव हो जाता है।`,
        `अब ${party.name} ${reply} खेल ${party.you ? 'सकते हैं' : 'सकता है'}।`,
        `यह ${reply} के लिए दरवाज़ा खोलता है।`,
      ];
    },
    yourAnswer: reply => [
      `आपका सबसे अच्छा जवाब अब: ${reply}।`,
      `अब ${reply} आपके लिए चाल है।`,
      `${reply} आपका सबसे अच्छा जवाब है।`,
    ],
  };
}

// What a good move does: the error it punishes, the sacrifice, the only move, the fork.
type GoodMoveSentences = Pick<
  FactSentences,
  'punishesAtOnce' | 'offered' | 'offeredFor' | 'keepsAdvantage' | 'holdsPosition' | 'forks'
>;

const keepsAdvantageHi =
  (viewer: Viewer): FactSentences['keepsAdvantage'] =>
  color =>
    viewer === null || viewer === color
      ? [
          'हर दूसरी चाल बढ़त को फिसल जाने देती।',
          'बढ़त बनाए रखने का एकमात्र तरीका, और वह मिल गया।',
          'कुछ भी और बढ़त को जाने देता।',
          'वह एकमात्र चाल जिसने बढ़त बनाए रखी।',
        ]
      : [
          'प्रतिद्वंद्वी वह एकमात्र चाल पाता है जो बढ़त बनाए रखती है।',
          'प्रतिद्वंद्वी की बढ़त बनाए रखने वाली एकमात्र चाल: आपके लिए कोई राहत नहीं।',
          'कुछ भी और आपको मौके देता।',
        ];

function goodMovesHi(viewer: Viewer): GoodMoveSentences {
  const party = (color: Color): Party => partyOf(viewer, color);
  const the = (piece: Piece): string => definite(viewer, piece);
  return {
    punishesAtOnce: color => {
      const whose = party(color).possF;
      return [
        `${capitalize(whose)} गलती को तुरंत सज़ा मिलती है।`,
        `यह ${whose} गलती को तुरंत सज़ा देता है।`,
        `सीधे मुद्दे पर: ${whose} गलती बिना सज़ा के नहीं रहती।`,
        `समय बर्बाद नहीं: ${whose} गलती को सज़ा मिलती है।`,
      ];
    },
    offered: (piece, color) => {
      const taker = party(color);
      return [
        `${capitalize(the(piece))} पेश किया गया है, और ${taker.name} उसे सुरक्षित रूप से नहीं ले ${taker.you ? 'सकते' : 'सकता'}।`,
        `${capitalize(the(piece))} जानबूझकर लटका छोड़ा गया है: उसे लेना ${taker.dative} महँगा पड़ेगा।`,
        `एक बलिदान: ${the(piece)} लेने के लिए है, लेकिन मुफ़्त में नहीं।`,
      ];
    },
    offeredFor: (piece, taken, color) => {
      const taker = party(color);
      return [
        `${capitalize(the(piece))} जानबूझकर ${definiteObl(viewer, taken)} के बदले जाता है: उसे वापस लेना ${taker.dative} महँगा पड़ेगा।`,
        `एक बलिदान: ${definiteObl(viewer, taken)} के बदले ${the(piece)}, और ${taker.name} उसे सुरक्षित रूप से वापस नहीं ले ${taker.you ? 'सकते' : 'सकता'}।`,
      ];
    },
    keepsAdvantage: keepsAdvantageHi(viewer),
    holdsPosition: color => {
      const holder = party(color).dative;
      return [
        `हर दूसरी चाल ${holder} खराब स्थिति में डाल देती।`,
        `${holder} खराब स्थिति से बचाने वाली एकमात्र चाल।`,
        `कोई और चाल ${holder} मुश्किल में डाल देती।`,
        `${holder} मुश्किल से निकालने वाली एकमात्र चाल।`,
      ];
    },
    forks: (first, second) => [
      `एक फोर्क: ${pairOfObl(viewer, first, second)} पर एक साथ हमला।`,
      `${pairOfObl(viewer, first, second)} का एक फोर्क।`,
      `फोर्क! ${capitalize(pairOfObl(viewer, first, second))} पर एक साथ हमला।`,
    ],
  };
}

// What a routine move does: castle, promote, check.
export const factsHi = (viewer: Viewer): FactSentences => ({
  ...matesHi(viewer),
  ...lossesHi(viewer),
  ...goodMovesHi(viewer),
  ...routinesHi(viewer),
  ...capturesHi(viewer),
  ...betterMovesHi(viewer),
  ...lineFactsHi(viewer),
  ...conceptsHi(viewer),
  ...plansHi(viewer),
  ...pinsHi(viewer),
});
