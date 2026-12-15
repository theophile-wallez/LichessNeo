import type { Color, Piece } from '#shared/chess/index.ts';
import { capitalize, owned, pairOf, partyOf, type Party } from './ru-grammar.ts';
import type { FactSentences, Viewer } from './types.ts';

// The move that was better than the one played, and what it did, said after
// it: "Better was Nf6, developing your knight."
type BetterMoveSentences = Pick<
  FactSentences,
  | 'missedPunishment'
  | 'unfinishedPunishment'
  | 'strongerCapture'
  | 'morePrecise'
  | 'betterMove'
  | 'littleMorePrecise'
  | 'missedFork'
  | 'opponentMissed'
>;

// The side's last move or earlier mistake, as the subject: "твой последний ход",
// "последний ход соперника", "последний ход белых".
function lastMove(party: Party, earlier = false): string {
  const prefix = earlier ? 'предыдущий ход' : 'последний ход';
  return party.person === 'ty' ? `Твой ${prefix}` : `${capitalize(prefix)} ${party.gen}`;
}

// The side's mistake, in the case the sentence needs: "твоя ошибка",
// "ошибку соперника", "ошибку белых".
function mistake(party: Party, acc = false): string {
  if (party.person === 'ty') return acc ? 'твою ошибку' : 'твоя ошибка';
  return acc ? `ошибку ${party.gen}` : `ошибка ${party.gen}`;
}

// What a miss let go.
function missesRu(
  viewer: Viewer,
): Pick<BetterMoveSentences, 'missedPunishment' | 'unfinishedPunishment'> {
  const party = (color: Color): Party => partyOf(viewer, color);
  return {
    missedPunishment: (color, best, why) => {
      const mover = party(color);
      const what = why ? `, ${why}` : '';
      return [
        `${lastMove(mover)} был ошибкой, и ${best} наказал бы её${what}.`,
        `${capitalize(mistake(mover))} остаётся безнаказанной: ответом было ${best}${what}.`,
        `Упущено: ${best} сразу наказывал за ${mistake(mover, true)}${what}.`,
      ];
    },
    unfinishedPunishment: (color, best) => {
      const mover = party(color);
      return [
        `${lastMove(mover, true)} был ошибкой, которую ещё можно было наказать: ${best} довёл бы дело до конца.`,
        `За ${mistake(mover, true)} всё ещё можно было наказать: ${best} завершал начатое.`,
        `Дело не доведено до конца: ${best} всё ещё наказывал за ${mistake(mover, true)}.`,
      ];
    },
  };
}

// The opponent's better move, told to the reader: what it missed, not a lesson.
const opponentMissedRu: FactSentences['opponentMissed'] = (best, why, slight) => {
  if (why)
    return slight
      ? [`Соперник упустил ${best}, ${why}.`, `Чуть сильнее для соперника было ${best}, ${why}.`]
      : [
          `Сопернику следовало сыграть ${best}, ${why}.`,
          `Лучше для соперника было ${best}, ${why}.`,
        ];
  return slight
    ? [
        `Соперник упустил ${best}, чуть сильнее.`,
        `Небольшая неточность: у соперника был ход ${best}.`,
      ]
    : [
        `Сопернику следовало сыграть ${best}.`,
        `Лучше для соперника было ${best}.`,
        `Соперник упустил здесь ${best}.`,
      ];
};

export function betterMovesRu(viewer: Viewer): BetterMoveSentences {
  const theAcc = (piece: Piece): string => owned(viewer, piece, 'acc');
  const theGen = (piece: Piece): string => owned(viewer, piece, 'gen');
  const bothAcc = (first: Piece, second: Piece): string => pairOf(viewer, first, second, 'acc');
  return {
    ...missesRu(viewer),
    strongerCapture: (best, piece) => [
      `Ход ${best}, забирая ${theAcc(piece)}, был сильнее.`,
      `Взятие ${theGen(piece)} ходом ${best} было сильнее.`,
      `Сильнее было ${best} со взятием ${theGen(piece)}.`,
    ],
    morePrecise: (best, why) =>
      why
        ? [
            `Ход ${best} был точнее, ${why}.`,
            `Лучше здесь было ${best}, ${why}.`,
            `Точнее было ${best}, ${why}.`,
          ]
        : [
            `Ход ${best} был точнее.`,
            `${best} здесь было лучше.`,
            `Точнее было сыграть ${best}.`,
            `${best} было чище.`,
          ],
    betterMove: (best, why) =>
      why
        ? [
            `Лучше было ${best}, ${why}.`,
            `${best} был лучшим ходом, ${why}.`,
            `Правильным ходом было ${best}, ${why}.`,
          ]
        : [
            `${best} был лучшим ходом.`,
            `Лучше было ${best}.`,
            `Здесь требовалось ${best}.`,
            `Правильным ходом был ${best}.`,
          ],
    littleMorePrecise: (best, why) =>
      why
        ? [
            `Ход ${best} был чуть точнее, ${why}.`,
            `${best} было немного лучше, ${why}.`,
            `Чуть лучше было ${best}, ${why}.`,
          ]
        : [
            `Ход ${best} был чуть точнее.`,
            `${best} было немного лучше.`,
            `Немного точнее было ${best}.`,
            `${best} было чуть сильнее.`,
          ],
    opponentMissed: opponentMissedRu,
    missedFork: (best, first, second) => [
      `${best} ставил вилку, атакуя ${bothAcc(first, second)}.`,
      `${best} делал вилку на ${bothAcc(first, second)}.`,
      `Здесь была вилка: ${best} на ${bothAcc(first, second)}.`,
    ],
  };
}
