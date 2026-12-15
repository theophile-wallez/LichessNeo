import { html } from '#shared/html.ts';
import type { Color } from '#shared/chess/types.ts';
import { factsHi } from './hi-comment.ts';
import { indefiniteObl, partyOf } from './hi-grammar.ts';
import { practiceHi } from './hi-practice.ts';
import { remarksHi } from './hi-remarks.ts';
import { theirRemarksHi } from './hi-their-remarks.ts';
import { theoryHi } from './hi-theory.ts';
import { trajectoryHi } from './hi-trajectory.ts';
import type { MoveClass } from '#page/review/classes/classes.ts';
import type {
  ClockStrings,
  InterfaceStrings,
  RetryStrings,
  ReviewLanguage,
  Viewer,
} from './types.ts';

const CLASS_LABELS = {
  brilliant: 'शानदार',
  great: 'बेहतरीन',
  book: 'किताबी',
  best: 'सर्वश्रेष्ठ',
  excellent: 'उत्कृष्ट',
  good: 'अच्छा',
  inaccuracy: 'अशुद्धि',
  mistake: 'गलती',
  miss: 'चूक',
  blunder: 'बड़ी गलती',
};

const CLASS_PLURALS: Readonly<Record<MoveClass, string>> = {
  brilliant: 'शानदार चालें',
  great: 'बेहतरीन चालें',
  book: 'किताबी चालें',
  best: 'सर्वश्रेष्ठ चालें',
  excellent: 'उत्कृष्ट चालें',
  good: 'अच्छी चालें',
  inaccuracy: 'अशुद्धियाँ',
  mistake: 'गलतियाँ',
  miss: 'चूकें',
  blunder: 'बड़ी गलतियाँ',
};

const INTERFACE: Omit<InterfaceStrings, 'retry' | 'practice' | 'clock' | 'playedLike'> = {
  review: 'समीक्षा',
  start: 'समीक्षा शुरू करें',
  resume: 'समीक्षा फिर से शुरू करें',
  summary: 'सारांश',
  brief: {
    opening: name => html`यह खेल <b>${name}</b> के साथ शुरू हुआ।`,
    moments: (count, turning) => {
      const found = html`मुझे <b>${count} मुख्य क्षण</b> मिले`;
      return turning ? html`${found}: खेल ${turning} पर पलटा।` : html`${found}।`;
    },
    calm: 'इस खेल में कोई बड़ी गलती नहीं: आइए इसे चाल दर चाल देखें।',
    theme: (name, count, yours) =>
      html`${yours ? 'आपकी गलतियों' : 'गलतियों'} में एक थीम बार-बार आती है: <b>${name}</b>, ${count} बार।`,
  },
  next: 'अगला',
  graphViews: { advantage: 'बढ़त', time: 'समय' },
  share: 'साझा करें और निर्यात',
  explain: 'समझाएँ',
  best: 'सर्वश्रेष्ठ',
  analysing: 'खेल का विश्लेषण…',
  moves: 'चालें',
  phasesTitle: 'चरण',
  phases: {
    opening: {
      name: 'ओपनिंग',
      how: 'मिडलगेम से पहले की चालें, किताब से बाहर, खिलाड़ी की रेटिंग पर अपेक्षित के मुकाबले।',
    },
    tactics: {
      name: 'सामरिक स्थितियाँ',
      how: 'मिडलगेम की चालें जिनमें बोर्ड पर एक रणनीति हो (एक शह, एक लटका हुआ मोहरा, सज़ा देने योग्य एक गलती), खिलाड़ी की रेटिंग पर अपेक्षित के मुकाबले।',
    },
    strategy: {
      name: 'शांत स्थितियाँ',
      how: 'मिडलगेम की बाकी चालें, खिलाड़ी की रेटिंग पर अपेक्षित के मुकाबले।',
    },
    endgame: {
      name: 'एंडगेम',
      how: 'छह या कम मोहरे बचने के बाद की चालें, राजा और प्यादे अलग, खिलाड़ी की रेटिंग पर अपेक्षित के मुकाबले।',
    },
  },
  profileTitle: 'प्रोफ़ाइल',
  profile: {
    opening: {
      name: 'ओपनिंग',
      how: 'मिडलगेम से पहले की चालों की सटीकता: जब तक मोहरे बदले या विकसित न हों, या दोनों पक्ष मिलें।',
    },
    middlegame: {
      name: 'मिडलगेम',
      how: 'मिडलगेम से एंडगेम तक की चालों की सटीकता।',
    },
    endgame: {
      name: 'एंडगेम',
      how: 'छह या कम मोहरे बचने के बाद की चालों की सटीकता, राजा और प्यादे अलग।',
    },
    tactics: {
      name: 'सामरिक',
      how: 'मिले सामरिक मौकों का हिस्सा: शानदार और बेहतरीन चालें, चूके मौकों के मुकाबले।',
    },
    defense: {
      name: 'रक्षा',
      how: 'कमज़ोर स्थिति में, 35% से कम जीतने के मौके पर खेली गई चालों की सटीकता।',
    },
    conversion: {
      name: 'रूपांतरण',
      how: 'बेहतर स्थिति में, 65% से अधिक जीतने के मौके पर खेली गई चालों की सटीकता।',
    },
  },
  accuracy: 'सटीकता',
  lichessRating: rating => `Lichess पर ${rating}`,
  anonymous: 'गुमनाम',
  back: 'वापस',
  coach: 'कोच बदलें',
  intro: 'आइए इस खेल की समीक्षा करें!',
  engineError: 'इंजन शुरू नहीं हो सका।',
  liveIntro: {
    title: 'एक चाल खेलें।',
    sub: 'मैं आपको बताऊँगा कि यह सबसे अच्छी है, एक अशुद्धि है या एक बड़ी गलती।',
  },
  thinking: [
    'मैं इस चाल को देख रहा हूँ…',
    'हम्म, मुझे सोचने दें…',
    'मुझे एक सेकंड दें…',
    'इस पर विचार कर रहा हूँ…',
    'आइए देखते हैं यह क्या करता है…',
    'एक पल, मैं जाँच रहा हूँ…',
  ],
  startPosition: 'शुरुआती स्थिति',
  more: 'सभी चालें दिखाएँ',
  less: 'कम दिखाएँ',
  bestWas: move => `सबसे अच्छी ${move} थी।`,
  cost: percent => `जीतने के मौके में −${percent}%`,
  lines: {
    best: line => `सबसे अच्छी ${line} थी।`,
    allows: (move, line) => `${move} से ${line} का मौका मिलता है।`,
    show: 'लाइन दिखाएँ',
  },
  themes: {
    fork: 'फोर्क',
    pin: 'पिन',
    skewer: 'स्क्यूअर',
    discovered: 'खुला हमला',
    doubleCheck: 'दोहरी शह',
    defender: 'रक्षक हटाना',
    trapped: 'फँसा हुआ मोहरा',
    hanging: 'लटका हुआ मोहरा',
    xray: 'एक्स-रे',
    attraction: 'आकर्षण',
    interference: 'बाधा',
    clearance: 'रास्ता खाली करना',
    mate: 'शह और मात',
    sacrifice: 'बलिदान',
  },
};

const playedLike = (viewer: Viewer, color: Color): [string, string] => [
  partyOf(viewer, color).ergative,
  'Elo के खिलाड़ी की तरह खेला',
];

const retryStrings = (viewer: Viewer): RetryStrings => ({
  button: 'फिर कोशिश करें',
  prompt: color =>
    viewer === color
      ? 'एक बेहतर चाल खोजें।'
      : `${partyOf(viewer, color).possObl} लिए एक बेहतर चाल खोजें।`,
  checking: 'आइए देखें…',
  found: move => `हाँ! ${move} वही चाल है।`,
  alsoGood: move => `${move} भी काम करती है। अच्छी खोज!`,
  wrong: move => `बिल्कुल नहीं: ${move} नहीं है। फिर कोशिश करें!`,
  same: 'यह खेल में खेली गई चाल है। कोई और चाल आज़माएँ!',
  hint: 'संकेत',
  another: 'एक और संकेत',
  hintPiece: piece => `चाल ${indefiniteObl(piece)} से है।`,
  hintSquare: square => `यह ${square} से शुरू होती है, बोर्ड पर चिह्नित।`,
  reveal: 'जवाब दिखाएँ',
  revealed: best => `चाल ${best} थी।`,
});

const clockStrings = (viewer: Viewer): ClockStrings => ({
  rushed: (color, spent, clock) =>
    `${partyOf(viewer, color).ergative} यह चाल ${spent} में खेली, जबकि घड़ी पर ${clock} बाकी थे: यहाँ थोड़ा और समय देना फ़ायदेमंद होता।`,
  timeTrouble: clock => `घड़ी पर केवल ${clock} बाकी होने पर, इसे खोजना कठिन था।`,
  paidOff: (color, spent) =>
    `${partyOf(viewer, color).ergative} इस चाल पर ${spent} बिताए, और यह इसके लायक था।`,
  seconds: seconds => `${seconds} सेकंड`,
});

/** Hindi, the coach speaking to `viewer` of their own moves. */
export const hindi = (viewer: Viewer): ReviewLanguage => ({
  ui: {
    ...INTERFACE,
    playedLike: color => playedLike(viewer, color),
    retry: retryStrings(viewer),
    practice: practiceHi,
    clock: clockStrings(viewer),
  },
  classLabels: CLASS_LABELS,
  classSentences: {
    brilliant: '{m} शानदार है!',
    great: '{m} एक बेहतरीन चाल है',
    book: '{m} एक किताबी चाल है',
    best: '{m} सर्वश्रेष्ठ है',
    excellent: '{m} उत्कृष्ट है',
    good: '{m} अच्छी है',
    inaccuracy: '{m} एक अशुद्धि है',
    mistake: '{m} एक गलती है',
    miss: '{m} एक चूक है',
    blunder: '{m} एक बड़ी गलती है',
  },
  mateSentence: '{m} शह और मात है',
  countTip: (color, moveClass, count) =>
    `${color === 'white' ? 'सफ़ेद' : 'काले'} की ${CLASS_PLURALS[moveClass]}: ${count}`,
  typography: text => text,
  openingLine: name => [`ओपनिंग: ${name}।`, `यह ${name} है।`, `खेल ${name} के अनुसार आगे बढ़ता है।`],
  theory: theoryHi,
  viewer,
  // Watching a game, the coach speaks to whoever moved.
  remarks: mover => (viewer === null || mover === viewer ? remarksHi : theirRemarksHi),
  trajectory: trajectoryHi(viewer),
  facts: factsHi(viewer),
});

/** Hindi as a watcher reads it: "सफ़ेद", "काले". */
export const hi = hindi(null);
