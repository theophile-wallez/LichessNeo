import type { Piece } from '#shared/chess/index.ts';
import type { ConceptSentences } from './concept-types.ts';

import { capitalize, definite, definiteObl, partyOf, type Party } from './hi-grammar.ts';
import { attackHi } from './hi-attack.ts';
import { sacrificesHi } from './hi-sacrifices.ts';
import { habitsHi } from './hi-habits.ts';
import { structureHi } from './hi-structure.ts';
import type { Viewer } from './types.ts';

type KingConcepts = Pick<
  ConceptSentences,
  'losesCastling' | 'blocksCheck' | 'loosensKing' | 'knightOnRim'
>;

// The chess ideas behind a move, in Hindi.

/** The verb that agrees with the party: respectful for the reader, plain for the rest. */
const agree = (party: Party, respectful: string, plain: string): string =>
  party.you ? respectful : plain;

// The king's: castling lost, a check blocked, its cover pushed; a knight on the rim.
function kingConceptsHi(viewer: Viewer): KingConcepts {
  const party = (color: Piece['color']) => partyOf(viewer, color);
  const The = (piece: Piece): string => capitalize(definite(viewer, piece));
  return {
    losesCastling: (side, line) => {
      const loser = party(side);
      const king = definiteObl(viewer, { role: 'king', color: side });
      return [
        `${capitalize(king)} को बाहर खींच लिया गया: ${line} के बाद, ${loser.name} अब कैसलिंग नहीं कर ${agree(loser, 'सकते', 'सकता')}।`,
        `${capitalize(loser.ergative)} कैसलिंग का अधिकार खो दिया: ${line}।`,
        `अब कैसलिंग का कोई सवाल नहीं: ${line}।`,
      ];
    },
    blocksCheck: piece => [
      `${The(piece)} शह रोकने के लिए बीच में आता है।`,
      `${The(piece)} शह रोकता है।`,
      `${The(piece)} शह के रास्ते में खड़ा है।`,
    ],
    loosensKing: ['इससे राजा के सामने के प्यादे ढीले पड़ जाते हैं।', 'राजा की प्यादा-सुरक्षा कमज़ोर पड़ जाती है।'],
    knightOnRim: square => [
      `किनारे का घोड़ा बेकार होता है: ${square} पर वह ज्यादा कुछ नहीं कर पाता।`,
      `किनारे पर, ${square} पर, घोड़ा कम घरों को नियंत्रित करता है।`,
    ],
  };
}

export function conceptsHi(viewer: Viewer): ConceptSentences {
  const party = (color: Piece['color']) => partyOf(viewer, color);
  return {
    ...kingConceptsHi(viewer),
    ...structureHi(viewer),
    ...habitsHi(viewer),
    ...attackHi(viewer),
    ...sacrificesHi(viewer),
    winsBishopPair: side => {
      const owner = party(side);
      return [
        `${owner.dative} दो ऊँटों की जोड़ी मिल जाती है।`,
        `दो ऊँट एक के ख़िलाफ़: दो ऊँटों की जोड़ी ${owner.possObl} पास है।`,
      ];
    },
    givesBishopPair: side => {
      const owner = party(side);
      return [
        `इससे ${owner.dative} दो ऊँटों की जोड़ी मिल जाती है।`,
        `${capitalize(owner.ergative)} दोनों ऊँट रख लिए: दो ऊँटों की जोड़ी।`,
      ];
    },
    badBishopOff: [
      'एक खराब ऊँट चला जाता है, अपने ही प्यादों से घिरा हुआ।',
      'एक खराब ऊँट का बदलाव: उसके अपने प्यादे रास्ते में थे।',
    ],
    makesBadBishop: [
      'इससे ऊँट घिर जाता है: उसके अपने प्यादे अब उसके ही रंग के घरों पर हैं।',
      'प्यादे अपने ही ऊँट को बंद कर देते हैं।',
    ],
    oppositeBishops: ahead =>
      ahead
        ? [
            'अब विपरीत रंगों के ऊँट: जीतना मुश्किल हो जाता है।',
            'सावधान: विपरीत रंगों के ऊँटों के साथ, एक अतिरिक्त प्यादा काफ़ी नहीं हो सकता।',
          ]
        : ['विपरीत रंगों के ऊँट: ड्रॉ नज़दीक आ जाता है।', 'विपरीत रंगों के ऊँट: ऐसा एंडगेम जो अक्सर ड्रॉ होता है।'],
    doubledPawns: (side, reply, file) => {
      const owner = party(side);
      return [
        `${reply} के बाद, ${file} फ़ाइल पर ${owner.possObl} प्यादे दोहरे हो जाते हैं।`,
        `${reply} से ${owner.possObl} पास दोहरे ${file} प्यादे रह जाते हैं।`,
      ];
    },
  };
}
