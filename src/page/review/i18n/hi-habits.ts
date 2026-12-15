import type { ConceptSentences } from './concept-types.ts';
import { capitalize, definite } from './hi-grammar.ts';
import type { Viewer } from './types.ts';

// The bad habits, in Hindi: the queen out early or grabbing a pawn, a piece
// moved twice, the king walked out, a trade when behind in material.

type HabitConcepts = Pick<
  ConceptSentences,
  'earlyQueen' | 'queenTooEarly' | 'kingWalk' | 'tradesWhenBehind' | 'pawnGrab' | 'pieceTwice'
>;

export function habitsHi(viewer: Viewer): HabitConcepts {
  return {
    earlyQueen: reply => [
      `इतनी जल्दी बाहर आने पर वज़ीर का पीछा किया जाता है: ${reply} टेम्पो के साथ आता है।`,
      `वज़ीर बहुत जल्दी बाहर आया: ${reply} उस पर हमला करता है, और दूसरी तरफ़ मुफ़्त में विकास करती है।`,
    ],
    queenTooEarly: [
      'वज़ीर बहुत जल्दी बाहर है: बाकी मोहरे घर पर रहेंगे जबकि यह एक निशाना बनेगा।',
      'पहले वज़ीर, बाद में मोहरे? उल्टा है: घोड़े और ऊँट पहले बाहर आते हैं।',
    ],
    tradesWhenBehind: [
      'सामग्री में पीछे होने पर मोहरे बदलना केवल दूसरी तरफ़ की मदद करता है।',
      'पीछे होने पर बदलाव: हर मोहरा उतरने के साथ अतिरिक्त सामग्री ज़्यादा मायने रखती है।',
    ],
    kingWalk: castling =>
      castling
        ? [
            'राजा चलता है और कैसलिंग का अधिकार छोड़ देता है: वह अब बीच में फँसा हुआ है।',
            'अब कोई कैसलिंग नहीं: राजा को सुरक्षित जगह खोजने में मुश्किल होगी।',
          ]
        : [
            'राजा बाहर कदम रखता है जबकि दोनों वज़ीर अभी भी बोर्ड पर हैं: वह एक निशाना बन सकता है।',
            'मिडलगेम में राजा की सैर: राजा को अभी प्यादों के पीछे रहना चाहिए।',
          ],
    pawnGrab: square => [
      `वज़ीर ${square} पर प्यादे के शिकार के लिए जाता है: इससे समय बर्बाद होता है, और वह खेल से बहुत दूर जा पहुँचता है।`,
      `${square} पर एक प्यादा पकड़ने के चक्कर में वज़ीर लड़ाई से भटक जाता है, और दूसरी तरफ़ टेम्पो के साथ विकास करती है।`,
    ],
    pieceTwice: piece => [
      `${capitalize(definite(viewer, piece))} दूसरी बार चलता है जबकि बाकी मोहरे घर पर रहते हैं: यह समय की हानि है।`,
      'इतनी जल्दी एक ही मोहरा दो बार: पहले दूसरों को बाहर आना चाहिए।',
    ],
  };
}
