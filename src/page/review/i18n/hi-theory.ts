import type { TheorySentences } from './theory-types.ts';

const either = new Intl.ListFormat('hi', { type: 'disjunction' });
const percent = new Intl.NumberFormat('hi', { style: 'percent', maximumFractionDigits: 0 });

export const theoryHi: TheorySentences = {
  study: null,
  next: moves => [`सिद्धांत ${either.format(moves)} के साथ आगे बढ़ता है।`],
  left: moves => [
    `यह थ्योरी से बाहर की चाल है, जहाँ आमतौर पर ${either.format(moves)} खेला जाता है।`,
    `सिद्धांत से बाहर: यहाँ सामान्य चाल ${either.format(moves)} है।`,
  ],
  punish: moves => [
    `सज़ा: ${either.format(moves)}।`,
    `इसका जवाब ${either.format(moves)} से दिया जाता है।`,
  ],
  common: (share, rated) =>
    rated
      ? [
          `एक क्लासिक गलती: इस स्तर के ${percent.format(share)} खिलाड़ी यहाँ इसे खेलते हैं।`,
          `आप अकेले नहीं हैं: इस रेटिंग के ${percent.format(share)} खिलाड़ी यहाँ इसी तरह गलत होते हैं।`,
        ]
      : [`एक क्लासिक गलती: Lichess के ${percent.format(share)} खिलाड़ी यहाँ इसे खेलते हैं।`],
};
