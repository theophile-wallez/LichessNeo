import type { Piece } from '#shared/chess/index.ts';
import type { ConceptSentences } from './concept-types.ts';
import { capitalize, partyOf, type Party } from './hi-grammar.ts';
import type { Viewer } from './types.ts';

// The pawns' weaknesses and the pieces' activity, in Hindi.

type StructureConcepts = Pick<
  ConceptSentences,
  | 'isolatedPawn'
  | 'backwardPawn'
  | 'behindInDevelopment'
  | 'passiveRook'
  | 'fianchettoHoles'
  | 'hole'
  | 'fianchettoBishopGone'
>;

/** The verb that agrees with the party: respectful for the reader, plain for the rest. */
const agree = (party: Party, respectful: string, plain: string): string =>
  party.you ? respectful : plain;

const PIECES = ['किसी मोहरे', 'एक मोहरे', 'दो मोहरों', 'तीन मोहरों', 'चार मोहरों', 'पाँच मोहरों'];

export function structureHi(viewer: Viewer): StructureConcepts {
  const party = (color: Piece['color']) => partyOf(viewer, color);
  return {
    isolatedPawn: (side, square) => {
      const owner = party(side);
      return [
        `इससे ${owner.dative} ${square} पर एक अकेला प्यादा मिल जाता है: साथ देने के लिए उसके बगल में कोई प्यादा नहीं।`,
        `${square} का प्यादा अब अकेला है, और बाकी खेल में निशाना बन जाता है।`,
      ];
    },
    backwardPawn: square => [
      `इससे ${square} का प्यादा पीछे छूट जाता है: वह अपने पड़ोसियों तक नहीं पहुँच पाता।`,
      `${square} का प्यादा अब पीछे रह गया है, और उसके आगे का घर दूसरी तरफ़ का है।`,
    ],
    behindInDevelopment: (side, pieces) => {
      const owner = party(side);
      const count = PIECES[pieces] ?? `${pieces} मोहरों`;
      return [
        `${capitalize(owner.name)} विकास में ${count} से पीछे ${agree(owner, 'हैं', 'है')}: पहले मोहरे बाहर लाएँ।`,
        `पहले विकास: ${owner.name} ${count} से पीछे ${agree(owner, 'हैं', 'है')}।`,
      ];
    },
    fianchettoHoles: (pawn, [left, right]) => [
      `फ़िआनचेत्तो करने वाला ऊँट न हो, तो ${pawn} राजा के पास ${left} और ${right} पर छेद छोड़ता है।`,
      `${left} और ${right} पर छेद: उन्हें ढकने वाला कोई ऊँट नहीं बचा।`,
    ],
    fianchettoBishopGone: (side, [left, right]) => [
      `${capitalize(party(side).possM)} फ़िआनचेत्तो ऊँट चला गया: ${left} और ${right} राजा के आसपास छेद बन जाते हैं।`,
      `फ़िआनचेत्तो ऊँट न होने पर राजा के पास ${left} और ${right} पर छेद हैं।`,
    ],
    hole: square => [
      `इससे ${square} पर एक छेद बन जाता है: वहाँ घोड़ा बैठ सकता है, और उसे भगाने वाला कोई प्यादा नहीं।`,
      `${square} एक छेद बन जाता है: कोई प्यादा उसे फिर कभी नहीं बचा सकता।`,
    ],
    passiveRook: square => [
      `हाथी निष्क्रिय हो जाता है: वह अब बस ${square} के प्यादे की रक्षा करता है।`,
      `एक निष्क्रिय हाथी, ${square} के प्यादे से बँधा हुआ: हाथी हमला करने के लिए होते हैं।`,
    ],
  };
}
