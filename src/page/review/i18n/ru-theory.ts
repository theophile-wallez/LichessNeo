import type { TheorySentences } from './theory-types.ts';

// No Russian Lichess study yet: the theory sentences still work, the study link
// stays null (theory-types.ts).

const either = new Intl.ListFormat('ru', { type: 'disjunction' });
const percent = new Intl.NumberFormat('ru', { style: 'percent', maximumFractionDigits: 0 });

export const theoryRu: TheorySentences = {
  study: null,
  next: moves => [`В теории дальше играют ${either.format(moves)}.`],
  left: moves => [
    `Это уводит в сторону от теории, где обычно играют ${either.format(moves)}.`,
    `Вне теории: здесь обычно играют ${either.format(moves)}.`,
  ],
  punish: moves => [
    `Наказание: ${either.format(moves)}.`,
    `На это отвечают ${either.format(moves)}.`,
  ],
  common: (share, rated) =>
    rated
      ? [
          `Классическая ошибка: ${percent.format(share)} игроков этого уровня играют так же.`,
          `Многие здесь ошибаются: ${percent.format(share)} игроков такого рейтинга делают тот же ход.`,
        ]
      : [`Классическая ошибка: ${percent.format(share)} игроков Lichess играют так же.`],
};
