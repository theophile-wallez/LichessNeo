import type { Piece } from '#shared/chess/index.ts';
import type { ConceptSentences } from './concept-types.ts';
import { attackRu } from './ru-attack.ts';
import { habitsRu } from './ru-habits.ts';
import { capitalize, conjugate, owned, partyOf } from './ru-grammar.ts';
import { sacrificesRu } from './ru-sacrifices.ts';
import { structureRu } from './ru-structure.ts';
import type { Viewer } from './types.ts';

type KingConcepts = Pick<
  ConceptSentences,
  'losesCastling' | 'blocksCheck' | 'loosensKing' | 'knightOnRim'
>;

// The chess ideas behind a move, in Russian.

// The king's: castling lost, a check blocked, its cover pushed; a knight on the rim.
function kingConceptsRu(viewer: Viewer): KingConcepts {
  const party = (color: Piece['color']) => partyOf(viewer, color);
  const the = (piece: Piece): string => capitalize(owned(viewer, piece));
  return {
    losesCastling: (side, line) => {
      const loser = party(side);
      const king = owned(viewer, { role: 'king', color: side });
      return [
        capitalize(king) +
          ' лишается укрытия: после ' +
          line +
          ' ' +
          loser.nom +
          ' больше ' +
          conjugate(loser, 'не можешь', 'не может', 'не могут') +
          ' рокироваться.',
        capitalize(loser.nom) +
          ' ' +
          conjugate(loser, 'теряешь', 'теряет', 'теряют') +
          ' право рокировки: ' +
          line +
          '.',
        'Рокировки для ' + loser.gen + ' больше не будет: ' + line + '.',
      ];
    },
    blocksCheck: piece => [
      the(piece) + ' закрывает короля от шаха.',
      the(piece) + ' перекрывает шах.',
      the(piece) + ' встаёт на пути шаха.',
    ],
    loosensKing: ['Это ослабляет пешки перед королём.', 'Прикрытие короля ослабевает.'],
    knightOnRim: square => [
      'Конь на краю — позор на игру: на ' + square + ' он малоактивен.',
      'На краю доски, на ' + square + ', конь контролирует мало полей.',
    ],
  };
}

export function conceptsRu(viewer: Viewer): ConceptSentences {
  const party = (color: Piece['color']) => partyOf(viewer, color);
  return {
    ...kingConceptsRu(viewer),
    ...structureRu(viewer),
    ...habitsRu(viewer),
    ...attackRu(viewer),
    ...sacrificesRu(viewer),
    winsBishopPair: side => {
      const owner = party(side);
      return [
        capitalize(owner.nom) +
          ' ' +
          conjugate(owner, 'получаешь', 'получает', 'получают') +
          ' преимущество двух слонов.',
        'Два слона против одного: пара слонов у ' + owner.gen + '.',
      ];
    },
    givesBishopPair: side => {
      const owner = party(side);
      return [
        'Это дарит ' + owner.dat + ' преимущество двух слонов.',
        capitalize(owner.nom) +
          ' ' +
          conjugate(owner, 'сохраняешь', 'сохраняет', 'сохраняют') +
          ' обоих слонов: пара слонов.',
      ];
    },
    badBishopOff: [
      'Плохой слон уходит с доски — его зажимали собственные пешки.',
      'Плохой слон разменян: собственные пешки стояли у него на пути.',
    ],
    makesBadBishop: [
      'Это запирает слона: собственные пешки стоят на полях его цвета.',
      'Пешки перекрывают собственного слона.',
    ],
    oppositeBishops: ahead =>
      ahead
        ? [
            'Разноцветные слоны: реализовать перевес становится труднее.',
            'Осторожно: при разноцветных слонах лишней пешки может не хватить.',
          ]
        : [
            'Разноцветные слоны: ничья становится ближе.',
            'Разноцветные слоны: такой эндшпиль часто заканчивается вничью.',
          ],
    doubledPawns: (side, reply, file) => {
      const owner = party(side);
      return [
        'После ' + reply + ' у ' + owner.gen + ' сдвоенные пешки на вертикали ' + file + '.',
        reply + ' оставляет ' + owner.acc + ' со сдвоенными пешками по вертикали ' + file + '.',
      ];
    },
  };
}
