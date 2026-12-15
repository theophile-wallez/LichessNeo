import type { Color } from '#shared/chess/types.ts';
import type { Mastery } from '#page/review/practice/mastery.ts';
import type { OwnKind, PracticeModeStrings, Standing } from './practice-mode-types.ts';
import { ruPlural } from './ru-grammar.ts';

// The coach's words in practice's modes, in Russian.

const sideName = (side: Color): string => (side === 'white' ? 'белые' : 'чёрные');

const STANDINGS: Readonly<Record<Standing, (side: Color) => string>> = {
  equal: () => 'снова равенство',
  better: side => `у ${side === 'white' ? 'белых' : 'чёрных'} чуть лучше`,
  clearly: side => `у ${side === 'white' ? 'белых' : 'чёрных'} заметно лучше`,
  winning: side => `${sideName(side)} выигрывают`,
};

const OWN_GEN: Readonly<Record<OwnKind, string>> = {
  study: 'твоей студии',
  repertoire: 'твоего репертуара',
};

const OWN_PRE: Readonly<Record<OwnKind, string>> = {
  study: 'твоей студии',
  repertoire: 'твоём репертуаре',
};

const MASTERIES: Readonly<Record<Mastery, string>> = {
  new: 'новая',
  learning: 'изучается',
  known: 'известная',
  mastered: 'освоенная',
};

const THEMES: Readonly<Record<string, string>> = {
  fork: 'Ищи вилку!',
  pin: 'Здесь есть связка, которую можно использовать!',
  skewer: 'Здесь возможен сквозной удар!',
  discoveredAttack: 'Ищи вскрытое нападение!',
  hangingPiece: 'Что-то висит!',
  trappedPiece: 'Фигура в ловушке!',
  mateIn1: 'Мат в один ход!',
  mateIn2: 'Мат в два хода!',
  mateIn3: 'Мат в три хода!',
  doubleCheck: 'Двойной шах!',
  sacrifice: 'Не бойся жертвы!',
  deflection: 'Отвлеки защитника!',
  attraction: 'Завлеки короля!',
  kingsideAttack: 'Атакуй короля!',
};

const gamesGen = (count: number): string =>
  `${count} ${ruPlural(count, 'партии', 'партий', 'партий')}`;

export const modesRu: PracticeModeStrings = {
  deviatedTitle: '{m} — не твой ход',
  deviated: ['В твоём репертуаре здесь играют иначе!', 'Не твой обычный ход!'],
  deviatedChoice: move => `Верни ход или добавь ${move} в репертуар.`,
  adopt: 'Сделать своим',
  refutation: (move, reply, standing, side) => [
    `После ${move} следует ${reply} — ${STANDINGS[standing](side)}.`,
    `${move} наталкивается на ${reply}: ${STANDINGS[standing](side)}.`,
  ],
  ownIntro: (kind, name) =>
    kind === 'study'
      ? [`${name}: покажи свою подготовку!`, `Твоя студия «${name}». Посмотрим!`]
      : ['Твой репертуар, вариант за вариантом!', 'Давай пройдём твой репертуар!'],
  ownMain: kind => [`Главная линия ${OWN_GEN[kind]}.`, `Прямо из ${OWN_GEN[kind]}!`],
  ownOther: kind => [`Один из вариантов ${OWN_GEN[kind]}.`, `Тоже вариант из ${OWN_GEN[kind]}.`],
  ownOut: (kind, move) => [
    `Хода ${move} нет в ${OWN_PRE[kind]}.`,
    `${move}? Нет в ${OWN_PRE[kind]}.`,
  ],
  ownFind: kind => [`Найди ход из ${OWN_GEN[kind]}!`, `Какой ход в ${OWN_PRE[kind]}?`],
  ownOutTitle: kind => `{m} нет в ${OWN_PRE[kind]}`,
  revealedTitle: '{m} — нужный ход',
  habitTitle: '{m}, как всегда',
  habit: move => [`Снова ${move}! Найди сильнее.`, `Твоя привычка — ${move}: попробуй другой ход!`],
  aimMissed: ['Не то: найди сильнее!', 'Хм, здесь есть ход лучше!'],
  gamesIntro: (times, of, move) => `Ты играл ${move} здесь в ${times} из ${gamesGen(of)}.`,
  gamesFind: why =>
    why === 'repertoire'
      ? ['Сыграй ход из своего репертуара!', 'В твоём репертуаре есть другой ход!']
      : ['Найди, что играют мастера!', 'Мастера играют иначе!'],
  gamesDone: ['Привычка исправлена!', 'Уже лучше!', 'Вот это дело!'],
  nextDrill: 'Дальше',
  goalMet: days =>
    days > 1
      ? `Ежедневная цель достигнута! ${days} ${ruPlural(days, 'день', 'дня', 'дней')} подряд.`
      : 'Ежедневная цель достигнута! До завтра.',
  mastery: (name, mastery) => `${name}: ${MASTERIES[mastery]}!`,
  grew: moves =>
    moves === 0
      ? 'Чисто! В следующий раз — до конца теории.'
      : `Чисто! В следующий раз — на ${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')} глубже.`,
  reviewIntro: ['Помнишь эту позицию?', 'Ты уже здесь был!', 'Что играешь здесь?'],
  reviewFound: ['Нашёл!', 'Да!', 'В отличной форме!', 'Помнишь!'],
  reviewDone: 'Повторение завершено!',
  reviewSummary: (clean, total) => `${clean} из ${total} с первого раза.`,
  blitzGo: ['Играй!', 'Вперёд!', 'Быстрее!'],
  blitzMissed: 'Нужно было {m}!',
  timeUp: 'Время вышло!',
  blitzScore: (score, played) => `${score} верных из ${played}.`,
  blitzNone: ['Ни одного хода? Попробуй ещё!', 'Слишком медленно! Ещё раз?'],
  newRecord: ['Новый рекорд!', 'Твой лучший результат!'],
  bestWas: best => `Твой рекорд: ${best}.`,
  playAgain: 'Играть ещё',
  trapWatch: 'Впереди ловушка',
  trapWatchWords: ['Следи за ходом соперника…', 'Вот и ловушка…'],
  trapTitle: 'Накажи!',
  trapIntro: move => [`${move}? Накажи за это!`, `Соперник сыграл ${move}: накажи!`],
  trapTheme: theme => THEMES[theme] ?? null,
  trapDone: ['Ловушка наказана!', 'Попался!', 'Вот это удар!'],
  trapsSummary: (solved, total) => `${solved} из ${total} наказано с первого раза.`,
  nextTrap: 'Следующая ловушка',
  trapsLoading: 'Подбираю ловушки…',
  trapsFailed: 'Lichess взял паузу: попробуй через пару минут.',
  noTraps: 'Для этого дебюта не найдено ловушек.',
  quizTitle: 'Какой это дебют?',
  quizWords: ['Назови!', 'Угадай дебют!', 'Знаешь этот?'],
  quizRight: name => [`Да! ${name}.`, `Верно, ${name}!`],
  quizWrong: name => [`Нет, это ${name}.`, `Почти: ${name}.`],
  quizDone: 'Викторина завершена!',
  quizScore: (score, total) => `${score} верных из ${total}.`,
  finish: 'Готово',
  next: 'Дальше',
};
