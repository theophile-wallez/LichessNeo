import type { MoveClass } from '#page/review/classes/classes.ts';
import type { GameOverTexts } from './texts.ts';

type Forms = readonly [one: string, many: string];

const FR_COUNTS: Readonly<Record<MoveClass, Forms>> = {
  brilliant: ['coup brillant', 'coups brillants'],
  great: ['excellent coup', 'excellents coups'],
  book: ['coup théorique', 'coups théoriques'],
  best: ['meilleur coup', 'meilleurs coups'],
  excellent: ['très bon coup', 'très bons coups'],
  good: ['bon coup', 'bons coups'],
  inaccuracy: ['imprécision', 'imprécisions'],
  mistake: ['erreur', 'erreurs'],
  miss: ['coup manqué', 'coups manqués'],
  blunder: ['gaffe', 'gaffes'],
};

export const fr: GameOverTexts = {
  title: (result, opponent) =>
    ({ win: `Vous avez battu ${opponent} !`, loss: 'Vous avez perdu', draw: 'Partie nulle' })[
      result
    ],
  watchedTitle: winner =>
    winner === null ? 'Partie nulle' : `Victoire des ${winner === 'white' ? 'Blancs' : 'Noirs'}`,
  results: { win: 'Victoire', loss: 'Défaite', draw: 'Nulle' },
  accuracy: 'précision',
  reasons: {
    mate: 'par échec et mat',
    resign: 'par abandon',
    time: 'au temps',
    left: 'par forfait',
    stalemate: 'par pat',
    draw: '',
    other: '',
  },
  winner: 'Vainqueur',
  kingLabels: {
    mate: 'Échec et mat',
    resign: 'Abandon',
    time: 'Temps écoulé',
    left: 'Forfait',
    stalemate: 'Pat',
    draw: 'Nulle',
    other: 'Défaite',
  },
  drawLabel: 'Nulle',
  analysing: 'Un instant, le temps que votre Débrief se prépare…',
  verdict: (result, accuracy) => {
    const opening = { win: 'Belle victoire !', loss: 'Pas cette fois !', draw: 'Partie serrée !' };
    if (accuracy === null) return `${opening[result]} Voyons la partie ensemble.`;
    const close = result === 'loss' ? ' Voyons où elle s’est jouée.' : '';
    return `${opening[result]} Vous avez joué avec ${accuracy} de précision.${close}`;
  },
  failed: 'Je n’ai pas pu analyser la partie ici : le Débrief vous montrera tout.',
  anonymous: 'Anonyme',
  fold: { hide: 'Masquer le coach', show: 'Afficher le coach' },
  // French counts 0 and 1 as singular.
  countLabel: (moveClass, count) => FR_COUNTS[moveClass][count > 1 ? 1 : 0],
};
