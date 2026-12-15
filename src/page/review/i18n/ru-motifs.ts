import type { MotifKind } from '#page/review/chess/motifs.ts';
import {
  isPressureKind,
  PRESSURE_PIECES,
  type PressureKind,
} from '#page/review/chess/motifs-pressure.ts';
import {
  capitalize,
  isFeminine,
  ownedOn,
  pairOf,
  pieceCase,
  pronoun,
  type RuCase,
} from './ru-grammar.ts';
import type { MotifNamer, Named, PressureNamer, Viewer, Ways } from './types.ts';

// The tactic that wins the material along a line, named after its move:
// « 16. Qc7+ — вилка на короля и ладью. »

type MotifSentence = (move: string, first: Named, second: Named | undefined) => Ways | null;
type MotifSentences = Readonly<
  Record<Exclude<MotifKind, 'pinnedDefender' | PressureKind>, MotifSentence>
>;

type Namer = (named: Named, ruCase?: RuCase) => string;

// Tactics that attack: a fork, a pin, a skewer, a discovered attack.
function attacksRu(
  viewer: Viewer,
): Pick<MotifSentences, 'fork' | 'pin' | 'skewer' | 'discoveredAttack'> {
  const the: Namer = (named, ruCase = 'nom') => ownedOn(viewer, named, ruCase);
  const The = (named: Named): string => capitalize(the(named));
  return {
    fork: (move, first, second) => {
      if (!second) return null;
      const both = pairOf(viewer, first.piece, second.piece, 'acc');
      return [
        move + ' ставит вилку на ' + both + '.',
        move + ' — вилка на ' + both + '.',
        'Вилка ходом ' +
          move +
          ', под ударом ' +
          pairOf(viewer, first.piece, second.piece, 'nom') +
          '.',
      ];
    },
    // A pin isn't always its move's doing: the pinned piece can't take back.
    pin: (_move, first, second) => {
      if (!second) return null;
      const pinned = isFeminine(first.piece) ? 'прикована' : 'прикован';
      return [
        The(first) + ' в связке с ' + pieceCase(second.piece, 'ins') + '.',
        The(first) + ' ' + pinned + ' в связке с ' + pieceCase(second.piece, 'ins') + '.',
      ];
    },
    skewer: (move, first, second) => {
      if (!second) return null;
      const behindPron = isFeminine(first.piece) ? 'ней' : 'ним';
      return [
        move +
          ' — сквозной удар по ' +
          the(first, 'dat') +
          ', и ' +
          the(second) +
          ' за ' +
          behindPron +
          ' теряется.',
        'Сквозной удар ходом ' +
          move +
          ': ' +
          the(first) +
          ' уходит, и ' +
          the(second) +
          ' теряется.',
      ];
    },
    discoveredAttack: (move, first) => [
      move + ' открывает вскрытое нападение на ' + the(first, 'acc') + '.',
      'Вскрытое нападение ходом ' + move + ' на ' + the(first, 'acc') + '.',
    ],
  };
}

// Tactics that win a piece: checks that uncover, a defender taken, a piece trapped or loose.
function strikesRu(
  viewer: Viewer,
): Omit<MotifSentences, 'fork' | 'pin' | 'skewer' | 'discoveredAttack'> {
  const the: Namer = (named, ruCase = 'nom') => ownedOn(viewer, named, ruCase);
  const The = (named: Named): string => capitalize(the(named));
  return {
    discoveredCheck: (move, _king, won) =>
      won
        ? [
            move + ' — вскрытый шах, и ' + the(won) + ' теряется.',
            'Вскрытый шах ходом ' + move + ', и ' + the(won) + ' пропадает.',
          ]
        : null,
    doubleCheck: (move, _king, won) =>
      won
        ? [
            move + ' — двойной шах, и ' + the(won) + ' теряется.',
            'Двойной шах ходом ' + move + ': ' + the(won) + ' теряется.',
          ]
        : null,
    ...defenderAndTrapRu(the, The),
    xray: (move, first, second) =>
      second
        ? [
            `Рентген: ${the(first)} поддерживает ${move} сквозь ${the(second, 'acc')}.`,
            `${move}, и ${the(first)} простреливает сквозь ${the(second, 'acc')}: рентген.`,
          ]
        : null,
    attraction: (move, first) => [
      `${move} завлекает ${the(first, 'acc')} на роковое поле.`,
      `Завлечение: ${move} затягивает ${the(first, 'acc')} в ловушку.`,
    ],
    interference: (move, first, second) =>
      second
        ? [
            `${move} отрезает ${the(first, 'acc')} от ${the(second, 'gen')}.`,
            `Перекрытие: ${move} встаёт между ${the(first, 'ins')} и ${the(second, 'ins')}.`,
          ]
        : null,
    clearance: (move, first) => [
      `${move} освобождает путь для ${the(first, 'gen')}.`,
      `Освобождение линии: ${move} уступает дорогу ${the(first, 'dat')}.`,
    ],
  };
}

// A defender taken, a piece trapped, a piece left loose.
function defenderAndTrapRu(
  the: Namer,
  The: (named: Named) => string,
): Pick<MotifSentences, 'capturingDefender' | 'trappedPiece' | 'hangingPiece'> {
  return {
    capturingDefender: (move, first, second) => {
      if (!second) return null;
      const guarded = isFeminine(first.piece) ? 'которая защищала' : 'который защищал';
      return [
        move + ' забирает ' + the(first, 'acc') + ', ' + guarded + ' ' + the(second, 'acc') + '.',
        move +
          ' устраняет защитника (' +
          the(first, 'acc') +
          '), и ' +
          the(second) +
          ' без защиты.',
      ];
    },
    trappedPiece: (_move, first) => {
      const caught = isFeminine(first.piece) ? 'поймана' : 'пойман';
      return [
        The(first) + ' в ловушке: некуда уйти.',
        The(first) + ' ' + caught + ' — отступать некуда.',
      ];
    },
    hangingPiece: (_move, first) => {
      const left = isFeminine(first.piece) ? 'осталась' : 'остался';
      return [
        The(first) + ' ' + left + ' без защиты.',
        'Нечем защитить ' + the(first, 'acc') + '.',
      ];
    },
  };
}

export function motifRu(viewer: Viewer): MotifNamer {
  const sentences: MotifSentences = { ...attacksRu(viewer), ...strikesRu(viewer) };
  return (kind, move, pieces) => {
    // Said apart, plainly then square by square (coach/motif-fact.ts).
    if (kind === 'pinnedDefender' || isPressureKind(kind)) return null;
    const [first, second] = pieces;
    return first ? sentences[kind](move, first, second) : null;
  };
}

// The pressure that wins it, each piece by its square when it's one of several.
// Each sentence names its pieces in the case its own words demand.
type PressureSentence = (move: string, the: Namer, first: Named, second: Named) => Ways;

export function pressureRu(viewer: Viewer): PressureNamer {
  const the: Namer = (named, ruCase = 'nom') => ownedOn(viewer, named, ruCase);
  const PRESSURE: Readonly<Record<PressureKind, PressureSentence>> = {
    deflection: (move, the, defender, target) => {
      const overloaded = isFeminine(defender.piece) ? 'перегружена' : 'перегружен';
      const pron = pronoun(defender.piece, 'nom');
      return [
        move + ' отвлекает ' + the(defender, 'acc') + ', и ' + the(target) + ' теряется.',
        capitalize(the(defender)) +
          ' ' +
          overloaded +
          ': после ' +
          move +
          ' ' +
          pron +
          ' не может и взять в ответ, и защитить ' +
          the(target, 'acc') +
          '.',
        'После ' +
          move +
          ' ' +
          the(defender) +
          ' забирает в ответ и перестаёт защищать ' +
          the(target, 'acc') +
          '.',
      ];
    },
    chasedDefender: (move, the, defender, target) => [
      move + ' прогоняет ' + the(defender, 'acc') + ', и ' + the(target) + ' остаётся без защиты.',
      move + ' отгоняет ' + the(defender, 'acc') + ' от ' + the(target, 'gen') + '.',
    ],
    doubleAttack: (move, the, first, second) => [
      move + ' атакует ' + the(first, 'acc') + ' и ' + the(second, 'acc') + ' одновременно.',
      'Двойной удар ходом ' + move + ': на ' + the(first, 'acc') + ' и ' + the(second, 'acc') + '.',
    ],
    outnumbered: (_move, the, target) => {
      const attacked = isFeminine(target.piece) ? 'атакована' : 'атакован';
      const defended = isFeminine(target.piece) ? 'защищена' : 'защищён';
      return [
        capitalize(the(target)) + ' ' + attacked + ' большим числом фигур, чем ' + defended + '.',
        capitalize(the(target, 'acc')) + ' атакует больше фигур, чем защищает.',
        'У ' + the(target, 'gen') + ' не хватает защитников.',
      ];
    },
    attacked: (move, the, target) => {
      const pron = pronoun(target.piece, 'nom');
      return [
        move + ' нападает на ' + the(target, 'acc') + ', и ' + pron + ' теряется.',
        move + ' атакует ' + the(target, 'acc') + ' — спасти не удастся.',
      ];
    },
  };
  return (kind, move, pieces) => {
    const [first, second] = pieces;
    if (!first || pieces.length < PRESSURE_PIECES[kind]) return null;
    return PRESSURE[kind](move, the, first, second ?? first);
  };
}
