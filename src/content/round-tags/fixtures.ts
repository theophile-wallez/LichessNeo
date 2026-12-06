import type { RoundNames } from '#shared/lichess-dom/round-tags.ts';

// A game page's move list as lila draws it (ui/round/src/view/replay.ts), in the tags given.

export interface RoundMarkupOptions {
  readonly names: RoundNames;
  /** A phone's list: the moves in a row between two buttons. */
  readonly phone?: boolean;
  /** Moves played, by their SAN; the last one is on the board. */
  readonly moves?: readonly string[];
}

function movesMarkup(names: RoundNames, moves: readonly string[]): string {
  const { index, move, active } = names;
  const cells = moves.map((san, ply) => {
    const number = ply % 2 === 0 ? `<${index}>${ply / 2 + 1}</${index}>` : '';
    const mark = ply === moves.length - 1 ? ` class="${active}"` : '';
    return `${number}<${move}${mark}>${san}</${move}>`;
  });
  return `<${names.moves}>${cells.join('')}</${names.moves}>`;
}

export function roundMarkup({ names, phone = false, moves = [] }: RoundMarkupOptions): string {
  const buttons = `<${names.rbuttons}><a class="fbt analysis"></a><button class="fbt"></button></${names.rbuttons}>`;
  const list = movesMarkup(names, moves);
  const body = phone
    ? `<div class="col1-moves"><button class="fbt"></button>${list}<button class="fbt"></button></div>`
    : list;
  return `<main class="round"><div class="round__app">
    <div class="round__app__board main-board"></div>
    <div class="round__app__table"></div>
    <${names.rmoves}>${buttons}<div class="board-menu"></div>${body}</${names.rmoves}>
    <div class="rcontrols"></div>
  </div></main>`;
}

/** Names Lichess might pick next. */
export const RENAMED: RoundNames = {
  rmoves: 'k2Pw',
  rbuttons: 'Hq7',
  moves: 'zT4e',
  index: 'Ln0',
  move: 'w8Xc',
  active: 'Rj5s',
};
