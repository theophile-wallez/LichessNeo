import { describe, expect, it } from 'vitest';
import { touching, vanished } from './drift.ts';

const uses = new Map([
  ['learn__side', ['src/styles/learn/run.css']],
  ['racer-home__buttons', ['src/styles/racer/home.css']],
  ['live-ribbon', ['src/styles/pages/streamer-list.css']],
  ['active', ['src/styles/learn/run.css']],
  ['i5d', ['src/styles/game/move-list.css']],
]);

describe('vanished', () => {
  it('lists the names lila dropped, but those allowed on purpose', () => {
    const lila = new Set(['learn__side', 'racer-home__buttons', 'active']);
    expect(vanished(uses, lila, new Set(['i5d']))).toEqual(['live-ribbon']);
  });
});

const commit = (summary: string, ...lines: string[]) => ({ summary, lines });

describe('touching', () => {
  it('picks the commits whose lines hold our names or a name of their blocks', () => {
    const commits = [
      commit('a1 wrap the stage', "    div('.learn__side', mapSideView(ctrl)),"),
      commit('b2 add practice', '  postForm(cls := "racer-home__practice")('),
      commit('c3 tweak buttons', "  button('.active', 'Go'),"),
    ];
    expect(touching(commits, uses)).toEqual([
      { summary: 'a1 wrap the stage', names: ['learn__side'] },
      { summary: 'b2 add practice', names: ['racer-home__practice'] },
    ]);
  });
});
