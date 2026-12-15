import type { ConceptSentences } from './concept-types.ts';
import { capitalize, owned } from './ru-grammar.ts';
import type { Viewer } from './types.ts';

// The bad habits, in Russian: the queen out early or grabbing a pawn, a piece
// moved twice, the king walked out, a trade when behind in material.

type HabitConcepts = Pick<
  ConceptSentences,
  'earlyQueen' | 'queenTooEarly' | 'kingWalk' | 'tradesWhenBehind' | 'pawnGrab' | 'pieceTwice'
>;

export function habitsRu(viewer: Viewer): HabitConcepts {
  return {
    earlyQueen: reply => [
      'Слишком рано вышедший ферзь попадёт под удары: ' + reply + ' с темпом.',
      'Ферзь выведен слишком рано: ' + reply + ' атакует его, а соперник развивается с темпом.',
    ],
    queenTooEarly: [
      'Ферзь выведен слишком рано: он станет мишенью, пока остальные фигуры не развиты.',
      'Сначала ферзь, потом лёгкие фигуры? Наоборот: кони и слоны выходят первыми.',
    ],
    tradesWhenBehind: [
      'При нехватке материала размен фигур только на руку сопернику.',
      'Размен при отставании: чем меньше фигур, тем весомее лишний материал.',
    ],
    kingWalk: castling =>
      castling
        ? [
            'Король ходит и теряет право рокировки: он застрял в центре.',
            'Рокировки больше не будет: королю трудно найти укрытие.',
          ]
        : [
            'Король выходит в бой, когда ферзи ещё на доске: он может стать мишенью.',
            'Прогулка короля в миттельшпиле: его место пока за пешками.',
          ],
    pawnGrab: square => [
      'Ферзь охотится за пешкой на ' + square + ': теряется темп, и он уходит в сторону.',
      'Взятие пешки на ' +
        square +
        ': ферзь отвлекается от борьбы, а соперник развивается с темпом.',
    ],
    pieceTwice: piece => [
      capitalize(owned(viewer, piece)) +
        ' ходит повторно, пока остальные фигуры ещё дома: потеря темпа.',
      'Та же фигура ходит второй раз так рано: сначала нужно развить остальные.',
    ],
  };
}
