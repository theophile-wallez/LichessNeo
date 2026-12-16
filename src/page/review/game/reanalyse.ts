import type { Analysis } from '#page/lichess/analysis.ts';
import { reviewEngine } from '#page/review/engine/review-engine.ts';
import type { Session } from '#page/review/session.ts';
import { analyseGame } from './analyse-game.ts';
import { cacheProgress, dropCachedRecords, reusable } from './cache.ts';
import { analysedAt, completedAnalysis } from './records.ts';

// The game analysed again, at the settings picked since: the run going on
// stops, its engines end (they may have another network or table), and the
// review is built again as the records come back. Records as fine as the new
// settings ask are kept, so a run switched to lower ones goes on from there;
// the others go.

/** Saves the positions the next run can use, including any found since the last save. */
function keepOrDrop({ work }: Session, gameId: string): void {
  const { aim, deep, depths, nodes } = work;
  const analysed = completedAnalysis(work) ?? (aim && analysedAt(work, aim));
  const kept = analysed && reusable({ analysed, records: deep, depths }, reviewEngine());
  if (kept) cacheProgress({ gameId, positions: nodes.length, ...kept });
  else dropCachedRecords(gameId, nodes.length);
  for (const index of work.cloud) if (!kept?.records[index]) work.cloud.delete(index);
}

function forget(session: Session): void {
  const { work, view, live, lines } = session;
  work.runs++;
  work.deep.length = 0;
  work.depths.length = 0;
  work.rough.length = 0;
  work.moves.length = 0;
  work.pending.clear();
  work.searched = 0;
  work.analysed = null;
  work.cloudAt = Infinity;
  view.review = null;
  view.progress = 0;
  view.error = null;
  view.version++;
  live.evals.clear();
  live.judged.clear();
  lines.found.clear();
}

export async function reanalyse(session: Session, analysis: Analysis): Promise<void> {
  const engines = session.engine;
  session.engine = null;
  keepOrDrop(session, analysis.gameId);
  forget(session);
  session.redraw(true);
  try {
    (await engines)?.end();
  } catch {
    // A pool that failed to boot has nothing to end.
  }
  await analyseGame(session, analysis);
}
