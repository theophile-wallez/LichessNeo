import type { MoveClass } from '#page/review/classes/classes.ts';
import type { GameOverTexts } from './texts.ts';

type Forms = readonly [one: string, many: string];

const EN_COUNTS: Readonly<Record<MoveClass, Forms>> = {
  brilliant: ['brilliant move', 'brilliant moves'],
  great: ['great move', 'great moves'],
  book: ['book move', 'book moves'],
  best: ['best move', 'best moves'],
  excellent: ['excellent move', 'excellent moves'],
  good: ['good move', 'good moves'],
  inaccuracy: ['inaccuracy', 'inaccuracies'],
  mistake: ['mistake', 'mistakes'],
  miss: ['miss', 'misses'],
  blunder: ['blunder', 'blunders'],
};

export const en: GameOverTexts = {
  title: (result, opponent) =>
    ({ win: `You beat ${opponent}!`, loss: 'You lost', draw: 'Draw' })[result],
  watchedTitle: winner =>
    winner === null ? 'Draw' : `${winner === 'white' ? 'White' : 'Black'} won`,
  results: { win: 'Victory', loss: 'Defeat', draw: 'Draw' },
  accuracy: 'accuracy',
  reasons: {
    mate: 'by checkmate',
    resign: 'by resignation',
    time: 'on time',
    left: 'by abandonment',
    stalemate: 'by stalemate',
    draw: '',
    other: '',
  },
  winner: 'Winner',
  kingLabels: {
    mate: 'Checkmate',
    resign: 'Resigned',
    time: 'Time out',
    left: 'Abandoned',
    stalemate: 'Stalemate',
    draw: 'Draw',
    other: 'Lost',
  },
  drawLabel: 'Draw',
  analysing: 'One moment while your Debrief loads…',
  verdict: (result, accuracy) => {
    const opening = { win: 'Well played!', loss: 'Not this time!', draw: 'A close game!' };
    if (accuracy === null) return `${opening[result]} Let’s look at the game together.`;
    const close = result === 'loss' ? ' Let’s see where it turned.' : '';
    return `${opening[result]} You played with ${accuracy} accuracy.${close}`;
  },
  failed: 'I couldn’t analyse the game here: the Debrief will show you everything.',
  anonymous: 'Anonymous',
  fold: { hide: 'Hide the coach', show: 'Show the coach' },
  countLabel: (moveClass, count) => EN_COUNTS[moveClass][count === 1 ? 0 : 1],
};
