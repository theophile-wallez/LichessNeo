import type { EngineWords } from './words.ts';

const plural = (count: number, one: string, many: string): string =>
  `${count} ${count > 1 ? many : one}`;

export const FRENCH: EngineWords = {
  locale: 'fr',
  title: 'Analyse du Debrief',
  group: 'Moteur du Debrief',
  tiers: {
    fast: 'Rapide',
    standard: 'Standard',
    deep: 'Approfondi',
    max: 'Maximum',
    custom: 'Perso',
  },
  depth: 'Profondeur',
  reset: 'Par défaut',
  resetAll: 'Réglages par défaut',
  forThisGame: 'pour cette partie',
  forAGame: 'Une partie de 40 coups',
  hint: 'Plus c’est profond, plus c’est juste, et plus c’est long',
  byDefault: 'Par défaut',
  engineNames: { light: 'Moteur léger', full: 'Moteur complet' },
  engine: 'Moteur',
  engineBody: 'Le Stockfish 19 de Lichess, avec l’un ou l’autre réseau.',
  kinds: { light: 'Léger', full: 'Complet' },
  kindNames: { light: 'Stockfish 19 · 1 Mo', full: 'Stockfish 19 · 94 Mo' },
  kindNotes: {
    light: 'Rapide, celui de l’analyse de Lichess. Les verdicts sont réglés sur lui.',
    full: 'Plus juste à profondeur égale, 1,3 à 1,8 fois plus lent. Téléchargé une fois.',
  },
  speed: 'Vitesse',
  accuracy: 'Justesse',
  memory: 'Mémoire',
  cores: 'Cœurs',
  coresBody: 'Chacun analyse une position à la fois. Un reste à la page.',
  coresWarning: 'Au-delà de la suggestion, la page peut ralentir pendant l’analyse.',
  advanced: 'Avancé',
  threads: 'Threads par moteur',
  threadsWhy:
    'Mieux vaut laisser 1. Plus de threads ne vont pas plus vite ici, ils cherchent plus large : 0,87 s par position à 4 contre 0,61 s à 1. Et la même partie pourrait recevoir d’autres verdicts à chaque fois.',
  hash: 'Mémoire de recherche (hash)',
  hashWhy:
    'Ça ne change presque rien ici : chaque position repart d’une mémoire vide, pour que la même partie ait toujours les mêmes verdicts. Au-delà de 16 Mo, ça prend juste plus de RAM.',
  cap: 'Temps max par position',
  capNone: 'Aucun',
  upToDate: 'Cette partie est déjà analysée avec ces réglages.',
  keptDeeper: 'On garde l’analyse plus fine déjà faite.',
  less: 'Moins',
  more: 'Plus',
  deeper: 'Plus profond',
  shallower: 'Moins profond',
  pastCurve: 'Au-delà de 28, hors de la courbe : une partie peut prendre des heures.',
  analysedAs: (depth, kind) => `Analysée en profondeur ${depth} · ${kind.toLowerCase()}`,
  layout: (engines, threads) =>
    `${plural(engines, 'moteur', 'moteurs')} × ${plural(threads, 'thread', 'threads')}`,
  suggested: (cores, of) => `Suggéré : ${cores} sur ${of}`,
  suggestion: cores => `Souligné : la suggestion, ${cores}`,
  device: (cores, gigabytes) =>
    `${cores} cœurs · ${gigabytes === null ? 'mémoire inconnue' : `${gigabytes} Go${gigabytes >= 8 ? ' ou plus' : ''}`}`,
  coresMoved: (cores, engine) =>
    `Maintenant sur ${cores} ${cores === 1 ? 'cœur' : 'cœurs'}, car le moteur ${engine === 'full' ? 'complet demande plus' : 'léger demande moins'} de mémoire.`,
  total: (layout, megabytes) => `Au total : ${layout} · environ ${megabytes} Mo de mémoire`,
  megabytes: value => `${value} Mo`,
  reanalyse: depth => `Réanalyser en profondeur ${depth}`,
  reanalyseWith: kind => `Réanalyser avec le moteur ${kind.toLowerCase()}`,
  running: depth => `Analyse en profondeur ${depth}`,
  shiftTo: depth => `Analyser plutôt en profondeur ${depth}`,
  left: (time, engines) => `Encore ${time} · ${plural(engines, 'moteur', 'moteurs')}`,
  states: { engine: 'Moteur', cloud: 'Cloud', busy: 'En analyse' },
};
