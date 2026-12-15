import type { Piece } from '#shared/chess/index.ts';
import type { ConceptSentences } from './concept-types.ts';
import { capitalize, definite, definiteObl } from './hi-grammar.ts';
import type { Viewer } from './types.ts';

// The sacrifices with a name, in Hindi: the Greek gift, the desperado, the
// exchange sacrifice.

type SacrificeConcepts = Pick<
  ConceptSentences,
  'greekGift' | 'letsGreekGift' | 'desperado' | 'exchangeSacrifice'
>;

export function sacrificesHi(viewer: Viewer): SacrificeConcepts {
  const the = (piece: Piece): string => definite(viewer, piece);
  return {
    greekGift: square => [
      `यूनानी उपहार! ऊँट ${square} पर लेता है और राजा का आवरण फाड़ देता है।`,
      `एक क्लासिक: ${square} पर ऊँट का बलिदान, और घोड़ा तथा वज़ीर शामिल हो जाते हैं।`,
    ],
    letsGreekGift: reply => [
      `यह यूनानी उपहार की अनुमति देता है: ${reply}, और राजा का आवरण फट जाता है।`,
      `यूनानी उपहार सामने है: ${reply}, फिर घोड़ा और वज़ीर राजा की ओर आते हैं।`,
    ],
    desperado: piece => [
      `एक डेस्परेडो: ${the(piece)} वैसे भी खो चुका था, इसलिए वह पहले कुछ ले लेता है।`,
      `${capitalize(the(piece))} महँगा सौदा करता है: जहाँ था वहीं मारा जाता, वह जो मिल सके हथिया लेता है।`,
    ],
    exchangeSacrifice: piece => [
      `क्वालिटी का बलिदान: हाथी के बदले ${the(piece)}, और स्थिति इसके लायक है।`,
      `हाथी ${definiteObl(viewer, piece)} के बदले बलिदान हो जाता है: इंजन को पसंद आने वाला क्वालिटी बलिदान।`,
    ],
  };
}
