import type { SpeedTexts } from './texts.ts';

// The speed cards' words in Hindi, for the home's quick pairing cards.

export const HINDI_SPEED: SpeedTexts = {
  names: {
    ultraBullet: 'UltraBullet',
    bullet: 'Bullet',
    blitz: 'Blitz',
    rapid: 'रैपिड',
    classical: 'क्लासिकल',
    chess960: 'Chess960',
    crazyhouse: 'Crazyhouse',
    kingOfTheHill: 'King of the Hill',
    threeCheck: 'Three-check',
    antichess: 'Antichess',
    atomic: 'Atomic',
    horde: 'Horde',
    racingKings: 'Racing Kings',
  },
  casual: 'कैज़ुअल',
  games: count => (count === 1 ? '1 खेल' : `${count} खेल`),
  provisional: 'अस्थायी',
  custom: 'कस्टम खेल',
  edit: 'संपादित करें',
  seeking: pool => `विपक्षी की तलाश (${pool})…`,
  cancel: 'रद्द करें',
  play: pool => `एक ${pool} बाज़ी खेलें`,
};
