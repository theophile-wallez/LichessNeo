import { afterEach, describe, expect, it } from 'vitest';
import { queryOne } from '#shared/dom.ts';
import { coachDrop, wrapCoach } from './coach-wrap.ts';

// happy-dom lays nothing out: the card's words end where `wordsBottom` says for the drop
// the card has, as a browser's lines would move around the coach.

interface Layout {
  readonly coachHeight: number;
  readonly wordsBottom: (drop: number) => number;
  readonly time?: number;
  /** The card's height when it's held to the screen, move by move on a phone. */
  readonly held?: number;
}

function card({ coachHeight, wordsBottom, time, held }: Layout): HTMLElement {
  const size =
    held === undefined ? 'min-height: 136px' : `min-height: ${held}px; max-height: ${held}px`;
  document.body.innerHTML =
    `<div id="panel"><div class="ln-ext-coach" style="${size}">` +
    '<button class="ln-ext-coach__avatar"></button>' +
    (time === undefined ? '' : '<span class="ln-ext-tag ln-ext-tag--time"></span>') +
    '<div class="ln-ext-bubble"></div></div></div>';
  const panel = queryOne(document, '#panel', HTMLElement);
  const coach = queryOne(document, '.ln-ext-coach', HTMLElement);
  const avatar = queryOne(document, '.ln-ext-coach__avatar', HTMLElement);
  const bubble = queryOne(document, '.ln-ext-bubble', HTMLElement);
  const tag = queryOne(document, '.ln-ext-tag--time', HTMLElement);
  if (!panel || !coach || !avatar || !bubble) throw new Error('no card');
  Object.defineProperty(avatar, 'offsetHeight', { value: coachHeight });
  if (tag) Object.defineProperty(tag, 'offsetWidth', { value: time });
  bubble.getBoundingClientRect = () => {
    const drop = Number.parseFloat(coach.style.getPropertyValue('--ln-ext-coach-drop')) || 0;
    return new DOMRect(0, 0, 200, wordsBottom(drop));
  };
  return panel;
}

const coachOf = (panel: HTMLElement): HTMLElement => {
  const coach = queryOne(panel, '.ln-ext-coach', HTMLElement);
  if (!coach) throw new Error('no card');
  return coach;
};

// Over the coach the lines are wider: 20px fewer of them once it has dropped to the foot.
const settling = (drop: number): number => (drop < 150 ? 320 : 300);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('coachDrop', () => {
  it('puts the coach’s feet where the words end', () => {
    expect(coachDrop({ wordsBottom: 300, cardMin: 136, coachHeight: 108 })).toBe(192);
  });

  it('stands the coach on the card’s edge when the words are short', () => {
    expect(coachDrop({ wordsBottom: 60, cardMin: 136, coachHeight: 108 })).toBe(28);
  });

  it('never lifts the coach over the card’s top', () => {
    expect(coachDrop({ wordsBottom: 40, cardMin: 0, coachHeight: 108 })).toBe(0);
  });
});

describe('wrapCoach', () => {
  it('drops the coach in passes, until the words stop moving', () => {
    const panel = card({ coachHeight: 100, wordsBottom: settling, time: 60 });
    wrapCoach(panel, false);
    const coach = coachOf(panel);
    expect(coach.dataset['lnExtWrap']).toBe('');
    expect(coach.style.getPropertyValue('--ln-ext-coach-drop')).toBe('200px');
    expect(coach.style.getPropertyValue('--ln-ext-coach-time-w')).toBe('60px');
  });

  it('stands the coach on a held card’s edge when the words fit it', () => {
    const panel = card({ coachHeight: 100, wordsBottom: () => 120, held: 180 });
    wrapCoach(panel, false);
    const coach = coachOf(panel);
    expect(coach.dataset['lnExtWrap']).toBe('');
    expect(coach.style.getPropertyValue('--ln-ext-coach-drop')).toBe('80px');
  });

  it('keeps the coach beside words that overflow a held card, where they scroll', () => {
    const panel = card({ coachHeight: 100, wordsBottom: settling, held: 180 });
    wrapCoach(panel, false);
    const coach = coachOf(panel);
    expect(coach.dataset['lnExtWrap']).toBeUndefined();
    expect(coach.style.getPropertyValue('--ln-ext-coach-drop')).toBe('');
  });

  it('leaves the card alone on a wide panel, and undoes its wrap', () => {
    const panel = card({ coachHeight: 100, wordsBottom: settling });
    wrapCoach(panel, false);
    wrapCoach(panel, true);
    const coach = coachOf(panel);
    expect(coach.dataset['lnExtWrap']).toBeUndefined();
    expect(coach.style.getPropertyValue('--ln-ext-coach-drop')).toBe('');
  });

  it('doesn’t wrap a card without a coach', () => {
    const panel = card({ coachHeight: 0, wordsBottom: settling });
    wrapCoach(panel, false);
    expect(coachOf(panel).dataset['lnExtWrap']).toBeUndefined();
  });
});
