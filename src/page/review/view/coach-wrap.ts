import { queryOne, setData, setStyleProperty } from '#shared/dom.ts';

// Below 1020px a long comment runs over the coach too, rather than down a narrow column
// beside it (styles/review/coach-wrap.css): the coach floats at the card's bottom left,
// under a spacer as tall as what the words leave above it. CSS can't size a float from
// its parent's height, so it's measured here. Each pass moves which lines run beside the
// coach, so it takes a few to settle. A card held to the screen (move by move) that its
// words overflow even so keeps the coach beside them, where they scroll as on the desktop.

const PASSES = 3;

interface CardFit {
  /** How far down the card the words end, from its top edge. */
  readonly wordsBottom: number;
  /** The card's own minimum height. */
  readonly cardMin: number;
  /** The card's own maximum height, past which its words scroll. */
  readonly cardMax: number;
  /** The coach's height, with the room kept over its head. */
  readonly coachHeight: number;
}

/** Whether the words, run around the coach, fit the card. */
export const wordsFit = ({
  wordsBottom,
  cardMax,
}: Pick<CardFit, 'wordsBottom' | 'cardMax'>): boolean => wordsBottom <= cardMax;

/** How far down the coach must float to stand on the card's bottom edge. */
export const coachDrop = ({
  wordsBottom,
  cardMin,
  coachHeight,
}: Omit<CardFit, 'cardMax'>): number =>
  Math.max(0, Math.round(Math.max(wordsBottom, cardMin) - coachHeight));

function measure(card: HTMLElement, bubble: HTMLElement, avatar: HTMLElement): CardFit {
  const cardStyle = getComputedStyle(card);
  const top = card.getBoundingClientRect().top + (Number.parseFloat(cardStyle.paddingTop) || 0);
  const room = Number.parseFloat(getComputedStyle(avatar).marginTop) || 0;
  return {
    wordsBottom: bubble.getBoundingClientRect().bottom - top,
    cardMin: Number.parseFloat(cardStyle.minHeight) || 0,
    cardMax: Number.parseFloat(cardStyle.maxHeight) || Number.POSITIVE_INFINITY,
    coachHeight: avatar.offsetHeight + room,
  };
}

function unwrap(card: HTMLElement): void {
  setData(card, 'lnExtWrap', null);
  setStyleProperty(card, '--ln-ext-coach-drop', null);
  setStyleProperty(card, '--ln-ext-coach-time-w', null);
}

/** Floats the coach under its words until it stands on the card's bottom edge. */
function settle(card: HTMLElement, bubble: HTMLElement, avatar: HTMLElement): CardFit {
  let drop = Number.parseFloat(card.style.getPropertyValue('--ln-ext-coach-drop')) || 0;
  for (let pass = 0; ; pass++) {
    setStyleProperty(card, '--ln-ext-coach-drop', `${drop}px`);
    const fit = measure(card, bubble, avatar);
    const next = coachDrop(fit);
    if (next === drop || pass === PASSES) return fit;
    drop = next;
  }
}

/** Lays the coach's card out for its width: the words around the coach on a narrow one. */
export function wrapCoach(panel: HTMLElement, wide: boolean): void {
  const card = queryOne(panel, '.ln-ext-coach', HTMLElement);
  if (!card) return;
  const avatar = queryOne(card, ':scope > .ln-ext-coach__avatar', HTMLElement);
  const bubble = queryOne(card, ':scope > .ln-ext-bubble', HTMLElement);
  if (wide || !avatar || !bubble || avatar.offsetHeight === 0) {
    unwrap(card);
    return;
  }
  setData(card, 'lnExtWrap', '');
  const time = queryOne(card, ':scope > .ln-ext-tag--time', HTMLElement);
  setStyleProperty(card, '--ln-ext-coach-time-w', time ? `${time.offsetWidth}px` : null);
  if (!wordsFit(settle(card, bubble, avatar))) unwrap(card);
}
