import type { Color, Piece } from '#shared/chess/index.ts';
import {
  capitalize,
  countOf,
  definite,
  definiteObl,
  materialHi,
  partyOf,
  type Party,
  soon,
  within,
} from './hi-grammar.ts';
import { motifHi, pressureHi } from './hi-motifs.ts';
import type { LineFacts, Viewer, Ways } from './types.ts';

// The sentences read off the engine's lines: what a line wins, and the threats.

/** The verb that agrees with the party: respectful for the reader, plain for the rest. */
const agree = (party: Party, respectful: string, plain: string): string =>
  party.you ? respectful : plain;

type GainSentences = Pick<LineFacts, 'forcesMate' | 'losesMaterial' | 'wouldHaveWon' | 'winsAlong'>;

function gainsHi(viewer: Viewer): GainSentences {
  const party = (color: Color): Party => partyOf(viewer, color);
  return {
    forcesMate: (color, line) => {
      const mover = party(color);
      return [
        `${capitalize(mover.name)} अब अनिवार्य मात दे ${agree(mover, 'सकते हैं', 'सकता है')}: ${line}।`,
        `अनिवार्य मात तय है: ${line}।`,
        `अनिवार्य मात आ रही है: ${line}।`,
      ];
    },
    losesMaterial: (color, { material, line, moves }, threatened) => {
      const winner = party(color);
      const wins = `${winner.name} ${within(moves)} ${material} जीत ${agree(winner, 'लेते हैं', 'लेता है')}`;
      if (threatened)
        return [
          `खतरा अभी भी मौजूद है, और ${wins}: ${line}।`,
          `इससे खतरा बना रहता है, और ${wins}: ${line}।`,
        ];
      return [
        `${capitalize(wins)}: ${line}।`,
        `${line}: ${wins}।`,
        `इससे ${within(moves)} ${material} गँवाना पड़ता है: ${line}।`,
        `${line} से ${material} हाथ लगता है।`,
      ];
    },
    wouldHaveWon: (color, { material, line, moves }) => {
      const mover = party(color);
      return [
        `बेहतर था ${soon(moves)} ${material} जीतना: ${line}।`,
        `${capitalize(mover.name)} ${soon(moves)} ${material} जीत ${agree(mover, 'सकते थे', 'सकता था')}: ${line}।`,
        `${soon(moves)} ${material} जीतने का एक रास्ता था: ${line}।`,
        `${soon(moves)} ${material} जीतने का मौका था: ${line}।`,
      ];
    },
    winsAlong: ({ material, line, moves }) => [
      `यह लाइन ${soon(moves)} ${material} दिला देती है: ${line}।`,
      `इससे ${soon(moves)} ${material} जीतना तय है: ${line}।`,
      `आख़िरकार यह चाल ${soon(moves)} ${material} दिला देती है: ${line}।`,
      `यह ${soon(moves)} ${material} हासिल कर लेती है: ${line}।`,
    ],
  };
}

type ThreatSentences = Pick<LineFacts, 'stopsThreat' | 'escapes' | 'threatens'>;

type MateThreatSentences = Pick<
  LineFacts,
  'stopsMate' | 'stopsLongMate' | 'threatensMate' | 'takesAndThreatensMate'
>;

function threatsHi(viewer: Viewer): ThreatSentences {
  const the = (piece: Piece): string => capitalize(definite(viewer, piece));
  return {
    stopsThreat: (threat, material) => [
      `यह ${threat} को रोकता है, जो ${material} दिला देता।`,
      `अब ${threat} का खतरा नहीं, जो ${material} दिला देता।`,
      `${threat} अब संभव नहीं: यह ${material} दिलाता।`,
      `अच्छी रक्षा: ${threat} को रोक दिया, जो ${material} छीन लेता।`,
    ],
    escapes: (piece, threat) => [
      `${the(piece)} ${threat} के रास्ते से हट जाता है।`,
      `${the(piece)} ${threat} की पहुँच से बाहर चला जाता है।`,
      `${the(piece)} ${threat} से बच जाता है।`,
      `${the(piece)} बस समय पर ${threat} से बच जाता है।`,
    ],
    threatens: (threat, material, direct) =>
      direct
        ? threatensHi(threat, material)
        : [
            `खतरे की शुरुआत ${threat} से होती है, जो ${material} दिलाता है।`,
            `${threat} से ऐसी लाइन शुरू होती है जो ${material} दिला देती है।`,
          ],
  };
}

const threatensHi = (threat: string, material: string): Ways => [
  `अगली चाल में खतरा ${threat} है, जो ${material} दिलाता है।`,
  `अब ${threat} की धमकी है, जो ${material} दिलाती है।`,
  `अगली चाल में ${threat} आता है, जो ${material} दिलाता है।`,
  `${threat} हवा में है, और ${material} दिला सकता है।`,
];

// A mate stopped, maybe at a cost, or threatened, maybe by a capture.
function mateThreatsHi(viewer: Viewer): MateThreatSentences {
  const the = (piece: Piece): string => definite(viewer, piece);
  const theObl = (piece: Piece): string => definiteObl(viewer, piece);
  return {
    stopsMate: (line, cost) =>
      cost
        ? [
            `यह मात रोकता है, ${line}, ${theObl(cost)} की क़ीमत पर।`,
            `${capitalize(theObl(cost))} को मात रोकने के लिए बलिदान किया जाता है: ${line}।`,
            `${line} से मात आ रही थी: उसे रोकने की क़ीमत ${the(cost)} है।`,
          ]
        : [
            `मात रोक दी गई है: ${line}।`,
            `यह मात के खतरे को टालता है: ${line}।`,
            `मात आ रही थी, और यह उसे रोकता है: ${line}।`,
          ],
    stopsLongMate: (moves, first, cost) =>
      cost
        ? [
            `यह ${moves} चालों की मात रोकता है, ${first} से शुरू, ${theObl(cost)} की क़ीमत पर।`,
            `${capitalize(theObl(cost))} को ${moves} चालों की मात टालने के लिए दिया जाता है, जो ${first} से शुरू हुई थी।`,
          ]
        : [
            `यह ${moves} चालों की मात रोकता है, ${first} से शुरू।`,
            `यह ${moves} चालों की मात टालता है, जो ${first} से शुरू हुई थी।`,
            `${moves} चालों की मात आ रही थी, ${first} से शुरू: अब नहीं।`,
          ],
    threatensMate: (threat, moves) =>
      moves <= 1
        ? [
            `अगली चाल में मात की धमकी है: ${threat}।`,
            `अगली चाल में ${threat} मात होगा।`,
            `एक चाल की मात की धमकी है: ${threat}।`,
          ]
        : [
            `${within(moves)} मात की धमकी है, ${threat} से शुरू।`,
            `${within(moves)} एक मात हवा में है, ${threat} से शुरू।`,
            `यह हमला ${within(moves)} मात की धमकी देता है, ${threat} पहले।`,
          ],
    takesAndThreatensMate: (piece, threat, moves) =>
      moves <= 1
        ? [
            `यह ${the(piece)} लेता है और मात की धमकी देता है: ${threat}।`,
            `${capitalize(the(piece))} गिर जाता है, और अगली चाल में ${threat} मात होगा।`,
          ]
        : [
            `यह ${the(piece)} लेता है और ${within(moves)} मात की धमकी देता है, ${threat} से शुरू।`,
            `${capitalize(the(piece))} गिर जाता है, और ${within(moves)} एक मात हवा में है, ${threat} से शुरू।`,
          ],
  };
}

function inBetweenHi(retake: string, check: boolean, moves: number): Ways {
  if (moves > 1)
    return [
      `बीच में एक शह: ${retake} ${countOf(moves)} चालें रुक सकता है, मोहरा कहीं नहीं जा रहा।`,
      `पहले एक शह, और ${retake} ${countOf(moves)} चालों बाद भी आता है।`,
    ];
  return check
    ? [
        `बीच में एक शह: ${retake} तुरंत बाद आता है।`,
        `पहले एक शह, फिर ${retake}।`,
        `वापस लेने की जल्दी नहीं: पहले शह, फिर ${retake}।`,
      ]
    : [
        `बीच की एक चाल: ${retake} तुरंत बाद आता है।`,
        `वापस लेने की जल्दी नहीं: ${retake} एक चाल रुक सकता है।`,
        `पहले यह, फिर ${retake}।`,
      ];
}

export const lineFactsHi = (viewer: Viewer): LineFacts => ({
  motif: motifHi(viewer),
  pressure: pressureHi(viewer),
  nextUp: (next, why) => [
    `आगे: ${next}, ${why}।`,
    `विचार: ${next} अगला, ${why}।`,
    `फिर ${next}, ${why}।`,
  ],
  inBetween: inBetweenHi,
  material: materialHi,
  ...gainsHi(viewer),
  ...threatsHi(viewer),
  ...mateThreatsHi(viewer),
});
