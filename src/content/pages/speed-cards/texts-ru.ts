import type { SpeedTexts } from './texts.ts';

// The speed cards' words in Russian. Variant names stay in English, as Lichess does.

const RU_VARIANT_NAMES = {
  chess960: 'Chess960',
  crazyhouse: 'Crazyhouse',
  kingOfTheHill: 'King of the Hill',
  threeCheck: 'Three-check',
  antichess: 'Antichess',
  atomic: 'Atomic',
  horde: 'Horde',
  racingKings: 'Racing Kings',
};

const pluralGames = (count: number): string => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} партия`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} партии`;
  return `${count} партий`;
};

export const RUSSIAN_SPEED: SpeedTexts = {
  names: {
    ultraBullet: 'UltraBullet',
    bullet: 'Bullet',
    blitz: 'Blitz',
    rapid: 'Рапид',
    classical: 'Классика',
    ...RU_VARIANT_NAMES,
  },
  casual: 'Товарищеская',
  games: pluralGames,
  provisional: 'временный',
  custom: 'Своя партия',
  edit: 'Изменить',
  seeking: pool => `Поиск соперника (${pool})…`,
  cancel: 'Отмена',
  play: pool => `Сыграть партию ${pool}`,
};
