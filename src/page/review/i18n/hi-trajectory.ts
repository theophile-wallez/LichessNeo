import type { Color } from '#shared/chess/index.ts';
import { capitalize, partyOf, type Party } from './hi-grammar.ts';
import type { TrajectorySentences, Viewer } from './types.ts';

// How a move changed the game: "संतुलन बदलता है: अब प्रतिद्वंद्वी की स्पष्ट बढ़त है।"

/** "आपकी स्पष्ट बढ़त है", "प्रतिद्वंद्वी की थोड़ी बढ़त है". */
const holds = (party: Party, advantage: string): string => `${party.possF} ${advantage} है`;

type Changes = Pick<
  TrajectorySentences,
  'wasBalanced' | 'nowBalanced' | 'grows' | 'shrinks' | 'swings'
>;

// The sentences for an advantage that changes.
function changesHi(viewer: Viewer): Changes {
  const party = (color: Color): Party => partyOf(viewer, color);
  return {
    wasBalanced: (after, forMover) => {
      const has = holds(party(after.side), after.advantage);
      return [
        `खेल संतुलित था, ${forMover ? 'और' : 'लेकिन'} अब ${has}।`,
        `संतुलन बदलता है: अब ${has}।`,
        `अब बराबरी नहीं: ${has}।`,
        `तराजू का पलड़ा झुकता है, और ${has}।`,
      ];
    },
    nowBalanced: before => [
      `${capitalize(party(before.side).possF)} ${before.advantage} थी, लेकिन खेल अब संतुलित है।`,
      'खेल फिर से बराबर है।',
      'वापस बराबरी पर।',
      'बराबरी बहाल है।',
    ],
    grows: (color, from, to) => {
      const ahead = party(color);
      return [
        `${capitalize(ahead.possObl)} लिए स्थिति ${from} से ${to} तक बेहतर हो जाती है।`,
        `अंतर बढ़ता है: अब ${holds(ahead, to)}।`,
        `${capitalize(ahead.possF)} बढ़त और बढ़ती है: अब ${to}।`,
        `${ahead.possObl} लिए और भी बेहतर: ${to}।`,
      ];
    },
    shrinks: (color, from, to) => {
      const ahead = party(color);
      return [
        `${capitalize(ahead.possF)} ${from} थी; अब यह केवल ${to} है।`,
        `${capitalize(ahead.possF)} बढ़त ${to} तक सिकुड़ती है।`,
        `${capitalize(ahead.possF)} बढ़त फिसलती है: अब केवल ${to} बची है।`,
        `${capitalize(ahead.possObl)} लिए स्थिति ${from} से ${to} पर आ गई।`,
      ];
    },
    swings: (before, after) => {
      const has = holds(party(after.side), after.advantage);
      return [
        `${capitalize(party(before.side).possF)} ${before.advantage} थी, लेकिन अब ${has}।`,
        `तराजू पलटता है: अब ${has}।`,
        `एक पूरा उलटफेर: अब ${has}।`,
        `सब कुछ बदलता है: अब ${has}।`,
      ];
    },
  };
}

export function trajectoryHi(viewer: Viewer): TrajectorySentences {
  const party = (color: Color): Party => partyOf(viewer, color);
  return {
    ...changesHi(viewer),
    advantages: ['', 'थोड़ी बढ़त', 'स्पष्ट बढ़त', 'जीतने वाली स्थिति', 'अनिवार्य शह और मात'],
    mateIn: moves => (moves === 1 ? 'एक चाल में शह और मात' : `${moves} चालों में शह और मात`),
    mates: (side, moves) => {
      const ahead = party(side);
      const mate =
        moves === null
          ? 'अनिवार्य शह और मात'
          : `${moves === 1 ? 'एक चाल' : `${moves} चालों`} में शह और मात`;
      return [
        `अब ${holds(ahead, mate)}।`,
        `यह एक बढ़त से अधिक है: अब ${holds(ahead, mate)}।`,
        `खेल तय हो गया है: अब ${holds(ahead, mate)}।`,
      ];
    },
    stillBalanced: [
      'खेल संतुलित रहता है।',
      'संतुलन बना रहता है।',
      'अभी भी बराबर।',
      'अभी तक कोई आगे नहीं है।',
      'मौके बराबर रहते हैं।',
    ],
    stillAhead: ({ side, advantage }) => {
      const ahead = party(side);
      return [
        `${capitalize(ahead.possF)} अभी भी ${advantage} है।`,
        `${capitalize(ahead.possF)} अभी भी ${advantage} बनी हुई है।`,
        `कुछ नहीं बदलता: अब ${holds(ahead, advantage)}।`,
      ];
    },
    turningPoint: ['यहीं से खेल पलटा।', 'खेल का मोड़।', 'खेल यहाँ तय हो गया।', 'खेल का मुख्य क्षण।'],
  };
}
