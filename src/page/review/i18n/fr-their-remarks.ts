import { remarksFr } from './fr-remarks.ts';
import type { RemarkPools } from './types.ts';

// The remarks on the opponent's moves, for a reader who played the game: what
// the move means for them, never praise or advice for the opponent. Errors keep
// the reader's pools: the comment never remarks on one (coach/explanation.ts).

export const theirRemarksFr: RemarkPools = {
  ...remarksFr,
  brilliant: [
    'Un sacrifice correct de l’adversaire : prudence !',
    'L’adversaire lâche du matériel, et ça marche. Reste vigilant !',
    'Un vrai coup de l’adversaire : sors ta meilleure défense.',
    'Audacieux, et juste. Regarde bien ce que ça menace.',
  ],
  great: [
    'L’adversaire trouve le seul bon coup : reste concentré.',
    'Pas de faux pas de l’adversaire au moment clé.',
    'L’adversaire ne craque pas : il te faut une nouvelle idée.',
    'Un coup difficile à trouver. À toi d’être précis !',
  ],
  best: [
    'Le meilleur coup de l’adversaire : à toi d’être précis.',
    'Un coup fort : regarde bien ce qu’il vise.',
    'L’adversaire joue le coup du moteur. Reste concentré !',
    'Pas de cadeau cette fois : il faudra le mériter.',
    'Précis de la part de l’adversaire : garde ta concentration.',
    'L’adversaire ne se trompe pas. À toi de faire pareil !',
    'Un coup précis : réfléchis bien avant de répondre.',
  ],
  excellent: [
    'Un coup fort : pas de cadeau pour toi.',
    'L’adversaire tient bon. Reste patient.',
    'Presque le meilleur coup : reste prudent.',
    'Du bon jeu de l’adversaire : trouve ta meilleure réponse.',
    'L’adversaire garde le cap. À toi de jouer !',
  ],
  good: [
    'Pas le plus précis de l’adversaire : cherche ta chance.',
    'Un peu lent de la part de l’adversaire : sauras-tu en profiter ?',
    'Jouable, mais ça te laisse un peu d’air.',
    'L’adversaire joue la sécurité. À toi de jouer !',
  ],
  mate: [
    'Échec et mat : l’adversaire gagne celle-ci.',
    'Et c’est mat. La prochaine sera pour toi !',
    'Ton roi n’a plus de case. Mat.',
  ],
  mating: [
    'Le filet de mat se resserre autour de ton roi.',
    'L’adversaire resserre l’étau sur ton roi.',
    'Ton roi manque de cases.',
    'Le mat approche : cherche la défense la plus longue.',
  ],
  castle: [
    'L’adversaire met son roi à l’abri.',
    'Le roi adverse est à l’abri : fais ton plan en conséquence.',
    'Roque : les tours adverses vont se connecter.',
  ],
  promote: [
    'L’adversaire a une nouvelle dame. Danger !',
    'Promotion pour l’adversaire : sors ta meilleure défense.',
    'Ce pion est allé jusqu’au bout. Attention !',
  ],
  check: [
    'Échec ! Trouve la case la plus sûre pour ton roi.',
    'Un échec : il faut y répondre d’abord.',
    'L’adversaire fait échec : garde ton calme et regarde bien.',
    'Échec, et ton roi doit y faire face.',
  ],
  capture: [
    'L’adversaire prend : regarde ce qui reste en prise.',
    'Du matériel change de mains : refais le compte.',
    'Une prise de l’adversaire, comme prévu.',
  ],
  winning: [
    'L’adversaire gagne maintenant : complique-lui la tâche.',
    'Une position gagnante pour l’adversaire : cherche des pièges !',
    'L’adversaire n’a plus qu’à conclure. N’abandonne pas !',
    'Ça gagne pour l’adversaire : accroche-toi.',
  ],
  defending: [
    'L’adversaire s’accroche : garde la pression.',
    'En difficulté, l’adversaire résiste. Reste patient.',
    'L’adversaire se défend encore : rien ne presse.',
  ],
};
