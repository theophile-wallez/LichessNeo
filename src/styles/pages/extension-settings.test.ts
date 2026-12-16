import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { queryOne } from '#shared/dom.ts';

const SECTION =
  '<div class="ln-ext-settings"><div class="ln-ext-settings__page">' +
  '<button class="ln-ext-nav-pick"></button><button class="ln-ext-switch"></button>' +
  '</div></div>';

afterEach(() => {
  vi.restoreAllMocks();
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

function visibility(selector: string): string {
  const element = queryOne(document, selector, HTMLElement);
  if (!element) throw new Error(`no ${selector}`);
  return getComputedStyle(element).visibility;
}

describe('the extension’s settings', () => {
  it('keep a saved board’s delete button visible and tappable without hover on touch screens', () => {
    // happy-dom uses maxTouchPoints for both hover and pointer queries.
    vi.spyOn(navigator, 'maxTouchPoints', 'get').mockReturnValue(1);
    const style = document.createElement('style');
    style.textContent = readFileSync(join(import.meta.dirname, 'settings-board-tiles.css'), 'utf8');
    document.head.append(style);
    document.body.innerHTML =
      '<div class="ln-ext-src-saved"><button class="ln-ext-src-item"></button>' +
      '<button class="ln-ext-src-delete"></button></div>';
    const button = queryOne(document, '.ln-ext-src-delete', HTMLButtonElement);
    if (!button) throw new Error('no delete button');
    const buttonStyle = getComputedStyle(button);
    expect(buttonStyle.display).toBe('grid');
    expect(buttonStyle.visibility).not.toBe('hidden');
    expect(buttonStyle.opacity).not.toBe('0');
    expect(buttonStyle.pointerEvents).not.toBe('none');
  });

  it('hide every control, not just the switches, until the stored settings are read', () => {
    const style = document.createElement('style');
    style.textContent = readFileSync(join(import.meta.dirname, 'extension-settings.css'), 'utf8');
    document.head.append(style);
    document.body.innerHTML = SECTION;
    const section = queryOne(document, '.ln-ext-settings', HTMLElement);
    if (!section) throw new Error('no section');
    section.dataset.lnExtPending = '';
    expect(visibility('.ln-ext-nav-pick')).toBe('hidden');
    expect(visibility('.ln-ext-switch')).toBe('hidden');
    delete section.dataset.lnExtPending;
    expect(visibility('.ln-ext-nav-pick')).not.toBe('hidden');
  });
});
