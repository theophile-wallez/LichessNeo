import { chipLabel } from '#shared/charts/markup.ts';
import type { Color } from '#shared/chess/types.ts';
import { html } from '#shared/html.ts';
import { pageLocale } from '#shared/lang.ts';
import type { Analysis } from '#page/lichess/analysis.ts';
import { translate } from '#page/lichess/globals.ts';
import type { TreeNode } from '#page/lichess/tree.ts';
import { advantageMarkup, advantageTip, advantageY } from './advantage.ts';
import { moveTimesMarkup, moveTimeTip, SIDE_COLORS, type TimeFormats } from './move-times.ts';
import type { PhaseNames } from './parts.ts';
import type { PlyChartSpec } from './plot.ts';
import type { PlyRange } from './scale.ts';
import { advantagePoints, moveName, moveTimes, phasesOf } from './series.ts';

// The two charts, from the analysis controller's data. Their words are
// Lichess's own (`i18n.site`), with English if a key goes missing.

const SIDES: readonly Color[] = ['white', 'black'];

const phaseNames = (): PhaseNames => ({
  middlegame: translate('middlegame', 'Middlegame'),
  endgame: translate('endgame', 'Endgame'),
});

// Use the whole game even when the first or last position has no score or clock.
const gameRange = (gameLine: readonly TreeNode[]): PlyRange => ({
  firstPly: gameLine[0]?.ply ?? 0,
  lastPly: gameLine.at(-1)?.ply ?? 0,
});

/** The move that led to each position, as Lichess numbers it. */
function moveNames(gameLine: readonly TreeNode[]): Map<number, string> {
  const names = new Map<number, string>();
  for (const node of gameLine) if (node.san) names.set(node.ply, moveName(node.ply, node.san));
  return names;
}

/** The server analysis' chart, once some of it is in. */
export function advantageSpec(analysis: Analysis): PlyChartSpec | null {
  const { gameLine } = analysis;
  const points = advantagePoints(gameLine);
  const course = analysis.course;
  if (points.length === 0 || !course) return null;
  const range = gameRange(gameLine);
  const chart = { ...range, points, phases: phasesOf(course), names: phaseNames() };
  const byPly = new Map(points.map(point => [point.ply, point]));
  const names = moveNames(gameLine);
  const label = translate('advantage', 'Advantage');
  return {
    plies: points.map(point => point.ply),
    ...range,
    legend: null,
    draw: size => advantageMarkup(chart, size),
    tip: ply => {
      const point = byPly.get(ply);
      return point ? advantageTip({ point, move: names.get(ply) ?? '', label }) : null;
    },
    dotY: (ply, size) => {
      const point = byPly.get(ply);
      return point ? advantageY(size)(point.whiteWin) : null;
    },
  };
}

function timeFormats(): TimeFormats {
  return {
    seconds: new Intl.NumberFormat(pageLocale(), {
      style: 'unit',
      unit: 'second',
      maximumFractionDigits: 1,
    }),
    side: { white: translate('white', 'White'), black: translate('black', 'Black') },
    clockLabel: translate('clock', 'Clock'),
  };
}

/** The move times' chart; none for a game without them (an imported one). */
export function moveTimesSpec(analysis: Analysis): PlyChartSpec | null {
  const course = analysis.course;
  if (!course) return null;
  const { gameLine } = analysis;
  const times = moveTimes(gameLine, course);
  if (times.length === 0) return null;
  const range = gameRange(gameLine);
  const chart = { ...range, times, phases: phasesOf(course), names: phaseNames() };
  const byPly = new Map(times.map(time => [time.ply, time]));
  const formats = timeFormats();
  const chips = SIDES.map(
    color =>
      html`<span class="ln-ext-gchart__chip" style="--ln-ext-series-color:${SIDE_COLORS[color]}">${chipLabel(formats.side[color])}</span>`,
  );
  return {
    plies: times.map(time => time.ply),
    ...range,
    legend: html`${chips}`,
    draw: size => moveTimesMarkup(chart, size),
    tip: ply => {
      const time = byPly.get(ply);
      return time ? moveTimeTip(time, formats) : null;
    },
    dotY: () => null,
  };
}
