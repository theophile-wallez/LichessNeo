import { unlessBotCheck } from '#shared/bot-check.ts';
import { startFeatures } from '#shared/features.ts';
import { motion } from './motion/index.ts';
import { dasher } from './dasher/index.ts';
import { sounds } from './sounds/index.ts';
import { labels } from './labels/labels.ts';
import { shapes } from './board/index.ts';
import { pieceSquares } from './piece-squares/index.ts';
import { backlit } from './backlit/index.ts';
import { review } from './review/index.ts';
import { distribution } from './charts/distribution/index.ts';
import { gameCharts } from './charts/game/index.ts';
import { serverAnalysisCard } from './server-analysis/index.ts';
import { insights } from './charts/insights/index.ts';
import { gameOver } from './game-over/index.ts';
import { chat } from './chat/index.ts';
import { nextGameSeek } from './seek/index.ts';
import { customSeek } from './seek/custom-seek.ts';
import { setupWarmup } from './setup-warmup/index.ts';
import { colorScheme } from './color-scheme/index.ts';
import { roundness } from './roundness/index.ts';
import { lichessLooks } from './looks/index.ts';

// The page-world script: it runs in Lichess's own JavaScript context, so it
// can reach `site`, the analysis controller and the sound player, but not
// the extension's APIs (see src/content for those).

const FEATURES = [
  motion,
  dasher,
  sounds,
  labels,
  shapes,
  pieceSquares,
  backlit,
  review,
  distribution,
  gameCharts,
  serverAnalysisCard,
  insights,
  gameOver,
  chat,
  nextGameSeek,
  customSeek,
  setupWarmup,
  colorScheme,
  roundness,
  lichessLooks,
] as const;

unlessBotCheck(() => startFeatures(FEATURES));
