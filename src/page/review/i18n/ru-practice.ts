import type { Color } from '#shared/chess/types.ts';
import { capitalize, ruPlural } from './ru-grammar.ts';
import type { BookCount, BookError, BookSource, PracticeStrings } from './practice-types.ts';
import type { Ways } from './types.ts';
import { modesRu } from './ru-practice-modes.ts';
import { homeRu } from './ru-practice-home.ts';
import { RU_IDEAS } from './ru-ideas.ts';

// The coach's words while practicing an opening against the explorer's games, in Russian.

const PERCENT = new Intl.NumberFormat('ru', { style: 'percent' });
const FINE_PERCENT = new Intl.NumberFormat('ru', { style: 'percent', maximumFractionDigits: 1 });

/** "45%", и "0,4%" для редкого хода, который иначе выглядел бы как никогда не сыгранный. */
const percent = (share: number): string => (share < 0.01 ? FINE_PERCENT : PERCENT).format(share);

/** Меньше партий, чем это, и доля читается как счёт: "2 из 3 партий", а не "67%". */
const FEW = 10;

/** "45%", или "2 из 3 партий" для позиции, до которой дошло мало партий. */
const amount = ({ games: played, of }: BookCount): string =>
  of < FEW
    ? `${played} из ${of} ${ruPlural(of, 'партии', 'партий', 'партий')}`
    : percent(played / of);

const sideName = (side: Color): string => (side === 'white' ? 'Белые' : 'Чёрные');
const sideIns = (side: Color): string => (side === 'white' ? 'белыми' : 'чёрными');
const sideGen = (side: Color): string => (side === 'white' ? 'белых' : 'чёрных');

/** "твоих партий", "партий DrNykterstein", "партий мастеров", "партий Lichess". */
function gamesOfGen(source: BookSource): string {
  if (source.db !== 'player') return source.db === 'masters' ? 'партий мастеров' : 'партий Lichess';
  return source.you ? 'твоих партий' : `партий ${source.player}`;
}

/** "2 из твоих 3 партий", "единственная партия мастеров": мало партий, посчитано. */
function counted(source: BookSource, { games: played, of }: BookCount): string {
  if (source.db === 'player') {
    if (source.you)
      return of === 1
        ? 'твоя единственная партия'
        : `${played} из твоих ${of} ${ruPlural(of, 'партии', 'партий', 'партий')}`;
    return of === 1
      ? `единственная партия ${source.player}`
      : `${played} из ${of} ${ruPlural(of, 'партии', 'партий', 'партий')} ${source.player}`;
  }
  const kind = source.db === 'masters' ? 'мастеров' : 'Lichess';
  return of === 1
    ? `единственная партия ${kind}`
    : `${played} из ${of} ${ruPlural(of, 'партии', 'партий', 'партий')} ${kind}`;
}

/** "как мастера", "твоими же ходами": чьими ходами отвечает тренер. */
function likeWho(source: BookSource): string {
  if (source.db !== 'player') return source.db === 'masters' ? 'как мастера' : 'как игроки Lichess';
  return source.you ? 'твоими собственными ходами' : `ходами ${source.player}`;
}

/** Ход, который ни одна партия книги не сыграла. */
function nobodyPlays(source: BookSource, move: string): Ways {
  if (source.db === 'player')
    return source.you
      ? [`Ты никогда не играл ${move} здесь.`, `${move}? Не из твоих ходов.`]
      : [`${source.player} никогда не играет ${move} здесь.`];
  return source.db === 'masters'
    ? [`Ни один мастер не играет ${move} здесь.`, `${move}? Мастера так не играют.`]
    : [`Никто на Lichess не играет ${move} здесь.`, `${move}? Игроки Lichess так не ходят.`];
}

const ERRORS: Readonly<Record<BookError, string>> = {
  mistake: 'ошибка',
  miss: 'упущение',
  blunder: 'зевок',
};

export const practiceRu: PracticeStrings = {
  start: 'Тренировать дебюты',
  side: side => `Ты играешь ${sideIns(side)}`,
  intro: source => [
    `Покажи свой дебют! Я отвечу ${likeWho(source)}.`,
    `Поехали! Я играю ${likeWho(source)}.`,
    `Твой дебют, моя теория: отвечаю ${likeWho(source)}.`,
  ],
  switchSide: side => `Играть ${sideIns(side)}`,
  yourMove: ['Твой ход!', 'Твоя очередь!', 'Ход за тобой!', 'Что дальше?'],
  kinds: {
    main: '{m} — главный ход',
    popular: '{m} — популярный выбор',
    sideline: '{m} — побочный вариант',
    rare: '{m} — редкий ход',
  },
  share: (source, count) =>
    count.of < FEW
      ? [`Встречалось: ${counted(source, count)}.`]
      : [
          `Так продолжаются ${amount(count)} ${gamesOfGen(source)}.`,
          `Встречается в ${amount(count)} ${gamesOfGen(source)}.`,
        ],
  mainIs: (move, count) => [
    `Чаще всего играют ${move} (${amount(count)}).`,
    `Главный выбор — ${move} (${amount(count)}).`,
  ],
  doubts: error => `Осторожно: по движку это ${ERRORS[error]}.`,
  answers: (side, move) => {
    const name = sideName(side);
    return [`${name} отвечают ${move}.`, `${name} играют ${move}.`, `И вот ${move}!`];
  },
  punish: error => [
    `Это ${ERRORS[error]}: накажи!`,
    `${capitalize(ERRORS[error])}! Накажи за это.`,
  ],
  outTitle: '{m} выходит из теории',
  refused: ['Нет, не то!', 'Хм, не то!', 'Не по теории!', 'Стой, попробуй другой ход!'],
  dubiousTitle: '{m} упускает позицию',
  refusedDubious: ['Хм, движок морщится!', 'Стой, есть сильнее!', 'Рискованно!'],
  tryAgain: ['Попробовать ещё', 'Ещё раз', 'Посмотреть ещё раз'],
  missedOut: (source, move) => nobodyPlays(source, move),
  missedDubious: move => [
    `${move} встречается, но портит позицию.`,
    `${move}? Движок видит ход сильнее.`,
  ],
  missedRare: (_source, move, count) => [
    `${move} — редкий ход (${amount(count)}).`,
    `${move}? Почти никто так не играет (${amount(count)}).`,
  ],
  findBook: source => {
    if (source.db === 'player')
      return [source.you ? 'Найди свой обычный ход!' : `Найди ход ${source.player}!`];
    const who = source.db === 'masters' ? 'мастера' : 'игроки Lichess';
    return [
      `Найди ход, который играют ${who}!`,
      `Что сыграли бы ${who} здесь?`,
      `Думай как ${who}!`,
    ];
  },
  stuck: [
    'Застрял? Возьми подсказку!',
    'Подсказка может помочь!',
    'Нужна наводка? Запроси подсказку.',
  ],
  revealedTitle: '{m} — теоретический ход',
  endTitle: ['Конец теории', 'Вне теории'],
  doneTitle: ['Вариант пройден!', 'Линия завершена!', 'Всё готово!'],
  lineDone: ['Идеально!', 'Хорошо сыграно!', 'Чисто!', 'Как профи!'],
  streak: moves =>
    `${moves} ${ruPlural(moves, 'ход теории', 'хода теории', 'ходов теории')} подряд`,
  bestStreak: moves => [
    `Лучшая серия: ${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')} подряд!`,
    `${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')} подряд — ты в ударе!`,
  ],
  review: count => `Разбор (${count})`,
  end: ['Конец теории!', 'Дальше теория заканчивается: играй сам!', 'Здесь теория заканчивается!'],
  tally: (inBook, main) => {
    const moves = `${inBook} ${ruPlural(inBook, 'ход теории', 'хода теории', 'ходов теории')}`;
    if (main === inBook) return inBook === 1 ? 'Главный ход. Отлично!' : `${moves}, все главные.`;
    if (main === 0) return `${moves}, по нехоженым тропам.`;
    return `${moves}, из них ${main} ${ruPlural(main, 'главный', 'главных', 'главных')}.`;
  },
  missesTally: misses =>
    misses === 1
      ? ['Один ход взят назад.', 'Всего одна ошибка.']
      : [
          `${misses} ${ruPlural(misses, 'ход взят', 'хода взято', 'ходов взято')} назад.`,
          `${misses} ${ruPlural(misses, 'ошибка', 'ошибки', 'ошибок')} по пути.`,
        ],
  takeBack: 'Взять назад',
  again: 'Начать заново',
  reveal: 'Решение',
  computer: 'Против компьютера',
  failed: 'Обозреватель дебютов не отвечает.',
  modes: modesRu,
  ideas: RU_IDEAS,
  page: {
    home: homeRu,
    title: 'Тренировка дебютов',
    back: 'Другой дебют',
    pick: 'Выбери дебют',
    pickWhy: 'Выбери вариант или сделай несколько ходов и начинай. Я отвечу по теории!',
    youPlay: 'Ты играешь',
    sides: { white: 'Белые', black: 'Чёрные' },
    bookLabel: 'База',
    books: { masters: 'Мастера', lichess: 'Lichess', player: 'Мои партии' },
    linesLabel: 'Варианты',
    lines: { main: 'Главные линии', all: 'Все линии' },
    lengthLabel: 'Длина линии',
    length: moves => (moves === 0 ? 'Все' : String(moves)),
    movesSum: moves =>
      moves === 0 ? 'Все ходы' : `${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')}`,
    toReview: count => `На разбор (${count})`,
    firstMove: 'Твой первый ход',
    syncLabel: 'Прогресс',
    syncOn: 'Сохранить в мои студии Lichess',
    synced: 'Сохранено в твоих студиях',
    syncing: 'Сохранение…',
    syncFailed: 'Не сохранено: попробуй ещё',
    syncOpen: 'Открыть студию',
    syncStop: 'Стоп',
    syncSum: 'Сохранено',
    record: (found, positions) =>
      `${found}% с первого раза, из ${positions} ${ruPlural(positions, 'позиции', 'позиций', 'позиций')}`,
    fromHere: 'Отсюда',
    search: 'Найти дебют',
    popular: side => `Популярные дебюты за ${sideGen(side)}`,
    found: 'Найденные дебюты',
    noResult: 'Дебюта с таким названием нет.',
    searchFailed: 'Поиск не отвечает.',
    share: percent,
    line: 'Твой вариант',
    kindNames: {
      main: 'Главный ход',
      popular: 'Популярный',
      sideline: 'Побочная линия',
      rare: 'Редкий',
      out: 'Вне теории',
    },
    signedOut: 'Сначала войди в Lichess: обозреватель дебютов доступен авторизованным игрокам.',
  },
};
