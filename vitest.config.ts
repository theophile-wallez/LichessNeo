import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// The Node .nvmrc names, or the tests fail on details of an older one's (Node 22's) instead of
// on the code. A shell that doesn't switch on `cd` (an agent's) runs the machine's default.
const NODE = Number(readFileSync(new URL('.nvmrc', import.meta.url), 'utf8').trim());
const running = Number(process.versions.node.split('.')[0]);
if (running < NODE)
  throw new Error(
    `The tests need Node ${NODE} (.nvmrc), not ${process.versions.node}: \`fnm use\`, or \`fnm exec --using .nvmrc pnpm …\`.`,
  );

// The extension's and the site's live review's tests run in happy-dom; the build and
// release scripts' in Node.
export default defineConfig({
  test: {
    restoreMocks: true,
    unstubGlobals: true,
    projects: [
      {
        extends: true,
        test: {
          name: 'extension',
          include: ['src/**/*.test.ts', 'site/**/*.test.ts'],
          environment: 'happy-dom',
          // happy-dom's gaps, filled once for every test file.
          setupFiles: ['src/shared/testing/setup.ts'],
        },
      },
      {
        extends: true,
        test: { name: 'scripts', include: ['scripts/**/*.test.ts'], environment: 'node' },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts', 'scripts/**/*.ts', 'site/**/*.ts'],
      exclude: ['**/*.test.ts', '**/fixtures/**', 'src/shared/testing/**'],
      reporter: ['text-summary', 'html', 'lcov'],
    },
  },
});
