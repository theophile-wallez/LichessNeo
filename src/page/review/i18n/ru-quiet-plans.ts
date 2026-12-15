import type { Piece, Square } from '#shared/chess/index.ts';
import { isSquarePlan } from '#page/review/coach/idea.ts';
import { squareToken } from '#page/review/comment/tokens.ts';
import {
  capitalize,
  indefiniteOn,
  isFeminine,
  owned,
  pieceCase,
  pronoun,
  type RuCase,
} from './ru-grammar.ts';
import type { QuietPlanSentences, QuietWhy } from './plan-types.ts';
import type { Viewer } from './types.ts';
import { squarePlansRu, squareWhyRu } from './ru-square-plans.ts';

// A king's walk in an ending, a line opened, a piece backed up, a pinned one
// piled up on, the queens' trade.

type Namer = (piece: Piece, ruCase?: RuCase) => string;

// "проходная пешка" declined: the adjective agrees with пешка (feminine).
const PASSED_ADJ: Readonly<Record<RuCase, string>> = {
  nom: 'проходная',
  gen: 'проходной',
  dat: 'проходной',
  acc: 'проходную',
  ins: 'проходной',
  pre: 'проходной',
};

const passed = (pawn: Piece, square: Square, ruCase: RuCase = 'acc'): string =>
  PASSED_ADJ[ruCase] + ' ' + pieceCase(pawn, ruCase) + ' ' + squareToken(square);

const LINES = { file: 'вертикаль', rank: 'горизонталь', diagonal: 'диагональ' } as const;
const LINES_GEN: Readonly<Record<string, string>> = {
  вертикаль: 'вертикали',
  горизонталь: 'горизонтали',
  диагональ: 'диагонали',
};

const target = (the: Namer, piece: Piece, square: string | null, ruCase: RuCase): string =>
  square === null ? the(piece, ruCase) : the(piece, ruCase) + ' на ' + square;

export function quietPlansRu(viewer: Viewer): QuietPlanSentences {
  const the: Namer = (piece, ruCase = 'nom') => owned(viewer, piece, ruCase);
  return {
    ...squarePlansRu(viewer),
    escorts: (pawn, square) => [
      'Король идёт сопровождать ' + passed(pawn, square, 'acc') + '.',
      'Король и проходная пешка вместе: у ' + passed(pawn, square, 'gen') + ' теперь есть эскорт.',
      'Король идёт рядом с ' + passed(pawn, square, 'ins') + ', очищая путь.',
    ],
    stopsPasser: (pawn, square) => [
      'Король идёт остановить ' + passed(pawn, square, 'acc') + '.',
      capitalize(passed(pawn, square, 'nom')) + ' не вырвется: король на месте.',
      'Король встаёт на пути ' + passed(pawn, square, 'gen') + '.',
    ],
    opensLine: (slider, line) => [
      'Это открывает ' + LINES[line] + ' для ' + the(slider, 'gen') + '.',
      capitalize(the(slider)) + ' получает открытую ' + LINES[line] + '.',
      'Путь свободен: ' + the(slider) + ' простреливает вдоль ' + LINES_GEN[LINES[line]] + '.',
    ],
    backs: (piece, square) => {
      const tAcc = target(the, piece, square, 'acc');
      const tNom = target(the, piece, square, 'nom');
      return [
        'Пешка поддерживает ' + tAcc + '.',
        capitalize(tNom) + ' теперь под защитой пешки.',
        capitalize(tNom) + ' под атакой, и пешка ' + pronoun(piece, 'acc') + ' поддерживает.',
      ];
    },
    hitsPinned: (piece, square) => {
      const pinnedAcc = isFeminine(piece) ? 'связанную' : 'связанного';
      const pinnedNom = isFeminine(piece) ? 'связанная' : 'связанный';
      return [
        'Усиливаем давление на ' +
          pinnedAcc +
          ' ' +
          indefiniteOn(piece, squareToken(square), 'acc') +
          '.',
        capitalize(pinnedNom) +
          ' ' +
          indefiniteOn(piece, squareToken(square), 'nom') +
          ' под новым ударом: защитников не хватает.',
        capitalize(pinnedAcc) +
          ' ' +
          indefiniteOn(piece, squareToken(square), 'acc') +
          ' теперь атакует больше фигур, чем защищает.',
      ];
    },
    queenTrade: declined =>
      declined
        ? [
            'Ферзь уклоняется от размена: при нехватке материала ферзей лучше сохранить.',
            'Без размена ферзей: при отставании ферзь сохраняет шансы на контригру.',
          ]
        : [
            'Предложение размена ферзей: при перевесе каждый размен приближает победу.',
            'Впереди по материалу? Разменивай ферзей!',
            'Ферзь предлагает размен: меньше фигур — проще победа.',
          ],
  };
}

/** Why a move was played, after its name: « Лучше было Kf5, сопровождая проходную пешку на f4 ». */
export function quietWhyRu(viewer: Viewer): QuietWhy {
  const the: Namer = (piece, ruCase = 'nom') => owned(viewer, piece, ruCase);
  const square = squareWhyRu(viewer);
  return reason => {
    if (isSquarePlan(reason)) return square(reason);
    if (reason.kind === 'escorts')
      return 'сопровождая ' + passed(reason.pawn, reason.square, 'acc');
    if (reason.kind === 'stopsPasser')
      return 'останавливая ' + passed(reason.pawn, reason.square, 'acc');
    if (reason.kind === 'opensLine')
      return 'открывая ' + LINES[reason.line] + ' для ' + the(reason.slider, 'gen');
    if (reason.kind === 'backs')
      return 'поддерживая ' + target(the, reason.piece, reason.square ?? null, 'acc') + ' пешкой';
    if (reason.kind === 'hitsPinned') {
      const pinnedAcc = isFeminine(reason.piece) ? 'связанную' : 'связанного';
      return (
        'усиливая давление на ' +
        pinnedAcc +
        ' ' +
        indefiniteOn(reason.piece, squareToken(reason.square), 'acc')
      );
    }
    return reason.declined ? 'сохраняя ферзей' : 'предлагая размен ферзей';
  };
}
