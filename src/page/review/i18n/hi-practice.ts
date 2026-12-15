import type { Color } from '#shared/chess/types.ts';
import type { BookCount, BookError, BookSource, PracticeStrings } from './practice-types.ts';
import type { Ways } from './types.ts';
import { modesHi } from './hi-practice-modes.ts';
import { homeHi } from './hi-practice-home.ts';
import { HI_IDEAS } from './hi-ideas.ts';

// The coach's words while practicing an opening against the explorer's games.

const PERCENT = new Intl.NumberFormat('hi', { style: 'percent' });
const FINE_PERCENT = new Intl.NumberFormat('hi', { style: 'percent', maximumFractionDigits: 1 });

/** "45%", और "0.4%" एक दुर्लभ चाल के लिए, जो कभी नहीं खेली गई लगेगी। */
const percent = (share: number): string => (share < 0.01 ? FINE_PERCENT : PERCENT).format(share);

/** इससे कम खेल, और हिस्सेदारी गिनती के रूप में पढ़ी जाती है: "3 में से 2 खेल", न कि "67%"। */
const FEW = 10;

/** "45%", या एक स्थिति तक पहुँचे कम खेलों के लिए "3 में से 2 खेल"। */
const amount = ({ games: played, of }: BookCount): string =>
  of < FEW ? `${of} में से ${played} खेल` : percent(played / of);

const sideName = (side: Color): string => (side === 'white' ? 'सफ़ेद' : 'काले');

/** "आपके खेल", "डॉएनिक्टर्सटाइन के खेल", उस्तादों के, Lichess खिलाड़ियों के। */
function gamesOf(source: BookSource): string {
  if (source.db !== 'player') return source.db === 'masters' ? 'उस्तादों के खेल' : 'Lichess के खेल';
  return source.you ? 'आपके खेल' : `${source.player} के खेल`;
}

/** "आपके 3 में से 2 खेल", "एकमात्र उस्ताद का खेल": कम खेल, गिने हुए। */
function counted(source: BookSource, { games: played, of }: BookCount): string {
  if (source.db === 'player') {
    if (of === 1) return source.you ? 'एकमात्र आपका खेल' : `एकमात्र ${source.player} का खेल`;
    const whose = source.you ? 'आपके' : `${source.player} के`;
    return `${whose} ${of} खेलों में से ${played}`;
  }
  const kind = source.db === 'masters' ? 'उस्ताद' : 'Lichess';
  return of === 1 ? `एकमात्र ${kind} खेल` : `${kind} के ${of} खेलों में से ${played}`;
}

/** "उस्तादों की तरह", "अपनी चालों के साथ": कोच किन चालों के साथ जवाब देता है। */
function likeWho(source: BookSource): string {
  if (source.db !== 'player')
    return source.db === 'masters' ? 'उस्तादों की तरह' : 'Lichess खिलाड़ियों की तरह';
  return source.you ? 'अपनी चालों के साथ' : `${source.player} की चालों के साथ`;
}

/** एक चाल जिसे बुक का कोई खेल नहीं खेलता। */
function nobodyPlays(source: BookSource, move: string): Ways {
  if (source.db === 'player')
    return source.you
      ? [`आपने यहाँ कभी ${move} नहीं खेला।`, `${move}? आपकी चालों में से नहीं।`]
      : [`${source.player} यहाँ कभी ${move} नहीं खेलते।`];
  return source.db === 'masters'
    ? [`कोई उस्ताद यहाँ ${move} नहीं खेलता।`, `${move}? उस्ताद वहाँ कभी नहीं जाते।`]
    : [`Lichess पर कोई भी यहाँ ${move} नहीं खेलता।`, `${move}? Lichess खिलाड़ी इसे आज़माते नहीं।`];
}

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

const ERRORS: Readonly<Record<BookError, string>> = {
  mistake: 'एक गलती',
  miss: 'एक चूका हुआ मौका',
  blunder: 'एक बड़ी गलती',
};

export const practiceHi: PracticeStrings = {
  start: 'ओपनिंग अभ्यास करें',
  side: side => `आप ${sideName(side)} खेलते हैं`,
  intro: source => [
    `मुझे अपनी ओपनिंग दिखाएँ! मैं ${likeWho(source)} जवाब दूँगा।`,
    `चलिए शुरू करें! मैं ${likeWho(source)} खेलूँगा।`,
    `आपकी ओपनिंग, मेरी बुक: मैं ${likeWho(source)} जवाब देता हूँ।`,
  ],
  switchSide: side => `${sideName(side)} खेलें`,
  yourMove: ['आपकी चाल!', 'अब आपकी बारी!', 'चाल चलें!', 'आगे क्या?'],
  kinds: {
    main: '{m} मुख्य चाल है',
    popular: '{m} एक लोकप्रिय विकल्प है',
    sideline: '{m} एक साइडलाइन है',
    rare: '{m} एक दुर्लभ चाल है',
  },
  share: (source, count) =>
    count.of < FEW
      ? [`${counted(source, count)} में देखा गया।`]
      : [
          `${gamesOf(source)} में से ${amount(count)} इस तरह जाते हैं।`,
          `${gamesOf(source)} में ${amount(count)} खेले गए।`,
        ],
  mainIs: (move, count) => [
    `अधिकांश ${move} खेलते हैं (${amount(count)})।`,
    `पसंदीदा ${move} है (${amount(count)})।`,
  ],
  doubts: error => `सावधान: इंजन इसे ${ERRORS[error]} कहता है।`,
  answers: (side, move) => [
    `${sideName(side)} ${move} जवाब देते हैं।`,
    `${sideName(side)} ${move} चलते हैं।`,
    `${move} आ रहा है!`,
  ],
  punish: error => [`यह ${ERRORS[error]} है: सज़ा दें!`, `${capitalize(ERRORS[error])}! उन्हें सज़ा दें।`],
  outTitle: '{m} बुक से बाहर जाती है',
  refused: ['नहीं, वह नहीं!', 'हम्म, वह नहीं!', 'मेरी बुक में नहीं!', 'रुकें, कोई और कोशिश करें!'],
  dubiousTitle: '{m} बढ़त छोड़ती है',
  refusedDubious: ['हम्म, इंजन भौंहें चढ़ाता है!', 'रुकें, यहाँ बेहतर है!', 'जोखिम भरा!'],
  tryAgain: ['फिर कोशिश करें', 'एक और मौका', 'एक और नज़र डालें'],
  missedOut: (source, move) => nobodyPlays(source, move),
  missedDubious: move => [`${move} खेला जाता है, लेकिन यह बढ़त छोड़ती है।`, `${move}? इंजन के पास बेहतर है।`],
  missedRare: (_source, move, count) => [
    `${move} एक दुर्लभ चाल है (${amount(count)})।`,
    `${move}? मुश्किल से कोई इसे खेलता है (${amount(count)})।`,
  ],
  findBook: source => {
    if (source.db === 'player')
      return [source.you ? 'अपनी आम चाल ढूँढें!' : `${source.player} की चाल ढूँढें!`];
    const who = source.db === 'masters' ? 'उस्ताद' : 'Lichess खिलाड़ी';
    return [`ढूँढें कि ${who} क्या खेलते हैं!`, `यहाँ ${who} क्या खेलेंगे?`, `${who} की तरह सोचें!`];
  },
  stuck: ['फँसे हैं? एक संकेत लें!', 'एक संकेत मदद कर सकता है!', 'थोड़ी मदद चाहिए? संकेत माँगें।'],
  revealedTitle: '{m} बुक की चाल है',
  endTitle: ['बुक का अंत', 'थ्योरी से बाहर'],
  doneTitle: ['लाइन पूरी!', 'लाइन संपन्न!', 'सब हो गया!'],
  lineDone: ['ठीक किया!', 'अच्छा खेला!', 'स्मूथ!', 'एक प्रो की तरह!'],
  streak: moves => `${moves} बुक चालें लगातार`,
  bestStreak: moves => [`सर्वश्रेष्ठ स्ट्रीक: ${moves} लगातार!`, `${moves} लगातार: शानदार!`],
  review: count => `समीक्षा (${count})`,
  end: ['बुक का अंत आ गया!', 'अब और थ्योरी नहीं: अब आप अकेले हैं!', 'बुक यहीं रुकती है!'],
  tally: (inBook, main) => {
    const moves = `${inBook} बुक चालें`;
    if (main === inBook) return inBook === 1 ? 'मुख्य चाल। बढ़िया!' : `${moves}, सभी मुख्य।`;
    if (main === 0) return `${moves}, अनछुए रास्ते से।`;
    return `${moves}, उनमें से ${main} मुख्य।`;
  },
  missesTally: misses =>
    misses === 1
      ? ['एक चाल वापस ली।', 'बस एक फिसलन।']
      : [`${misses} चालें वापस लीं।`, `${misses} फिसलनें रास्ते में।`],
  takeBack: 'वापस लें',
  again: 'शुरू करें',
  reveal: 'समाधान',
  computer: 'कंप्यूटर के खिलाफ',
  failed: 'ओपनिंग एक्सप्लोरर जवाब नहीं दे रहा।',
  modes: modesHi,
  ideas: HI_IDEAS,
  page: {
    home: homeHi,
    title: 'ओपनिंग प्रशिक्षण',
    back: 'दूसरी ओपनिंग',
    pick: 'एक ओपनिंग चुनें',
    pickWhy: 'एक लाइन चुनें या कुछ चालें खेलें, फिर शुरू करें। मैं बुक से जवाब दूँगा!',
    youPlay: 'आप खेलते हैं',
    sides: { white: 'सफ़ेद', black: 'काले' },
    bookLabel: 'चालों का स्रोत',
    books: { masters: 'उस्ताद', lichess: 'Lichess', player: 'मेरे खेल' },
    linesLabel: 'लाइनें',
    lines: { main: 'मुख्य लाइनें', all: 'सभी लाइनें' },
    lengthLabel: 'लाइन की लंबाई',
    length: moves => (moves === 0 ? 'सभी' : String(moves)),
    movesSum: moves => (moves === 0 ? 'हर चाल' : `${moves} चालें`),
    toReview: count => `समीक्षा के लिए (${count})`,
    firstMove: 'आपकी पहली चाल',
    syncLabel: 'प्रगति',
    syncOn: 'इसे मेरे Lichess अध्ययनों में सहेजें',
    synced: 'आपके अध्ययनों में सहेजा गया',
    syncing: 'सहेजा जा रहा है…',
    syncFailed: 'सहेजा नहीं गया: फिर कोशिश करें',
    syncOpen: 'अध्ययन खोलें',
    syncStop: 'रोकें',
    syncSum: 'सहेजा गया',
    record: (found, positions) => `${positions} में से ${found}% पहली कोशिश में मिले`,
    fromHere: 'यहाँ से',
    search: 'एक ओपनिंग खोजें',
    popular: side => `${sideName(side)} के लिए लोकप्रिय ओपनिंग`,
    found: 'ओपनिंग मिलीं',
    noResult: 'उस नाम की कोई ओपनिंग नहीं।',
    searchFailed: 'खोज जवाब नहीं दे रही।',
    share: percent,
    line: 'आपकी लाइन',
    kindNames: {
      main: 'मुख्य चाल',
      popular: 'लोकप्रिय',
      sideline: 'साइडलाइन',
      rare: 'दुर्लभ',
      out: 'बुक से बाहर',
    },
    signedOut: 'पहले Lichess में साइन इन करें: इसका ओपनिंग एक्सप्लोरर सदस्यों के लिए है।',
  },
};
