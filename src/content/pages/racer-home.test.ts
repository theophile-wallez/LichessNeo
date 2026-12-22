import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { queryAll } from '#shared/dom.ts';
import { racerHome } from './racer-home.ts';

const ticks = vi.hoisted((): Array<() => void> => []);

vi.mock('#content/sync-loop.ts', () => ({
  onEveryTick: (_name: string, run: () => void) => ticks.push(run),
}));

// The pitch's words come from chrome.i18n, which happy-dom has none of.
vi.mock('#content/platform/runtime.ts', () => ({ message: (key: string) => key }));

const tick = (): void => {
  for (const run of ticks) run();
};

// Lichess's buttons, each with its vehicle drawn from a hashed SVG (modules/racer/src/main/ui/RacerUi.scala).
const car = (vehicle: number): string =>
  `<span class="car vehicle${vehicle}"><svg class="car__body">` +
  `<use href="/assets/hashed/car-${vehicle}.a1b2.svg#icon"></use></svg>` +
  '<svg class="car__boost"><use href="/assets/hashed/car-boost.c3d4.svg#icon"></use></svg></span>';

const button = (vehicle: number): string =>
  `<form><button class="button button-fat">${car(vehicle)}Race</button></form>`;

const sceneCars = (): (string | null)[] =>
  queryAll(document, '.ln-ext-racer-scene__cars use', SVGUseElement).map(use =>
    use.getAttribute('href'),
  );

beforeAll(() => racerHome.start());

afterEach(() => {
  document.body.innerHTML = '';
});

describe("the racer home's scene", () => {
  it("drives Lichess's own vehicles, the car, the bus and the vintage car", () => {
    document.body.innerHTML = `<main class="racer-home"><div class="racer-home__buttons">${[1, 0, 2].map(button).join('')}</div></main>`;
    tick();
    expect(sceneCars()).toEqual([
      '/assets/hashed/car-0.a1b2.svg#icon',
      '/assets/hashed/car-1.a1b2.svg#icon',
      '/assets/hashed/car-2.a1b2.svg#icon',
    ]);
  });

  it('waits for every button, as the page may still be parsing them', () => {
    document.body.innerHTML = `<main class="racer-home"><div class="racer-home__buttons">${button(1)}</div></main>`;
    tick();
    expect(sceneCars()).toEqual([]);
    document
      .querySelector('.racer-home__buttons')
      ?.insertAdjacentHTML('beforeend', button(0) + button(2));
    tick();
    expect(sceneCars()).toHaveLength(3);
  });
});
