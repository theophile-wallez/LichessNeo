import { afterEach, describe, expect, it, vi } from 'vitest';
import { unlessBotCheck } from './bot-check.ts';
import { setHtml, trustedHtml } from './html.ts';

// The policy of Cloudflare's "Just a moment…" page, as lichess.org served it on 2026-12-04.
const CHECK_HEAD = trustedHtml(
  `<title>Just a moment...</title><meta http-equiv="content-security-policy" content="default-src 'none'; script-src 'nonce-x' 'unsafe-eval' https://challenges.cloudflare.com; frame-src 'self' https://challenges.cloudflare.com blob:">`,
);
const LICHESS_HEAD = trustedHtml(
  `<title>lichess.org</title><meta http-equiv="Content-Security-Policy" content="default-src 'self' lichess1.org">`,
);

/** Makes the page's navigation answer `status`, as Chrome's timing entry says it. */
function answeredWith(status: number): void {
  const navigation: PerformanceEntry & { readonly responseStatus: number } = {
    name: location.href,
    entryType: 'navigation',
    startTime: 0,
    duration: 0,
    responseStatus: status,
    toJSON: () => ({}),
  };
  vi.spyOn(performance, 'getEntriesByType').mockReturnValue([navigation]);
}

afterEach(() => {
  document.head.replaceChildren();
});

describe('unlessBotCheck', () => {
  it("stays off Cloudflare's check", () => {
    for (const status of [403, 503]) {
      answeredWith(status);
      setHtml(document.head, CHECK_HEAD);
      const start = vi.fn<() => void>();
      unlessBotCheck(start);
      expect(start).not.toHaveBeenCalled();
    }
  });

  it("starts on Lichess's own 403", () => {
    answeredWith(403);
    setHtml(document.head, LICHESS_HEAD);
    const start = vi.fn<() => void>();
    unlessBotCheck(start);
    expect(start).toHaveBeenCalledOnce();
  });

  it('starts at once on any other status, before <head> is read', () => {
    answeredWith(200);
    setHtml(document.head, CHECK_HEAD);
    const start = vi.fn<() => void>();
    unlessBotCheck(start);
    expect(start).toHaveBeenCalledOnce();
  });

  it("starts at once where the browser doesn't give the status", () => {
    vi.spyOn(performance, 'getEntriesByType').mockReturnValue([]);
    const start = vi.fn<() => void>();
    unlessBotCheck(start);
    expect(start).toHaveBeenCalledOnce();
  });

  it('waits for <head> to be parsed on a 403', async () => {
    answeredWith(403);
    const body = document.body;
    body.remove();
    const start = vi.fn<() => void>();
    unlessBotCheck(start);
    setHtml(document.head, LICHESS_HEAD);
    expect(start).not.toHaveBeenCalled();
    document.documentElement.append(body);
    await vi.waitFor(() => expect(start).toHaveBeenCalledOnce());
  });
});
