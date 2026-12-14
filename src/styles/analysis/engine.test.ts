import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

// The engine's best line as lila draws it since adeb31e (moves in <san>, numbers in
// <number>), and as its former release did (span.pv-san, bare spans).
const CURRENT_LINE = `<main class="analyse"><div class="pv_box"><div class="pv" data-uci="e2e4">
  <number>1.</number><san data-move-index="0">e4</san><san data-move-index="1">e5</san>
</div></div></main>`;
const FORMER_LINE = `<main class="analyse"><div class="pv_box"><div class="pv" data-uci="e2e4">
  <span>1.</span><span class="pv-san" data-move-index="0">e4</span><span class="pv-san" data-move-index="1">e5</span>
</div></div></main>`;

const style = (selector: string): CSSStyleDeclaration => {
  const element = queryOne(document, selector, HTMLElement);
  if (!element) throw new Error(`No ${selector} in the markup.`);
  return getComputedStyle(element);
};

afterEach(() => {
  document.head.replaceChildren();
  document.body.replaceChildren();
});

describe('the engine’s best line', () => {
  it.each([
    ['Lichess’s', CURRENT_LINE],
    ['the former release’s', FORMER_LINE],
  ])('shows its first move as a suggestion chip, its sequel dimmed, in %s markup', (_, markup) => {
    const sheet = document.createElement('style');
    sheet.textContent = readFileSync(join(import.meta.dirname, 'engine.css'), 'utf8');
    document.head.append(sheet);
    document.body.innerHTML = markup;
    expect(style("[data-move-index='0']").paddingLeft).toBe('30px');
    expect(style("[data-move-index='0']").fontWeight).toBe('800');
    expect(style("[data-move-index='1']").fontWeight).toBe('600');
  });
});
