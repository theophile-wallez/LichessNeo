import type { RoundRole } from '#shared/lichess-dom/round-tags.ts';

// The game move list's tag names, told from where each part stands rather than from its
// name (lila's ui/round/src/view/replay.ts): the list is the one tag under the round's app
// that HTML doesn't know, its buttons hold Lichess's `.fbt` buttons, a row's number is
// digits, and the move on the board is the one move with a class.

export type FoundNames = Partial<Record<RoundRole, string>>;

/** A tag of Lichess's own making: HTML has no such element, and ours carry a hyphen. */
const isMadeUp = (element: Element): boolean => element instanceof HTMLUnknownElement;

const madeUpChildren = (parent: Element): Element[] => [...parent.children].filter(isMadeUp);

const holdsButtons = (element: Element): boolean =>
  element.querySelector(':scope > :is(.fbt, .noop)') !== null;

const isNumber = (element: Element): boolean => /^\d+$/u.test(element.textContent.trim());

/** What the moves' rows tell: the number's tag, the move's, and the active move's class. */
function rowNames(moves: Element): FoundNames {
  const cells = madeUpChildren(moves);
  const index = cells.find(isNumber)?.localName;
  const move = cells.find(cell => cell.localName !== index)?.localName;
  if (index === undefined || move === undefined) return {};
  const marked = cells.filter(cell => cell.localName === move && cell.classList.length > 0);
  const active = marked.length === 1 && marked[0]?.classList.length === 1 ? marked[0] : undefined;
  return { index, move, ...(active ? { active: active.className } : {}) };
}

/** The names of the parts `app` (a game's `.round__app`) shows: one not drawn yet is left out. */
export function discoverRoundNames(app: Element): FoundNames {
  const [rmoves] = madeUpChildren(app);
  if (!rmoves) return {};
  // On a phone the moves are a row between two buttons, in a `.col1-moves`.
  const parts = [rmoves, ...rmoves.querySelectorAll(':scope > .col1-moves')].flatMap(
    madeUpChildren,
  );
  const rbuttons = parts.find(holdsButtons);
  const moves = parts.find(part => !holdsButtons(part));
  return {
    rmoves: rmoves.localName,
    ...(rbuttons ? { rbuttons: rbuttons.localName } : {}),
    ...(moves ? { moves: moves.localName, ...rowNames(moves) } : {}),
  };
}
