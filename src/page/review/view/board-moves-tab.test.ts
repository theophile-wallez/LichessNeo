import { afterEach, describe, expect, it } from 'vitest';
import { reviewArrows, setReviewArrows } from '#page/board/review-arrows.ts';
import { judgedGame } from '#page/review/fixtures/unit-review.ts';
import type { Mode } from '#page/review/session.ts';
import { renderBoard } from './board.ts';

// Lichess's own panel ("Moves") keeps the debrief's verdicts on the board.

afterEach(() => {
  setReviewArrows([]);
  Reflect.deleteProperty(window, 'site');
  localStorage.clear();
  document.documentElement.className = '';
});

const ERRORS = new Set(['inaccuracy', 'mistake', 'blunder']);

/** The opera game on its first error, in `mode`. */
function onError(mode: Mode) {
  const game = judgedGame('opera');
  const { session, ctrl, facade } = game;
  const error = session.view.review?.moves.find(move => move && ERRORS.has(move.moveClass));
  if (!error) throw new Error('the opera game has no error');
  ctrl.jumpToMain(error.ply);
  session.view.mode = mode;
  renderBoard(session, facade);
  return game;
}

const badge = (overlay: HTMLElement): Element | null => overlay.querySelector('.ln-ext-badge');

describe('the board in Lichess’s panel', () => {
  it('keeps the game move’s badge', () => {
    const { session } = onError('normal');
    expect(badge(session.elements.overlay)).not.toBeNull();
    expect(document.documentElement.dataset.lnExtCls).toMatch(/^(inaccuracy|mistake|blunder)$/);
  });

  it('leaves the arrows to Lichess’s engine, which the debrief draws', () => {
    onError('normal');
    expect(reviewArrows()).toEqual([]);
    onError('moves');
    expect(reviewArrows()).not.toEqual([]);
  });

  it('shows nothing while "Learn from your mistakes" runs', () => {
    const { session, ctrl, facade } = onError('normal');
    ctrl.toggleRetro();
    renderBoard(session, facade);
    expect(badge(session.elements.overlay)).toBeNull();
  });

  it('shows nothing on a move played off the game, even one judged in the debrief', () => {
    const { session, ctrl, facade } = judgedGame('opera');
    const judged = session.view.review?.moves[1];
    if (!judged) throw new Error('the opera game has no second move');
    ctrl.jumpToMain(1);
    ctrl.playUci('c7c5');
    session.live.judged.set(facade.path, { node: facade.node, move: judged });
    session.view.mode = 'moves';
    renderBoard(session, facade);
    expect(badge(session.elements.overlay)).not.toBeNull();
    session.view.mode = 'normal';
    renderBoard(session, facade);
    expect(badge(session.elements.overlay)).toBeNull();
  });
});
