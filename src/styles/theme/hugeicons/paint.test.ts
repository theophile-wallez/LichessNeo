import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// A Lichess glyph drawn as its Hugeicon is a mask over the glyph's own background, which
// stops at its box: a box shorter than the icon cut it (the end of a study's chapter, #59).
// happy-dom drops the rule (its `:is()` of escaped glyphs), so it's read as text.
const PAINT_CSS = readFileSync(join(import.meta.dirname, 'paint.css'), 'utf8');

function glyphDeclaration(property: string): string | undefined {
  const body = /\)::before \{([^}]*)\}/u.exec(PAINT_CSS)?.[1]?.replaceAll(/\/\*[\s\S]*?\*\//gu, '');
  return new RegExp(`(?:^|;)\\s*${property}:\\s*([^;]+);`, 'u').exec(body ?? '')?.[1]?.trim();
}

describe("a Lichess glyph's Hugeicon", () => {
  it('is painted in a box at least as tall as the icon', () => {
    const maskHeight = /center \/ \S+ (\S+) no-repeat/u.exec(glyphDeclaration('mask') ?? '')?.[1];
    expect(maskHeight).toBe('1em');
    expect(glyphDeclaration('min-height')).toBe(maskHeight);
  });
});
