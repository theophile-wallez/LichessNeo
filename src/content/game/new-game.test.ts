import { afterEach, describe, expect, it } from 'vitest';
import { supportedLang } from '#shared/lang.ts';
import { syncNewGame } from './new-game.ts';
import { newGameLabel } from '#shared/time-control.ts';
// The original's labels, and what it did to each follow-up.
import legacy from './fixtures/legacy-new-game.json' with { type: 'json' };

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.lang = '';
});

describe('newGameLabel', () => {
  it.each(legacy.labels)('reads as the original for $clock in $lang', ({ lang, clock, label }) => {
    expect(newGameLabel(clock, supportedLang(lang))).toBe(label);
  });

  it('writes Hindi and Russian labels', () => {
    expect(newGameLabel({ initial: 600, increment: 5 }, 'hi')).toBe('नया 10+5');
    expect(newGameLabel({ initial: 600, increment: 5 }, 'ru')).toBe('Новая 10+5');
  });
});

describe('the New game button', () => {
  const game = { id: legacy.id, clock: legacy.clock };

  it.each(legacy.followUps)('does what the original did: $name', ({ html, after }) => {
    document.documentElement.lang = 'en';
    document.body.innerHTML = `<main class="round"><div class="rcontrols">${html}</div></main>`;
    syncNewGame(game);
    syncNewGame(game);
    expect(document.querySelector('.follow-up')?.innerHTML).toBe(after);
  });

  it('waits for the clock', () => {
    document.body.innerHTML = `<main class="round"><div class="rcontrols">${legacy.followUps[0]?.html ?? ''}</div></main>`;
    syncNewGame(null);
    expect(document.querySelector('.ln-ext-new-game')).toBeNull();
  });
});
