import { isParsing } from './dom.ts';

// Lichess inlines the data of each page's module in its one <script type="application/json">
// and removes the element once the module has read it. Its id, `page-init-data` until
// December 2026, is now drawn at random for each page (lila 71d8fa8). We hold on to the
// node while the page parses, as its text stays readable after Lichess removes it.
// The text is only complete at DOMContentLoaded: the element ends the page, so
// it can arrive split across network chunks.

const SELECTOR = "script#page-init-data, script[type='application/json']";

const findNode = (): Element | null => document.querySelector(SELECTOR);

// The parser adds the script as a node of its own: look at what came in, not the whole page.
const addedNode = (records: readonly MutationRecord[]): Element | null => {
  for (const record of records)
    for (const added of record.addedNodes)
      if (added instanceof Element && added.matches(SELECTOR)) return added;
  return null;
};

type Reader = (text: string | null) => void;

let node: Element | null = null;
let readers: Reader[] | null = null;

function watch(): void {
  readers = [];
  // A script that came in before the watch began.
  node = findNode();
  const observer = new MutationObserver(records => {
    node = addedNode(records);
    if (node) observer.disconnect();
  });
  if (!node) observer.observe(document, { childList: true, subtree: true });
  document.addEventListener(
    'DOMContentLoaded',
    () => {
      observer.disconnect();
      const text = node?.textContent ?? null;
      // Some pages carry megabytes of it, so don't keep the node alive.
      node = null;
      const waiting = readers ?? [];
      readers = null;
      // One listener serves every feature's reader, so a reader that throws
      // must not keep the others from their data.
      for (const read of waiting) {
        try {
          read(text);
        } catch (error) {
          console.error('[LichessNeo] page init data reader failed', error);
        }
      }
    },
    { once: true },
  );
}

/**
 * Hands the page's init data to `read` once the page is parsed, or right away
 * (whatever is still in the document) when it already is.
 */
export function readPageInitData(read: Reader): void {
  if (!isParsing()) {
    read(findNode()?.textContent ?? null);
    return;
  }
  if (readers === null) watch();
  readers?.push(read);
}
