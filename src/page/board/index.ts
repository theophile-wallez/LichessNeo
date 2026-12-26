import type { Feature } from '#shared/features.ts';
import { oncePerFrame } from '#shared/frame.ts';
import { supportedLang, type SupportedLang } from '#shared/lang.ts';
import { keptBoardShapes } from '#shared/board/brushes.ts';
import { onBoardShapes } from '#shared/protocol.ts';
import { mayChangeShapes } from './changes.ts';
import { createShapeDrawer } from './draw.ts';
import { onReviewArrowsChange } from './review-arrows.ts';

// Our shapes on any main board: right-clicked squares filled rather than
// ringed, thick arrows (L-shaped for a knight), in the colors the settings pick, the Game
// Review's arrows and its coach's drawings, and checkmate.

const MATE_LABELS: Readonly<Record<SupportedLang, string>> = {
  en: 'Checkmate',
  fr: 'Échec et mat',
  hi: 'शह और मात',
  ru: 'Мат',
};

function start(): void {
  const mateLabel = MATE_LABELS[supportedLang()];
  // Draw at most once a frame, and only when something asks for it. Drawing on
  // every frame kept Chrome restyling every animation on any page with a board.
  let boardShapes = keptBoardShapes();
  const redraw = oncePerFrame(createShapeDrawer({ mateLabel, boardShapes: () => boardShapes }));
  new MutationObserver(records => {
    if (records.some(mayChangeShapes)) redraw();
  }).observe(document, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
  onReviewArrowsChange(redraw);
  onBoardShapes(next => {
    boardShapes = next;
    redraw();
  });
  redraw();
}

export const shapes: Feature = { name: 'board shapes', start };
