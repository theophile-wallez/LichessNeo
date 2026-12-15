import type { Color, Piece } from '#shared/chess/index.ts';
import { capitalize, definite, pairOfObl, partyOf, type Party } from './hi-grammar.ts';
import type { FactSentences, Viewer } from './types.ts';

// The move that was better than the one played, and what it did, said after
// it: "Better was Nf6, developing your knight."
type BetterMoveSentences = Pick<
  FactSentences,
  | 'missedPunishment'
  | 'unfinishedPunishment'
  | 'strongerCapture'
  | 'morePrecise'
  | 'betterMove'
  | 'littleMorePrecise'
  | 'missedFork'
  | 'opponentMissed'
>;

// What a miss let go.
function missesHi(
  viewer: Viewer,
): Pick<BetterMoveSentences, 'missedPunishment' | 'unfinishedPunishment'> {
  const party = (color: Color): Party => partyOf(viewer, color);
  return {
    missedPunishment: (color, best, why) => {
      const whose = party(color).possF;
      const what = why ? `, ${why}` : '';
      return [
        `${capitalize(whose)} पिछली चाल एक गलती थी, और ${best} उसे सज़ा देती${what}।`,
        `${capitalize(whose)} गलती बिना सज़ा के रह जाती है: ${best} ही जवाब था${what}।`,
        `चूक: ${best} से ${whose} गलती को सज़ा मिलती${what}।`,
      ];
    },
    unfinishedPunishment: (color, best) => {
      const whose = party(color).possF;
      return [
        `${capitalize(whose)} पिछली गलती अब भी सज़ा देने योग्य थी: ${best} से काम पूरा हो जाता।`,
        `${capitalize(whose)} पिछली गलती को अब भी सज़ा दी जा सकती थी: ${best} से खेल तय हो जाता।`,
        `काम अधूरा रह गया: ${best} से ${whose} पिछली गलती को अब भी सज़ा मिलती।`,
      ];
    },
  };
}

// The opponent's better move, told to the reader: what it missed, not a lesson.
const opponentMissedHi: FactSentences['opponentMissed'] = (best, why, slight) => {
  if (why)
    return slight
      ? [`प्रतिद्वंद्वी ${best} से चूक गया, ${why}।`, `प्रतिद्वंद्वी के लिए थोड़ा बेहतर: ${best}, ${why}।`]
      : [
          `प्रतिद्वंद्वी को ${best} खेलना चाहिए था, ${why}।`,
          `प्रतिद्वंद्वी के लिए बेहतर चाल थी ${best}, ${why}।`,
        ];
  return slight
    ? [`प्रतिद्वंद्वी ${best} से चूक गया, थोड़ा मज़बूत विकल्प था।`, `एक छोटी चूक: प्रतिद्वंद्वी के पास ${best} था।`]
    : [
        `प्रतिद्वंद्वी को ${best} खेलना चाहिए था।`,
        `प्रतिद्वंद्वी के लिए बेहतर चाल थी ${best}।`,
        `प्रतिद्वंद्वी यहाँ ${best} से चूक गया।`,
      ];
};

export function betterMovesHi(viewer: Viewer): BetterMoveSentences {
  const the = (piece: Piece): string => definite(viewer, piece);
  const both = (first: Piece, second: Piece): string => pairOfObl(viewer, first, second);
  return {
    ...missesHi(viewer),
    strongerCapture: (best, piece) => [
      `${best}, ${the(piece)} लेते हुए, ज़्यादा मज़बूत थी।`,
      `${best} से ${the(piece)} लेना बेहतर था।`,
      `ज़्यादा मज़बूत चाल थी ${best}, जो ${the(piece)} लेती है।`,
    ],
    morePrecise: (best, why) =>
      why
        ? [
            `${best} अधिक सटीक थी, ${why}।`,
            `यहाँ बेहतर चाल थी ${best}, ${why}।`,
            `अधिक सटीक थी ${best}, ${why}।`,
          ]
        : [
            `${best} अधिक सटीक थी।`,
            `${best} यहाँ बेहतर थी।`,
            `अधिक सटीक चाल थी ${best}।`,
            `${best} ज़्यादा साफ़ चाल थी।`,
          ],
    betterMove: (best, why) =>
      why
        ? [
            `बेहतर चाल थी ${best}, ${why}।`,
            `${best} बेहतर चाल थी, ${why}।`,
            `सही चाल थी ${best}, ${why}।`,
          ]
        : [
            `${best} बेहतर चाल थी।`,
            `बेहतर चाल थी ${best}।`,
            `यहाँ ${best} की ज़रूरत थी।`,
            `सही चाल थी ${best}।`,
          ],
    littleMorePrecise: (best, why) =>
      why
        ? [
            `${best} थोड़ा अधिक सटीक थी, ${why}।`,
            `${best} थोड़ी बेहतर थी, ${why}।`,
            `थोड़ी बेहतर थी ${best}, ${why}।`,
          ]
        : [
            `${best} थोड़ा अधिक सटीक थी।`,
            `${best} थोड़ी बेहतर थी।`,
            `${best} ज़रा सी अधिक सटीक थी।`,
            `${best} थोड़ी और सटीक थी।`,
          ],
    opponentMissed: opponentMissedHi,
    missedFork: (best, first, second) => [
      `${best} एक फोर्क था, ${both(first, second)} पर हमला।`,
      `${best} से ${both(first, second)} पर फोर्क होता।`,
      `एक फोर्क था: ${best}, ${both(first, second)} पर।`,
    ],
  };
}
