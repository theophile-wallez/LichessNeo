import type { Piece } from '#shared/chess/index.ts';
import type { ConceptSentences } from './concept-types.ts';
import { MATES_HI } from './hi-mates.ts';
import { capitalize, partyOf, type Party } from './hi-grammar.ts';
import type { Viewer } from './types.ts';

// The attack and its last resorts, in Hindi: a perpetual check, stalemate, a
// named mate, a pawn ending.

/** The verb that agrees with the party: respectful for the reader, plain for the rest. */
const agree = (party: Party, respectful: string, plain: string): string =>
  party.you ? respectful : plain;

type PerpetualConcepts = Pick<
  ConceptSentences,
  'perpetual' | 'checksOn' | 'noEscape' | 'repetition' | 'letsPerpetual'
>;

type AttackConcepts = PerpetualConcepts &
  Pick<ConceptSentences, 'stalemate' | 'matePattern' | 'wonPawnEnding' | 'lostPawnEnding'>;

// A perpetual check: begun, kept up, or let in, and the draw by repetition it ends in.
function perpetualHi(viewer: Viewer): PerpetualConcepts {
  const party = (color: Piece['color']) => partyOf(viewer, color);
  return {
    perpetual: () => [
      'लगातार शह: राजा शह से बच नहीं पाता, और यह ड्रॉ है।',
      'एक के बाद एक शह: यह लगातार शह है, और ड्रॉ।',
    ],
    checksOn: (side, mate) => {
      const checker = party(side);
      if (mate === null) return ['फिर शह: लगातार शह जारी है।', 'शह जारी है, और ड्रॉ बरकरार है।'];
      return [
        `${capitalize(checker.dative)} शह देना जारी रखना होगा: शह रुकते ही ${mate} मात है।`,
        `फिर शह, और यही एकमात्र रास्ता है: वरना ${mate} मात है।`,
        `एक और शह: वरना ${mate} मात है।`,
      ];
    },
    noEscape: (side, mate) => {
      const checker = party(side);
      if (mate === null)
        return [
          'शह से निकलने का कोई रास्ता नहीं: खेल पुनरावृत्ति से ड्रॉ की ओर बढ़ रहा है।',
          'राजा शह से नहीं बच सकता: पुनरावृत्ति से ड्रॉ आने वाला है।',
        ];
      return [
        `${capitalize(checker.name)} अब शह देना नहीं रोक ${agree(checker, 'सकते', 'सकता')}, वरना ${mate} मात है: खेल पुनरावृत्ति से ड्रॉ की ओर बढ़ रहा है।`,
        `लगातार शह जारी है, और जारी रहनी चाहिए: ${mate} मात होगी। पुनरावृत्ति से ड्रॉ आने वाला है।`,
        `${mate} मात होगी, इसलिए शह नहीं रुक सकती: पुनरावृत्ति से ड्रॉ आने वाला है।`,
      ];
    },
    repetition: mate =>
      mate === null
        ? ['एक ही स्थिति तीसरी बार: पुनरावृत्ति से ड्रॉ।', 'तीनगुनी पुनरावृत्ति: खेल ड्रॉ।']
        : [
            `एक ही स्थिति तीसरी बार: पुनरावृत्ति से ड्रॉ, और ${mate} मात कभी नहीं आती।`,
            `तीनगुनी पुनरावृत्ति: खेल ड्रॉ, और ${mate} मात कभी नहीं खेली जाती।`,
          ],
    letsPerpetual: (side, reply) => {
      const { dative, possF, possObl } = party(side);
      return [
        `इससे ${possF} जान बच जाती है: ${reply} से लगातार शह शुरू होती है।`,
        `${reply}, और शह कभी नहीं रुकती: ${possObl} लिए लगातार शह।`,
        `अब ${dative} ड्रॉ मिल सकता है: ${reply} से लगातार शह।`,
      ];
    },
  };
}

export function attackHi(viewer: Viewer): AttackConcepts {
  return {
    wonPawnEnding: [
      'जीते हुए प्यादा एंडगेम में: सब कुछ बदलना सबसे सीधा रास्ता है।',
      'मोहरे उतरते हैं, और प्यादा एंडगेम जीता जाता है।',
    ],
    lostPawnEnding: lost =>
      lost
        ? ['यह एक हारे हुए प्यादा एंडगेम में बदलता है।', 'इस बदलाव से बनने वाला प्यादा एंडगेम हार चुका है।']
        : [
            'इस बदलाव से बनने वाला प्यादा एंडगेम अब जीता हुआ नहीं रहा।',
            'प्यादा एंडगेम में, लेकिन जीते हुए नहीं: जीत हाथ से निकल जाती है।',
          ],
    stalemate: thrown =>
      thrown
        ? [
            'स्टेलमेट! दूसरी तरफ़ कोई चाल नहीं बची, और जीता हुआ खेल ड्रॉ पर खत्म होता है।',
            'सावधान: दूसरी तरफ़ कोई वैध चाल नहीं है, यानी स्टेलमेट, और जीत चली गई।',
          ]
        : [
            'स्टेलमेट: दूसरी तरफ़ कोई चाल नहीं बची, और खेल ड्रॉ है। क्या बचाव है!',
            'दूसरी तरफ़ कोई वैध चाल नहीं: स्टेलमेट, और हारी हुई स्थिति से ड्रॉ।',
          ],
    matePattern: pattern => [MATES_HI[pattern]],
    ...perpetualHi(viewer),
  };
}
