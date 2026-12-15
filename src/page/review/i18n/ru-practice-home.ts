import type { Color } from '#shared/chess/types.ts';
import type { PracticeHomeStrings } from './practice-mode-types.ts';
import { ruPlural } from './ru-grammar.ts';

// The practice page's home and its own pages, in Russian.

const sideGen = (side: Color): string => (side === 'white' ? 'белых' : 'чёрных');

/** "1 ход", "2 хода", "5 ходов". */
const plural = (count: number, one: string, few: string, many: string): string =>
  `${count} ${ruPlural(count, one, few, many)}`;

export const homeRu: PracticeHomeStrings = {
  streakDays: days => plural(days, 'день', 'дня', 'дней'),
  streakTip: 'Дней подряд с выполненной ежедневной целью',
  today: (moves, goal) => `${Math.min(moves, goal)}/${goal}`,
  todayTip: 'Ходов сегодня из ежедневной цели',
  known: positions => String(positions),
  knownTip: 'Позиций изучено',
  modes: {
    review: 'Ежедневный разбор',
    reviewDue: count => plural(count, 'позиция', 'позиции', 'позиций') + ' на разбор',
    reviewNone: 'Всё разобрано',
    traps: 'Ловушки',
    trapsSub: 'Наказывай ошибки',
    blitz: 'На скорость',
    blitzSub: best => (best > 0 ? `1 минута · рекорд ${best}` : '1 минута, вперёд!'),
    quiz: 'Угадай',
    quizSub: best => (best > 0 ? `Угадай дебют · рекорд ${best}` : 'Угадай дебют'),
    games: 'Мои партии',
    gamesSub: 'Исправь привычки',
    repertoire: 'Мой репертуар',
    repertoireSub: positions =>
      positions > 0 ? plural(positions, 'позиция', 'позиции', 'позиций') : 'Твои варианты и студии',
  },
  dueTitle: 'Время повторить',
  dueWords: count =>
    count === 1
      ? 'Одна позиция ждёт тебя сегодня!'
      : `${count} ${ruPlural(count, 'позиция ждёт', 'позиции ждут', 'позиций ждут')} тебя сегодня!`,
  favorites: 'Твои любимые',
  masteries: { new: 'Новая', learning: 'Изучается', known: 'Известная', mastered: 'Освоенная' },
  masteryTip: (found, positions) =>
    `${found}% с первого раза, из ${plural(positions, 'позиции', 'позиций', 'позиций')}`,
  yourPlan: 'Твой план',
  theirPlan: 'План соперника',
  trapsTitle: 'Ловушки',
  trapsWhy: 'Выбери дебют: ошибки из реальных партий теперь твои — наказывай их!',
  gamesTitle: 'Мои партии',
  gamesWhy: 'Твои последние партии — ищем ходы, которые ты часто упускаешь.',
  gamesLoading: 'Загружаю твои партии…',
  gamesFailed: 'Не удалось загрузить партии: попробуй позже.',
  gamesNone: 'В последних партиях нечего исправлять. Отлично!',
  drillCard: (times, games) => `в ${times} из ${plural(games, 'партии', 'партий', 'партий')}`,
  drillWhy: {
    repertoire: 'Не ход из твоего репертуара',
    book: 'Мастера играют сильнее',
  },
  drillsStart: 'Исправить всё',
  repertoireTitle: 'Мой репертуар',
  tabs: { mine: 'Мои варианты', studies: 'Мои студии' },
  treeWhy: 'Твои варианты — как ты их играешь. Отмечай любимые звёздочкой!',
  treeEmpty: 'Сыграй несколько вариантов: встреченные позиции появятся здесь.',
  practiceLine: 'Потренировать этот вариант',
  star: 'В избранное',
  unstar: 'Убрать из избранного',
  prune: 'Удалить',
  pruneConfirm: 'Удалить этот вариант и всё после него?',
  studiesWhy: 'Тренируйся по своей студии: нужно находить записанные в ней ходы.',
  studiesLoading: 'Загружаю твои студии…',
  studiesFailed: 'Не удалось загрузить студии.',
  studiesNone: 'У тебя пока нет студий.',
  chapters: count => plural(count, 'глава', 'главы', 'глав'),
  chapterSide: side => `За ${sideGen(side)}`,
  noChapter: 'Нет главы для тренировки: они начинаются со своей позиции или в них нет ходов.',
  movesLabel: 'Твои ходы',
  moves: { mine: 'Мой репертуар', any: 'Любой хороший ход' },
  levelLabel: 'Соперники',
  levels: { all: 'Все', mine: 'Мой уровень' },
  levelMine: rating => `Мой уровень (${rating})`,
  goalLabel: 'Ежедневная цель',
  goal: moves => plural(moves, 'ход', 'хода', 'ходов'),
  autoLength: 'Растёт',
  autoSum: 'Растущие линии',
  home: 'Назад',
};
