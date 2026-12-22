import { queryOne, setStyleProperty } from '#shared/dom.ts';
import type { Feature } from '#shared/features.ts';
import { onEveryTick } from '#content/sync-loop.ts';

// Your vehicle on a race's side panel (styles/racer/race.css), drawn from the SVG Lichess
// draws it with on the track: the file's URL is hashed, so only its markup knows it.

const CAR = 'main > .racer .racer__race__track--me .racer__race__player__car > svg > use';
const VARIABLE = '--ln-ext-racer-car';

/** The CSS image of the car a `<use>` points at, from the page's own origin only. */
export function carImage(href: string | null, base: string): string | null {
  if (!href || !URL.canParse(href, base)) return null;
  const url = new URL(href, base);
  url.hash = '';
  return url.origin === new URL(base).origin ? `url("${url.href}")` : null;
}

function syncRacerCar(): void {
  const use = queryOne(document, CAR, SVGUseElement);
  const image = carImage(use?.getAttribute('href') ?? null, location.href);
  setStyleProperty(document.documentElement, VARIABLE, image);
}

export const racerCar: Feature = {
  name: 'racer car',
  start: () => onEveryTick('racer car', syncRacerCar),
};
