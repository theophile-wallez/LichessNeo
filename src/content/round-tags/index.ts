import { z } from 'zod/mini';
import { createElement, isParsing, onHeadParsed } from '#shared/dom.ts';
import type { Feature } from '#shared/features.ts';
import {
  isKnownRoundName,
  KNOWN_ROUND_NAMES,
  ROUND_ROLES,
  type RoundNames,
} from '#shared/lichess-dom/round-tags.ts';
import { readStoredJson, StorageKey, writeStoredJson } from '#shared/storage.ts';
import { extensionUrl } from '#content/platform/runtime.ts';
import { onEveryTick } from '#content/sync-loop.ts';
import { discoverRoundNames, type FoundNames } from './discover.ts';
import { fillRoundSheet } from './sheet.ts';

// The day Lichess renames the game move list's tags (#shared/lichess-dom/round-tags.ts), the move list
// keeps its look: the names the page uses are told from its markup, and our rules for the
// list are put in a sheet of their own under those names. The names are kept for the next
// game page, whose first paint then has them.

// The build's copy of those rules (scripts/lib/round-sheet.ts).
declare const LN_EXT_ROUND_SHEET: string;

const STYLE_ID = 'ln-ext-round-tags';

const NamesSchema = z.partialRecord(z.enum(ROUND_ROLES), z.string());

let names: RoundNames = KNOWN_ROUND_NAMES;
/** Every part has been told on this page, or it has no move list. */
let settled = false;

/** The names the page uses: ours, but for the parts told otherwise. */
export const roundNames = (): RoundNames => names;

const allKnown = (current: RoundNames): boolean =>
  ROUND_ROLES.every(role => isKnownRoundName(role, current[role]));

function applySheet(): void {
  const style = document.getElementById(STYLE_ID);
  if (allKnown(names)) {
    style?.remove();
    return;
  }
  const text = fillRoundSheet(LN_EXT_ROUND_SHEET, names, extensionUrl(''));
  if (style) {
    if (style.textContent !== text) style.textContent = text;
  } else {
    document.head.append(createElement('style', { id: STYLE_ID, text }));
  }
}

function update(): void {
  if (settled) return;
  const app = document.querySelector('main.round .round__app');
  if (!app) {
    settled = !isParsing() && document.querySelector('main.round') === null;
    return;
  }
  const found: FoundNames = discoverRoundNames(app);
  settled = ROUND_ROLES.every(role => found[role] !== undefined);
  const next = { ...names, ...found };
  if (ROUND_ROLES.every(role => next[role] === names[role])) return;
  names = next;
  writeStoredJson(StorageKey.roundTags, names);
  applySheet();
}

export const roundTags: Feature = {
  name: 'round-tags',
  start: () => {
    onEveryTick('round-tags', update);
    names = { ...KNOWN_ROUND_NAMES, ...readStoredJson(StorageKey.roundTags, NamesSchema) };
    if (!allKnown(names)) onHeadParsed(applySheet);
  },
};
