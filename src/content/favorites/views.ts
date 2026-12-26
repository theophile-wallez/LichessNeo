import type { SafeHtml } from '#shared/html.ts';
import { message } from '#content/platform/runtime.ts';
import { introChoices } from '#content/settings/animation-options.ts';
import { classStyleOptions } from '#content/settings/class-style-row.ts';
import { ratingOptions } from '#content/settings/rating-row.ts';
import type { Choice } from '#content/settings/select-row.ts';
import { saveSetting, type Settings, updateSettings } from '#content/settings/settings.ts';
import type { Toggle } from '#content/settings/switch-list.ts';
import type { FavoriteKey } from './keys.ts';

// What each favorite shows in the user menu, small enough for its row: a switch,
// or a menu of its choices. Its tile is its settings card's (data-ln-ext-setting).

export interface MenuChoice {
  readonly value: string;
  readonly label: string;
  readonly icon?: SafeHtml;
}

export type FavoriteView =
  | {
      readonly kind: 'switch';
      readonly isOn: (settings: Settings) => boolean;
      readonly flip: () => void;
    }
  | {
      readonly kind: 'menu';
      readonly choices: readonly MenuChoice[];
      readonly picked: (settings: Settings) => string;
      readonly pick: (value: string) => void;
    };

export interface Favorite {
  readonly title: string;
  readonly view: FavoriteView;
}

const switchOf = (key: Toggle): FavoriteView => ({
  kind: 'switch',
  isOn: settings => settings[key],
  flip: () => void updateSettings(settings => ({ ...settings, [key]: !settings[key] })),
});

interface ChoiceOf<K extends Choice> extends MenuChoice {
  readonly value: Settings[K] & string;
}

function menuOf<K extends Choice>(key: K, choices: readonly ChoiceOf<K>[]): FavoriteView {
  return {
    kind: 'menu',
    choices,
    picked: settings => settings[key],
    pick: value => {
      const choice = choices.find(option => option.value === value);
      if (choice) void saveSetting(key, choice.value);
    },
  };
}

const switchFavorite = (key: Toggle, title: string) => (): Favorite => ({
  title: message(title),
  view: switchOf(key),
});

const FAVORITES: Readonly<Record<FavoriteKey, () => Favorite>> = {
  uiSounds: switchFavorite('uiSounds', 'settingUiSounds'),
  sidebarRating: () => ({
    title: message('favoriteSidebarRating'),
    view: menuOf('sidebarRating', ratingOptions()),
  }),
  chesscomRating: switchFavorite('chesscomRating', 'settingChesscomRating'),
  ratingStakes: switchFavorite('ratingStakes', 'settingRatingStakes'),
  coachMotion: switchFavorite('coachMotion', 'settingCoachMotion'),
  coachBoard: switchFavorite('coachBoard', 'settingCoachBoard'),
  analysisCoach: switchFavorite('analysisCoach', 'settingAnalysisCoach'),
  reviewRating: switchFavorite('reviewRating', 'settingReviewRating'),
  moveBadges: switchFavorite('moveBadges', 'settingMoveBadges'),
  classStyle: () => ({
    title: message('settingClassStyle'),
    view: menuOf('classStyle', classStyleOptions()),
  }),
  gameIntro: () => ({
    title: message('favoriteGameIntro'),
    view: menuOf('gameIntro', introChoices()),
  }),
};

// Their words are read from the extension once, when first drawn.
const made = new Map<FavoriteKey, Favorite>();

/** The title and view of `key`'s favorite. */
export function favoriteOf(key: FavoriteKey): Favorite {
  const known = made.get(key);
  if (known) return known;
  const favorite = FAVORITES[key]();
  made.set(key, favorite);
  return favorite;
}
