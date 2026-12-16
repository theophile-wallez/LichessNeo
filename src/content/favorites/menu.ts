import { closestTo, createElement, queryAll, queryOne, setData } from '#shared/dom.ts';
import { html, type SafeHtml, setHtml } from '#shared/html.ts';
import { message } from '#content/platform/runtime.ts';
import type { Settings } from '#content/settings/settings.ts';
import { FavoriteKeySchema, type FavoriteKey } from './keys.ts';
import { favoriteOf, type FavoriteView } from './views.ts';

// The user menu's Favorites (styles/sidebar/dasher-favorites.css): a row per
// pinned setting, its tile, its name and its view, to change it there.

export const SECTION = 'ln-ext-favs';
const ROW = '.ln-ext-fav';

function controlMarkup(view: FavoriteView, labelId: string): SafeHtml {
  if (view.kind === 'switch')
    return html`<button type="button" class="ln-ext-switch" role="switch" aria-checked="false" aria-labelledby="${labelId}">
      <span class="ln-ext-switch__knob"></span>
    </button>`;
  // Chrome's customizable select shows each choice's icon, and the picked one's in its button.
  return html`<select class="ln-ext-fav__select" aria-labelledby="${labelId}">
    <button type="button"><selectedcontent></selectedcontent></button>
    ${view.choices.map(
      ({ value, label, icon }) =>
        html`<option value="${value}">${icon ?? ''}<span>${label}</span></option>`,
    )}
  </select>`;
}

function rowMarkup(key: FavoriteKey): SafeHtml {
  const { title, view } = favoriteOf(key);
  const labelId = `ln-ext-fav-${key}`;
  return html`<div class="ln-ext-fav" data-ln-ext-setting="${key}" data-ln-ext-on="">
    <span class="ln-ext-fav__icon" aria-hidden="true"></span>
    <span class="ln-ext-fav__name" id="${labelId}">${title}</span>
    ${controlMarkup(view, labelId)}
  </div>`;
}

const viewOf = (row: HTMLElement | null): FavoriteView | null => {
  const key = FavoriteKeySchema.safeParse(row?.dataset.lnExtSetting);
  return key.success ? favoriteOf(key.data).view : null;
};

// The whole row is the control: it flips its switch, or opens its menu.
function onClick(event: Event): void {
  const row = closestTo(event.target, ROW, HTMLElement);
  const view = viewOf(row);
  if (view?.kind === 'switch') view.flip();
  else if (row && !closestTo(event.target, 'select', HTMLSelectElement))
    queryOne(row, '.ln-ext-fav__select', HTMLSelectElement)?.showPicker();
}

function onChange(event: Event): void {
  const select = closestTo(event.target, '.ln-ext-fav__select', HTMLSelectElement);
  const view = viewOf(closestTo(select, ROW, HTMLElement));
  if (select && view?.kind === 'menu') view.pick(select.value);
}

/** Each row's control as `settings` say, written only where it changed. */
export function showFavorites(section: HTMLElement, settings: Settings): void {
  for (const row of queryAll(section, ROW, HTMLElement)) {
    const view = viewOf(row);
    if (view?.kind === 'switch') {
      const on = view.isOn(settings);
      setData(row, 'lnExtOn', on ? '' : null);
      const button = queryOne(row, '.ln-ext-switch', HTMLButtonElement);
      if (button && button.getAttribute('aria-checked') !== String(on))
        button.setAttribute('aria-checked', String(on));
    } else if (view?.kind === 'menu') {
      const select = queryOne(row, '.ln-ext-fav__select', HTMLSelectElement);
      const picked = view.picked(settings);
      if (select && select.value !== picked) select.value = picked;
    }
  }
}

/** The section of `keys`, in their order, shown as `settings` say. */
export function buildFavorites(keys: readonly FavoriteKey[], settings: Settings): HTMLElement {
  const section = createElement('div', { className: SECTION });
  setData(section, 'lnExtKeys', keys.join(' '));
  setHtml(
    section,
    html`<p class="ln-ext-favs__title">${message('favoritesTitle')}</p>
      <div class="ln-ext-favs__list">${keys.map(rowMarkup)}</div>`,
  );
  section.addEventListener('click', onClick);
  section.addEventListener('change', onChange);
  showFavorites(section, settings);
  return section;
}
