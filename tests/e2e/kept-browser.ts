import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { z } from 'zod/mini';
import { parseJson } from '#shared/json.ts';
import { DESKTOP_CHROME } from './support/extension.ts';
import {
  connectKept,
  isKeptRunning,
  KEPT_EXTENSION,
  KEPT_PORT,
  KEPT_PROFILE,
  lichessTab,
  openFromCopy,
  readBuilder,
  reloadKeptExtension,
  writeBuilder,
} from './support/kept-browser.ts';

// The browser kept open for one-off checks (support/kept-browser.ts):
//   pnpm lichess:browser                  builds this worktree into it, opening it if it's closed
//   pnpm lichess:browser status           whether it runs, and whose build it has
//   pnpm lichess:browser shot <path> [--size 390x844] [--out file.png] [--full] [--wait css]
//                                         a screenshot of a Lichess page, served from its copy
// One for every worktree: a build replaces the last one's, as the preview does.

const START_WAIT_MS = 15_000;
const START_STEP_MS = 250;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    size: { type: 'string', default: '1366x768' },
    out: { type: 'string', default: '/tmp/ln-ext-shot.png' },
    full: { type: 'boolean', default: false },
    wait: { type: 'string', default: 'body' },
  },
});

const git = (...args: string[]): string =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

function build(): void {
  const worktree = git('rev-parse', '--show-toplevel');
  execFileSync('node', ['scripts/build.ts', '--out', KEPT_EXTENSION], {
    cwd: worktree,
    stdio: 'inherit',
  });
  writeBuilder({ worktree, branch: git('rev-parse', '--abbrev-ref', 'HEAD'), at: Date.now() });
}

const PreferencesSchema = z.looseObject({
  extensions: z.optional(z.looseObject({ ui: z.optional(z.looseObject({})) })),
});

// Out of developer mode, Chrome disables an extension the command line loaded once it
// reloads itself: the profile starts in it.
function keepDeveloperMode(): void {
  const file = path.join(KEPT_PROFILE, 'Default', 'Preferences');
  const prefs = existsSync(file) ? parseJson(readFileSync(file, 'utf8'), PreferencesSchema) : {};
  const extensions = prefs?.extensions;
  const ui = { ...extensions?.ui, developer_mode: true };
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ ...prefs, extensions: { ...extensions, ui } }));
}

async function open(): Promise<void> {
  keepDeveloperMode();
  const browser = spawn(
    chromium.executablePath(),
    [
      `--user-data-dir=${KEPT_PROFILE}`,
      `--remote-debugging-port=${KEPT_PORT}`,
      `--disable-extensions-except=${KEPT_EXTENSION}`,
      `--load-extension=${KEPT_EXTENSION}`,
      `--user-agent=${DESKTOP_CHROME}`,
      '--mute-audio',
      '--no-first-run',
      '--no-default-browser-check',
      'https://lichess.org/',
    ],
    { detached: true, stdio: 'ignore' },
  );
  browser.unref();
  const started = Date.now();
  while (!(await isKeptRunning())) {
    if (Date.now() - started > START_WAIT_MS) throw new Error('The kept browser didn’t start.');
    await sleep(START_STEP_MS);
  }
  console.log('Opened the kept browser: pass Cloudflare’s check in its window, once.');
}

async function buildInto(): Promise<void> {
  const previous = readBuilder();
  build();
  if (previous && previous.worktree !== git('rev-parse', '--show-toplevel'))
    console.log(`It replaced the build of ${previous.branch} (${previous.worktree}).`);
  if (!(await isKeptRunning())) return open();
  await reloadKeptExtension(await connectKept());
  console.log('Reloaded the extension in the kept browser.');
}

async function status(): Promise<void> {
  const builder = readBuilder();
  console.log(
    (await isKeptRunning()) ? 'The kept browser is open.' : 'The kept browser is closed.',
  );
  if (builder) console.log(`Its build: ${builder.branch} (${builder.worktree}).`);
}

async function shot(pagePath: string | undefined): Promise<void> {
  if (!pagePath?.startsWith('/')) throw new Error('name a Lichess path: shot /game/<id>');
  const [width, height] = values.size.split('x').map(Number);
  if (!width || !height) throw new Error('--size is <width>x<height>');
  const page = await lichessTab(await connectKept());
  await page.setViewportSize({ width, height });
  await openFromCopy(page, pagePath);
  await page.locator(values.wait).first().waitFor();
  await page.screenshot({ path: values.out, fullPage: values.full });
  console.log(values.out);
}

const [action = 'build', target] = positionals;
if (action === 'status') await status();
else if (action === 'shot') await shot(target);
else if (action === 'build') await buildInto();
else throw new Error(`unknown action: ${action}`);
// Disconnecting would close a browser Playwright launched; this one stays open.
process.exit(0);
