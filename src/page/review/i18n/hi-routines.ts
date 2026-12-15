import { capitalize, indefinite, indefiniteObl, partyOf } from './hi-grammar.ts';
import type { FactSentences, Viewer } from './types.ts';

// The routine moves, in Hindi: a promotion, castling, a check.

type RoutineSentences = Pick<
  FactSentences,
  'castles' | 'castlesOpposite' | 'promotes' | 'checkForces' | 'counterCheck'
>;

export function routinesHi(viewer: Viewer): RoutineSentences {
  return {
    promotes: (piece, check) => {
      if (piece.role !== 'queen' && check)
        return [`अंडरप्रमोशन: ${indefinite(piece)}, और शह के साथ! एक वज़ीर ने बेहतर नहीं किया होता।`];
      if (piece.role !== 'queen')
        return [`अंडरप्रमोशन: एक वज़ीर के बजाय ${indefinite(piece)}, और ठीक ही है।`];
      return [
        `प्यादा ${indefiniteObl(piece)} में बदलता है।`,
        `प्यादा आखिरी पंक्ति तक पहुँचता है और ${indefinite(piece)} बनता है।`,
        `पदोन्नति: प्यादा ${indefiniteObl(piece)} में बदलता है।`,
      ];
    },
    castlesOpposite: [
      'विपरीत दिशा में कैसलिंग: अब यह एक दौड़ है, दोनों तरफ़ से दूसरे राजा पर हमले।',
      'विपरीत दिशाओं में राजा: प्यादों के हमले आ रहे हैं, और गति सब कुछ है।',
    ],
    castles: [
      'राजा सुरक्षित है, और हाथी खेल में शामिल होता है।',
      'कैसलिंग: राजा सुरक्षित, हाथी कार्रवाई के लिए तैयार।',
      'राजा सुरक्षित जगह जाता है, और हाथी खेल में आता है।',
      'कैसलिंग: एक सुरक्षित राजा, और एक हाथी शामिल होने के लिए तैयार।',
    ],
    checkForces: color => {
      const checked = partyOf(viewer, color);
      return [
        `शह ${checked.dative} जवाब देने के लिए मजबूर करती है।`,
        `शह! ${capitalize(checked.dative)} जवाब देना होगा।`,
        `शह: ${checked.dative} पहले जवाब देना होगा।`,
      ];
    },
    counterCheck: color => {
      const checked = partyOf(viewer, color);
      return [
        `शह का जवाब शह से: अब ${checked.dative} जवाब देना होगा।`,
        `शह के खिलाफ शह! ${capitalize(checked.dative)} अब जवाब देना होगा।`,
      ];
    },
  };
}
