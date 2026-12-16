import { describe, expect, it } from 'vitest';
import { DEFAULT_REPLIES } from '#content/game/chat-replies.ts';
import { parseSettings, settingsRead } from './settings.ts';

describe('the settings', () => {
  it('play no intro at a game’s start by default, or for an intro no longer offered', () => {
    expect(parseSettings({}).gameIntro).toBe('off');
    expect(parseSettings({ gameIntro: 'coin' }).gameIntro).toBe('off');
    expect(parseSettings({ gameIntro: 'salute', uiSounds: false })).toMatchObject({
      gameIntro: 'salute',
      uiSounds: false,
    });
  });

  it('play the board’s wave at a game’s end, unless another animation is picked', () => {
    expect(parseSettings({}).endAnimation).toBe('wave');
    expect(parseSettings({ endAnimation: 'fireworks' }).endAnimation).toBe('wave');
    expect(parseSettings({ endAnimation: 'confetti' }).endAnimation).toBe('confetti');
  });

  it('play it after a win only, a win’s wave in a rainbow, unless picked otherwise', () => {
    expect(parseSettings({})).toMatchObject({ endResults: 'win', endWinColor: 'rainbow' });
    expect(parseSettings({ endResults: 'never', endWinColor: 'plaid' })).toMatchObject({
      endResults: 'win',
      endWinColor: 'rainbow',
    });
    expect(parseSettings({ endResults: 'all', endWinColor: 'ocean' })).toMatchObject({
      endResults: 'all',
      endWinColor: 'ocean',
    });
  });

  it('have the coach draw on the board unless switched off', () => {
    expect(parseSettings({}).coachBoard).toBe(true);
    expect(parseSettings({ coachBoard: false }).coachBoard).toBe(false);
  });

  it('keep the chat’s quick replies the user made, or Lichess’s', () => {
    expect(parseSettings({}).chatReplies).toEqual(DEFAULT_REPLIES);
    expect(parseSettings({ chatReplies: { end: ['GG'] } }).chatReplies).toEqual({
      start: DEFAULT_REPLIES.start,
      end: ['GG'],
    });
    expect(parseSettings({ chatReplies: 3 }).chatReplies).toEqual(DEFAULT_REPLIES);
  });

  it('show the points at stake in rated games unless switched off', () => {
    expect(parseSettings({}).ratingStakes).toBe(true);
    expect(parseSettings({ ratingStakes: false }).ratingStakes).toBe(false);
  });

  it('keep the quick pairing cards in their order, or the defaults if they can’t be read', () => {
    const defaults = [
      { speed: 'bullet' },
      { speed: 'blitz' },
      { speed: 'rapid' },
      { speed: 'classical' },
    ];
    expect(parseSettings({}).quickPairing).toEqual(defaults);
    expect(parseSettings({ quickPairing: [] }).quickPairing).toEqual(defaults);
    expect(parseSettings({ quickPairing: [{ speed: 'hyper' }] }).quickPairing).toEqual(defaults);
    const custom = { variant: 'chess960', rated: false, clocks: [{ minutes: 3, increment: 2 }] };
    expect(parseSettings({ quickPairing: [{ custom }, { speed: 'rapid' }] }).quickPairing).toEqual([
      { custom },
      { speed: 'rapid' },
    ]);
  });

  it('hide the sidebar’s rating if asked, and show the most played one for a pick unknown', () => {
    expect(parseSettings({ sidebarRating: 'hidden' }).sidebarRating).toBe('hidden');
    expect(parseSettings({ sidebarRating: 'puzzle' }).sidebarRating).toBe('mostPlayed');
  });

  it('put the nav in a rail by default, or in the shape asked', () => {
    expect(parseSettings({}).navigation).toBe('rail');
    for (const navigation of ['unfolded', 'header'] as const)
      expect(parseSettings({ navigation }).navigation).toBe(navigation);
    // The sidebar, every save's default before the rail, only once picked.
    expect(parseSettings({ navigation: 'sidebar' }).navigation).toBe('rail');
    expect(parseSettings({ navigation: 'sidebar', navigationPicked: true }).navigation).toBe(
      'sidebar',
    );
    expect(parseSettings({ navigation: 'bottom' }).navigation).toBe('rail');
  });

  it('pin no favorite at first, but the Chess.com ratings for those who have them on', () => {
    expect(parseSettings({}).favoriteSettings).toEqual([]);
    expect(parseSettings({ chesscomRating: true }).favoriteSettings).toEqual(['chesscomRating']);
    // Once saved, the list is the user's, even empty.
    expect(parseSettings({ chesscomRating: true, favoriteSettings: [] }).favoriteSettings).toEqual(
      [],
    );
  });

  it('keep the favorites in their order, dropping one no longer offered rather than all', () => {
    const favoriteSettings = ['gameIntro', 'navigation', 'uiSounds', 'gameIntro'];
    expect(parseSettings({ favoriteSettings }).favoriteSettings).toEqual(['gameIntro', 'uiSounds']);
    expect(parseSettings({ favoriteSettings: 'uiSounds' }).favoriteSettings).toEqual([]);
  });

  it('count as read in a script the extension left behind, which can’t read them', () => {
    expect(settingsRead()).toBe(true);
  });
});
