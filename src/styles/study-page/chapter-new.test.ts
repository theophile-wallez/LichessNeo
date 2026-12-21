import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

// A study's new chapter, as lila's chapterNewForm.ts draws it in its dialog, under Lichess's
// own rules for it (ui/lib/css/component/_dialog.scss, ui/analyse/css/study/_modal.scss).

const LICHESS_RULES =
  '.dialog-content { text-align: center; padding: 2em; }' +
  '.study-modal .form3 { text-align: left; }' +
  '.study-modal.chapter-new .form-group { margin-bottom: 1.5rem; }';

// happy-dom misreads some rules the formatter spreads over several lines.
const oneLine = (css: string): string => css.replace(/\s+/g, ' ');

/** The dialog, its title shown or not: Lichess leaves it out on the editor's tab. */
function mount(title: boolean): void {
  const style = document.createElement('style');
  style.textContent =
    LICHESS_RULES + oneLine(readFileSync(join(import.meta.dirname, 'chapter-new.css'), 'utf8'));
  document.head.replaceChildren(style);
  document.body.innerHTML =
    '<dialog open><div class="close-button-anchor"><button class="close-button"></button></div>' +
    '<div class="scrollable"><div class="dialog-content chapter-new study-modal">' +
    (title ? '<h2>New chapter<icon class="help"></icon></h2>' : '') +
    '<form class="form3"><div class="form-group"><label class="form-label">Name</label>' +
    '<input type="text" class="form-control"></div></form></div></div></dialog>';
}

function computed(selector: string): CSSStyleDeclaration {
  const element = queryOne(document, selector, HTMLElement);
  if (!element) throw new Error(`no ${selector}`);
  return getComputedStyle(element);
}

afterEach(() => {
  document.head.replaceChildren();
  document.body.innerHTML = '';
});

describe('a study’s new chapter', () => {
  // Lichess centered the title over a form aligned to the left.
  it('aligns its title with its fields', () => {
    mount(true);
    expect(computed('.dialog-content').textAlign).toBe('start');
  });

  // Without the title, on the editor's tab, the name's field ran under the close button.
  it('starts below the close button when it has no title', () => {
    mount(false);
    expect(computed('form').marginTop).toBe('12px');
    mount(true);
    expect(computed('form').marginTop).not.toBe('12px');
  });
});
