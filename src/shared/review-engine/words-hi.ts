import type { EngineWords } from './words.ts';

// The engine's settings in Hindi, for the review's popover.

export const HINDI: EngineWords = {
  locale: 'hi',
  title: 'समीक्षा विश्लेषण',
  group: 'समीक्षा इंजन',
  tiers: {
    fast: 'तेज़',
    standard: 'मानक',
    deep: 'गहरा',
    max: 'अधिकतम',
    custom: 'कस्टम',
  },
  depth: 'गहराई',
  reset: 'डिफ़ॉल्ट',
  resetAll: 'डिफ़ॉल्ट सेटिंग्स',
  forThisGame: 'इस खेल के लिए',
  forAGame: '40 चालों का एक खेल',
  hint: 'जितना गहरा, उतना सटीक, और उतना ही लंबा',
  byDefault: 'डिफ़ॉल्ट',
  engineNames: { light: 'लाइट इंजन', full: 'पूरा इंजन' },
  engine: 'इंजन',
  engineBody: 'Lichess का Stockfish 19, दोनों में से किसी भी नेटवर्क के साथ।',
  kinds: { light: 'लाइट', full: 'पूरा' },
  kindNames: { light: 'Stockfish 19 · 1 MB', full: 'Stockfish 19 · 94 MB' },
  kindNotes: {
    light: 'तेज़, वही जो Lichess का विश्लेषण चलाता है। निर्णय उसी पर आधारित हैं।',
    full: 'उसी गहराई पर अधिक सटीक, 1.3 से 1.8 गुना धीमा। एक बार डाउनलोड होता है।',
  },
  speed: 'गति',
  accuracy: 'सटीकता',
  memory: 'मेमोरी',
  cores: 'कोर',
  coresBody: 'प्रत्येक एक समय में एक पोज़िशन खोजता है। एक पेज के लिए बचा रहता है।',
  coresWarning: 'सुझाव से आगे, विश्लेषण के दौरान पेज धीमा हो सकता है।',
  advanced: 'उन्नत',
  threads: 'प्रति इंजन थ्रेड',
  threadsWhy:
    'इसे 1 पर रखना सबसे अच्छा है। यहाँ अधिक थ्रेड इसे तेज़ नहीं करते, बल्कि अधिक व्यापक खोज करते हैं: 4 के साथ प्रति पोज़िशन 0.87 s बनाम 1 के साथ 0.61 s। और एक ही खेल को हर बार अलग निर्णय मिल सकते हैं।',
  hash: 'खोज मेमोरी (हैश)',
  hashWhy:
    'यहाँ लगभग कोई फ़र्क नहीं पड़ता: प्रत्येक पोज़िशन ताज़ा मेमोरी से शुरू होती है, इसलिए एक ही खेल को हमेशा समान निर्णय मिलते हैं। 16 MB से ऊपर, यह बस अधिक RAM का उपयोग करता है।',
  cap: 'प्रति पोज़िशन समय सीमा',
  capNone: 'कोई नहीं',
  upToDate: 'इस खेल का विश्लेषण पहले ही इन सेटिंग्स के साथ किया जा चुका है।',
  keptDeeper: 'पहले से किया गया अधिक गहरा विश्लेषण सुरक्षित रखा जाता है।',
  less: 'कम',
  more: 'अधिक',
  deeper: 'गहरा',
  shallower: 'कम गहरा',
  pastCurve: '28 से आगे, वक्र से बाहर: एक खेल में घंटों लग सकते हैं।',
  analysedAs: (depth, kind) => `गहराई ${depth} पर विश्लेषण किया गया · ${kind}`,
  layout: (engines, threads) => `${engines} इंजन × ${threads} थ्रेड`,
  suggested: (cores, of) => `सुझाव: ${of} में से ${cores}`,
  suggestion: cores => `रेखांकित: सुझाव, ${cores}`,
  device: (cores, gigabytes) =>
    `${cores} कोर · ${
      gigabytes === null ? 'अज्ञात मेमोरी' : `${gigabytes} GB${gigabytes >= 8 ? ' या अधिक' : ''}`
    }`,
  coresMoved: (cores, engine) => {
    const kind = engine === 'full' ? 'पूरे' : 'लाइट';
    const amount = engine === 'full' ? 'अधिक' : 'कम';
    return `अब ${cores} कोर पर, क्योंकि ${kind} इंजन को ${amount} मेमोरी चाहिए।`;
  },
  total: (layout, megabytes) => `कुल मिलाकर: ${layout} · लगभग ${megabytes} MB मेमोरी`,
  megabytes: value => `${value} MB`,
  reanalyse: depth => `गहराई ${depth} पर पुनः विश्लेषण करें`,
  reanalyseWith: kind => `${kind === 'पूरा' ? 'पूरे' : kind} इंजन के साथ पुनः विश्लेषण करें`,
  running: depth => `गहराई ${depth} पर विश्लेषण चल रहा है`,
  shiftTo: depth => `इसके बजाय गहराई ${depth} पर विश्लेषण करें`,
  left: (time, engines) => `${time} बाकी · ${engines} इंजन`,
  states: { engine: 'इंजन', cloud: 'क्लाउड', busy: 'विश्लेषण चल रहा है' },
};
