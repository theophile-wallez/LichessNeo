import { closestTo, queryAll, queryOne, setStyleProperty } from '#shared/dom.ts';
import { html, type SafeHtml } from '#shared/html.ts';
import {
  BRUSHES,
  DEFAULT_BRUSH_COLORS,
  SHAPE_KINDS,
  type Brush,
  type BrushColors,
  type ShapeKind,
} from '#shared/board/brushes.ts';
import { arrowOutline, arrowPath } from '#shared/board/geometry.ts';
import { message } from '#content/platform/runtime.ts';
import { currentSettings, onSettings, saveSetting, type Settings } from './settings.ts';
import { buildSwitchList } from './switch-list.ts';

// The settings of the shapes a player draws on the board, on the Board page
// (styles/pages/settings-brushes.css): a switch to draw them as the drag goes,
// then their colors, an arrow's and a square's for each key held, each the
// browser's color picker behind a swatch.

const TITLE_ID = 'ln-ext-setting-brushColors';
const SWATCH = '.ln-ext-brushes__swatch';
const SWATCH_COLOR = '--ln-ext-swatch';

// Key names, as written on the keys.
const KEYS: Readonly<Record<Exclude<Brush, 'green'>, string>> = {
  red: 'Shift',
  blue: 'Alt',
  yellow: 'Shift + Alt',
};

const keyName = (brush: Brush): string =>
  brush === 'green' ? message('brushRightClick') : KEYS[brush];

const KIND_NAMES: Readonly<Record<ShapeKind, string>> = {
  arrows: 'brushArrows',
  squares: 'brushSquares',
};

// An arrow as the board draws it, a square and a half long, and a marked square, in square units.
const ARROW_POINTS = arrowOutline(arrowPath([0.2, 1.3], [1.3, 0.2]));

const shapeMarkup = (kind: ShapeKind): SafeHtml =>
  kind === 'arrows'
    ? html`<polygon points="${ARROW_POINTS}" fill="currentColor"/>`
    : html`<rect x="0.25" y="0.25" width="1" height="1" rx="0.16" fill="currentColor"/>`;

function swatchMarkup(kind: ShapeKind, brush: Brush, color: string): SafeHtml {
  const label = `${message(KIND_NAMES[kind])}, ${keyName(brush)}`;
  return html`<label class="ln-ext-brushes__swatch" data-ln-ext-kind="${kind}" data-ln-ext-brush="${brush}" style="${SWATCH_COLOR}:${color}" title="${label}">
    <input type="color" value="${color}" aria-label="${label}" />
    <svg viewBox="0 0 1.5 1.5" aria-hidden="true">${shapeMarkup(kind)}</svg>
  </label>`;
}

const cardMarkup = (colors: BrushColors): SafeHtml =>
  html`<div class="ln-ext-setting ln-ext-brushes" data-ln-ext-setting="brushColors" data-ln-ext-on="">
    <span class="ln-ext-setting__icon" aria-hidden="true"></span>
    <div class="ln-ext-setting__text">
      <h2 class="ln-ext-setting__title" id="${TITLE_ID}">${message('settingBrushColors')}</h2>
      <p class="ln-ext-setting__body">${message('settingBrushColorsBody')}</p>
    </div>
    <button type="button" class="ln-ext-brushes__reset" disabled>${message('brushReset')}</button>
    <div class="ln-ext-brushes__grid" role="group" aria-labelledby="${TITLE_ID}">
      <span></span>
      ${BRUSHES.map(brush => html`<span class="ln-ext-brushes__key">${keyName(brush)}</span>`)}
      ${SHAPE_KINDS.map(
        kind =>
          html`<span class="ln-ext-brushes__kind">${message(KIND_NAMES[kind])}</span>${BRUSHES.map(
            brush => swatchMarkup(kind, brush, colors[kind][brush]),
          )}`,
      )}
    </div>
  </div>`;

interface Swatch {
  readonly label: HTMLElement;
  readonly input: HTMLInputElement;
  readonly kind: ShapeKind;
  readonly brush: Brush;
}

const kindOf = (value: string | undefined): ShapeKind | undefined =>
  SHAPE_KINDS.find(kind => kind === value);
const brushOf = (value: string | undefined): Brush | undefined =>
  BRUSHES.find(brush => brush === value);

function swatchOf(target: EventTarget | null): Swatch | null {
  const label = closestTo(target, SWATCH, HTMLElement);
  const input = label && queryOne(label, 'input', HTMLInputElement);
  const kind = kindOf(label?.dataset.lnExtKind);
  const brush = brushOf(label?.dataset.lnExtBrush);
  return label && input && kind && brush ? { label, input, kind, brush } : null;
}

const sameColors = (one: BrushColors, other: BrushColors): boolean =>
  SHAPE_KINDS.every(kind => BRUSHES.every(brush => one[kind][brush] === other[kind][brush]));

function showColors(card: HTMLElement, { brushColors }: Settings): void {
  for (const label of queryAll(card, SWATCH, HTMLElement)) {
    const swatch = swatchOf(label);
    if (!swatch) continue;
    const color = brushColors[swatch.kind][swatch.brush];
    if (swatch.input.value !== color) swatch.input.value = color;
    setStyleProperty(label, SWATCH_COLOR, color);
  }
  const reset = queryOne(card, '.ln-ext-brushes__reset', HTMLButtonElement);
  const unchanged = sameColors(brushColors, DEFAULT_BRUSH_COLORS);
  if (reset && reset.disabled !== unchanged) reset.disabled = unchanged;
}

function picked({ kind, brush, input }: Swatch): BrushColors {
  const colors = currentSettings().brushColors;
  return { ...colors, [kind]: { ...colors[kind], [brush]: input.value } };
}

/** The switch's card and the colors', kept in step with the settings. */
export function buildBoardShapesCards(): HTMLElement {
  const list = buildSwitchList(
    [
      {
        key: 'liveShapes',
        title: message('settingLiveShapes'),
        body: message('settingLiveShapesBody'),
      },
    ],
    cardMarkup(currentSettings().brushColors),
  );
  const card = queryOne(list, '.ln-ext-brushes', HTMLElement);
  if (!card) return list;
  // The swatch follows the picker as it's dragged; the color is saved once it's picked, as
  // chrome.storage.sync takes 120 writes a minute.
  card.addEventListener('input', event => {
    const swatch = swatchOf(event.target);
    if (swatch) setStyleProperty(swatch.label, SWATCH_COLOR, swatch.input.value);
  });
  card.addEventListener('change', event => {
    const swatch = swatchOf(event.target);
    if (swatch) void saveSetting('brushColors', picked(swatch));
  });
  card.addEventListener('click', event => {
    if (closestTo(event.target, '.ln-ext-brushes__reset', HTMLButtonElement))
      void saveSetting('brushColors', DEFAULT_BRUSH_COLORS);
  });
  showColors(card, currentSettings());
  onSettings(settings => showColors(card, settings));
  return list;
}
