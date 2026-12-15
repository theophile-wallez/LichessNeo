import { createElement, queryOne, setData } from '#shared/dom.ts';
import type { Feature } from '#shared/features.ts';
import { supportedLang } from '#shared/lang.ts';
import { onEveryTick } from '#content/sync-loop.ts';
import { finishedGame, type FinishedGame } from './move-times.ts';
import { newGameLabel } from '#shared/time-control.ts';
import { ROUND_PARTS } from '#shared/lichess-dom/round.ts';

// A "New 10 min" button next to Rematch (styles/game/game-over.css). Lichess
// only offers "New opponent" for lobby and pool games; elsewhere we add a
// button doing what it does, a lobby seek like this game (`/?hook_like=<id>`).
// Either one gets the time control as its label.

export function syncNewGame(game: FinishedGame | null): void {
  const followUp = queryOne(document, `${ROUND_PARTS.page} ${ROUND_PARTS.followUp}`, HTMLElement);
  if (!followUp || !game) return;
  const label = newGameLabel(game.clock, supportedLang());
  const lichessButton = queryOne(followUp, '.new-opponent', HTMLElement);
  if (lichessButton) {
    setData(lichessButton, 'lnExtLabel', label);
    return;
  }
  // Players only: a spectator's follow-up has no rematch button.
  if (!followUp.querySelector('.rematch') || followUp.querySelector('.ln-ext-new-game')) return;
  const button = createElement('a', { className: 'fbt ln-ext-new-game', text: label });
  button.href = `/?hook_like=${game.id}`;
  followUp.prepend(button);
}

export const newGame: Feature = {
  name: 'new game button',
  start: () => onEveryTick('new game button', () => syncNewGame(finishedGame())),
};
