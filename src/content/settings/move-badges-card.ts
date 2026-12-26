import { closestTo, queryAll, queryOne, setData } from '#shared/dom.ts';
import { html, type SafeHtml, setHtml } from '#shared/html.ts';
import { buildClassSvg } from '#shared/move-class-svg.ts';
import {
  CLASS_COLORS,
  MOVE_CLASSES,
  type MoveClass,
  MoveClassSchema,
} from '#shared/move-classes.ts';
import { message } from '#content/platform/runtime.ts';
import { currentSettings, onSettings, type Settings, updateSettings } from './settings.ts';
import { buildCardList } from './switch-list.ts';

// The setting of the review's move evaluation indicators: all of them, none, or
// the classes picked, a tile each (styles/pages/settings-move-badges.css) with
// its live icon (switching between icons and dots with `classStyle`). None is
// `moveBadges` off; a class left out is in `moveBadgesHidden`.

const CLASS_MESSAGES: Readonly<Record<MoveClass, string>> = {
  brilliant: 'moveClassBrilliant',
  great: 'moveClassGreat',
  book: 'moveClassBook',
  best: 'moveClassBest',
  excellent: 'moveClassExcellent',
  good: 'moveClassGood',
  inaccuracy: 'moveClassInaccuracy',
  mistake: 'moveClassMistake',
  miss: 'moveClassMiss',
  blunder: 'moveClassBlunder',
};

const PRESET = '.ln-ext-drawings__preset';
const TILE = '.ln-ext-move-badge';
const TITLE_ID = 'ln-ext-setting-moveBadges';

const tileMarkup = (moveClass: MoveClass, dots: boolean): SafeHtml =>
  html`<button type="button" class="ln-ext-move-badge" data-ln-ext-class="${moveClass}" style="--ln-ext-kind-color:${CLASS_COLORS[moveClass]}" aria-pressed="true">
    <span class="ln-ext-move-badge__icon" aria-hidden="true">${buildClassSvg(moveClass, dots)}</span>
    <span class="ln-ext-move-badge__name">${message(CLASS_MESSAGES[moveClass])}</span>
    <span class="ln-ext-drawing-kind__check" aria-hidden="true"></span>
  </button>`;

const cardMarkup = (
  dots: boolean,
): SafeHtml => html`<div class="ln-ext-setting ln-ext-move-badges" data-ln-ext-setting="moveBadges" data-ln-ext-on="">
  <span class="ln-ext-setting__icon" aria-hidden="true"></span>
  <div class="ln-ext-setting__text">
    <h2 class="ln-ext-setting__title" id="${TITLE_ID}">
      ${message('settingMoveBadges')}<span class="ln-ext-drawings__count" hidden></span>
    </h2>
    <p class="ln-ext-setting__body">${message('settingMoveBadgesBody')}</p>
  </div>
  <div class="ln-ext-drawings__presets" role="group" aria-labelledby="${TITLE_ID}">
    <button type="button" class="ln-ext-drawings__preset" data-ln-ext-preset="all" aria-pressed="true">${message('drawingsAll')}</button>
    <button type="button" class="ln-ext-drawings__preset" data-ln-ext-preset="none" aria-pressed="false">${message('drawingsNone')}</button>
  </div>
  <div class="ln-ext-move-badges__grid">${MOVE_CLASSES.map(moveClass => tileMarkup(moveClass, dots))}</div>
</div>`;

const shownClasses = ({ moveBadges, moveBadgesHidden }: Settings): MoveClass[] =>
  moveBadges ? MOVE_CLASSES.filter(moveClass => !moveBadgesHidden.includes(moveClass)) : [];

const showing = (settings: Settings, classes: readonly MoveClass[]): Settings => ({
  ...settings,
  moveBadges: classes.length > 0,
  moveBadgesHidden:
    classes.length > 0 ? MOVE_CLASSES.filter(moveClass => !classes.includes(moveClass)) : [],
});

const toggled = (settings: Settings, moveClass: MoveClass): Settings => {
  const shown = shownClasses(settings);
  const next = shown.includes(moveClass)
    ? shown.filter(each => each !== moveClass)
    : [...shown, moveClass];
  return showing(settings, next);
};

function setPressed(element: HTMLElement, pressed: boolean): void {
  if (element.getAttribute('aria-pressed') !== String(pressed))
    element.setAttribute('aria-pressed', String(pressed));
}

function showState(card: HTMLElement, settings: Settings, dotsDrawn: { value: boolean }): void {
  const shown = shownClasses(settings);
  const all = shown.length === MOVE_CLASSES.length;
  const dots = settings.classStyle === 'dots';
  const styleChanged = dots !== dotsDrawn.value;
  dotsDrawn.value = dots;
  setData(card, 'lnExtOn', shown.length > 0 ? '' : null);
  for (const preset of queryAll(card, PRESET, HTMLButtonElement)) {
    const kind = preset.dataset.lnExtPreset;
    setPressed(preset, kind === 'all' ? all : shown.length === 0);
  }
  for (const tile of queryAll(card, TILE, HTMLButtonElement)) {
    const moveClass = MoveClassSchema.safeParse(tile.dataset.lnExtClass).data;
    setPressed(tile, moveClass !== undefined && shown.includes(moveClass));
    if (styleChanged && moveClass) {
      const icon = queryOne(tile, '.ln-ext-move-badge__icon', HTMLElement);
      if (icon) setHtml(icon, buildClassSvg(moveClass, dots));
    }
  }
  const count = queryOne(card, '.ln-ext-drawings__count', HTMLElement);
  if (!count) return;
  const some = !all && shown.length > 0;
  if (count.hidden === some) count.hidden = !some;
  const text = message('drawingsCount', String(shown.length), String(MOVE_CLASSES.length));
  if (some && count.textContent !== text) count.textContent = text;
}

function change(target: EventTarget | null): ((settings: Settings) => Settings) | null {
  const preset = closestTo(target, PRESET, HTMLButtonElement)?.dataset.lnExtPreset;
  if (preset === 'all') return settings => showing(settings, MOVE_CLASSES);
  if (preset === 'none') return settings => showing(settings, []);
  const tile = closestTo(target, TILE, HTMLButtonElement);
  const moveClass = MoveClassSchema.safeParse(tile?.dataset.lnExtClass).data;
  return moveClass ? settings => toggled(settings, moveClass) : null;
}

/** The card, kept in step with the settings and `classStyle`. */
export function buildMoveBadgesCard(): HTMLElement {
  const initial = currentSettings();
  const dotsDrawn = { value: initial.classStyle === 'dots' };
  const list = buildCardList(cardMarkup(dotsDrawn.value));
  const card = queryOne(list, '.ln-ext-move-badges', HTMLElement);
  list.addEventListener('click', event => {
    const next = change(event.target);
    if (next) void updateSettings(next);
  });
  if (card) {
    showState(card, initial, dotsDrawn);
    onSettings(settings => showState(card, settings, dotsDrawn));
  }
  return list;
}
