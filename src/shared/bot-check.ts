import { onHeadParsed, queryOne } from './dom.ts';

// Cloudflare sometimes answers lichess.org with its own page ("Just a moment…"),
// whose scripts check the browser before letting it in. Neither of our scripts has
// anything to do there, and the functions the page world wraps (`fetch`,
// `matchMedia`) are what such a check looks at, so both stay off it.

// The check comes as a 403, or a 503 for its older kinds.
const CHECK_STATUSES: ReadonlySet<number> = new Set([403, 503]);

// The check's policy names its own domain; Lichess's never does.
const CHECK_POLICY =
  'meta[http-equiv="content-security-policy" i][content*="challenges.cloudflare.com"]';

/** The page's HTTP status, where the browser says it (Chrome does, from 109). */
function responseStatus(): number | undefined {
  const [navigation] = performance.getEntriesByType('navigation');
  if (navigation === undefined || !('responseStatus' in navigation)) return undefined;
  return typeof navigation.responseStatus === 'number' ? navigation.responseStatus : undefined;
}

/**
 * Runs `start` unless the page is Cloudflare's bot check: at once for any other
 * status, so Lichess's pages start at `document_start` as before, and once <head>
 * is parsed for a 403 or a 503, which may be Lichess's own.
 */
export function unlessBotCheck(start: () => void): void {
  const status = responseStatus();
  if (status === undefined || !CHECK_STATUSES.has(status)) {
    start();
    return;
  }
  onHeadParsed(() => {
    if (!queryOne(document.head, CHECK_POLICY, HTMLMetaElement)) start();
  });
}
