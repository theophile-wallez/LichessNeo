import type { MoveClass } from '#page/review/classes/classes.ts';
import type { GameOverTexts } from './texts.ts';

// Russian words for the game over card. Three-form pluralization in countLabel.

type Forms = readonly [one: string, few: string, many: string];

const RU_COUNTS: Readonly<Record<MoveClass, Forms>> = {
  brilliant: ['блестящий ход', 'блестящих хода', 'блестящих ходов'],
  great: ['отличный ход', 'отличных хода', 'отличных ходов'],
  book: ['теоретический ход', 'теоретических хода', 'теоретических ходов'],
  best: ['лучший ход', 'лучших хода', 'лучших ходов'],
  excellent: ['очень хороший ход', 'очень хороших хода', 'очень хороших ходов'],
  good: ['хороший ход', 'хороших хода', 'хороших ходов'],
  inaccuracy: ['неточность', 'неточности', 'неточностей'],
  mistake: ['ошибка', 'ошибки', 'ошибок'],
  miss: ['упущение', 'упущения', 'упущений'],
  blunder: ['зевок', 'зевка', 'зевков'],
};

const ruForm = (count: number): 0 | 1 | 2 => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 0;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 1;
  return 2;
};

export const ru: GameOverTexts = {
  title: (result, opponent) =>
    ({ win: `Вы победили ${opponent}!`, loss: 'Вы проиграли', draw: 'Ничья' })[result],
  watchedTitle: winner =>
    winner === null ? 'Ничья' : `Победа ${winner === 'white' ? 'белых' : 'чёрных'}`,
  results: { win: 'Победа', loss: 'Поражение', draw: 'Ничья' },
  accuracy: 'точность',
  reasons: {
    mate: 'матом',
    resign: 'сдача',
    time: 'по времени',
    left: 'выход из партии',
    stalemate: 'патом',
    draw: '',
    other: '',
  },
  winner: 'Победитель',
  kingLabels: {
    mate: 'Мат',
    resign: 'Сдача',
    time: 'Время вышло',
    left: 'Выход',
    stalemate: 'Пат',
    draw: 'Ничья',
    other: 'Поражение',
  },
  drawLabel: 'Ничья',
  analysing: 'Секунду — Разбор уже готовится…',
  verdict: (result, accuracy) => {
    const opening = {
      win: 'Хорошая партия!',
      loss: 'Не в этот раз!',
      draw: 'Упорная партия!',
    };
    if (accuracy === null) return `${opening[result]} Посмотрим партию вместе.`;
    const close = result === 'loss' ? ' Посмотрим, где произошёл перелом.' : '';
    return `${opening[result]} Вы сыграли с точностью ${accuracy}.${close}`;
  },
  failed: 'Здесь не удалось проанализировать партию — Разбор покажет всё.',
  anonymous: 'Аноним',
  fold: { hide: 'Скрыть тренера', show: 'Показать тренера' },
  countLabel: (moveClass, count) => RU_COUNTS[moveClass][ruForm(count)],
};
