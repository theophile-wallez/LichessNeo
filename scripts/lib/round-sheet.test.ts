import { describe, expect, it } from 'vitest';
import { ROUND_ASSETS_TOKEN, roundToken } from '#shared/lichess-dom/round-tags.ts';
import { bundleCss } from './css-bundle.ts';
import { fromRoot } from './paths.ts';
import { roundSheet } from './round-sheet.ts';

// A rule naming every part, which the sheet must hold.
const EVERY_PART = 'r7lV MaXN, DV2X UkxZ, aux8.bfCf { margin: 0 }';

describe('roundSheet', () => {
  it('keeps only the selectors naming the move list’s parts, with tokens for the names', () => {
    const sheet = roundSheet(
      `${EVERY_PART}\n.a, main.round :is(r7lV, i5d) > div { color: red }\n.b { top: 0 }`,
    );
    expect(sheet).toContain(
      `main.round :is(${roundToken('rmoves')}, ${roundToken('rmoves')}) > div{color: red}`,
    );
    expect(sheet).not.toMatch(/\.a\b|\.b\b/u);
  });

  it('keeps the group rules around them, and a nested rule naming one in its parent', () => {
    const css = `${EVERY_PART}\n@media (width > 1px) { .x { color: red; & aux8 { top: 0 } } .y { left: 0 } }`;
    expect(roundSheet(css)).toContain(`@media (width > 1px){.x{& ${roundToken('move')}{top: 0}}}`);
  });

  it('leaves out keyframes, and names our classes and Lichess’s other tags as they are', () => {
    const css = `${EVERY_PART}\n@keyframes aux8 { to { opacity: 0 } }\naux8 .ln-ext-aux8, aux8 laux8 { top: 0 }`;
    const sheet = roundSheet(css);
    expect(sheet).not.toContain('@keyframes');
    expect(sheet).toContain(
      `${roundToken('move')} .ln-ext-aux8,${roundToken('move')} laux8{top: 0}`,
    );
  });

  it('names the extension’s files with a token, a page’s <style> having no id to fill', () => {
    const css = `${EVERY_PART}\naux8 { background: url('chrome-extension://__MSG_@@extension_id__/img/a.svg') }`;
    expect(roundSheet(css)).toContain(`url('${ROUND_ASSETS_TOKEN}img/a.svg')`);
  });

  it('fails when no rule names a part, our names out of step with the stylesheets', () => {
    expect(() => roundSheet('aux8 { top: 0 }')).toThrow(/rmoves, rbuttons, moves, index, active/u);
  });

  it('holds every part from our stylesheets', async () => {
    const sheet = roundSheet(await bundleCss(fromRoot('src/styles/index.css')));
    expect(sheet).toContain(`main.round :is(${roundToken('rmoves')}`);
  });
});
