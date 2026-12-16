import { describe, expect, it } from 'vitest';
import { togglePin } from './keys.ts';

describe('a favorite’s star', () => {
  it('pins a setting after the others, and unpins it where it stands', () => {
    expect(togglePin(['uiSounds'], 'gameIntro')).toEqual(['uiSounds', 'gameIntro']);
    expect(togglePin(['uiSounds', 'gameIntro', 'classStyle'], 'gameIntro')).toEqual([
      'uiSounds',
      'classStyle',
    ]);
  });
});
