import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';

// The editor a study's new chapter embeds in its dialog, apart from the /editor page's layout.

const STYLES = join(import.meta.dirname, '..');

// happy-dom misreads some rules the formatter spreads over several lines.
const oneLine = (css: string): string => css.replace(/\s+/g, ' ');

/** The grid columns of the editor in `markup`, in a window `width` wide. */
function columns(markup: string, width: number): string {
  Reflect.set(window, 'innerWidth', width);
  const style = document.createElement('style');
  style.textContent = oneLine(readFileSync(join(STYLES, 'editor/index.css'), 'utf8')).replace(
    /@import '\.\/([\w-]+\.css)';/g,
    (_, file: string) => oneLine(readFileSync(join(STYLES, 'editor', file), 'utf8')),
  );
  document.head.replaceChildren(style);
  document.body.innerHTML = markup;
  const editor = queryOne(document, '.board-editor', HTMLElement);
  if (!editor) throw new Error('no editor');
  return getComputedStyle(editor).gridTemplateColumns;
}

const PAGE = '<main id="board-editor"><div class="board-editor"></div></main>';
// lila's chapterNewForm.ts: the dialog mounts the editor in `.board-editor-wrap`.
const STUDY =
  '<dialog open><div class="scrollable"><div class="dialog-content chapter-new study-modal">' +
  '<form class="form3"><div class="board-editor-wrap"><div class="board-editor"></div></div>' +
  '</form></div></div></dialog>';

afterEach(() => {
  Reflect.set(window, 'innerWidth', 1024);
  document.head.replaceChildren();
  document.body.innerHTML = '';
});

describe('the editor in a study’s dialog', () => {
  // Sized from the window as the page's, its tools went off the screen.
  it.each([1280, 1440, 1920])(
    'sits beside its tools, sized to the dialog, at %ipx',
    (width: number) => {
      expect(columns(STUDY, width)).toMatch(/ 16px 240px$/);
    },
  );

  it('leaves the /editor page its layout', () => {
    expect(columns(PAGE, 1440)).toMatch(/ 360px$/);
  });
});
