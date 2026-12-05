import { afterEach, describe, expect, it, vi } from 'vitest';
import { restoreReadyState, setReadyState } from './testing/ready-state.ts';
import { flush } from './testing/timers.ts';

// The module keeps what it watches between calls: a fresh copy per test.
async function readWhileParsing(): Promise<() => string | null | undefined> {
  vi.resetModules();
  setReadyState('loading');
  const { readPageInitData } = await import('./page-init-data.ts');
  let text: string | null | undefined;
  readPageInitData(read => {
    text = read;
  });
  return () => text;
}

function addScript(attrs: Record<string, string>, text: string): HTMLScriptElement {
  const script = document.createElement('script');
  for (const [name, value] of Object.entries(attrs)) script.setAttribute(name, value);
  script.textContent = text;
  document.body.append(script);
  return script;
}

async function finishParsing(): Promise<void> {
  await flush();
  setReadyState('interactive');
  document.dispatchEvent(new Event('DOMContentLoaded'));
}

afterEach(() => {
  restoreReadyState();
  document.body.innerHTML = '';
});

describe('readPageInitData', () => {
  it('reads the data under the id Lichess draws for each page', async () => {
    const read = await readWhileParsing();
    addScript({ type: 'application/ld+json' }, '{"@type":"Organization"}');
    addScript({ type: 'application/json', id: 'xK3m9QaZ' }, '{"data":1}');
    await finishParsing();
    expect(read()).toBe('{"data":1}');
  });

  it('keeps the text once Lichess has removed the element', async () => {
    const read = await readWhileParsing();
    const script = addScript({ type: 'application/json', id: 'p0Ld7wEr' }, '{"data":2}');
    await flush();
    script.remove();
    await finishParsing();
    expect(read()).toBe('{"data":2}');
  });

  it('still reads the former fixed id', async () => {
    const read = await readWhileParsing();
    addScript({ id: 'page-init-data' }, '{"data":3}');
    await finishParsing();
    expect(read()).toBe('{"data":3}');
  });

  it('hands null to a page with no module data', async () => {
    const read = await readWhileParsing();
    addScript({ type: 'application/ld+json' }, '{}');
    await finishParsing();
    expect(read()).toBeNull();
  });

  it('reads what is left at once on a page already parsed', async () => {
    vi.resetModules();
    const { readPageInitData } = await import('./page-init-data.ts');
    addScript({ type: 'application/json', id: 'Zz81kqPw' }, '{"data":4}');
    let text: string | null = null;
    readPageInitData(read => {
      text = read;
    });
    expect(text).toBe('{"data":4}');
  });
});
