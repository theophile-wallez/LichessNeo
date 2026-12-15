import type { Color, Piece } from '#shared/chess/index.ts';
import {
  capitalize,
  conjugate,
  indefiniteOn,
  isFeminine,
  owned,
  partyOf,
  type RuCase,
} from './ru-grammar.ts';
import type { FactSentences, Viewer } from './types.ts';

// What a capture does: take back, win material, maybe only for a while, trade.
// The piece taken goes by its square when it was one of several, "пешку на c6".
type CaptureSentences = Pick<
  FactSentences,
  | 'takesBack'
  | 'winsForFree'
  | 'retakeCosts'
  | 'winsBack'
  | 'winsMaterial'
  | 'givenBack'
  | 'compensation'
  | 'trades'
>;

type Namer = (piece: Piece, ruCase?: RuCase) => string;

// A piece won where taking back loses more: a king can't take a guarded piece
// back, and a piece like the one taken is a second one lost.
const retakeCostsRu =
  (the: Namer): FactSentences['retakeCosts'] =>
  (piece, square, defender) => {
    const fem = isFeminine(piece);
    const taken = fem ? 'взята' : 'взят';
    const pron = fem ? 'её' : 'его';
    if (defender.role === 'king')
      return [
        `Это выигрывает ${indefiniteOn(piece, square, 'acc')}: король не может взять в ответ.`,
        `${capitalize(indefiniteOn(piece, square, 'nom'))} ${taken}: король не может отыграть ${pron}.`,
      ];
    if (defender.role === piece.role) {
      const anotherGen = isFeminine(defender) ? 'одной' : 'одного';
      const anotherAcc = isFeminine(defender) ? 'одну' : 'одного';
      return [
        `Это выигрывает ${indefiniteOn(piece, square, 'acc')}: ответное взятие стоило бы ещё ${anotherGen} ${owned(null, defender, 'gen')}.`,
        `${capitalize(indefiniteOn(piece, square, 'nom'))} ${taken}: ответное взятие лишь теряет ещё ${anotherAcc} ${owned(null, defender, 'acc')}.`,
      ];
    }
    return [
      `Это выигрывает ${indefiniteOn(piece, square, 'acc')}: ответное взятие стоило бы ${the(defender, 'gen')}.`,
      `${capitalize(indefiniteOn(piece, square, 'nom'))} ${taken}, ведь ответное взятие теряет ${the(defender, 'acc')}.`,
    ];
  };

// Material a side behind takes back, level with the other again or not yet.
const winsBackRu: FactSentences['winsBack'] = (piece, square, level) => {
  const fem = isFeminine(piece);
  return level
    ? [
        `Это отыгрывает ${indefiniteOn(piece, square, 'acc')}: материал снова равен.`,
        `${capitalize(indefiniteOn(piece, square, 'nom'))} отыгран${fem ? 'а' : ''}: материал снова равен.`,
      ]
    : [
        `Это отыгрывает ${indefiniteOn(piece, square, 'acc')}.`,
        `${capitalize(indefiniteOn(piece, square, 'nom'))} отыгран${fem ? 'а' : ''}.`,
      ];
};

// A piece won for the other side's play, or won with the other side winning anyway.
const compensationRu =
  (viewer: Viewer): FactSentences['compensation'] =>
  (piece, square, color, winning) => {
    const taker = partyOf(viewer, color);
    const fem = isFeminine(piece);
    const taken = fem ? 'взята' : 'взят';
    if (winning)
      return [
        `${capitalize(indefiniteOn(piece, square, 'nom'))} ${taken}, но это ничего не меняет: ${taker.nom} ${conjugate(taker, 'всё равно выигрываешь', 'всё равно выигрывает', 'всё равно выигрывают')}.`,
      ];
    return [
      `${capitalize(indefiniteOn(piece, square, 'nom'))} ${taken}, но ${taker.nom} ${conjugate(taker, 'получаешь', 'получает', 'получают')} достаточную контригру взамен.`,
      `${capitalize(indefiniteOn(piece, square, 'nom'))} ${taken}, но не даром: ${taker.nom} ${conjugate(taker, 'получаешь', 'получает', 'получают')} активность взамен.`,
    ];
  };

export function capturesRu(viewer: Viewer): CaptureSentences {
  const the: Namer = (piece, ruCase = 'nom') => owned(viewer, piece, ruCase);
  return {
    takesBack: square => [
      `Ответное взятие на ${square}.`,
      `Естественное ответное взятие на ${square}.`,
      `Забираем в ответ на ${square}.`,
    ],
    winsForFree: (piece, square) => {
      const fem = isFeminine(piece);
      return [
        `${capitalize(indefiniteOn(piece, square, 'nom'))} даром.`,
        `Это выигрывает ${indefiniteOn(piece, square, 'acc')} бесплатно.`,
        `Бесплатный материал: ${indefiniteOn(piece, square, 'nom')} без всякой компенсации.`,
        `${capitalize(indefiniteOn(piece, square, 'nom'))} ${fem ? 'взята' : 'взят'} совершенно бесплатно.`,
      ];
    },
    retakeCosts: retakeCostsRu(the),
    winsBack: winsBackRu,
    winsMaterial: (won, given, square) => [
      `Это приносит ${indefiniteOn(won, square, 'acc')} за ${indefiniteOn(given, null, 'acc')}.`,
      `${capitalize(indefiniteOn(won, square, 'nom'))} за ${indefiniteOn(given, null, 'acc')}: выгодный размен.`,
      `Отдаём ${indefiniteOn(given, null, 'acc')} за ${indefiniteOn(won, square, 'acc')}: выгодная сделка.`,
    ],
    givenBack: (piece, square, color: Color) => {
      const taker = partyOf(viewer, color);
      const wins = `${taker.nom} ${conjugate(taker, 'отыграешь', 'отыграет', 'отыграют')} материал`;
      return [
        `${capitalize(indefiniteOn(piece, square, 'nom'))} теряется, но ${wins}.`,
        `Взятие ${indefiniteOn(piece, square, 'gen')} в итоге ничего не даёт: ${wins}.`,
      ];
    },
    compensation: compensationRu(viewer),
    trades: (taken, ahead) => {
      if (ahead)
        return [
          'При перевесе в материале каждый размен приближает победу.',
          'Размен: чем меньше фигур на доске, тем весомее лишний материал.',
          'Упрощение при перевесе: меньше фигур — меньше хлопот.',
        ];
      if (taken.role === 'queen')
        return ['Ферзи уходят с доски.', 'Размен ферзей.', 'Без ферзей игра успокаивается.'];
      return [
        `Равный размен: ${the(taken)} уходит с доски.`,
        `${capitalize(the(taken))} разменивается.`,
        `${capitalize(the(taken))} уходит в равном размене.`,
      ];
    },
  };
}
