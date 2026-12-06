import { describe, expect, it } from 'vitest';
import {
  KNOWN_ROUND_NAMES,
  ROUND_ASSETS_TOKEN,
  roundToken,
} from '#shared/lichess-dom/round-tags.ts';
import { fillRoundSheet } from './sheet.ts';
import { RENAMED } from './fixtures.ts';

describe('the move list’s sheet', () => {
  it('names each part as the page does, the moves apart from a move', () => {
    const sheet = `${roundToken('rmoves')} :is(${roundToken('moves')}, ${roundToken('moves')}) ${roundToken('move')}:is(.${roundToken('active')}){color:red}`;
    expect(fillRoundSheet(sheet, RENAMED, '')).toBe(
      'k2Pw :is(zT4e, zT4e) w8Xc:is(.Rj5s){color:red}',
    );
  });

  it('points the extension’s files at its base URL', () => {
    const sheet = `${roundToken('move')}{background:url('${ROUND_ASSETS_TOKEN}img/a.svg')}`;
    expect(fillRoundSheet(sheet, KNOWN_ROUND_NAMES, 'chrome-extension://abc/')).toBe(
      "aux8{background:url('chrome-extension://abc/img/a.svg')}",
    );
  });
});
