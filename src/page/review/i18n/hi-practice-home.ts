import type { Color } from '#shared/chess/types.ts';
import type { PracticeHomeStrings } from './practice-mode-types.ts';

// The practice page's home and its own pages, in Hindi.

const plural = (count: number, word: string): string => `${count} ${word}`;

const sideName = (side: Color): string => (side === 'white' ? 'सफ़ेद' : 'काले');

export const homeHi: PracticeHomeStrings = {
  streakDays: days => plural(days, 'दिन'),
  streakTip: 'दैनिक लक्ष्य पूरा हुए लगातार दिन',
  today: (moves, goal) => `${Math.min(moves, goal)}/${goal}`,
  todayTip: 'आज अभ्यास की गई चालें, दैनिक लक्ष्य में से',
  known: positions => String(positions),
  knownTip: 'ज्ञात स्थितियाँ',
  modes: {
    review: 'दैनिक समीक्षा',
    reviewDue: count => `${count} ${count === 1 ? 'स्थिति' : 'स्थितियाँ'} बकाया`,
    reviewNone: 'सब हो गया',
    traps: 'जाल',
    trapsSub: 'गलतियों को सज़ा दें',
    blitz: 'तेज़ दौड़',
    blitzSub: best => (best > 0 ? `1 मिनट · सर्वश्रेष्ठ ${best}` : '1 मिनट, शुरू करें!'),
    quiz: 'नाम बताएँ',
    quizSub: best => (best > 0 ? `ओपनिंग का अंदाज़ा · सर्वश्रेष्ठ ${best}` : 'ओपनिंग का अंदाज़ा लगाएँ'),
    games: 'मेरे खेल',
    gamesSub: 'अपनी आदतें ठीक करें',
    repertoire: 'मेरा रिपर्ट्वार',
    repertoireSub: positions =>
      positions > 0
        ? `${positions} ${positions === 1 ? 'स्थिति' : 'स्थितियाँ'}`
        : 'आपकी लाइनें, आपके अध्ययन',
  },
  dueTitle: 'समीक्षा का समय',
  dueWords: count =>
    count === 1 ? 'एक स्थिति को आज देखने की ज़रूरत है!' : `${count} स्थितियों को आज देखने की ज़रूरत है!`,
  favorites: 'आपके पसंदीदा',
  masteries: { new: 'नया', learning: 'सीख रहा है', known: 'ज्ञात', mastered: 'निपुण' },
  masteryTip: (found, positions) =>
    `${found}% पहली कोशिश में मिले, ${positions} ${positions === 1 ? 'स्थिति' : 'स्थितियों'} में से`,
  yourPlan: 'आपकी योजना',
  theirPlan: 'उनकी योजना',
  trapsTitle: 'जाल',
  trapsWhy: 'एक ओपनिंग चुनें: उसके असली खेलों की गलतियाँ सज़ा देने के लिए आपकी हैं।',
  gamesTitle: 'मेरे खेल',
  gamesWhy: 'आपके पिछले खेलों की जाँच, उन चालों के लिए जिनमें आप बार-बार गलती करते हैं।',
  gamesLoading: 'आपके खेल पढ़े जा रहे हैं…',
  gamesFailed: 'आपके खेल लोड नहीं हुए: बाद में फिर कोशिश करें।',
  gamesNone: 'आपके आखिरी खेलों में ठीक करने के लिए कोई आदत नहीं। बढ़िया!',
  drillCard: (times, games) => `${games} ${games === 1 ? 'खेल' : 'खेलों'} में से ${times} में`,
  drillWhy: { repertoire: 'आपके रिपर्ट्वार की चाल नहीं', book: 'उस्ताद बेहतर खेलते हैं' },
  drillsStart: 'सभी ठीक करें',
  repertoireTitle: 'मेरा रिपर्ट्वार',
  tabs: { mine: 'मेरी लाइनें', studies: 'मेरे अध्ययन' },
  treeWhy: 'जैसे आप खेलते हैं, आपकी लाइनें। अपने पसंदीदा को स्टार करें!',
  treeEmpty: 'कुछ लाइनें अभ्यास करें: जो स्थितियाँ आपको मिलेंगी वे यहाँ दिखेंगी।',
  practiceLine: 'यह लाइन अभ्यास करें',
  star: 'स्टार',
  unstar: 'अनस्टार',
  prune: 'हटाएँ',
  pruneConfirm: 'यह लाइन और इसके बाद सब कुछ हटाएँ?',
  studiesWhy: 'अपने एक अध्ययन पर अभ्यास करें: उसकी चालें वही हैं जिन्हें ढूँढना है।',
  studiesLoading: 'आपके अध्ययन पढ़े जा रहे हैं…',
  studiesFailed: 'आपके अध्ययन लोड नहीं हुए।',
  studiesNone: 'अभी तक आपका कोई अध्ययन नहीं।',
  chapters: count => plural(count, 'अध्याय'),
  chapterSide: side => `${sideName(side)} के रूप में`,
  noChapter: 'अभ्यास करने के लिए कोई अध्याय नहीं: वे किसी अलग स्थिति से शुरू होते हैं, या उनमें कोई चाल नहीं है।',
  movesLabel: 'आपकी चालें',
  moves: { mine: 'मेरा रिपर्ट्वार', any: 'कोई भी अच्छी चाल' },
  levelLabel: 'प्रतिद्वंद्वी',
  levels: { all: 'सभी', mine: 'मेरा स्तर' },
  levelMine: rating => `मेरा स्तर (${rating})`,
  goalLabel: 'दैनिक लक्ष्य',
  goal: moves => `${moves} चालें`,
  autoLength: 'बढ़ता है',
  autoSum: 'बढ़ती लाइनें',
  home: 'वापस',
};
