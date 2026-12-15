import type { Color, Piece } from '#shared/chess/index.ts';
import {
  capitalize,
  conjugate,
  countOf,
  materialRu,
  owned,
  partyOf,
  type Party,
  ruPlural,
  soon,
  within,
} from './ru-grammar.ts';
import { motifRu, pressureRu } from './ru-motifs.ts';
import type { LineFacts, Viewer, Ways } from './types.ts';

// The sentences read off the engine's lines: what a line wins, and the threats.

type GainSentences = Pick<LineFacts, 'forcesMate' | 'losesMaterial' | 'wouldHaveWon' | 'winsAlong'>;

function gainsRu(viewer: Viewer): GainSentences {
  const party = (color: Color): Party => partyOf(viewer, color);
  return {
    forcesMate: (color, line) => [
      capitalize(party(color).nom) +
        ' ' +
        conjugate(party(color), 'можешь', 'может', 'могут') +
        ' теперь форсировать мат: ' +
        line +
        '.',
      'Форсированный мат неизбежен: ' + line + '.',
      'Мат неотвратим: ' + line + '.',
    ],
    losesMaterial: (color, { material, line, moves }, threatened) => {
      const winner = party(color);
      const wins =
        winner.nom +
        ' ' +
        conjugate(winner, 'выигрываешь', 'выигрывает', 'выигрывают') +
        ' ' +
        material +
        ' ' +
        within(moves);
      if (threatened)
        return [
          'Угроза всё ещё в силе, и ' + wins + ': ' + line + '.',
          'Это оставляет угрозу, и ' + wins + ': ' + line + '.',
        ];
      return [
        capitalize(wins) + ': ' + line + '.',
        line + ': ' + wins + '.',
        'Это отдаёт ' + material + ' ' + within(moves) + ': ' + line + '.',
        line + ' забирает ' + material + '.',
      ];
    },
    wouldHaveWon: (color, { material, line, moves }) => [
      'Лучше было бы выиграть ' + material + ' ' + soon(moves) + ': ' + line + '.',
      capitalize(party(color).nom) +
        ' ' +
        conjugate(party(color), 'мог', 'мог', 'могли') +
        ' выиграть ' +
        material +
        ' ' +
        soon(moves) +
        ': ' +
        line +
        '.',
      'Был способ выиграть ' + material + ' ' + soon(moves) + ': ' + line + '.',
      'Был шанс выиграть ' + material + ' ' + soon(moves) + ': ' + line + '.',
    ],
    winsAlong: ({ material, line, moves }) => [
      'Это выигрывает ' + material + ' ' + soon(moves) + ': ' + line + '.',
      'Это забирает ' + material + ' ' + soon(moves) + ': ' + line + '.',
      'Это приносит ' + material + ' ' + soon(moves) + ': ' + line + '.',
      'В итоге выигрывается материал (' + material + ') ' + soon(moves) + ': ' + line + '.',
    ],
  };
}

type ThreatSentences = Pick<LineFacts, 'stopsThreat' | 'escapes' | 'threatens'>;

type MateStopSentences = Pick<LineFacts, 'stopsMate' | 'stopsLongMate'>;

type MateThreatenSentences = Pick<LineFacts, 'threatensMate' | 'takesAndThreatensMate'>;

function threatsRu(viewer: Viewer): ThreatSentences {
  const the = (piece: Piece): string => capitalize(owned(viewer, piece));
  return {
    stopsThreat: (threat, material) => [
      'Это предотвращает ход ' + threat + ', который выиграл бы ' + material + '.',
      'Ход ' + threat + ' больше не проходит — он выиграл бы ' + material + '.',
      'Угроза ' + threat + ' снята: этот ход выиграл бы ' + material + '.',
      'Надёжная защита: ' + threat + ' выиграл бы ' + material + '.',
    ],
    escapes: (piece, threat) => [
      the(piece) + ' уходит из-под удара ' + threat + '.',
      the(piece) + ' отступает вне досягаемости ' + threat + '.',
      the(piece) + ' уклоняется от ' + threat + '.',
      the(piece) + ' уходит от ' + threat + ' в последний момент.',
    ],
    threatens: (threat, material, direct) =>
      direct
        ? threatensRu(threat, material)
        : [
            'Угроза начинается с ' + threat + ' и выигрывает ' + material + '.',
            threat + ' начал бы вариант, выигрывающий ' + material + '.',
          ],
  };
}

const threatensRu = (threat: string, material: string): Ways => [
  'Угроза — ' + threat + ' на следующем ходу: этот ход выигрывает ' + material + '.',
  'Теперь грозит ход ' + threat + ', выигрывающий ' + material + '.',
  'Следующим грозит ' + threat + ', выигрывающий ' + material + '.',
  threat + ' висит в воздухе и выиграл бы ' + material + '.',
];

// A mate stopped, maybe at a cost: "жертвуя" takes the instrumental, "стоит" the genitive.
function mateStopsRu(viewer: Viewer): MateStopSentences {
  const the = (piece: Piece): string => owned(viewer, piece);
  const theIns = (piece: Piece): string => owned(viewer, piece, 'ins');
  const theGen = (piece: Piece): string => owned(viewer, piece, 'gen');
  return {
    stopsMate: (line, cost) =>
      cost
        ? [
            'Это останавливает мат (' + line + '), жертвуя ' + theIns(cost) + '.',
            capitalize(the(cost)) + ' жертвуется, чтобы остановить мат: ' + line + '.',
            'Грозил мат (' + line + '): защита стоит ' + theGen(cost) + '.',
          ]
        : [
            'Мат остановлен: ' + line + '.',
            'Это парирует угрозу мата: ' + line + '.',
            'Грозил мат, и этот ход его останавливает: ' + line + '.',
          ],
    stopsLongMate: (moves, first, cost) => {
      const mateIn = `мат в ${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')}`;
      return cost
        ? [
            'Это останавливает ' +
              mateIn +
              ', начиная с ' +
              first +
              ', жертвуя ' +
              theIns(cost) +
              '.',
            capitalize(the(cost)) +
              ' жертвуется, чтобы парировать ' +
              mateIn +
              ', начиная с ' +
              first +
              '.',
          ]
        : [
            'Это останавливает ' + mateIn + ', начиная с ' + first + '.',
            'Это парирует ' + mateIn + ', начиная с ' + first + '.',
            'Грозил ' + mateIn + ', начиная с ' + first + ': теперь угроза снята.',
          ];
    },
  };
}

// A mate threatened, maybe by a capture: "берёт" takes the accusative; the
// threat is active ("угрожает мат"), never the passive calque "мат угрожается".
function mateThreatensRu(viewer: Viewer): MateThreatenSentences {
  const the = (piece: Piece): string => owned(viewer, piece);
  const theAcc = (piece: Piece): string => owned(viewer, piece, 'acc');
  return {
    threatensMate: (threat, moves) =>
      moves <= 1
        ? [
            'Угрожает мат на следующем ходу: ' + threat + '.',
            threat + ' поставил бы мат на следующем ходу.',
            'Угрожает мат в один ход: ' + threat + '.',
          ]
        : [
            'Угрожает мат ' + within(moves) + ', начиная с ' + threat + '.',
            'Мат ' + within(moves) + ' висит в воздухе, начиная с ' + threat + '.',
            'Атака угрожает матом ' + within(moves) + ', начиная с ' + threat + '.',
          ],
    takesAndThreatensMate: (piece, threat, moves) =>
      moves <= 1
        ? [
            'Это забирает ' + theAcc(piece) + ' и угрожает матом: ' + threat + '.',
            capitalize(the(piece)) + ' теряется, а ' + threat + ' грозит матом на следующем ходу.',
          ]
        : [
            'Это забирает ' +
              theAcc(piece) +
              ' и угрожает матом ' +
              within(moves) +
              ', начиная с ' +
              threat +
              '.',
            capitalize(the(piece)) +
              ' теряется, и мат ' +
              within(moves) +
              ' висит в воздухе, начиная с ' +
              threat +
              '.',
          ],
  };
}

function inBetweenRu(retake: string, check: boolean, moves: number): Ways {
  if (moves > 1)
    return [
      'Промежуточный шах: ' +
        retake +
        ' может подождать ' +
        countOf(moves) +
        ' ' +
        ruPlural(moves, 'ход', 'хода', 'ходов') +
        ', фигура никуда не денется.',
      'Сначала шах, а ' +
        retake +
        ' никуда не денется — через ' +
        countOf(moves) +
        ' ' +
        ruPlural(moves, 'ход', 'хода', 'ходов') +
        '.',
    ];
  return check
    ? [
        'Промежуточный шах: ' + retake + ' последует сразу после.',
        'Сначала шах, затем ' + retake + '.',
        'Куда спешить со взятием: сначала шах, затем ' + retake + '.',
      ]
    : [
        'Промежуточный ход: ' + retake + ' последует сразу после.',
        'Куда спешить со взятием: ' + retake + ' может подождать ход.',
        'Сначала этот ход, затем ' + retake + '.',
      ];
}

export const lineFactsRu = (viewer: Viewer): LineFacts => ({
  motif: motifRu(viewer),
  pressure: pressureRu(viewer),
  nextUp: (next, why) => [
    'Следующим: ' + next + ', ' + why + '.',
    'Идея: ' + next + ' следующим, ' + why + '.',
    'А потом ' + next + ', ' + why + '.',
  ],
  inBetween: inBetweenRu,
  material: materialRu,
  ...gainsRu(viewer),
  ...threatsRu(viewer),
  ...mateStopsRu(viewer),
  ...mateThreatensRu(viewer),
});
