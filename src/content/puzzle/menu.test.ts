import { afterEach, describe, expect, it, vi } from 'vitest';
import { queryOne } from '#shared/dom.ts';
import { syncPuzzleMenu } from './menu.ts';

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.className = '';
  document.body.className = '';
  document.body.innerHTML = '';
});

describe('the puzzle menu', () => {
  it('closes an open menu when Zen mode turns on', () => {
    vi.stubGlobal('chrome', {
      i18n: { getMessage: (name: string) => name },
      runtime: { id: 'test' },
    });
    document.body.className = 'zenable';
    document.body.innerHTML = '<main class="puzzle"></main>';
    syncPuzzleMenu();
    const button = queryOne(document, '.ln-ext-puzzle-menu', HTMLButtonElement);
    button?.click();
    expect(document.documentElement.classList.contains('ln-ext-puzzle-menu-open')).toBe(true);
    document.body.classList.add('zen');
    syncPuzzleMenu();
    expect(document.documentElement.classList.contains('ln-ext-puzzle-menu-open')).toBe(false);
    expect(button?.getAttribute('aria-expanded')).toBe('false');
  });
});
