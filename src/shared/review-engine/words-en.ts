import type { EngineWords } from './words.ts';

const plural = (count: number, one: string, many: string): string =>
  `${count} ${count > 1 ? many : one}`;

export const ENGLISH: EngineWords = {
  locale: 'en',
  title: 'Debrief analysis',
  group: 'Debrief engine',
  tiers: { fast: 'Fast', standard: 'Standard', deep: 'Deep', max: 'Maximum', custom: 'Custom' },
  depth: 'Depth',
  reset: 'Default',
  resetAll: 'Default settings',
  forThisGame: 'for this game',
  forAGame: 'A 40-move game',
  hint: 'The deeper, the sharper, and the longer',
  byDefault: 'Default',
  engineNames: { light: 'Light engine', full: 'Full engine' },
  engine: 'Engine',
  engineBody: 'Lichess’s Stockfish 19, with either network.',
  kinds: { light: 'Light', full: 'Full' },
  kindNames: { light: 'Stockfish 19 · 1 MB', full: 'Stockfish 19 · 94 MB' },
  kindNotes: {
    light: 'Fast, the one Lichess’s analysis runs. The verdicts are tuned on it.',
    full: 'Sharper at the same depth, 1.3 to 1.8 times slower. Downloaded once.',
  },
  speed: 'Speed',
  accuracy: 'Accuracy',
  memory: 'Memory',
  cores: 'Cores',
  coresBody: 'Each one searches a position at a time. One stays with the page.',
  coresWarning: 'Past the suggestion, the page may slow down during the analysis.',
  advanced: 'Advanced',
  threads: 'Threads per engine',
  threadsWhy:
    "Best left at 1. More threads don't make it faster here, they search wider: 0.87 s a position with 4 against 0.61 s with 1. And the same game could get different verdicts each time.",
  hash: 'Search memory (hash)',
  hashWhy:
    'Barely matters here: each position starts with fresh memory, so a game always gets the same verdicts. Above 16 MB, it just uses more RAM.',
  cap: 'Time limit per position',
  capNone: 'None',
  upToDate: 'This game is already analysed with these settings.',
  keptDeeper: 'The finer analysis already done is kept.',
  less: 'Fewer',
  more: 'More',
  deeper: 'Deeper',
  shallower: 'Shallower',
  pastCurve: 'Past 28, off the curve: a game can take hours.',
  analysedAs: (depth, kind) => `Analysed at depth ${depth} · ${kind.toLowerCase()}`,
  layout: (engines, threads) =>
    `${plural(engines, 'engine', 'engines')} × ${plural(threads, 'thread', 'threads')}`,
  suggested: (cores, of) => `Suggested: ${cores} of ${of}`,
  suggestion: cores => `Underlined: the suggestion, ${cores}`,
  device: (cores, gigabytes) =>
    `${cores} cores · ${gigabytes === null ? 'memory untold' : `${gigabytes} GB${gigabytes >= 8 ? ' or more' : ''}`}`,
  coresMoved: (cores, engine) =>
    `Now on ${cores} ${cores === 1 ? 'core' : 'cores'}, as the ${engine} engine needs ${engine === 'full' ? 'more' : 'less'} memory.`,
  total: (layout, megabytes) => `In all: ${layout} · about ${megabytes} MB of memory`,
  megabytes: value => `${value} MB`,
  reanalyse: depth => `Analyse again at depth ${depth}`,
  reanalyseWith: kind => `Analyse again with the ${kind.toLowerCase()} engine`,
  running: depth => `Analysing at depth ${depth}`,
  shiftTo: depth => `Analyse at depth ${depth} instead`,
  left: (time, engines) => `${time} left · ${plural(engines, 'engine', 'engines')}`,
  states: { engine: 'Engine', cloud: 'Cloud', busy: 'Analysing' },
};
