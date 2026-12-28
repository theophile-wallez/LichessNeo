import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { paletteRules } from '#content/colors/apply.ts';
import { BUILT_IN_THEMES, NEO } from '#content/colors/built-in.ts';
import type { Palette, Scheme } from '#content/colors/themes.ts';

const PALETTE_CSS = readFileSync(join(import.meta.dirname, 'palette.css'), 'utf8');
const ruby = BUILT_IN_THEMES.find(theme => theme.id === 'ruby');
if (ruby === undefined) throw new Error('missing built-in ruby theme');

function appendStyle(text: string): void {
  const style = document.createElement('style');
  style.textContent = text;
  document.head.append(style);
}

function readPalette(scheme: Scheme): Palette {
  document.documentElement.className = scheme;
  const styles = getComputedStyle(document.documentElement);
  return {
    hue: Number(styles.getPropertyValue('--ln-ext-tint-hue').trim()),
    chroma: Number(styles.getPropertyValue('--ln-ext-tint-chroma').trim()),
    accent: styles.getPropertyValue('--ln-ext-accent').trim(),
  };
}

afterEach(() => {
  document.head.replaceChildren();
  document.documentElement.className = '';
});

describe('palette.css defaults', () => {
  it('yields to runtime theme rules even when palette.css cascades after them', () => {
    appendStyle(paletteRules(ruby));
    appendStyle(PALETTE_CSS);
    expect(readPalette('dark')).toEqual(ruby.dark);
    expect(readPalette('light')).toEqual(ruby.light);
  });

  it('yields to runtime theme rules when palette.css cascades before them', () => {
    appendStyle(PALETTE_CSS);
    appendStyle(paletteRules(ruby));
    expect(readPalette('dark')).toEqual(ruby.dark);
    expect(readPalette('light')).toEqual(ruby.light);
  });

  it('provides Neo defaults for both schemes without a runtime theme stylesheet', () => {
    appendStyle(PALETTE_CSS);
    expect(readPalette('dark')).toEqual(NEO.dark);
    expect(readPalette('light')).toEqual(NEO.light);
  });
});
