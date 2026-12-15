import type { MoveClass } from '#page/review/classes/classes.ts';
import type { GameOverTexts } from './texts.ts';

// The game over's words in Hindi, for the review's game-over card.

type Forms = readonly [one: string, many: string];

const HI_COUNTS: Readonly<Record<MoveClass, Forms>> = {
  brilliant: ['शानदार चाल', 'शानदार चालें'],
  great: ['बेहतरीन चाल', 'बेहतरीन चालें'],
  book: ['किताबी चाल', 'किताबी चालें'],
  best: ['सर्वश्रेष्ठ चाल', 'सर्वश्रेष्ठ चालें'],
  excellent: ['उत्कृष्ट चाल', 'उत्कृष्ट चालें'],
  good: ['अच्छी चाल', 'अच्छी चालें'],
  inaccuracy: ['अशुद्धि', 'अशुद्धियाँ'],
  mistake: ['गलती', 'गलतियाँ'],
  miss: ['चूक', 'चूकें'],
  blunder: ['बड़ी गलती', 'बड़ी गलतियाँ'],
};

export const hi: GameOverTexts = {
  title: (result, opponent) =>
    ({ win: `आपने ${opponent} को हराया!`, loss: 'आप हार गए', draw: 'ड्रॉ' })[result],
  watchedTitle: winner => (winner === null ? 'ड्रॉ' : `${winner === 'white' ? 'सफ़ेद' : 'काला'} जीता`),
  results: { win: 'विजय', loss: 'हार', draw: 'ड्रॉ' },
  accuracy: 'सटीकता',
  reasons: {
    mate: 'शह और मात से',
    resign: 'हार मानने से',
    time: 'समय समाप्त होने से',
    left: 'खेल छोड़ने से',
    stalemate: 'स्टेलमेट से',
    draw: '',
    other: '',
  },
  winner: 'विजेता',
  kingLabels: {
    mate: 'शह और मात',
    resign: 'हार मानी',
    time: 'समय समाप्त',
    left: 'खेल छोड़ा',
    stalemate: 'स्टेलमेट',
    draw: 'ड्रॉ',
    other: 'हार',
  },
  drawLabel: 'ड्रॉ',
  analysing: 'एक क्षण, आपकी समीक्षा तैयार हो रही है…',
  verdict: (result, accuracy) => {
    const opening = { win: 'शानदार खेल!', loss: 'इस बार नहीं!', draw: 'करीबी खेल!' };
    if (accuracy === null) return `${opening[result]} आइए खेल को एक साथ देखें।`;
    const close = result === 'loss' ? ' आइए देखें खेल कहाँ पलटा।' : '';
    return `${opening[result]} आपने ${accuracy} सटीकता के साथ खेला।${close}`;
  },
  failed: 'मैं यहाँ खेल का विश्लेषण नहीं कर सका: समीक्षा आपको सब कुछ दिखाएगी।',
  anonymous: 'गुमनाम',
  fold: { hide: 'कोच छिपाएँ', show: 'कोच दिखाएँ' },
  countLabel: (moveClass, count) => HI_COUNTS[moveClass][count === 1 ? 0 : 1],
};
