import { conceptsRu } from './ru-concepts.ts';
import type { Color, Piece } from '#shared/chess/index.ts';
import {
  capitalize,
  conjugate,
  isFeminine,
  owned,
  pairOf,
  partyOf,
  ruPlural,
  says,
  type Party,
  type RuCase,
} from './ru-grammar.ts';
import { routinesRu } from './ru-routines.ts';
import { betterMovesRu } from './ru-better.ts';
import { capturesRu } from './ru-captures.ts';
import { lineFactsRu } from './ru-lines.ts';
import { pinsRu } from './ru-pins.ts';
import { plansRu } from './ru-plans.ts';
import type { FactSentences, Viewer, Ways } from './types.ts';

// A mate given, let in, slowed down or missed.
type MateSentences = Pick<
  FactSentences,
  | 'checkmate'
  | 'matedIn'
  | 'heldOutLonger'
  | 'canForceMate'
  | 'matesNow'
  | 'mateFollows'
  | 'mateUnstoppable'
  | 'wouldForceMate'
  | 'mateInOne'
>;

// A mate in one, missed.
const inOne = (best: string): Ways => [
  `${best} ставил мат в один ход.`,
  `Ход ${best} давал мат в один ход.`,
  `${best} ставил мат сразу.`,
];

function matesRu(viewer: Viewer): MateSentences {
  const king = (color: Color, ruCase: RuCase = 'nom'): string =>
    owned(viewer, { color, role: 'king' }, ruCase);
  return {
    checkmate: color => [
      `Мат: ${king(color, 'dat')} некуда уйти.`,
      `Мат! ${capitalize(king(color))} пойман.`,
      'Мат — партия окончена.',
    ],
    matedIn: (best, moves) =>
      moves === 1
        ? inOne(best)
        : [
            `${best} давал мат в ${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')}.`,
            `Ход ${best} вёл к мату в ${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')}.`,
            `Мат в ${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')} начинался с ${best}.`,
          ],
    heldOutLonger: best => [
      `Ход ${best} позволил бы продержаться дольше.`,
      `${best} отсрочил бы мат.`,
      `После ${best} король продержался бы дольше.`,
    ],
    canForceMate: (color, reply) => [
      `${says(partyOf(viewer, color), 'теперь можешь форсировать мат', 'теперь может форсировать мат', 'теперь могут форсировать мат')}, начиная с ${reply}.`,
      `Это допускает форсированный мат, начиная с ${reply}.`,
      `С ${reply} начинается форсированный мат.`,
    ],
    matesNow: reply => [
      `Это допускает ${reply} — и сразу мат.`,
      `Теперь ${reply} ставит мат сразу.`,
      `Ничто не мешает ${reply}, и это мат.`,
    ],
    wouldForceMate: (best, line, moves) => {
      if (line !== null) return [`Был форсированный мат: ${line}.`, `Мат был на доске: ${line}.`];
      return moves === null
        ? [
            `${best} начинал форсированный мат.`,
            `Был форсированный мат, начиная с ${best}.`,
            `${best} вёл к форсированному мату.`,
          ]
        : [
            `${best} давал форсированный мат в ${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')}.`,
            `На доске был мат в ${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')}, начиная с ${best}.`,
            `${best} вёл к форсированному мату в ${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')}.`,
          ];
    },
    mateFollows: line => [`Далее следует форсированный мат: ${line}.`, `Мат неизбежен: ${line}.`],
    mateUnstoppable: line => [`Мат уже не остановить: ${line}.`, `Мата уже не избежать: ${line}.`],
    mateInOne: inOne,
  };
}

// What an error lets the opponent do: take a piece, fork, play a move.
type LossSentences = Pick<
  FactSentences,
  'leftUndefended' | 'answersAndWins' | 'allowsFork' | 'goesBack' | 'canPlay' | 'yourAnswer'
>;

// The reply an error lets in: "позволяет" takes the dative, and the reader's
// side its own verb form.
const canPlayRu =
  (viewer: Viewer): FactSentences['canPlay'] =>
  ({ side, reply, why, played, next }) => {
    const player = partyOf(viewer, side);
    const what = `${why ? `, ${why}` : ''}${next ? `, а затем следует ${next}` : ''}`;
    if (played !== null)
      return [
        `После ${played} следует ${reply}${what}.`,
        `${played} позволяет ${player.dat} сыграть ${reply}${what}.`,
        `${played} открывает ход ${reply}${what}.`,
      ];
    if (what)
      return [
        `Это позволяет ${player.dat} сыграть ${reply}${what}.`,
        `Теперь следует ${reply}${what}.`,
        `Это открывает ход ${reply}${what}.`,
      ];
    return [
      `Это позволяет ${player.dat} сыграть ${reply}.`,
      `Становится возможным ${reply}.`,
      `Теперь ${player.nom} ${conjugate(player, 'можешь', 'может', 'могут')} сыграть ${reply}.`,
      `Это открывает дорогу ходу ${reply}.`,
    ];
  };

function lossesRu(viewer: Viewer): LossSentences {
  const party = (color: Color): Party => partyOf(viewer, color);
  const the = (piece: Piece): string => owned(viewer, piece);
  const theAcc = (piece: Piece): string => owned(viewer, piece, 'acc');
  return {
    leftUndefended: ({ piece, square, reply }) => {
      const pron = isFeminine(piece) ? 'её' : 'его';
      return [
        `${capitalize(the(piece))} на ${square} остаётся без защиты: ${reply} забирает ${pron}.`,
        `Ничто больше не защищает ${theAcc(piece)} на ${square}: ${reply} берёт ${pron}.`,
        `${capitalize(the(piece))} на ${square} висит, и ${reply} забирает ${pron}.`,
      ];
    },
    answersAndWins: (color, { piece, square, reply }) => {
      const taker = party(color);
      return [
        `${says(taker, 'отвечаешь', 'отвечает', 'отвечают')} ${reply} и ${conjugate(taker, 'выигрываешь', 'выигрывает', 'выигрывают')} ${theAcc(piece)} на ${square}.`,
        `Следует ${reply} с выигрышем ${owned(viewer, piece, 'gen')} на ${square}.`,
        `После ${reply} ${the(piece)} на ${square} теряется.`,
      ];
    },
    allowsFork: (reply, first, second) => [
      `Это допускает вилку ${reply} на ${pairOf(viewer, first, second, 'acc')}.`,
      `Теперь ${reply} ставит вилку на ${pairOf(viewer, first, second, 'acc')}.`,
      `Это попадает под вилку ${reply} на ${pairOf(viewer, first, second, 'acc')}.`,
    ],
    goesBack: (piece, square, reply) => [
      `После ${reply} ${theAcc(piece)} приходится возвращать на ${square}: потерян темп.`,
      `Потеря времени: после ${reply} ${the(piece)} сразу возвращается на ${square}.`,
      `${reply}, и ${the(piece)} возвращается на ${square}: потерянный темп.`,
    ],
    canPlay: canPlayRu(viewer),
    yourAnswer: reply => [
      `Твой лучший ответ сейчас — ${reply}.`,
      `Теперь лучший ход — ${reply}.`,
      `${reply} — твой лучший ответ.`,
    ],
  };
}

// What a good move does: the error it punishes, the sacrifice, the only move, the fork.
type GoodMoveSentences = Pick<
  FactSentences,
  'punishesAtOnce' | 'offered' | 'offeredFor' | 'keepsAdvantage' | 'holdsPosition' | 'forks'
>;

const keepsAdvantageRu =
  (viewer: Viewer): FactSentences['keepsAdvantage'] =>
  color =>
    viewer === null || viewer === color
      ? [
          'Любой другой ход упустил бы преимущество.',
          'Единственный способ сохранить преимущество — и он найден.',
          'Любой другой ход отдал бы перевес.',
          'Единственный ход, сохраняющий преимущество.',
        ]
      : [
          'Соперник находит единственный ход, сохраняющий преимущество.',
          'Единственный ход, сохранивший перевес соперника: никакой передышки для тебя.',
          'Любой другой ход дал бы тебе шансы.',
        ];

function goodMovesRu(viewer: Viewer): GoodMoveSentences {
  const party = (color: Color): Party => partyOf(viewer, color);
  const the = (piece: Piece): string => owned(viewer, piece);
  const theAcc = (piece: Piece): string => owned(viewer, piece, 'acc');
  return {
    punishesAtOnce: color => {
      const mover = party(color);
      const mistakeNom = mover.person === 'ty' ? 'твоя ошибка' : `ошибка ${mover.gen}`;
      const mistakeAcc = mover.person === 'ty' ? 'твою ошибку' : `ошибку ${mover.gen}`;
      return [
        `${capitalize(mistakeNom)} наказана сразу.`,
        `За ${mistakeAcc} приходится платить сразу.`,
        `Без пощады: ${mistakeNom} не остаётся безнаказанной.`,
        `Без потери времени: ${mistakeNom} наказана.`,
      ];
    },
    offered: (piece, color) => {
      const taker = party(color);
      const fem = isFeminine(piece);
      const pron = fem ? 'её' : 'его';
      return [
        `${capitalize(the(piece))} под боем, но ${taker.nom} ${conjugate(taker, 'не можешь', 'не может', 'не могут')} безопасно забрать ${pron}.`,
        `${capitalize(the(piece))} подставлен${fem ? 'а' : ''} специально: взятие дорого обойдётся ${taker.dat}.`,
        `Жертва: ${theAcc(piece)} можно взять, но не бесплатно.`,
      ];
    },
    offeredFor: (piece, taken, color) => {
      const taker = party(color);
      const fem = isFeminine(piece);
      const pron = fem ? 'её' : 'его';
      return [
        `${capitalize(the(piece))} жертвуется за ${theAcc(taken)} специально: ответное взятие дорого обойдётся ${taker.dat}.`,
        `Жертва: ${the(piece)} за ${theAcc(taken)}, и ${taker.nom} ${conjugate(taker, 'не можешь', 'не может', 'не могут')} безопасно взять ${pron} обратно.`,
      ];
    },
    keepsAdvantage: keepsAdvantageRu(viewer),
    holdsPosition: color => {
      const holder = party(color).acc;
      return [
        `Любой другой ход поставил бы ${holder} в худшее положение.`,
        `Единственный ход, который не ставит ${holder} в худшее положение.`,
        `Любой другой ход оставил бы ${holder} в беде.`,
        `Единственный ход, который спасает ${holder} от беды.`,
      ];
    },
    forks: (first, second) => [
      `Вилка: ${pairOf(viewer, first, second)} под ударом одновременно.`,
      `Вилка на ${pairOf(viewer, first, second, 'acc')}.`,
      `Вилка! ${capitalize(pairOf(viewer, first, second))} атакованы одновременно.`,
    ],
  };
}

// What a routine move does: castle, promote, check.
export const factsRu = (viewer: Viewer): FactSentences => ({
  ...matesRu(viewer),
  ...lossesRu(viewer),
  ...goodMovesRu(viewer),
  ...routinesRu(viewer),
  ...capturesRu(viewer),
  ...betterMovesRu(viewer),
  ...lineFactsRu(viewer),
  ...conceptsRu(viewer),
  ...plansRu(viewer),
  ...pinsRu(viewer),
});
