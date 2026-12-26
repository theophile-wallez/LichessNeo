import type { Feature } from '#shared/features.ts';
import { keepBoardShapes, keptBoardShapes, type BoardShapes } from '#shared/board/brushes.ts';
import { postBoardShapes } from '#shared/protocol.ts';
import { onSettings, type Settings } from '#content/settings/settings.ts';

// The shapes a player draws on the board, from the extension's settings to the
// page world, which draws them (page/board): kept where it reads them as it
// starts, told to it as they change, as a page open in this tab doesn't hear
// the storage change.

let told = '';

const boardShapesOf = ({ liveShapes, brushColors }: Settings): BoardShapes => ({
  live: liveShapes,
  colors: brushColors,
});

function tell(shapes: BoardShapes): void {
  const key = JSON.stringify(shapes);
  if (key === told) return;
  told = key;
  keepBoardShapes(shapes);
  postBoardShapes(shapes);
}

export const boardShapes: Feature = {
  name: 'board shapes',
  start: () => {
    told = JSON.stringify(keptBoardShapes());
    onSettings(settings => tell(boardShapesOf(settings)));
  },
};
