import { capitalize, conjugate, partyOf, pieceCase, type Party } from './ru-grammar.ts';
import type { FactSentences, Viewer } from './types.ts';

/** "Ты", "Соперник", "Белые": a side at the start of a sentence. */
const subject = (party: Party): string => capitalize(party.nom);

// The routine moves, in Russian: a promotion, castling, a check.

type RoutineSentences = Pick<
  FactSentences,
  'castles' | 'castlesOpposite' | 'promotes' | 'checkForces' | 'counterCheck'
>;

export function routinesRu(viewer: Viewer): RoutineSentences {
  return {
    promotes: (piece, check) => {
      if (piece.role !== 'queen' && check)
        return [
          `Слабое превращение: в ${pieceCase(piece, 'acc')}, да ещё с шахом! Ферзь не справился бы лучше.`,
        ];
      if (piece.role !== 'queen')
        return [`Слабое превращение: в ${pieceCase(piece, 'acc')} вместо ферзя — и это верно.`];
      return [
        `Пешка превращается в ${pieceCase(piece, 'acc')}.`,
        `Пешка доходит до последней горизонтали и становится ${pieceCase(piece, 'ins')}.`,
        `Превращение: пешка становится ${pieceCase(piece, 'ins')}.`,
      ];
    },
    castlesOpposite: [
      'Разносторонние рокировки: теперь это гонка, каждый штурмует чужого короля.',
      'Короли на разных флангах: надвигаются пешечные штурмы, и скорость решает всё.',
    ],
    castles: [
      'Король в безопасности, и ладья входит в игру.',
      'Рокировка: король спрятан, ладья готова к действию.',
      'Король уходит в безопасное место, и ладья вступает в игру.',
      'Рокировка: король в безопасности, ладья готова подключиться.',
    ],
    checkForces: color => {
      const checked = partyOf(viewer, color);
      return [
        `Шах вынуждает ${checked.acc} ответить.`,
        `Шах! ${subject(checked)} ${conjugate(checked, 'должен', 'должен', 'должны')} ответить.`,
        `Шах: ${checked.nom} ${conjugate(checked, 'должен', 'должен', 'должны')} ответить первым.`,
      ];
    },
    counterCheck: color => {
      const checked = partyOf(viewer, color);
      return [
        `Шах в ответ на шах: теперь ${checked.nom} ${conjugate(checked, 'должен', 'должен', 'должны')} ответить.`,
        `Контршах! ${subject(checked)} ${conjugate(checked, 'должен', 'должен', 'должны')} ответить сейчас.`,
      ];
    },
  };
}
