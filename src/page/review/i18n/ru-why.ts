import type { PassedTrait } from '#page/review/coach/passed-pawns.ts';
import type { Piece } from '#shared/chess/index.ts';
import {
  isLineReason,
  isPlain,
  isQuietReason,
  type LineReason,
  type PlainReason,
  type Reason,
} from '#page/review/coach/idea.ts';
import { squareToken } from '#page/review/comment/tokens.ts';
import { owned, pairOf, pieceCase, type RuCase } from './ru-grammar.ts';
import { quietWhyRu } from './ru-quiet-plans.ts';
import { chaseWhyRu, pawnWhyRu } from './ru-tactic-plans.ts';
import type { Viewer } from './types.ts';

const TRAIT_RU = { connected: 'связанную', protected: 'защищённую', outside: 'отдалённую' };

const passedWhy = (made: boolean, trait: PassedTrait | null): string =>
  made
    ? 'создавая ' + (trait ? TRAIT_RU[trait] + ' ' : '') + 'проходную пешку'
    : 'продвигая проходную пешку';

// Why a move was played, as a participle after its name: « Лучше было Nf6, выводя твоего коня ».

// The piece a pin holds is its own side's: named once whose they are, not twice.
const bare = (piece: Piece, ruCase: RuCase = 'nom'): string => owned(null, piece, ruCase);

const PLAIN_REASONS: Readonly<Record<PlainReason, string>> = {
  doublesRooks: 'сдваивая ладьи',
  seventhRank: 'ставя ладью на седьмую горизонталь',
  rooksOnSeventh: 'сдваивая ладьи на седьмой горизонтали',
  rookLift: 'поднимая ладью к королю',
  minorityAttack: 'начиная атаку меньшинства',
  philidor: 'выстраивая позицию Филидора',
  connectsRooks: 'соединяя ладьи',
  centralKing: 'выводя короля в центр',
  center: 'захватывая центр',
  fightsCenter: 'борясь за центр',
  supportsCenter: 'укрепляя центр',
  castles: 'делая рокировку',
  behindPasser: 'ставя ладью за проходной пешкой',
  blocksPasser: 'останавливая проходную пешку',
  luft: 'открывая королю форточку',
  space: 'захватывая пространство',
  opposition: 'захватывая оппозицию',
  distantOpposition: 'захватывая дальнюю оппозицию',
  keySquare: 'занимая ключевое поле',
  cornerDraw: 'добираясь до угла ради ничьей против ладейной пешки',
  bridge: 'строя мост в позиции Лусены',
  vancura: 'выстраивая защиту Ванчуры',
  checks: 'с шахом',
  discoveredCheck: 'со вскрытым шахом',
  pawnEnding: 'переходя в выигрышный пешечный эндшпиль',
};

type PieceReason = Extract<Reason, { readonly piece: Piece }>;

function pinWhy({ kept, behind }: Extract<PieceReason, { kind: 'pins' }>, piece: string): string {
  return kept
    ? 'удерживая ' + piece + ' в связке с ' + bare(behind, 'ins')
    : 'связывая ' + piece + ' с ' + bare(behind, 'ins');
}

// The side moving names its own pieces plainly, but for the reader's: « выводя твоего коня », the opponent « выводя коня », not « соперника ».
const OWN_KINDS: ReadonlySet<string> = new Set([
  'develops',
  'outpost',
  'saves',
  'guards',
  'centralizes',
  'takesWith',
]);

type Namer = (piece: Piece, ruCase?: RuCase) => string;

function pieceWhy(reason: PieceReason, the: Namer, own: Namer): string {
  const namer = OWN_KINDS.has(reason.kind) ? own : the;
  if (reason.kind === 'develops') return 'выводя ' + namer(reason.piece, 'acc');
  if (reason.kind === 'outpost') return 'ставя ' + namer(reason.piece, 'acc') + ' на форпост';
  if (reason.kind === 'chases') return chaseWhyRu(reason, namer(reason.piece, 'acc'));
  if (reason.kind === 'attacksPawn') return pawnWhyRu(reason);
  if (reason.kind === 'pins') return pinWhy(reason, namer(reason.piece, 'acc'));
  if (reason.kind === 'saves') return 'уводя ' + namer(reason.piece, 'acc') + ' из-под удара';
  if (reason.kind === 'guards')
    return reason.square
      ? 'защищая ' + namer(reason.piece, 'acc') + ' на ' + reason.square
      : 'защищая ' + namer(reason.piece, 'acc');
  if (reason.kind === 'centralizes') return 'централизуя ' + namer(reason.piece, 'acc');
  return takesWhyRu(reason, namer);
}

// The queens traded, a piece traded off, pawns exchanged on their square.
function tradeWhyRu({ piece, square }: Extract<Reason, { kind: 'trades' }>, named: string): string {
  if (piece.role === 'queen') return 'разменивая ферзей';
  return piece.role === 'pawn' ? 'размениваясь на ' + squareToken(square) : 'разменивая ' + named;
}

// A capture, its piece by its square when it's one of several, or a trade.
function takesWhyRu(reason: PieceReason, namer: Namer): string {
  if (reason.kind === 'takesWith')
    return reason.square
      ? 'забирая ' + pieceCase(reason.piece, 'ins') + ' с ' + reason.square
      : 'забирая ' + namer(reason.piece, 'ins');
  if (reason.kind === 'trades') return tradeWhyRu(reason, namer(reason.piece, 'acc'));
  if (reason.kind === 'takes' && reason.square)
    return 'забирая ' + pieceCase(reason.piece, 'acc') + ' на ' + reason.square;
  return 'забирая ' + namer(reason.piece, 'acc');
}

// An open file taken, or a battery: with the queen there already, a rook
// lines up with it rather than taking the file.
function lineWhy(reason: LineReason, the: Namer, own: Namer): string {
  if (reason.kind === 'facesKing')
    return (
      'выстраивая ' + own(reason.piece, 'acc') + ' на одной линии с ' + the(reason.king, 'ins')
    );
  if (reason.kind === 'diagonalBattery')
    return (
      'формируя батарею с ' +
      own(reason.partner, 'ins') +
      ', прицеливаясь в ' +
      the(reason.target, 'acc')
    );
  const fileAcc = reason.halfOpen ? 'полуоткрытую вертикаль' : 'открытую вертикаль';
  const filePre = reason.halfOpen ? 'полуоткрытой вертикали' : 'открытой вертикали';
  if (reason.kind === 'fileBattery')
    return 'формируя батарею с ' + own(reason.partner, 'ins') + ' на ' + filePre;
  if (reason.kind === 'preparesBattery')
    return 'готовя батарею с ' + own(reason.partner, 'ins') + ' на ' + filePre;
  if (reason.contested) return 'оспаривая ' + fileAcc;
  return reason.king
    ? 'занимая ' + fileAcc + ' напротив ' + the(reason.king, 'gen')
    : 'занимая ' + fileAcc;
}

// What the better move did, after its name: « Лучше было Nf6, выводя твоего коня ».
// A participle says a move still to come as well.
export function whyRu(viewer: Viewer): (reason: Reason) => string {
  const the: Namer = (piece, ruCase = 'nom') => owned(viewer, piece, ruCase);
  const own: Namer = (piece, ruCase = 'nom') =>
    piece.color === viewer ? the(piece, ruCase) : bare(piece, ruCase);
  const quiet = quietWhyRu(viewer);
  const why = (reason: Reason): string => {
    if (isPlain(reason)) return PLAIN_REASONS[reason.kind];
    if (isQuietReason(reason)) return quiet(reason, false);
    if (reason.kind === 'both') return why(reason.first) + ' и ' + why(reason.second);
    if (reason.kind === 'discovery')
      return reason.target.role === 'king'
        ? 'готовя вскрытый шах'
        : 'готовя вскрытое нападение на ' + the(reason.target, 'acc');
    if (reason.kind === 'doubleThreat')
      return (
        'угрожая одновременно матом и взятием ' +
        the(reason.target, 'gen') +
        ', и спасти можно только одно'
      );
    if (isLineReason(reason)) return lineWhy(reason, the, own);
    if ('piece' in reason) return pieceWhy(reason, the, own);
    if (reason.kind === 'passedPawn') return passedWhy(reason.made, reason.trait);
    if (reason.kind === 'fork')
      return 'ставя вилку на ' + pairOf(viewer, reason.first, reason.second, 'acc');
    if (reason.kind === 'attacksKing') return 'атакуя ' + the(reason.king, 'acc');
    if (reason.kind === 'outruns') return 'убегая от ' + the(reason.king, 'gen');
    if (reason.kind === 'entersSquare')
      return 'вводя ' + the(reason.king, 'acc') + ' в квадрат пешки';
    return 'выигрывая ' + reason.material;
  };
  return why;
}
