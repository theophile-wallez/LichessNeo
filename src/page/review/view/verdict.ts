import { coachOptions } from '#shared/coach.ts';
import { html, type SafeHtml } from '#shared/html.ts';
import { showsClass } from '#shared/move-classes.ts';
import { isError } from '#page/review/classes/classes.ts';
import { classIcon } from '#page/review/classes/icon-svg.ts';
import {
  type ClockNote,
  clockNote,
  clockSentence,
  type MoveTiming,
  spentTime,
} from '#page/review/coach/clock.ts';
import type { CoachContext } from '#page/review/coach/context.ts';
import { explanation } from '#page/review/coach/explanation.ts';
import { shownTheory } from '#page/review/coach/theory.ts';
import type { Drawing } from '#page/review/coach/said.ts';
import { type Findings, findings, ideasOf, type Theme, themesOf } from '#page/review/coach/fact.ts';
import { freshTold, recalled } from '#page/review/coach/told.ts';
import { type CommentPart, commentMarkup, streamFor } from '#page/review/comment/markup.ts';
import { verdictTitle } from '#page/review/comment/title.ts';
import { forColor } from '#page/review/evaluation/score.ts';
import { threatsAround } from '#page/review/explain/threats.ts';
import type { ReviewLanguage } from '#page/review/i18n/types.ts';
import type { JudgedMove, Session } from '#page/review/session.ts';
import type { TheoryEntry } from '#page/review/theory/book.ts';
import { playersAt } from '#page/review/theory/players.ts';
import { evalChip } from './markup.ts';

// The bubble for a judged move: its icon, the verdict and the score, the
// chances an error gave away in its tooltip, then the coach's comment, typed
// out, and the tactic's tags. The move's time is the card's
// (`timeTag`), the coach's advice on it in its tooltip.

const coachContext = (session: Session, gameId: string): CoachContext => ({
  gameId,
  coach: session.coach.id,
  language: session.language,
});

/**
 * A book move's opening: its own, or else the game's, named on the move that
 * reaches it. The export names only the game's last book position.
 */
export const openingOf = (session: Session, move: JudgedMove): string =>
  move.opening ?? (move.ply === session.work.bookPly ? session.view.openingName : '');

export interface VerdictInput {
  readonly move: JudgedMove;
  readonly gameId: string;
  /** Explain's sentences, in place of the comment; none for the comment. */
  readonly hint: readonly CommentPart[];
  /** The move's time, for a game's move with clocks. */
  readonly timing: MoveTiming | null;
  /** The error the game turned on, the brief's. */
  readonly turning: boolean;
  /** The mover's rating, for what players of its level play there; none on the free board. */
  readonly rating?: number | undefined;
}

/** A judged move, and what the coach says of it. */
export interface CoachComment {
  readonly move: JudgedMove;
  readonly parts: readonly CommentPart[];
  readonly themes: readonly Theme[];
  /** What the comment speaks of, drawn on the board: its fact's drawing, else its follow-up's. */
  readonly drawing: Drawing | null;
  readonly timing: MoveTiming | null;
  /** What the coach makes of the move's time, in the time's tooltip. */
  readonly advice: Advice | null;
}

interface Advice {
  readonly note: ClockNote;
  readonly text: string;
}

// What the game's moves just before said why of: a variation's moves have no
// comments before them to repeat.
function recentIdeas(session: Session, move: JudgedMove): ReadonlySet<string> {
  const moves = session.view.review?.moves ?? [];
  if (moves[move.ply - 1] !== move) return new Set();
  return new Set(
    recalled(moves, move.ply).flatMap(played =>
      played ? Array.from(ideasOf(played, session.language, threatsAround(session, played))) : [],
    ),
  );
}

/** The coach's comment on a move, or Explain's hint in its place. */
export function commentOn(session: Session, input: VerdictInput): CoachComment {
  const { move, gameId, hint, timing, turning, rating } = input;
  const { language } = session;
  const threats = threatsAround(session, move);
  const recent = recentIdeas(session, move);
  const found = findings(move, language, threats, freshTold(recent));
  // The theory the comment explains says nothing of the tactics found.
  const theory = hint.length > 0 ? null : shownTheory(move);
  const themes = theory ? [] : themesOf(found);
  const note = timing && clockNote(move.moveClass, timing);
  const advice =
    timing && note
      ? { note, text: clockSentence({ note, timing, mover: move.color }, language.ui.clock) }
      : null;
  const parts =
    hint.length > 0
      ? hint
      : explanation(move, coachContext(session, gameId), {
          opening: openingOf(session, move),
          threats,
          turning,
          recent,
          players: playersAt(move.previousPosition.fen, rating),
        });
  return { move, parts, themes, drawing: drawingOf(hint, theory, found), timing, advice };
}

/** What the comment speaks of: the theory's own shapes where it explains the theory. */
function drawingOf(
  hint: readonly CommentPart[],
  theory: TheoryEntry | null,
  found: Findings,
): Drawing | null {
  // Explain's sentences say other things.
  if (hint.length > 0) return null;
  if (theory) return theory.drawing;
  return found.fact?.drawing ?? found.followUp?.drawing ?? null;
}

/** Keeps the typing going through the renders of one comment; a new comment starts it over. */
export function followComment(session: Session, { parts }: CoachComment): void {
  session.stream.state = streamFor(session.stream.state, parts);
}

/** The share of the mover's winning chances an error gave away, rounded. */
function chancesLost(move: JudgedMove): number {
  const before = forColor(move.before.whiteWinChance, move.color);
  const after = forColor(move.after.whiteWinChance, move.color);
  return Math.round(before - after);
}

/** The move's time, which the card shows over the coach's head; none without clocks. */
export function timeTag(session: Session, { timing, advice }: CoachComment): SafeHtml | '' {
  if (!timing) return '';
  const { ui, typography } = session.language;
  const spent = spentTime(timing.spent, ui.clock);
  if (!advice) return html`<span class="ln-ext-tag ln-ext-tag--time">${spent}</span>`;
  return html`<span class="ln-ext-tag ln-ext-tag--time ln-ext-tag--${advice.note}" data-ln-ext-tip="${typography(advice.text)}">${spent}</span>`;
}

function tagsMarkup(session: Session, { themes }: CoachComment): SafeHtml {
  const { ui } = session.language;
  const tags = themes.map(
    theme => html`<span class="ln-ext-tag ln-ext-tag--${theme}">${ui.themes[theme]}</span>`,
  );
  return tags.length > 0 ? html`<div class="ln-ext-bubble__tags">${tags}</div>` : html``;
}

/** The score after the move; an error's tooltip says the winning chances it gave away. */
function scoreMarkup(move: JudgedMove, language: ReviewLanguage): SafeHtml {
  // A verdict from mate distances isn't about winning chances, which stay the same.
  const lost = isError(move.moveClass) && !move.slower ? chancesLost(move) : 0;
  if (lost <= 0) return html`<span class="ln-ext-bubble__evals">${evalChip(move.after)}</span>`;
  const tip = language.ui.cost(lost);
  return html`<span class="ln-ext-bubble__evals" data-ln-ext-tip="${tip}" aria-label="${tip}">${evalChip(move.after)}</span>`;
}

/**
 * The verdict's bubble, its comment typed out as far as the typing has got.
 * The verdict stays on top; the comment, its tags and `actions` scroll under it.
 */
export function verdictMarkup(
  session: Session,
  comment: CoachComment,
  actions: SafeHtml = html``,
): SafeHtml {
  const { language, stream } = session;
  const { move, parts } = comment;
  const said = commentMarkup(parts, { stream: stream.state, language });
  const showVerdict = showsClass(coachOptions(), move.moveClass);
  const icon = showVerdict ? classIcon(move.moveClass) : html``;
  const title = showVerdict ? verdictTitle(move.moveClass, move.san, language) : move.san;
  return html`<div class="ln-ext-bubble__row">${icon}
      <p class="ln-ext-bubble__title">${title}</p>
      ${scoreMarkup(move, language)}</div>
    <div class="ln-ext-bubble__body"><p class="ln-ext-bubble__sub">${said}</p>
      ${tagsMarkup(session, comment)}${actions}</div>`;
}
