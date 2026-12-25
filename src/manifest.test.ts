import { describe, expect, it } from 'vitest';
import { createManifest, ManifestSchema, OUTPUT, type Target } from './manifest.ts';

const TARGETS: readonly Target[] = ['chrome', 'chrome-store', 'firefox'];

// Browser match patterns match scheme + host + pathname + query, ignoring any fragment.
function matchesPattern(pattern: string, address: string): boolean {
  const url = new URL(address);
  const candidate = `${url.origin}${url.pathname}${url.search}`;
  const regex = new RegExp(
    `^${pattern.replaceAll(/[.+^${}()|[\]\\?]/g, '\\$&').replaceAll('*', '.*')}$`,
  );
  return regex.test(candidate);
}

describe('createManifest', () => {
  it.each(TARGETS)('builds a valid manifest for %s', target => {
    const manifest = createManifest(target, '0.1.300');
    expect(ManifestSchema.parse(manifest)).toEqual(manifest);
    expect(manifest.version).toBe('0.1.300');
  });

  it('loads the isolated script before the page script, both at document_start', () => {
    const [isolated, page] = createManifest('chrome', '0.1').content_scripts;
    expect(isolated).toMatchObject({ js: [OUTPUT.content], css: [OUTPUT.styles] });
    expect(isolated?.world).toBeUndefined();
    expect(page).toMatchObject({ js: [OUTPUT.page], world: 'MAIN' });
  });

  it.each(TARGETS)('keeps both content scripts off Lichess API pages for %s', target => {
    const scripts = createManifest(target, '0.1').content_scripts;
    const excluded = [
      'https://lichess.org/api',
      'https://lichess.org/api#tag/Puzzles/operation/apiPuzzleActivity/tag/puzzles/GET/api/puzzle/{id}',
      'https://lichess.org/api?version=2',
      'https://lichess.org/api/',
      'https://lichess.org/api/openapi.yaml',
    ];
    const kept = [
      'https://lichess.org/',
      'https://lichess.org/developers',
      'https://lichess.org/apiary',
    ];
    for (const script of scripts) {
      const patterns = script.exclude_matches;
      for (const url of excluded)
        expect(
          patterns.some(pattern => matchesPattern(pattern, url)),
          `${url} excluded`,
        ).toBe(true);
      for (const url of kept)
        expect(
          patterns.some(pattern => matchesPattern(pattern, url)),
          `${url} kept`,
        ).toBe(false);
    }
  });

  it('asks every package for storage, where the settings are kept', () => {
    for (const target of TARGETS)
      expect(createManifest(target, '0.1').permissions).toEqual(['storage']);
  });

  it('gives Firefox background scripts and a gecko id', () => {
    const manifest = createManifest('firefox', '0.1');
    expect(manifest.background).toEqual({ scripts: [OUTPUT.background] });
    expect(manifest.browser_specific_settings?.gecko.id).toMatch(/@/);
    expect(createManifest('chrome', '0.1').background).toEqual({
      service_worker: OUTPUT.background,
    });
  });
});
