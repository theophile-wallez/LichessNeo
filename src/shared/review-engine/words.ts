import type { SupportedLang } from '#shared/lang.ts';
import type { EngineKind, TierId } from './options.ts';
import { ENGLISH } from './words-en.ts';
import { FRENCH } from './words-fr.ts';
import { HINDI } from './words-hi.ts';
import { RUSSIAN } from './words-ru.ts';

// The engine's settings in words, for the review's popover (in the page's
// language) and the settings' card (in the extension's).

export interface EngineWords {
  readonly locale: string;
  readonly title: string;
  readonly group: string;
  readonly tiers: Readonly<Record<TierId, string>>;
  readonly depth: string;
  readonly reset: string;
  readonly resetAll: string;
  readonly forThisGame: string;
  readonly forAGame: string;
  readonly hint: string;
  /** The default depth's mark on the popover's curve. */
  readonly byDefault: string;
  /** The curves' legend: each engine by its name. */
  readonly engineNames: Readonly<Record<EngineKind, string>>;
  readonly engine: string;
  readonly engineBody: string;
  readonly kinds: Readonly<Record<EngineKind, string>>;
  readonly kindNames: Readonly<Record<EngineKind, string>>;
  readonly kindNotes: Readonly<Record<EngineKind, string>>;
  readonly speed: string;
  readonly accuracy: string;
  readonly memory: string;
  readonly cores: string;
  readonly coresBody: string;
  readonly coresWarning: string;
  readonly advanced: string;
  readonly threads: string;
  readonly threadsWhy: string;
  readonly hash: string;
  readonly hashWhy: string;
  readonly cap: string;
  readonly capNone: string;
  readonly upToDate: string;
  readonly keptDeeper: string;
  readonly less: string;
  readonly more: string;
  readonly deeper: string;
  readonly shallower: string;
  readonly pastCurve: string;
  readonly analysedAs: (depth: number, kind: string) => string;
  readonly layout: (engines: number, threads: number) => string;
  readonly suggested: (cores: number, of: number) => string;
  readonly suggestion: (cores: number) => string;
  readonly device: (cores: number, gigabytes: number | null) => string;
  readonly coresMoved: (cores: number, engine: EngineKind) => string;
  readonly total: (layout: string, megabytes: number) => string;
  readonly megabytes: (value: number) => string;
  readonly reanalyse: (depth: number) => string;
  readonly reanalyseWith: (kind: string) => string;
  readonly running: (depth: number) => string;
  readonly shiftTo: (depth: number) => string;
  readonly left: (time: string, engines: number) => string;
  readonly states: Readonly<Record<'engine' | 'cloud' | 'busy', string>>;
}

export { ENGLISH, FRENCH, HINDI, RUSSIAN };

const WORDS: Readonly<Record<SupportedLang, EngineWords>> = {
  en: ENGLISH,
  fr: FRENCH,
  hi: HINDI,
  ru: RUSSIAN,
};

export const engineWords = (lang: SupportedLang): EngineWords => WORDS[lang];
