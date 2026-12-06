import { describe, expect, it } from 'vitest';
import { fixtureGames, replay } from '#page/review/fixtures/replay.ts';
import { english } from '#page/review/i18n/en.ts';
import { french } from '#page/review/i18n/fr.ts';
import { remarksEn } from '#page/review/i18n/en-remarks.ts';
import { theirRemarksEn } from '#page/review/i18n/en-their-remarks.ts';
import type { ReviewLanguage } from '#page/review/i18n/types.ts';
import type { Color } from '#shared/chess/index.ts';
import { explanation } from './explanation.ts';
import { NO_THREATS } from './threat-facts.ts';

// The coach speaks to a reader who played the game: the opponent's moves are
// told by what they mean for the reader, never praised or coached (issue #41).

function comment(name: string, ply: number, language: ReviewLanguage): string[] {
  const game = fixtureGames().find(each => each.name === name);
  const move = game && replay(game)[ply - 1];
  if (!game || !move) throw new Error(`no ply ${ply} in ${name}`);
  const context = { gameId: game.id, coach: game.coach, language };
  const parts = explanation(move, context, {
    opening: game.opening,
    threats: NO_THREATS,
    turning: false,
    recent: new Set(),
  });
  return parts.map(part => part.text);
}

const said = (name: string, ply: number, viewer: Color): string =>
  comment(name, ply, english(viewer)).join(' | ');

describe('the opponent’s error', () => {
  it('says the reader’s answer first, then the move the opponent missed', () => {
    // Evergreen, 24…Rb8: a mistake of Black's, read by White.
    const [, answer, missed] = comment('evergreen', 24, english('white'));
    expect(answer).toContain('[[m:w:Qa4@a:b5a4]]');
    expect(answer).toMatch(/your best (reply|answer)|the move for you/);
    expect(missed).toMatch(/opponent/);
    expect(missed).toContain('[[m:b:Qxg2+@b:g6g2]]');
  });

  it('says it in French too', () => {
    const [, answer, missed] = comment('evergreen', 24, french('white'));
    expect(answer).toContain('[[m:w:Qa4@a:b5a4]]');
    expect(answer).toMatch(/ta meilleure réponse|À toi de jouer/);
    expect(missed).toMatch(/adversaire/);
  });

  it('names the reply alone when it leads, without the error before it', () => {
    // Evergreen, 16…Qf6: the reply lines a bishop up with Black's king.
    const [, reply, missed] = comment('evergreen', 16, english('white'));
    expect(reply).toMatch(/^(Now \[\[m:w:Bb5|That lets you play|That allows)/);
    expect(missed).toMatch(/opponent/);
  });

  it('is still the reader’s lesson when the reader made it', () => {
    expect(said('evergreen', 24, 'black')).not.toMatch(/opponent should|your best reply/);
  });
});

describe('the opponent’s good move', () => {
  it('says what the opponent missed rather than coaching it', () => {
    // Random-3, 44…Rxh2: excellent, a little short of Kd8.
    const text = said('random-3', 44, 'white');
    expect(text).toMatch(/The opponent missed \[\[m:b:Kd8@b:d7d8\]\]|opponent had \[\[m:b:Kd8/);
    expect(text).not.toMatch(/more precise|slightly better|more accurate/);
  });

  it('keeps the little better move the reader’s own lesson', () => {
    expect(said('random-3', 44, 'black')).toMatch(/Kd8.*(precise|better|accurate)/);
  });

  it('tells the only move that keeps the opponent’s edge from the reader’s side', () => {
    // Random-0, 28…d5+: Black's only move to keep the advantage, read by White.
    const [first] = comment('random-0', 28, english('white'));
    expect(english('white').facts.keepsAdvantage('black')).toContain(first);
    expect(first).not.toMatch(/it was found/);
  });

  it('remarks without praising the opponent', () => {
    // Opera, 16…c6: Black's best move, with nothing more to say than a remark.
    const [remark] = comment('opera', 16, english('white'));
    expect(theirRemarksEn.best).toContain(remark);
    expect(remarksEn.best).not.toContain(remark);
  });
});
