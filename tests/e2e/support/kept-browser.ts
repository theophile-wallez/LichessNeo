import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { type BrowserContext, chromium, type Page, type Worker } from '@playwright/test';
import { z } from 'zod/mini';
import { parseJson } from '#shared/json.ts';

// One Chromium kept open for one-off checks (pnpm lichess:browser), which scripts connect
// to and never close: a browser launched per check steals the focus, and Cloudflare's bot
// check stops each one on its first page. Pages are served from copies taken once through
// a tab that passed it, at their own address, so the extension runs on them as on Lichess.

export const KEPT_DIR = path.resolve(
  process.env['LN_EXT_KEPT_BROWSER'] ?? path.join(homedir(), '.lichess-neo', 'kept-browser'),
);

export const KEPT_PORT = 9333;
export const KEPT_PROFILE = path.join(KEPT_DIR, 'profile');
export const KEPT_EXTENSION = path.join(KEPT_DIR, 'extension');
const COPIES = path.join(KEPT_DIR, 'pages');
const BUILDER_FILE = path.join(KEPT_DIR, 'builder.json');

// Lichess's asset names change with its releases: a day-old copy may name ones it dropped.
const COPY_MAX_AGE_MS = 12 * 60 * 60 * 1000;
const CHECK_WAIT_MS = 10 * 60 * 1000;
const LICHESS = 'https://lichess.org';
const RELOAD_WAIT_MS = 10_000;
const RELOAD_STEP_MS = 100;

const BuilderSchema = z.object({ worktree: z.string(), branch: z.string(), at: z.number() });

export type Builder = z.infer<typeof BuilderSchema>;

export const readBuilder = (): Builder | null =>
  existsSync(BUILDER_FILE) ? parseJson(readFileSync(BUILDER_FILE, 'utf8'), BuilderSchema) : null;

export function writeBuilder(builder: Builder): void {
  mkdirSync(KEPT_DIR, { recursive: true });
  writeFileSync(BUILDER_FILE, `${JSON.stringify(builder)}\n`);
}

/** Whether the kept browser answers on its port. */
export async function isKeptRunning(): Promise<boolean> {
  try {
    return (await fetch(`http://127.0.0.1:${KEPT_PORT}/json/version`)).ok;
  } catch {
    return false;
  }
}

/** The kept browser's context; a script ends with `process.exit`, which leaves it open. */
export async function connectKept(): Promise<BrowserContext> {
  if (!(await isKeptRunning())) throw new Error('No kept browser: run `pnpm lichess:browser`.');
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${KEPT_PORT}`);
  const context = browser.contexts()[0];
  if (!context) throw new Error('The kept browser has no window.');
  return context;
}

const passedCheck = async (page: Page): Promise<boolean> =>
  page.url().startsWith(LICHESS) && !(await page.title()).startsWith('Just a moment');

/**
 * The tab copies are taken through. On a first Lichess page, someone must pass
 * Cloudflare's check by hand, once for the profile.
 */
export async function lichessTab(context: BrowserContext): Promise<Page> {
  const tabs = context.pages();
  const page =
    tabs.find(tab => tab.url().startsWith(LICHESS)) ?? tabs[0] ?? (await context.newPage());
  if (await passedCheck(page)) return page;
  if (!page.url().startsWith(LICHESS)) await page.goto(LICHESS);
  if (!(await passedCheck(page)))
    console.warn('Pass Cloudflare’s check in the kept browser’s window: waiting for it.');
  await page.waitForFunction(() => !document.title.startsWith('Just a moment'), undefined, {
    timeout: CHECK_WAIT_MS,
  });
  return page;
}

const copyFile = (pagePath: string): string =>
  path.join(COPIES, `${pagePath.replaceAll(/[^\w-]+/g, '_')}.html`);

const isFresh = (file: string): boolean =>
  existsSync(file) && Date.now() - statSync(file).mtimeMs < COPY_MAX_AGE_MS;

/** The page's HTML as Lichess serves it, fetched by the tab, whose cookies pass the check. */
async function pageCopy(page: Page, pagePath: string): Promise<string> {
  const file = copyFile(pagePath);
  if (isFresh(file)) return readFileSync(file, 'utf8');
  const text = await page.evaluate(
    async target => (await fetch(target, { credentials: 'include' })).text(),
    `${LICHESS}${pagePath}`,
  );
  if (text.includes('<title>Just a moment')) throw new Error(`Cloudflare stopped ${pagePath}.`);
  mkdirSync(COPIES, { recursive: true });
  writeFileSync(file, text);
  return text;
}

/** Opens a Lichess page (`/game/<id>`, `/analysis`…) in the tab from its copy. */
export async function openFromCopy(page: Page, pagePath: string): Promise<void> {
  const body = await pageCopy(page, pagePath);
  const url = `${LICHESS}${pagePath}`;
  await page.unroute(url);
  await page.route(url, route =>
    route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      // The engine's threads need the page cross-origin isolated, as Lichess serves it.
      headers: {
        'cross-origin-embedder-policy': 'credentialless',
        'cross-origin-opener-policy': 'same-origin',
      },
      body,
    }),
  );
  await page.goto(url, { waitUntil: 'domcontentloaded' });
}

const extensionWorker = (context: BrowserContext): Worker | undefined =>
  context.serviceWorkers().find(worker => worker.url().startsWith('chrome-extension://'));

// chrome://extensions's own API, which the extension's types don't have.
const DEVELOPER_MODE =
  'chrome.developerPrivate.updateProfileConfiguration({ inDeveloperMode: true })';

/**
 * Out of developer mode, Chrome disables an extension the command line loaded once it
 * reloads itself; turned on, it enables it again. The profile's preference alone isn't
 * kept: Chrome drops it.
 */
export async function keepDeveloperMode(context: BrowserContext): Promise<void> {
  const page = await context.newPage();
  try {
    await page.goto('chrome://extensions');
    await page.evaluate(DEVELOPER_MODE);
  } finally {
    await page.close();
  }
}

const nextWorker = (context: BrowserContext): Promise<Worker> =>
  context.waitForEvent('serviceworker', { timeout: 10_000 });

/** The extension's worker, started if Chrome stopped it while idle. */
async function wakeWorker(context: BrowserContext): Promise<Worker> {
  const running = extensionWorker(context);
  if (running) return running;
  // Its own dev reload may be under way, or Chrome stopped it while idle: a Lichess tab's
  // dev check (content/dev/reload.ts), which runs on focus, starts it again.
  const woken = nextWorker(context);
  for (const page of context.pages().filter(tab => tab.url().startsWith(LICHESS))) {
    await page.evaluate(() => window.dispatchEvent(new Event('focus'))).catch(() => undefined);
  }
  try {
    return await woken;
  } catch {
    // Disabled, out of developer mode.
    const enabled = nextWorker(context);
    await keepDeveloperMode(context);
    return enabled;
  }
}

/** Loads the extension's files again, after a build into KEPT_EXTENSION. */
export async function reloadKeptExtension(context: BrowserContext): Promise<void> {
  const worker = await wakeWorker(context);
  // The worker goes with the reload, so its answer may never come. The next one starts only
  // when something calls on it: the pages' content scripts are in from the reload on.
  await worker.evaluate(() => chrome.runtime.reload()).catch(() => undefined);
  const started = Date.now();
  while (context.serviceWorkers().includes(worker)) {
    if (Date.now() - started > RELOAD_WAIT_MS) throw new Error('The extension didn’t reload.');
    await sleep(RELOAD_STEP_MS);
  }
}
