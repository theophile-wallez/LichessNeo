import type { Piece } from '#shared/chess/index.ts';
import type { SquarePlan, SquareReason } from '#page/review/coach/idea.ts';
import { squareToken } from '#page/review/comment/tokens.ts';
import { capitalize, isFeminine, owned, pieceCase, pronoun, type RuCase } from './ru-grammar.ts';
import type { QuietPlanSentences } from './plan-types.ts';
import type { Viewer } from './types.ts';

// A square taken from a piece, a wing's majority pushed, a king cut off, a
// zugzwang, a fianchetto, a bishop's retreat, a blockade, a storm, a break.

const COUNTS_NOM = ['ноль', 'одна', 'две', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь'];
const COUNTS_GEN = ['нуля', 'одной', 'двух', 'трёх', 'четырёх', 'пяти', 'шести', 'семи', 'восьми'];
const countNom = (pawns: number): string => COUNTS_NOM[pawns] ?? String(pawns);
const countGen = (pawns: number): string => COUNTS_GEN[pawns] ?? String(pawns);
const wing = (queenside: boolean): string => (queenside ? 'ферзевом фланге' : 'королевском фланге');

type Namer = (piece: Piece, ruCase?: RuCase) => string;

const pawnBreakRu: QuietPlanSentences['pawnBreak'] = (square, base, king) => {
  if (king)
    return [
      `Центр вскрывается, пока король ещё на ${squareToken(king)}: линии открываются против него.`,
      `Прорыв в центре, пока король ещё на ${squareToken(king)}: время открывать линии.`,
    ];
  return base
    ? [
        `Пешечный прорыв: удар по ${squareToken(square)}, основанию цепи.`,
        `Удар в основание пешечной цепи на ${squareToken(square)}.`,
      ]
    : [
        `Пешечный прорыв: подрыв пешки на ${squareToken(square)}.`,
        `Подрыв ${squareToken(square)}: пешечная цепь под огнём.`,
      ];
};

export function squarePlansRu(viewer: Viewer): Pick<QuietPlanSentences, SquarePlan> {
  const the: Namer = (piece, ruCase = 'nom') => owned(viewer, piece, ruCase);
  return {
    prevents: preventsRu(the),
    majority: (queenside, mine, theirs) => [
      `Пешечное большинство на ${wing(queenside)} идёт вперёд: ${countNom(mine)} против ${countGen(theirs)}, проходная на подходе.`,
      `${capitalize(countNom(mine))} против ${countGen(theirs)} на ${wing(queenside)}: это большинство способно создать проходную.`,
    ],
    cutsOff: file => [
      `Ладья отрезает короля по вертикали ${file}.`,
      `Король отрезан: он не может перейти вертикаль ${file}.`,
      `Ладья на вертикали ${file}, и король заперт.`,
    ],
    zugzwang: [
      'Цугцванг: любой ход сейчас что-то отдаёт.',
      'Цугцванг! Какой бы ход ни последовал, он ухудшает позицию.',
      'Пропуск хода помог бы, но в шахматах пасовать нельзя: цугцванг.',
    ],
    fianchetto: fianchettoWays(the),
    pawnBreak: pawnBreakRu,
    storm: file => [
      `Пешечный штурм начат: пешка ${file} идёт на короля.`,
      `Короли на разных флангах: пешка ${file} штурмует вперёд.`,
    ],
    blockades: (piece, pawn) => [
      `${capitalize(the(piece))} блокирует пешку ${squareToken(pawn)}: пешка застряла, и ни одна пешка не прогонит ${pieceCase(piece, 'acc')}.`,
      `Идеальный блокатор: ${the(piece)} стоит прямо перед пешкой ${squareToken(pawn)}.`,
    ],
    makesRetreat: (piece, square) => {
      const sq = squareToken(square);
      return [
        `Это освобождает ${sq} для ${the(piece, 'gen')}: если ${pronoun(piece, 'acc')} прогонят, ${pronoun(piece, 'nom')} отступит туда.`,
        `${capitalize(the(piece))} получает путь к отступлению: поле ${sq} свободно.`,
      ];
    },
  };
}

// The other side's piece kept off a square, where it would pin or hit a target.
function preventsRu(the: Namer): QuietPlanSentences['prevents'] {
  return (piece, square, target, pin) => {
    const sq = squareToken(square);
    const wouldVerb = pin ? 'связал' : 'атаковал';
    const wouldVerbFem = pin ? 'связала' : 'атаковала';
    const would = isFeminine(piece) ? wouldVerbFem : wouldVerb;
    const free = isFeminine(target) ? 'свободна' : 'свободен';
    return pin
      ? [
          'Это не даёт ' +
            the(piece, 'dat') +
            ' попасть на ' +
            sq +
            ', откуда ' +
            pronoun(piece, 'nom') +
            ' ' +
            would +
            ' бы ' +
            the(target, 'acc') +
            '.',
          'Никакой связки на ' +
            the(target, 'acc') +
            ': ' +
            the(piece) +
            ' больше не может попасть на ' +
            sq +
            '.',
          'Профилактика: это не даёт ' +
            the(piece, 'dat') +
            ' встать на ' +
            sq +
            ', и ' +
            the(target) +
            ' ' +
            free +
            '.',
        ]
      : [
          'Это не даёт ' +
            the(piece, 'dat') +
            ' попасть на ' +
            sq +
            ', откуда ' +
            pronoun(piece, 'nom') +
            ' ' +
            would +
            ' бы ' +
            the(target, 'acc') +
            '.',
          'Профилактика: поле ' +
            sq +
            ' закрыто для ' +
            the(piece, 'gen') +
            ', и ' +
            the(target) +
            ' в покое.',
        ];
  };
}

// A fianchetto, by what its bishop meets down the long diagonal.
function fianchettoWays(the: Namer): QuietPlanSentences['fianchetto'] {
  return (piece, aim) => {
    if (aim?.kind === 'target') {
      const aimed =
        aim.target.role === 'pawn'
          ? squareToken(aim.square)
          : the(aim.target, 'acc') + ' на ' + squareToken(aim.square);
      return [
        'Фианкетто, и ' + the(piece) + ' уже целится в ' + aimed + '.',
        capitalize(the(piece)) + ' занимает длинную диагональ и бьёт по ' + aimed + ' издалека.',
      ];
    }
    if (aim?.kind === 'held' && aim.lever)
      return [
        'Фианкетто против ' +
          squareToken(aim.square) +
          ': пока держится, но подрыв на ' +
          squareToken(aim.lever) +
          ' бросит вызов.',
        capitalize(the(piece)) +
          ' целится в ' +
          squareToken(aim.square) +
          ': пока пешка держится, но ход на ' +
          squareToken(aim.lever) +
          ' вскроет диагональ.',
      ];
    if (aim?.kind === 'held')
      return [
        'Фианкетто, но ' +
          the(piece) +
          ' упирается в гранит: пешка на ' +
          squareToken(aim.square) +
          ' надёжно защищена.',
        'Пешка на ' +
          squareToken(aim.square) +
          ' держится крепко: диагональ закрыта для ' +
          the(piece, 'gen') +
          '.',
      ];
    if (aim?.kind === 'behind')
      return [
        'Фианкетто позади пешки ' +
          squareToken(aim.square) +
          ': ' +
          the(piece) +
          ' ждёт, пока диагональ откроется.',
      ];
    return [
      'Фианкетто: ' + the(piece) + ' на длинной диагонали.',
      capitalize(the(piece)) + ' выходит на фианкетто, простреливая длинную диагональ.',
    ];
  };
}

/** Why a move was played, for these plans: « Лучше было h3, не давая слону прийти на g4 ». */
export function squareWhyRu(viewer: Viewer): (reason: SquareReason) => string {
  const the: Namer = (piece, ruCase = 'nom') => owned(viewer, piece, ruCase);
  return reason => {
    if (reason.kind === 'prevents')
      return 'не давая ' + the(reason.piece, 'dat') + ' попасть на ' + squareToken(reason.square);
    if (reason.kind === 'majority')
      return 'продвигая пешечное большинство на ' + wing(reason.queenside);
    if (reason.kind === 'cutsOff') return 'отрезая короля по вертикали ' + reason.file;
    if (reason.kind === 'zugzwang') return 'ставя соперника в цугцванг';
    if (reason.kind === 'pawnBreak')
      return reason.king
        ? 'вскрывая центр, пока король ещё на ' + squareToken(reason.king)
        : 'подрывая пешку на ' + squareToken(reason.square);
    if (reason.kind === 'storm') return 'штурмуя пешкой ' + reason.file;
    if (reason.kind === 'blockades')
      return 'блокируя пешку ' + squareToken(reason.pawn) + ' ' + the(reason.piece, 'ins');
    if (reason.kind === 'makesRetreat')
      return 'освобождая ' + squareToken(reason.square) + ' для ' + the(reason.piece, 'gen');
    return 'ставя ' + the(reason.piece, 'acc') + ' на фианкетто';
  };
}
