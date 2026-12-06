import { conceptsFr } from './fr-concepts.ts';
import type { Color, Piece } from '#shared/chess/index.ts';
import {
  agreement,
  capitalize,
  conjugate,
  owned,
  ownedBy,
  pairOf,
  partyOf,
  type Party,
  pronoun,
  putting,
  says,
} from './fr-grammar.ts';
import { routinesFr } from './fr-routines.ts';
import { betterMovesFr } from './fr-better.ts';
import { capturesFr } from './fr-captures.ts';
import { lineFactsFr } from './fr-lines.ts';
import { pinsFr } from './fr-pins.ts';
import { plansFr } from './fr-plans.ts';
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
  `${best} était mat en un coup.`,
  `Il y avait mat en un avec ${best}.`,
  `${best} matait sur-le-champ.`,
];

function matesFr(viewer: Viewer): MateSentences {
  const king = (color: Color): string => {
    if (viewer === null) return `le roi ${color === 'white' ? 'blanc' : 'noir'}`;
    return viewer === color ? 'ton roi' : 'le roi adverse';
  };
  return {
    checkmate: mated => [
      `Échec et mat : ${king(mated)} n’a plus aucune case.`,
      `Mat ! ${capitalize(king(mated))} est pris au piège.`,
      'Échec et mat, la partie est finie.',
    ],
    matedIn: (best, moves) =>
      moves === 1
        ? inOne(best)
        : [
            `${best} matait en ${moves}.`,
            `${best} donnait un mat en ${moves}.`,
            `Un mat en ${moves} commençait par ${best}.`,
          ],
    heldOutLonger: best => [
      `${best} tenait plus longtemps.`,
      `${best} retardait le mat.`,
      `Avec ${best}, le roi résistait plus longtemps.`,
    ],
    canForceMate: (color, reply) => [
      `${says(partyOf(viewer, color), 'peux', 'peut', 'peuvent')} maintenant forcer le mat, à commencer par ${reply}.`,
      `Ça permet un mat forcé, qui commence par ${reply}.`,
      `${reply} lance maintenant un mat forcé.`,
    ],
    matesNow: reply => [
      `Ça permet ${reply}, et c’est mat.`,
      `Désormais ${reply} fait mat tout de suite.`,
      `Plus rien n’arrête ${reply}, et c’est mat.`,
    ],
    wouldForceMate: (best, line, moves) => {
      if (line !== null)
        return [`Un mat forcé était là : ${line}.`, `Le mat était sur l’échiquier : ${line}.`];
      return moves === null
        ? [
            `${best} forçait le mat.`,
            `Un mat forcé était là, à commencer par ${best}.`,
            `${best} menait à un mat forcé.`,
          ]
        : [
            `${best} forçait le mat en ${moves}.`,
            `Un mat en ${moves} était là, à commencer par ${best}.`,
            `${best} menait à un mat forcé en ${moves}.`,
          ];
    },
    mateFollows: line => [`Le mat suit de force : ${line}.`, `Le mat est en route : ${line}.`],
    mateUnstoppable: line => [
      `Plus rien n’arrête le mat : ${line}.`,
      `Le mat ne peut plus être évité : ${line}.`,
    ],
    mateInOne: inOne,
  };
}

// What an error lets the opponent do: take a piece, fork, play a move.
type LossSentences = Pick<
  FactSentences,
  'leftUndefended' | 'answersAndWins' | 'allowsFork' | 'goesBack' | 'canPlay' | 'yourAnswer'
>;

function lossesFr(viewer: Viewer): LossSentences {
  const party = (color: Color): Party => partyOf(viewer, color);
  const the = (piece: Piece): string => owned(viewer, piece);
  const both = (first: Piece, second: Piece): string => pairOf(viewer, first, second);
  return {
    leftUndefended: ({ piece, square, reply }) => [
      `${capitalize(the(piece))} en ${square} n’est plus défendu${agreement(piece)} : ${reply} ${pronoun(piece)} gagne.`,
      `Plus rien ne défend ${the(piece)} en ${square} : ${reply} ${pronoun(piece)} prend.`,
      `${capitalize(the(piece))} en ${square} est en prise, et ${reply} ${pronoun(piece)} ramasse.`,
    ],
    answersAndWins: (color, { piece, square, reply }) => {
      const taker = party(color);
      return [
        `${says(taker, 'réponds', 'répond', 'répondent')} ${reply} et ${conjugate(taker, 'gagnes', 'gagne', 'gagnent')} ${the(piece)} en ${square}.`,
        `${reply} suit, et ${the(piece)} en ${square} tombe.`,
        `Après ${reply}, ${the(piece)} en ${square} est perdu${agreement(piece)}.`,
      ];
    },
    allowsFork: (reply, first, second) => [
      `Ça permet ${reply}, une fourchette sur ${both(first, second)}.`,
      `Désormais ${reply} fait une fourchette sur ${both(first, second)}.`,
      `Ça tombe dans ${reply}, une fourchette sur ${both(first, second)}.`,
    ],
    goesBack: (piece, square, reply) => [
      `Après ${reply}, ${the(piece)} n’a rien de mieux que de revenir en ${square} : du temps perdu.`,
      `Du temps perdu : après ${reply}, ${the(piece)} retourne aussitôt en ${square}.`,
      `${reply}, et ${the(piece)} repart en ${square} : un temps de perdu.`,
    ],
    canPlay: ({ side, reply, why, played, next: capture }) => {
      const player = party(side);
      const next = capture ? `, puis vient ${capture}` : '';
      // After the better move, « Ça » would point at it: the error is named instead.
      if (played !== null) {
        const lets = player.to === null ? `${played} te permet` : `${played} permet ${player.to}`;
        return [
          `Après ${played}, ${reply} arrive${why ? ` et ${why}` : ''}${next}.`,
          `${lets} de jouer ${reply}${why ? `, qui ${why}` : ''}${next}.`,
          `${played} ouvre la porte à ${reply}${why ? `, qui ${why}` : ''}${next}.`,
        ];
      }
      const lets = player.to === null ? 'Ça te permet' : `Ça permet ${player.to}`;
      if (why)
        return [
          `${lets} de jouer ${reply}, qui ${why}${next}.`,
          `Désormais ${reply} arrive, et ${why}${next}.`,
          `Ça ouvre la porte à ${reply}, qui ${why}${next}.`,
        ];
      return [
        `${lets} de jouer ${reply}.`,
        `${reply} devient possible.`,
        `Ça ouvre la porte à ${reply}.`,
        `Désormais ${reply} est jouable.`,
      ];
    },
    yourAnswer: reply => [
      `Ta meilleure réponse maintenant : ${reply}.`,
      `À toi de jouer ${reply}.`,
      `${reply} est ta meilleure réponse.`,
    ],
  };
}

// What a good move does: the error it punishes, the sacrifice, the only move, the fork.
type GoodMoveSentences = Pick<
  FactSentences,
  'punishesAtOnce' | 'offered' | 'offeredFor' | 'keepsAdvantage' | 'holdsPosition' | 'forks'
>;

const keepsAdvantageFr =
  (viewer: Viewer): FactSentences['keepsAdvantage'] =>
  color =>
    viewer === null || viewer === color
      ? [
          'Tout autre coup laissait filer l’avantage.',
          'C’était le seul moyen de garder l’avantage, et il a été trouvé.',
          'Tout le reste laissait échapper l’avantage.',
          'Le seul coup qui gardait l’avantage.',
        ]
      : [
          'L’adversaire trouve le seul coup qui garde l’avantage.',
          'Le seul coup qui gardait l’avantage adverse : pas de répit pour toi.',
          'Tout autre coup t’aurait donné des chances.',
        ];

function goodMovesFr(viewer: Viewer): GoodMoveSentences {
  const party = (color: Color): Party => partyOf(viewer, color);
  const the = (piece: Piece): string => owned(viewer, piece);
  return {
    punishesAtOnce: color => {
      const mistake = ownedBy(party(color), 'ton erreur', 'l’erreur');
      return [
        `${capitalize(mistake)} est punie aussitôt.`,
        `De quoi faire payer tout de suite ${mistake}.`,
        `Droit au but : ${mistake} ne reste pas impunie.`,
        `Pas de temps perdu : ${mistake} est punie.`,
      ];
    },
    offered: (piece, color) => {
      const taker = party(color);
      return [
        `${capitalize(the(piece))} est offert${agreement(piece)}, et ${taker.subject} ne ${conjugate(taker, 'peux', 'peut', 'peuvent')} pas ${pronoun(piece)} prendre sans risque.`,
        `${capitalize(the(piece))} est laissé${agreement(piece)} en prise exprès : ${pronoun(piece)} prendre coûterait cher.`,
        `Un sacrifice : ${the(piece)} est à prendre, mais pas gratuitement.`,
      ];
    },
    offeredFor: (piece, taken, color) => {
      const taker = party(color);
      return [
        `${capitalize(the(piece))} se donne pour ${the(taken)}, exprès : ${pronoun(piece)} reprendre coûterait cher.`,
        `Un sacrifice : ${the(piece)} contre ${the(taken)}, et ${taker.subject} ne ${conjugate(taker, 'peux', 'peut', 'peuvent')} pas ${pronoun(piece)} reprendre sans risque.`,
      ];
    },
    keepsAdvantage: keepsAdvantageFr(viewer),
    holdsPosition: color => {
      const holder = party(color);
      return [
        `Tout autre coup ${putting(holder, 'mettait')} en difficulté.`,
        holder.object === null
          ? 'C’était le seul coup qui ne te mettait pas en difficulté.'
          : `C’était le seul coup qui ne mettait pas ${holder.object} en difficulté.`,
        `Tout le reste ${putting(holder, 'mettait')} en danger.`,
        holder.object === null
          ? 'Le seul coup qui te tirait d’affaire.'
          : `Le seul coup qui tirait ${holder.object} d’affaire.`,
      ];
    },
    forks: (first, second) => [
      `Une fourchette : ${pairOf(viewer, first, second)} sont attaqué${agreement(first) && agreement(second) ? 'es' : 's'} à la fois.`,
      `Une fourchette, sur ${pairOf(viewer, first, second)}.`,
      `Fourchette ! ${capitalize(pairOf(viewer, first, second))} sont pris${agreement(first) && agreement(second) ? 'es' : ''} en même temps.`,
    ],
  };
}

// What a routine move does: castle, promote, check.
export const factsFr = (viewer: Viewer): FactSentences => ({
  ...matesFr(viewer),
  ...lossesFr(viewer),
  ...goodMovesFr(viewer),
  ...routinesFr(viewer),
  ...capturesFr(viewer),
  ...betterMovesFr(viewer),
  ...lineFactsFr(viewer),
  ...conceptsFr(viewer),
  ...plansFr(viewer),
  ...pinsFr(viewer),
});
