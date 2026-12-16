import StarIcon from '@hugeicons/core-free-icons/StarIcon';
import { closestTo, createElement, queryAll, queryOne, setData } from '#shared/dom.ts';
import { setHtml } from '#shared/html.ts';
import { hugeicon } from '#shared/hugeicons.ts';
import { message } from '#content/platform/runtime.ts';
import {
  currentSettings,
  onSettings,
  type Settings,
  updateSettings,
} from '#content/settings/settings.ts';
import { FavoriteKeySchema, type FavoriteKey, togglePin } from './keys.ts';

// A star beside the title of each settings card that can be a favorite
// (styles/pages/settings-favorites.css): shown on hover, and for good once
// picked, it pins the setting to the user menu (menu.ts).

const STAR = '.ln-ext-fav-star';

function starButton(key: FavoriteKey): HTMLButtonElement {
  const star = createElement('button', {
    className: 'ln-ext-fav-star',
    attrs: { type: 'button', 'data-ln-ext-fav': key },
  });
  setHtml(star, hugeicon(StarIcon));
  return star;
}

function showStars(root: HTMLElement, settings: Settings): void {
  for (const star of queryAll(root, STAR, HTMLButtonElement)) {
    const key = FavoriteKeySchema.safeParse(star.dataset.lnExtFav);
    if (!key.success) continue;
    const pinned = settings.favoriteSettings.includes(key.data);
    const label = message(pinned ? 'favoriteUnpin' : 'favoritePin');
    // The tooltip takes the title on hover (content/ui/tooltip.ts): the label stays.
    if (star.getAttribute('aria-label') === label) continue;
    star.setAttribute('aria-label', label);
    star.title = label;
    setData(star, 'lnExtPinned', pinned ? '' : null);
  }
}

function onStarClick(event: Event): void {
  const star = closestTo(event.target, STAR, HTMLButtonElement);
  const key = FavoriteKeySchema.safeParse(star?.dataset.lnExtFav);
  if (!key.success) return;
  void updateSettings(settings => ({
    ...settings,
    favoriteSettings: togglePin(settings.favoriteSettings, key.data),
  }));
}

/** A star on each of `root`'s cards that can be a favorite, kept in step with the settings. */
export function addFavoriteStars(root: HTMLElement): void {
  for (const card of queryAll(root, '.ln-ext-setting[data-ln-ext-setting]', HTMLElement)) {
    const key = FavoriteKeySchema.safeParse(card.dataset.lnExtSetting);
    const title = queryOne(card, ':scope > .ln-ext-setting__text > h2', HTMLElement);
    if (!key.success || !title) continue;
    // The title and its star share a line: our own heading, moved into a box of ours.
    const head = createElement('div', { className: 'ln-ext-setting__head' });
    title.replaceWith(head);
    head.append(title, starButton(key.data));
  }
  root.addEventListener('click', onStarClick);
  showStars(root, currentSettings());
  onSettings(settings => showStars(root, settings));
}
