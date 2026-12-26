import { afterEach, describe, expect, it } from 'vitest';
import { keepCoachOptions, type CoachOptions } from '#shared/coach.ts';
import { queryAll } from '#shared/dom.ts';
import { judgedGame } from '#page/review/fixtures/unit-review.ts';
import { renderBoard } from './board.ts';
import { graphMarkup } from './graph-markup.ts';
import { keyMoments } from './moments.ts';
import { reviewBadges } from './move-list.ts';
import { movesMarkup } from './summary-moves.ts';
import { commentOn, verdictMarkup } from './verdict.ts';

afterEach(() => {
  Reflect.deleteProperty(window, 'site');
  localStorage.clear();
  document.documentElement.className = '';
  document.body.replaceChildren();
});

const BASE_OPTIONS: CoachOptions = {
  motion: true,
  analysis: true,
  board: true,
  dots: false,
  hidden: [],
  badges: true,
  hiddenClasses: [],
};

const withOptions = (overrides: Partial<CoachOptions>): void =>
  keepCoachOptions({ ...BASE_OPTIONS, ...overrides });

describe('hiding move evaluations in the review', () => {
  it('omits hidden classes from the board badge while keeping visible ones', () => {
    const { session, ctrl, facade } = judgedGame('opera');
    const mistake = session.view.review?.moves.find(move => move?.moveClass === 'mistake');
    const best = session.view.review?.moves.find(move => move?.moveClass === 'best');
    if (!mistake || !best) throw new Error('expected mistake and best moves');
    session.view.mode = 'moves';

    withOptions({ hiddenClasses: ['mistake'] });
    ctrl.jumpToMain(mistake.ply);
    renderBoard(session, facade);
    expect(session.elements.overlay.innerHTML).toBe('');
    expect(document.documentElement.dataset.lnExtCls).toBe('');

    ctrl.jumpToMain(best.ply);
    renderBoard(session, facade);
    expect(session.elements.overlay.innerHTML).not.toBe('');
    expect(document.documentElement.dataset.lnExtCls).toBe('best');
  });

  it('strips badges, tints and cost marks from hidden classes in the move list', () => {
    const { session, facade } = judgedGame('opera');
    const review = session.view.review;
    if (!review) throw new Error('no review');
    const index = review.draft.findIndex(move => move?.moveClass === 'mistake');
    if (index < 0) throw new Error('no mistake');
    const movesHtml = review.draft.map(move => `<move>${move?.san ?? ''}</move>`).join('');
    document.body.innerHTML = `<main class="analyse"><div class="tview2">${movesHtml}</div></main>`;

    withOptions({ hiddenClasses: ['mistake'] });
    reviewBadges(session.live, facade, review);
    const moveElement = queryAll(document, 'move', HTMLElement)[index];
    expect(moveElement?.dataset.lnExtBadge).toBeUndefined();
    expect(moveElement?.dataset.lnExtCls).toBeUndefined();
    expect(moveElement?.dataset.lnExtCost).toBeUndefined();

    withOptions({ hiddenClasses: [] });
    reviewBadges(session.live, facade, review);
    expect(moveElement?.dataset.lnExtBadge).toBe('');
    expect(moveElement?.dataset.lnExtCls).toBe('mistake');
    expect(moveElement?.dataset.lnExtCost).toBeDefined();
  });

  it('omits dots and key moments for hidden classes', () => {
    const { session } = judgedGame('opera');
    const review = session.view.review;
    if (!review) throw new Error('no review');

    const allMoments = keyMoments(review);
    expect(allMoments.some(move => move.moveClass === 'mistake')).toBe(true);
    const allDots = (
      graphMarkup(review, 0, { width: 300, height: 80 }).value.match(/<circle /g) ?? []
    ).length;
    expect(allDots).toBeGreaterThan(0);

    withOptions({ hiddenClasses: ['mistake'] });
    expect(keyMoments(review).some(move => move.moveClass === 'mistake')).toBe(false);

    withOptions({ badges: false });
    expect(keyMoments(review)).toEqual([]);
    expect(graphMarkup(review, 0, { width: 300, height: 80 }).value).not.toContain('<circle ');
  });

  it('filters summary breakdown rows and hides the whole section when all are off', () => {
    const { session } = judgedGame('opera');
    const review = session.view.review;
    const base = {
      review,
      allRows: true,
      language: session.language,
      order: ['white', 'black'] as const,
    };

    withOptions({ hiddenClasses: ['mistake', 'blunder'] });
    const filtered = movesMarkup(base).value;
    expect(filtered).not.toContain(session.language.classLabels.mistake);
    expect(filtered).not.toContain(session.language.classLabels.blunder);
    expect(filtered).toContain(session.language.classLabels.best);

    withOptions({ badges: false });
    expect(movesMarkup(base).value).toBe('');
  });

  it('hides the verdict badge and class label in the coach bubble when its class is off', () => {
    const { session } = judgedGame('opera');
    const mistake = session.view.review?.moves.find(move => move?.moveClass === 'mistake');
    if (!mistake) throw new Error('no mistake');
    const comment = commentOn(session, {
      move: mistake,
      gameId: 'opera',
      hint: [],
      timing: null,
      turning: false,
    });

    const shown = verdictMarkup(session, comment).value;
    expect(shown).toContain('ln-ext-cls-icon');
    expect(shown).toContain('is a mistake');

    withOptions({ hiddenClasses: ['mistake'] });
    const hidden = verdictMarkup(session, comment).value;
    expect(hidden).not.toContain('ln-ext-cls-icon');
    expect(hidden).not.toContain('is a mistake');
    expect(hidden).toContain('xd7');
  });
});
