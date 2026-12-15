import type { Piece } from '#shared/chess/index.ts';
import type { ConceptSentences } from './concept-types.ts';
import { MATES_RU } from './ru-mates.ts';
import { capitalize, conjugate, partyOf } from './ru-grammar.ts';
import type { Viewer } from './types.ts';

// The attack and its last resorts, in Russian: a perpetual check, stalemate, a
// named mate, a pawn ending.

type AttackConcepts = PerpetualConcepts &
  Pick<ConceptSentences, 'stalemate' | 'matePattern' | 'wonPawnEnding' | 'lostPawnEnding'>;

type PerpetualConcepts = Pick<
  ConceptSentences,
  'perpetual' | 'checksOn' | 'noEscape' | 'repetition' | 'letsPerpetual'
>;

// A perpetual check: begun, kept up, or let in, and the draw by repetition it ends in.
const noEscapeRu =
  (viewer: Viewer): PerpetualConcepts['noEscape'] =>
  (side, mate) => {
    const checker = partyOf(viewer, side);
    if (mate === null)
      return [
        'От шахов не скрыться: партия идёт к ничьей троекратным повторением.',
        'Король не уходит от шахов: ничья повторением ходов уже близко.',
      ];
    return [
      capitalize(checker.nom) +
        ' ' +
        conjugate(checker, 'не можешь', 'не может', 'не могут') +
        ' прекратить шахи, иначе ' +
        mate +
        ' — мат: партия идёт к ничьей повторением.',
      'Шахи продолжаются, и выбора нет: ' + mate + ' был бы матом. Ничья повторением близко.',
      mate + ' был бы матом, поэтому шахи не прекращаются: ничья повторением близко.',
    ];
  };

const letsPerpetualRu =
  (viewer: Viewer): PerpetualConcepts['letsPerpetual'] =>
  (side, reply) => {
    const player = partyOf(viewer, side);
    return [
      'Это позволяет ' + player.dat + ' спастись: с ' + reply + ' начинается вечный шах.',
      reply + ', и шахи не кончаются: вечный шах.',
      capitalize(player.nom) +
        ' ' +
        conjugate(player, 'можешь', 'может', 'могут') +
        ' свести партию вничью вечным шахом, начиная с ' +
        reply +
        '.',
    ];
  };

function perpetualRu(viewer: Viewer): PerpetualConcepts {
  const party = (color: Piece['color']) => partyOf(viewer, color);
  return {
    perpetual: () => [
      'Вечный шах: король не может уйти от шахов — это ничья.',
      'Шах за шахом: вечный шах и ничья.',
    ],
    checksOn: (side, mate) => {
      const checker = party(side);
      if (mate === null)
        return ['Снова шах: вечный шах продолжается.', 'Шахи продолжаются, и ничья держится.'];
      return [
        capitalize(checker.nom) +
          ' ' +
          conjugate(checker, 'должен', 'должен', 'должны') +
          ' продолжать шахи: стоит остановиться — и ' +
          mate +
          ' ставит мат.',
        'Снова шах, и выбора нет: иначе ' + mate + ' — мат.',
        'Ещё один шах: любой другой ход — и ' + mate + ' ставит мат.',
      ];
    },
    noEscape: noEscapeRu(viewer),
    repetition: mate =>
      mate === null
        ? [
            'Та же позиция в третий раз: ничья по правилу повторения.',
            'Троекратное повторение позиции: ничья.',
          ]
        : [
            'Та же позиция в третий раз: ничья повторением, и ' + mate + ' уже не состоится.',
            'Троекратное повторение: ничья, и ' + mate + ' так и не будет сыгран.',
          ],
    letsPerpetual: letsPerpetualRu(viewer),
  };
}

export function attackRu(viewer: Viewer): AttackConcepts {
  return {
    wonPawnEnding: [
      'Переход в выигрышный пешечный эндшпиль: разменять всё — самый простой путь.',
      'Фигуры уходят с доски, и пешечный эндшпиль выигран.',
    ],
    lostPawnEnding: lost =>
      lost
        ? [
            'Это ведёт в проигрышный пешечный эндшпиль.',
            'Пешечный эндшпиль, к которому ведёт этот размен, проигран.',
          ]
        : [
            'Пешечный эндшпиль после этого размена уже не выигран.',
            'Переход в пешечный эндшпиль, но не в выигрышный: победа ускользает.',
          ],
    stalemate: thrown =>
      thrown
        ? [
            'Пат! У соперника нет ни одного хода, и выигранная партия заканчивается вничью.',
            'Осторожно: у соперника нет допустимых ходов — пат, победа упущена.',
          ]
        : [
            'Пат: у соперника нет ни одного хода — ничья. Какое спасение!',
            'У соперника нет допустимых ходов: пат и ничья из проигранной позиции.',
          ],
    matePattern: pattern => [MATES_RU[pattern]],
    ...perpetualRu(viewer),
  };
}
