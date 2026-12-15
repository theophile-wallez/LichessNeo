import { html } from '#shared/html.ts';
import type { Color } from '#shared/chess/types.ts';
import { factsRu } from './ru-comment.ts';
import { capitalize, conjugate, partyOf, pieceCase, pronoun, ruPlural } from './ru-grammar.ts';
import { practiceRu } from './ru-practice.ts';
import { remarksRu } from './ru-remarks.ts';
import { theirRemarksRu } from './ru-their-remarks.ts';
import { theoryRu } from './ru-theory.ts';
import { trajectoryRu } from './ru-trajectory.ts';
import type { MoveClass } from '#page/review/classes/classes.ts';
import type {
  ClockStrings,
  InterfaceStrings,
  RetryStrings,
  ReviewLanguage,
  Viewer,
} from './types.ts';

const CLASS_LABELS = {
  brilliant: 'Блестящий',
  great: 'Отличный',
  book: 'Теория',
  best: 'Лучший',
  excellent: 'Очень хороший',
  good: 'Хороший',
  inaccuracy: 'Неточность',
  mistake: 'Ошибка',
  miss: 'Упущение',
  blunder: 'Зевок',
};

const CLASS_PLURALS: Readonly<Record<MoveClass, string>> = {
  brilliant: 'Блестящие ходы',
  great: 'Отличные ходы',
  book: 'Теоретические ходы',
  best: 'Лучшие ходы',
  excellent: 'Очень хорошие ходы',
  good: 'Хорошие ходы',
  inaccuracy: 'Неточности',
  mistake: 'Ошибки',
  miss: 'Упущения',
  blunder: 'Зевки',
};

const INTERFACE: Omit<InterfaceStrings, 'retry' | 'practice' | 'clock' | 'playedLike'> = {
  review: 'Разбор',
  start: 'Начать разбор',
  resume: 'Продолжить разбор',
  summary: 'Итоги',
  brief: {
    opening: name => html`Партия началась с <b>${name}</b>.`,
    moments: (count, turning) => {
      const moment = ruPlural(count, 'ключевой момент', 'ключевых момента', 'ключевых моментов');
      const found = html`Я нашёл <b>${count} ${moment}</b>`;
      return turning ? html`${found}: партия переломилась на ${turning}.` : html`${found}.`;
    },
    calm: 'В этой партии нет грубых ошибок: пройдёмся по ней ход за ходом.',
    theme: (name, count, yours) =>
      html`Одна тема повторяется в ${yours ? 'твоих ошибках' : 'ошибках соперника'}: <b>${name}</b> (${count} ${ruPlural(count, 'раз', 'раза', 'раз')}).`,
  },
  next: 'Далее',
  graphViews: { advantage: 'Преимущество', time: 'Время' },
  share: 'Поделиться и экспортировать',
  explain: 'Объяснить',
  best: 'Лучший',
  analysing: 'Анализ партии…',
  moves: 'Ходы',
  phasesTitle: 'Фазы',
  phases: {
    opening: {
      name: 'Дебют',
      how: 'Ходы до начала миттельшпиля, вне теории, в сравнении с ожидаемой игрой на этом рейтинге.',
    },
    tactics: {
      name: 'Тактика',
      how: 'Ходы миттельшпиля с тактикой на доске (шах, висячая фигура, ошибка соперника), в сравнении с ожидаемой игрой на этом рейтинге.',
    },
    strategy: {
      name: 'Позиционная игра',
      how: 'Остальные ходы миттельшпиля, в сравнении с ожидаемой игрой на этом рейтинге.',
    },
    endgame: {
      name: 'Эндшпиль',
      how: 'Ходы, когда осталось шесть фигур или меньше (не считая королей и пешек), в сравнении с ожидаемой игрой на этом рейтинге.',
    },
  },
  profileTitle: 'Профиль',
  profile: {
    opening: {
      name: 'Дебют',
      how: 'Точность ходов до начала миттельшпиля: пока не начались размены и развитие фигур или пока лагеря не смешались.',
    },
    middlegame: {
      name: 'Миттельшпиль',
      how: 'Точность ходов от миттельшпиля до эндшпиля.',
    },
    endgame: {
      name: 'Эндшпиль',
      how: 'Точность, когда осталось шесть фигур или меньше, не считая королей и пешек.',
    },
    tactics: {
      name: 'Тактика',
      how: 'Доля реализованных тактических возможностей: блестящие и отличные ходы против упущенных шансов.',
    },
    defense: {
      name: 'Защита',
      how: 'Точность ходов в худшей позиции, при шансах на победу ниже 35%.',
    },
    conversion: {
      name: 'Реализация',
      how: 'Точность ходов в лучшей позиции, при шансах на победу выше 65%.',
    },
  },
  accuracy: 'Точность',
  lichessRating: rating => `${rating} на Lichess`,
  anonymous: 'Аноним',
  back: 'Назад',
  coach: 'Сменить тренера',
  intro: 'Разберём эту партию!',
  engineError: 'Не удалось запустить движок.',
  liveIntro: {
    title: 'Сделай ход.',
    sub: 'Я скажу, лучший это ход, неточность или зевок.',
  },
  thinking: [
    'Дай посмотрю на этот ход…',
    'Хмм, дай подумать…',
    'Секунду…',
    'Обдумываю…',
    'Посмотрим, что это даёт…',
    'Минутку, проверяю…',
  ],
  startPosition: 'Начальная позиция',
  more: 'Показать все ходы',
  less: 'Свернуть',
  bestWas: move => `Лучшим был ${move}.`,
  cost: percent => `−${percent}% шансов на победу`,
  lines: {
    best: line => `Лучшим продолжением было ${line}.`,
    allows: (move, line) => `${move} допускает ${line}.`,
    show: 'Показать вариант',
  },
  themes: {
    fork: 'Вилка',
    pin: 'Связка',
    skewer: 'Сквозной удар',
    discovered: 'Вскрытое нападение',
    doubleCheck: 'Двойной шах',
    defender: 'Устранение защитника',
    trapped: 'Фигура в ловушке',
    hanging: 'Висячая фигура',
    xray: 'Рентген',
    attraction: 'Завлечение',
    interference: 'Перекрытие',
    clearance: 'Освобождение поля',
    mate: 'Мат',
    sacrifice: 'Жертва',
  },
};

const playedLike = (viewer: Viewer, color: Color, elo: number | null): [string, string] => {
  const player = partyOf(viewer, color);
  const plays = `${capitalize(player.nom)} ${conjugate(player, 'играешь', 'играет', 'играют')}`;
  return [elo === null ? plays : `${plays} на уровне ${elo}`, 'Elo'];
};

const retryStrings = (viewer: Viewer): RetryStrings => ({
  button: 'Повторить',
  prompt: color =>
    viewer === color ? 'Найди лучший ход.' : `Найди лучший ход за ${partyOf(viewer, color).acc}.`,
  checking: 'Проверяю…',
  found: move => `Да! ${move} — верный ход.`,
  alsoGood: move => `${move} тоже подходит. Отлично найдено!`,
  wrong: move => `Не совсем: ${move} не подходит. Попробуй ещё!`,
  same: 'Этот ход был сыгран в партии. Попробуй другой!',
  hint: 'Подсказка',
  another: 'Ещё подсказка',
  hintPiece: piece => `Ходит ${pieceCase(piece, 'nom')}.`,
  hintSquare: (square, piece) =>
    `${capitalize(pronoun(piece, 'nom'))} стоит на ${square} — поле отмечено на доске.`,
  reveal: 'Показать ответ',
  revealed: best => `Правильный ход — ${best}.`,
});

const clockStrings = (viewer: Viewer): ClockStrings => ({
  rushed: (color, spent, clock) => {
    const party = partyOf(viewer, color);
    return `${capitalize(party.nom)} ${conjugate(party, 'сделал', 'сделал', 'сделали')} этот ход за ${spent}, при ${clock} на часах — стоило подумать чуть дольше.`;
  },
  timeTrouble: clock => `Когда на часах оставалось всего ${clock}, найти этот ход было трудно.`,
  paidOff: (color, spent) => {
    const party = partyOf(viewer, color);
    return `${capitalize(party.nom)} ${conjugate(party, 'потратил', 'потратил', 'потратили')} ${spent} на этот ход, и время окупилось.`;
  },
  seconds: seconds => `${String(seconds).replace('.', ',')} с`,
});

/** Russian, the coach speaking to `viewer` of their own moves. */
export const russian = (viewer: Viewer): ReviewLanguage => ({
  ui: {
    ...INTERFACE,
    playedLike: (color, elo) => playedLike(viewer, color, elo),
    retry: retryStrings(viewer),
    practice: practiceRu,
    clock: clockStrings(viewer),
  },
  classLabels: CLASS_LABELS,
  classSentences: {
    brilliant: '{m} — блестяще!',
    great: '{m} — отличный ход',
    book: '{m} — теоретический ход',
    best: '{m} — лучший ход',
    excellent: '{m} — очень хороший ход',
    good: '{m} — хороший ход',
    inaccuracy: '{m} — неточность',
    mistake: '{m} — ошибка',
    miss: '{m} — упущение',
    blunder: '{m} — зевок',
  },
  mateSentence: '{m} — мат',
  countTip: (color, moveClass, count) =>
    `${CLASS_PLURALS[moveClass]} ${color === 'white' ? 'белых' : 'чёрных'}: ${count}`,
  typography: text => text,
  openingLine: name => [
    `Дебют: ${name}.`,
    `Здесь играется дебют «${name}».`,
    `Партия следует дебюту «${name}».`,
  ],
  theory: theoryRu,
  viewer,
  // Watching a game, the coach speaks to whoever moved.
  remarks: mover => (viewer === null || mover === viewer ? remarksRu : theirRemarksRu),
  trajectory: trajectoryRu(viewer),
  facts: factsRu(viewer),
});

/** Russian as a watcher reads it: "белые", "чёрные". */
export const ru = russian(null);
