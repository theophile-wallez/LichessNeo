import { coachOptions } from '#shared/coach.ts';
import { html, type SafeHtml } from '#shared/html.ts';
import { buildClassSvg } from '#shared/move-class-svg.ts';
import { onCoachOptions } from '#shared/protocol.ts';
import type { MoveClass } from './classes.ts';

// A class's icon: a rounded square tinted with its color, under its glyph in
// that color. The square's fill is the first in the markup, which the review's
// test snapshots read as its color. The good tiers are dots instead when the
// coach's settings say so (#shared/coach.ts).

const svgCache = new Map<MoveClass, SafeHtml>();
// Read on first use, as the content script kept it.
let dotsDrawn: boolean | null = null;

function drawsDots(): boolean {
  dotsDrawn ??= coachOptions().dots;
  return dotsDrawn;
}

/** The icon as inline SVG markup. */
export function classSvg(moveClass: MoveClass): SafeHtml {
  let svg = svgCache.get(moveClass);
  if (!svg) {
    svg = buildClassSvg(moveClass, drawsDots());
    svgCache.set(moveClass, svg);
  }
  return svg;
}

/** Calls `redraw` when the settings switch between icons and dots, once the icons follow. */
export function followClassDots(redraw: () => void): () => void {
  return onCoachOptions(({ dots }) => {
    if (dots === drawsDots()) return;
    dotsDrawn = dots;
    svgCache.clear();
    redraw();
  });
}

/** The icon as a CSS image (`--ln-ext-class-icon` on the move list's moves, the opening's name). */
export const classImage = (moveClass: MoveClass): string =>
  `url("data:image/svg+xml,${encodeURIComponent(classSvg(moveClass).value)}")`;

/** The icon in its wrapper, as the panel shows it. */
export const classIcon = (moveClass: MoveClass): SafeHtml =>
  html`<span class="ln-ext-cls-icon">${classSvg(moveClass)}</span>`;
