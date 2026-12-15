import type { Color } from '#shared/chess/types.ts';
import type { Mastery } from '#page/review/practice/mastery.ts';
import type { OwnKind, PracticeModeStrings, Standing } from './practice-mode-types.ts';

// The coach's words in practice's modes, in Hindi.

const sideName = (side: Color): string => (side === 'white' ? 'सफ़ेद' : 'काले');

const STANDINGS: Readonly<Record<Standing, (side: Color) => string>> = {
  equal: () => 'फिर बराबर',
  better: side => `${sideName(side)} थोड़े बेहतर`,
  clearly: side => `${sideName(side)} साफ़ तौर पर बेहतर`,
  winning: side => `${sideName(side)} जीत रहे हैं`,
};

const OWN: Readonly<Record<OwnKind, string>> = {
  study: 'आपका अध्ययन',
  repertoire: 'आपका रिपर्ट्वार',
};

const OWN_OBL: Readonly<Record<OwnKind, string>> = {
  study: 'आपके अध्ययन',
  repertoire: 'आपके रिपर्ट्वार',
};

const MASTERIES: Readonly<Record<Mastery, string>> = {
  new: 'नया',
  learning: 'सीख रहा है',
  known: 'ज्ञात',
  mastered: 'निपुण',
};

const THEMES: Readonly<Record<string, string>> = {
  fork: 'एक फोर्क ढूँढें!',
  pin: 'यहाँ एक पिन इस्तेमाल करने के लिए है!',
  skewer: 'एक स्क्यूअर इंतज़ार कर रहा है!',
  discoveredAttack: 'खुले हमले के बारे में सोचें!',
  hangingPiece: 'कोई मोहरा लटका हुआ है!',
  trappedPiece: 'एक मोहरा फँसा हुआ है!',
  mateIn1: 'एक चाल में शह और मात!',
  mateIn2: 'दो चालों में शह और मात!',
  mateIn3: 'तीन चालों में शह और मात!',
  doubleCheck: 'दोहरी शह!',
  sacrifice: 'बलिदान से न डरें!',
  deflection: 'एक रक्षक को दूर खींचें!',
  attraction: 'राजा को बाहर खींचें!',
  kingsideAttack: 'राजा पर हमला करें!',
};

const gamesObl = (count: number): string => `${count} ${count === 1 ? 'खेल' : 'खेलों'}`;

export const modesHi: PracticeModeStrings = {
  deviatedTitle: '{m} आपकी चाल नहीं है',
  deviated: ['आपका रिपर्ट्वार यहाँ कुछ और खेलता है!', 'यह आपकी आम चाल नहीं है!'],
  deviatedChoice: move => `इसे वापस लें, या ${move} को अपनी चाल बनाएँ।`,
  adopt: 'इसे अपनाएँ',
  refutation: (move, reply, standing, side) => [
    `${move} के बाद, ${reply}! और ${STANDINGS[standing](side)}।`,
    `${move}, ${reply} से टकराती है: ${STANDINGS[standing](side)}।`,
  ],
  ownIntro: (kind, name) =>
    kind === 'study'
      ? [`${name}: अपनी तैयारी दिखाएँ!`, `आपका अध्ययन, ${name}। चलिए देखते हैं!`]
      : ['आपका रिपर्ट्वार, लाइन दर लाइन!', 'चलिए आपका रिपर्ट्वार खेलते हैं!'],
  ownMain: kind => [`${OWN_OBL[kind]} की मुख्य लाइन।`, `सीधे ${OWN_OBL[kind]} से!`],
  ownOther: kind => [`${OWN_OBL[kind]} की एक लाइन।`, `${OWN_OBL[kind]} की भी एक लाइन।`],
  ownOut: (kind, move) => [
    `${move}, ${OWN_OBL[kind]} में नहीं है।`,
    `${move}? ${OWN_OBL[kind]} में नहीं।`,
  ],
  ownFind: kind => [`${OWN_OBL[kind]} की चाल ढूँढें!`, `${OWN[kind]} क्या खेलता है?`],
  ownOutTitle: kind => `{m}, ${OWN_OBL[kind]} में नहीं है`,
  revealedTitle: '{m} वही चाल थी',
  habitTitle: '{m}, हमेशा की तरह',
  habit: move => [`फिर ${move}! बेहतर ढूँढें।`, `यह आपकी आदत है, ${move}: कोई और कोशिश करें!`],
  aimMissed: ['वह नहीं: बेहतर ढूँढें!', 'हम्म, यहाँ बेहतर है!'],
  gamesIntro: (times, of, move) => `आपने अपने ${gamesObl(of)} में से ${times} में यहाँ ${move} खेला।`,
  gamesFind: why =>
    why === 'repertoire'
      ? ['अपने रिपर्ट्वार की चाल खेलें!', 'आपके रिपर्ट्वार में कोई और चाल है!']
      : ['ढूँढें कि उस्ताद क्या खेलते हैं!', 'उस्ताद कुछ और खेलते हैं!'],
  gamesDone: ['आदत ठीक हो गई!', 'पहले से बेहतर!', 'वही है!'],
  nextDrill: 'अगला',
  goalMet: days => (days > 1 ? `दैनिक लक्ष्य पूरा! ${days} दिन लगातार।` : 'दैनिक लक्ष्य पूरा! कल मिलें।'),
  mastery: (name, mastery) => `${name}: ${MASTERIES[mastery]}!`,
  grew: moves => (moves === 0 ? 'साफ़! अगली बार, बुक के अंत तक।' : `साफ़! अगली बार, ${moves} चालों तक।`),
  reviewIntro: ['क्या आप यह याद रखते हैं?', 'आप यहाँ पहले आ चुके हैं!', 'यहाँ आप क्या खेलते हैं?'],
  reviewFound: ['मिल गया!', 'हाँ!', 'अभी भी तेज़!', 'याद रहा!'],
  reviewDone: 'समीक्षा पूरी!',
  reviewSummary: (clean, total) => `${total} में से ${clean} पहली कोशिश में।`,
  blitzGo: ['खेलें!', 'शुरू करें!', 'जल्दी!'],
  blitzMissed: 'सही चाल {m} थी!',
  timeUp: 'समय खत्म!',
  blitzScore: (score, played) => `${played} में से ${score} सही।`,
  blitzNone: ['कोई चाल नहीं? फिर खेलें!', 'बहुत धीमे! फिर कोशिश करें?'],
  newRecord: ['नया रिकॉर्ड!', 'आपका अब तक का सर्वश्रेष्ठ!'],
  bestWas: best => `आपका सर्वश्रेष्ठ: ${best}।`,
  playAgain: 'फिर खेलें',
  trapWatch: 'जाल सामने',
  trapWatchWords: ['उनकी चाल देखें…', 'यहीं आ रहा है…'],
  trapTitle: 'सज़ा दें!',
  trapIntro: move => [`${move}? उन्हें सज़ा दें!`, `उन्होंने ${move} खेला: सज़ा दें!`],
  trapTheme: theme => THEMES[theme] ?? null,
  trapDone: ['जाल को सज़ा मिली!', 'आपने पकड़ा!', 'उनके लिए अफ़सोस!'],
  trapsSummary: (solved, total) => `${total} में से ${solved} पहली कोशिश में सज़ा मिली।`,
  nextTrap: 'अगला जाल',
  trapsLoading: 'जाल बिछाए जा रहे हैं…',
  trapsFailed: 'Lichess थोड़ा साँस ले रहा है: कुछ मिनटों में फिर कोशिश करें।',
  noTraps: 'इस ओपनिंग के लिए कोई जाल नहीं मिला।',
  quizTitle: 'यह कौन सी ओपनिंग है?',
  quizWords: ['नाम बताएँ!', 'ओपनिंग का अंदाज़ा लगाएँ!', 'क्या आप इसे जानते हैं?'],
  quizRight: name => [`हाँ! ${name}।`, `सही, ${name}!`],
  quizWrong: name => [`नहीं, यह ${name} है।`, `थोड़ा गलत: ${name}।`],
  quizDone: 'क्विज़ पूरा!',
  quizScore: (score, total) => `${total} में से ${score} सही।`,
  finish: 'हो गया',
  next: 'अगला',
};
