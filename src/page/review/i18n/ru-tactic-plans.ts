import type { Piece } from '#shared/chess/index.ts';
import type { Reason } from '#page/review/coach/idea.ts';
import { squareToken } from '#page/review/comment/tokens.ts';
import { capitalize, isFeminine, owned, pieceCase, pronoun, type RuCase } from './ru-grammar.ts';
import type { PlanSentences, Viewer } from './types.ts';

type Namer = (piece: Piece, ruCase?: RuCase) => string;

function batteriesRu(the: Namer): Pick<PlanSentences, 'fileBattery' | 'diagonalBattery'> {
  return {
    fileBattery: (mover, partner, halfOpen) => {
      const file = halfOpen ? 'полуоткрытой вертикали' : 'открытой вертикали';
      return [
        `${capitalize(the(mover))} выстраивается с ${the(partner, 'ins')} на ${file}: батарея.`,
        `${capitalize(the(mover))} и ${the(partner)} образуют батарею на ${file}.`,
        `${capitalize(the(mover))} присоединяется к ${the(partner, 'dat')} на ${file}: двойное давление.`,
      ];
    },
    diagonalBattery: (mover, partner, target) => [
      `${capitalize(the(mover))} выстраивается с ${the(partner, 'ins')}, прицеливаясь в ${the(target, 'acc')}: батарея.`,
      `${capitalize(the(mover))} и ${the(partner)} образуют батарею, нацеленную на ${the(target, 'acc')}.`,
      `${capitalize(the(mover))} присоединяется к ${the(partner, 'dat')} на диагонали — вдвоём они давят на ${the(target, 'acc')}.`,
    ],
  };
}

// What a move sets up against the other side's pieces.
export function tacticPlansRu(
  viewer: Viewer,
): Pick<
  PlanSentences,
  | 'chases'
  | 'developsWithTempo'
  | 'traps'
  | 'attacksPawn'
  | 'pins'
  | 'discovery'
  | 'fileBattery'
  | 'diagonalBattery'
> {
  const the: Namer = (piece, ruCase = 'nom') => owned(viewer, piece, ruCase);
  return {
    ...chasesRu(the),
    attacksPawn: attacksPawnRu(),
    ...batteriesRu(the),
    pins: (piece, behind) => {
      const stuck = isFeminine(piece) ? 'застряла' : 'застрял';
      return [
        `${capitalize(the(piece))} в связке с ${pieceCase(behind, 'ins')}.`,
        `Связка: ${the(piece)} не может уйти, не подставив ${pieceCase(behind, 'acc')}.`,
        `${capitalize(the(piece))} ${stuck} перед ${pieceCase(behind, 'ins')}.`,
      ];
    },
    discovery: (slider, screen, target) => {
      const blow = target.role === 'king' ? 'вскрытый шах' : 'вскрытое нападение';
      return [
        `${capitalize(the(slider))} выстраивается за ${the(screen, 'ins')} против ${the(target, 'gen')}: как только ${the(screen)} сдвинется, будет ${blow}.`,
        `Батарея: ${the(slider)} за ${the(screen, 'ins')}, с прицелом на ${the(target, 'acc')}.`,
        `${capitalize(the(screen, 'dat'))} достаточно отойти, чтобы открыть ${the(slider, 'acc')} на ${the(target, 'acc')}.`,
      ];
    },
  };
}

// A pawn attacked that nothing defends, or that more attack than defend.
function attacksPawnRu(): PlanSentences['attacksPawn'] {
  return (pawn, square, outnumbered) => {
    const namedAcc = owned(null, pawn, 'acc') + ' на ' + squareToken(square);
    const namedNom = owned(null, pawn) + ' на ' + squareToken(square);
    const leftHanging = isFeminine(pawn) ? 'осталась' : 'остался';
    const undefended = isFeminine(pawn) ? 'беззащитную' : 'беззащитного';
    const pronAcc = pronoun(pawn, 'acc');
    if (outnumbered)
      return [
        capitalize(namedAcc) + ' атакует больше фигур, чем защищает.',
        'Давление на ' + namedAcc + ': атакующих больше, чем защитников.',
        'У ' + owned(null, pawn, 'gen') + ' на ' + squareToken(square) + ' не хватает защитников.',
      ];
    return [
      'Это атакует ' + undefended + ' ' + namedAcc + '.',
      capitalize(namedNom) + ' под ударом, и никто ' + pronAcc + ' не защищает.',
      capitalize(namedNom) +
        ' ' +
        leftHanging +
        ' без защиты: никто ' +
        pronAcc +
        ' не прикрывает.',
    ];
  };
}

// A piece attacked, maybe with nowhere to go.
function chasesRu(the: Namer): Pick<PlanSentences, 'chases' | 'developsWithTempo' | 'traps'> {
  return {
    chases: (piece, square) => {
      const target = square === null ? the(piece) : the(piece) + ' на ' + square;
      const targetAcc = square === null ? the(piece, 'acc') : the(piece, 'acc') + ' на ' + square;
      const mustMove = isFeminine(piece) ? 'должна отступить' : 'должен отступить';
      return [
        capitalize(target) + ' под атакой и ' + mustMove + '.',
        'Нападение на ' + targetAcc + ' с выигрышем темпа.',
        'Выигрыш темпа: ' + target + ' ' + mustMove + '.',
      ];
    },
    developsWithTempo: (piece, target, square) => {
      const hit = square === null ? the(target, 'acc') : the(target, 'acc') + ' на ' + square;
      const hitNom = square === null ? the(target) : the(target) + ' на ' + square;
      const mustMove = isFeminine(target) ? 'должна отступить' : 'должен отступить';
      return [
        'Развитие с темпом: ' + the(piece) + ' выходит и атакует ' + hit + '.',
        capitalize(the(piece)) +
          ' входит в игру с выигрышем темпа: ' +
          hitNom +
          ' ' +
          mustMove +
          '.',
      ];
    },
    traps: (piece, square) => {
      const target = square === null ? the(piece) : the(piece) + ' на ' + square;
      const targetAcc = square === null ? the(piece, 'acc') : the(piece, 'acc') + ' на ' + square;
      return [
        capitalize(target) + ' в ловушке: некуда уйти.',
        'Это ловит ' + targetAcc + ': ни одного безопасного поля.',
      ];
    },
  };
}

// Why a move was played: « ловя », « атакуя беззащитного », « выигрывая темп нападением на ».
export function chaseWhyRu(
  reason: Extract<Reason, { readonly kind: 'chases' }>,
  piece: string,
): string {
  const on = reason.square ? ' на ' + reason.square : '';
  if (reason.trapped) return 'ловя ' + piece + on;
  if (reason.undefended) {
    const undefended = isFeminine(reason.piece) ? 'беззащитную' : 'беззащитного';
    return 'атакуя ' + undefended + ' ' + pieceCase(reason.piece, 'acc') + on;
  }
  return 'выигрывая темп нападением на ' + piece + on;
}

export function pawnWhyRu({
  piece,
  square,
  outnumbered,
}: Extract<Reason, { kind: 'attacksPawn' }>): string {
  const named = pieceCase(piece, 'acc') + ' на ' + squareToken(square);
  if (outnumbered) return 'усиливая давление на ' + named;
  const undefended = isFeminine(piece) ? 'беззащитную' : 'беззащитного';
  return 'атакуя ' + undefended + ' ' + named;
}
