import type { Piece } from '#shared/chess/index.ts';
import type { ConceptSentences } from './concept-types.ts';
import { capitalize, conjugate, owned, partyOf } from './ru-grammar.ts';
import type { Viewer } from './types.ts';

// The pawns' weaknesses and the pieces' activity, in Russian.

type StructureConcepts = Pick<
  ConceptSentences,
  | 'isolatedPawn'
  | 'backwardPawn'
  | 'behindInDevelopment'
  | 'passiveRook'
  | 'fianchettoHoles'
  | 'hole'
  | 'fianchettoBishopGone'
>;

type PawnConcepts = Pick<
  ConceptSentences,
  'isolatedPawn' | 'backwardPawn' | 'fianchettoHoles' | 'fianchettoBishopGone' | 'hole'
>;

type PieceConcepts = Pick<ConceptSentences, 'behindInDevelopment' | 'passiveRook'>;

// "Отстаёшь на" takes the accusative: "на одну фигуру", "на пять фигур".
const PIECES = [
  'ноль фигур',
  'одну фигуру',
  'две фигуры',
  'три фигуры',
  'четыре фигуры',
  'пять фигур',
];

function pawnsRu(viewer: Viewer): PawnConcepts {
  const party = (color: Piece['color']) => partyOf(viewer, color);
  return {
    isolatedPawn: (side, square) => {
      const owner = party(side);
      return [
        'Это оставляет у ' +
          owner.gen +
          ' изолированную пешку на ' +
          square +
          ': рядом нет пешки, которая могла бы помочь.',
        'Пешка ' + square + ' изолирована, цель на остаток партии.',
      ];
    },
    backwardPawn: square => [
      'Это оставляет пешку ' + square + ' позади: она не может догнать соседей.',
      'Пешка ' + square + ' отсталая, и поле перед ней принадлежит сопернику.',
    ],
    fianchettoHoles: (pawn, [left, right]) => [
      'Без слона на фианкетто ход ' +
        pawn +
        ' оставляет дыры на ' +
        left +
        ' и ' +
        right +
        ' возле короля.',
      'Дыры на ' + left + ' и ' + right + ': некому их прикрыть.',
    ],
    fianchettoBishopGone: (side, [left, right]) => {
      const bishop = owned(viewer, { role: 'bishop', color: side });
      return [
        capitalize(bishop) +
          ' с фианкетто ушёл: ' +
          left +
          ' и ' +
          right +
          ' становятся дырами вокруг короля.',
        'Без фианкеттированного слона у короля дыры на ' + left + ' и ' + right + '.',
      ];
    },
    hole: square => [
      'Это оставляет дыру на ' +
        square +
        ': туда может встать конь, и ни одна пешка не сумеет его прогнать.',
      'Поле ' + square + ' становится дырой: ни одна пешка больше не сможет его защитить.',
    ],
  };
}

function piecesRu(viewer: Viewer): PieceConcepts {
  const party = (color: Piece['color']) => partyOf(viewer, color);
  return {
    behindInDevelopment: (side, pieces) => {
      const owner = party(side);
      const count = PIECES[pieces] ?? pieces + ' фигур';
      return [
        capitalize(owner.nom) +
          ' ' +
          conjugate(owner, 'отстаёшь', 'отстаёт', 'отстают') +
          ' в развитии на ' +
          count +
          ': пора выводить фигуры.',
        'Сначала развитие: ' +
          owner.nom +
          ' ' +
          conjugate(owner, 'отстаёшь', 'отстаёт', 'отстают') +
          ' на ' +
          count +
          '.',
      ];
    },
    passiveRook: square => [
      'Ладья пассивна: она лишь защищает пешку на ' + square + '.',
      'Пассивная ладья, прикованная к пешке ' + square + ': ладьям нужен простор.',
    ],
  };
}

export function structureRu(viewer: Viewer): StructureConcepts {
  return { ...pawnsRu(viewer), ...piecesRu(viewer) };
}
