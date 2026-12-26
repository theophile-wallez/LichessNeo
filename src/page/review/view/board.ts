import { coachOptions } from '#shared/coach.ts';
import { drawsTopic } from '#shared/coach-drawings.ts';
import { setData } from '#shared/dom.ts';
import { html, setHtml } from '#shared/html.ts';
import { showsClass } from '#shared/move-classes.ts';
import type { Analysis } from '#page/lichess/analysis.ts';
import { parentPath } from '#page/lichess/tree.ts';
import {
  reviewArrows,
  reviewDrawing,
  setReviewArrows,
  setReviewDrawing,
} from '#page/board/review-arrows.ts';
import type { Mark, ReviewArrow } from '#shared/board/marks.ts';
import { hasTheory } from '#page/review/coach/theory.ts';
import { gameDivision } from '#page/review/game/division.ts';
import { isGameNode, plyIndex } from '#page/review/game/work.ts';
import { judgeAt } from '#page/review/live/judging.ts';
import { type JudgedMove, onFreeBoard, type Session } from '#page/review/session.ts';
import { badgeMarkup, landingCell, reviewArrowsFor } from './board-badge.ts';
import { burstMarkup } from './brilliant-burst.ts';
import { barPosition, drawBar } from './eval-bar.ts';
import { liveBadges, reviewBadges, treeMoves } from './move-list.ts';
import { markPhaseRows } from './move-list-phases.ts';
import { bestShown, reviewMove } from './navigation.ts';
import { practiceBoardMove, practiceMarks } from './practice-bubble.ts';
import { renderOpening } from './opening.ts';

// What the review adds on and around the board: the eval bar, the verdict's
// badge and squares, the arrows, and the move list's badges.

function renderBar(session: Session, analysis: Analysis, shown: JudgedMove | null): void {
  const { view, live } = session;
  const reviewing = view.mode !== 'normal';
  // Lichess's settings can hide the gauge: ours follows.
  const position = analysis.gaugeAllowed
    ? barPosition({
        review: view.review,
        reviewing,
        live: onFreeBoard(view.mode),
        onGame: isGameNode(session.work, analysis.node),
        ply: plyIndex(session.work, analysis.node),
        bestBefore: shown?.before ?? null,
        offGame: live.evals.get(analysis.node.fen),
        last: view.barPosition,
      })
    : null;
  view.barPosition = reviewing ? position : null;
  document.documentElement.classList.toggle('ln-ext-evalbar-on', position !== null);
  if (position) drawBar(session.elements, position, analysis.orientation());
}

function boardMove(
  session: Session,
  analysis: Analysis,
  shown: JudgedMove | null,
): JudgedMove | null {
  const { mode, retry } = session.view;
  if (mode === 'openings') return practiceBoardMove(session, analysis);
  if (mode === 'live') return judgeAt(session.live, analysis, analysis.path);
  // Retrying, only the move tried gets a badge.
  if (retry)
    return analysis.path === parentPath(retry.path)
      ? null
      : judgeAt(session.live, analysis, analysis.path);
  if (shown) return { ...shown, moveClass: 'best' };
  if (mode !== 'normal') return reviewMove(session, analysis);
  // Lichess's panel keeps the game's verdicts, but not over "Learn from your mistakes",
  // nor on moves played off the game, which it doesn't judge.
  if (analysis.retroOn || !isGameNode(session.work, analysis.node)) return null;
  return reviewMove(session, analysis);
}

const sameArrows = (drawn: readonly ReviewArrow[], next: readonly ReviewArrow[]): boolean =>
  JSON.stringify(drawn) === JSON.stringify(next);

function renderBadge(session: Session, analysis: Analysis, move: JudgedMove | null): void {
  const { view, elements } = session;
  const { node } = analysis;
  const square = { uci: node.uci ?? '', san: node.san ?? '', orientation: analysis.orientation() };
  const burst = move?.moveClass === 'brilliant' ? burstMarkup(landingCell(square)) : null;
  const badge = move
    ? html`${burst}${badgeMarkup({ moveClass: move.moveClass, ...square })}`
    : null;
  const markup = badge?.value ?? '';
  if (view.overlay === markup) return;
  view.overlay = markup;
  if (badge) setHtml(elements.overlay, badge);
  else elements.overlay.replaceChildren();
}

// The comment's drawing on the move at `path`, whatever the settings show of it.
const commentMarks = ({ drawing }: Session['view'], path: string): readonly Mark[] =>
  drawing.path === path ? drawing.marks : [];

// Draws the best move and the reply an error lets in with the board's other
// arrows. Off the game's moves it also draws the engine's move from here, as
// Lichess does on the free board. A retry and practice draw none: they'd give
// the answer away.
function boardArrows(session: Session, analysis: Analysis, move: JudgedMove | null): ReviewArrow[] {
  const { view, live } = session;
  if (view.retry || view.mode === 'openings') return [];
  const offGame =
    view.mode !== 'normal' && view.review !== null && !isGameNode(session.work, analysis.node);
  const arrows = reviewArrowsFor({
    moveClass: move?.moveClass ?? null,
    best: move?.best ?? null,
    threat: move?.after.best ?? null,
    drawing: commentMarks(view, analysis.path),
    engine: offGame ? (live.evals.get(analysis.node.fen)?.best ?? null) : null,
  });
  // The comment's move under the pointer (chips.ts).
  return view.hover ? [...arrows, view.hover] : arrows;
}

function renderArrows(session: Session, analysis: Analysis, move: JudgedMove | null): void {
  const arrows = boardArrows(session, analysis, move);
  if (!sameArrows(reviewArrows(), arrows)) setReviewArrows(arrows);
}

// What the comment speaks of, drawn while its move is on the board, unless the
// settings keep the coach's drawings, or that kind of them, off. A retry and practice put no comment
// there, only the square of a hint asked for, which those settings don't hold back.
function drawnMarks(session: Session, analysis: Analysis): readonly Mark[] {
  const { drawing, mode, retry } = session.view;
  if (mode === 'openings') return practiceMarks(session, analysis);
  if (mode === 'live') return [];
  const shown = mode === 'moves' && drawing.path === analysis.path;
  const { topic } = drawing;
  const drawn = retry !== null || topic === null || drawsTopic(coachOptions(), topic);
  return shown && drawn ? drawing.marks : [];
}

function renderDrawing(session: Session, analysis: Analysis): void {
  const marks = drawnMarks(session, analysis);
  if (JSON.stringify(marks) !== JSON.stringify(reviewDrawing())) setReviewDrawing(marks);
}

const shownBoardMove = (session: Session, move: JudgedMove | null): JudgedMove | null => {
  if (!move) return null;
  const { retry, mode } = session.view;
  if (retry !== null || mode === 'openings') return move;
  return showsClass(coachOptions(), move.moveClass) ? move : null;
};

export function renderBoard(session: Session, analysis: Analysis): void {
  const { view, live } = session;
  const shown = onFreeBoard(view.mode) ? null : bestShown(session, analysis);
  renderBar(session, analysis, shown);
  const move = boardMove(session, analysis, shown);
  const badged = shownBoardMove(session, move);
  setData(document.documentElement, 'lnExtCls', badged ? badged.moveClass : '');
  // A move whose theory the coach explains gets a taller card (styles/review/layout.css).
  setData(document.documentElement, 'lnExtTheory', move && hasTheory(move) ? 'on' : null);
  renderBadge(session, analysis, badged);
  // Lichess's panel shows the verdict's badge, and leaves the arrows to its own engine.
  renderArrows(session, analysis, view.mode === 'normal' ? null : move);
  renderDrawing(session, analysis);
  if (onFreeBoard(view.mode)) liveBadges(live, analysis, treeMoves());
  else if (view.review) {
    reviewBadges(live, analysis, view.review);
    markPhaseRows(gameDivision(session.work));
  }
  if (view.mode === 'live' || view.mode === 'moves') renderOpening(session, analysis);
}
