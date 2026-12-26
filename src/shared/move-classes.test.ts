import { describe, expect, it } from 'vitest';
import { MOVE_CLASSES, showsClass } from './move-classes.ts';

describe('showsClass', () => {
  it('shows every class when badges are on and none are hidden', () => {
    const options = { badges: true, hiddenClasses: [] };
    for (const moveClass of MOVE_CLASSES) expect(showsClass(options, moveClass)).toBe(true);
  });

  it('hides every class when the master switch is off', () => {
    const options = { badges: false, hiddenClasses: [] };
    for (const moveClass of MOVE_CLASSES) expect(showsClass(options, moveClass)).toBe(false);
  });

  it('hides only the listed classes while the master switch is on', () => {
    const options = { badges: true, hiddenClasses: ['book', 'good'] as const };
    expect(showsClass(options, 'book')).toBe(false);
    expect(showsClass(options, 'good')).toBe(false);
    expect(showsClass(options, 'brilliant')).toBe(true);
    expect(showsClass(options, 'blunder')).toBe(true);
  });
});
