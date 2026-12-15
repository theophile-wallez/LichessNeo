import type { EngineWords } from './words.ts';

// Russian words for the review engine. Three-form pluralization: one/few/many.

const plural = (count: number, one: string, few: string, many: string): string => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} ${few}`;
  return `${count} ${many}`;
};

const ENGINE = (count: number): string => plural(count, 'движок', 'движка', 'движков');
const THREAD = (count: number): string => plural(count, 'поток', 'потока', 'потоков');
const CORE = (count: number): string => plural(count, 'ядро', 'ядра', 'ядер');

export const RUSSIAN: EngineWords = {
  locale: 'ru',
  title: 'Анализ в Разборе',
  group: 'Движок разбора',
  tiers: {
    fast: 'Быстрый',
    standard: 'Стандартный',
    deep: 'Глубокий',
    max: 'Максимальный',
    custom: 'Свой',
  },
  depth: 'Глубина',
  reset: 'По умолчанию',
  resetAll: 'Настройки по умолчанию',
  forThisGame: 'для этой партии',
  forAGame: 'Партия на 40 ходов',
  hint: 'Чем глубже, тем точнее — и дольше',
  byDefault: 'По умолчанию',
  engineNames: { light: 'Лёгкий движок', full: 'Полный движок' },
  engine: 'Движок',
  engineBody: 'Stockfish 19 от Lichess, с одной из двух нейросетей.',
  kinds: { light: 'Лёгкий', full: 'Полный' },
  kindNames: { light: 'Stockfish 19 · 1 МБ', full: 'Stockfish 19 · 94 МБ' },
  kindNotes: {
    light: 'Быстрый, на нём работает анализ Lichess. Вердикты настроены под него.',
    full: 'Точнее на той же глубине, в 1,3–1,8 раза медленнее. Скачивается один раз.',
  },
  speed: 'Скорость',
  accuracy: 'Точность',
  memory: 'Память',
  cores: 'Ядра',
  coresBody: 'Каждое анализирует по одной позиции. Одно остаётся для страницы.',
  coresWarning: 'Выше рекомендованного значения страница может тормозить во время анализа.',
  advanced: 'Расширенные',
  threads: 'Потоков на движок',
  threadsWhy:
    'Лучше оставить 1. Больше потоков здесь не ускоряют работу: они расширяют поиск — 0,87 с на позицию при 4 против 0,61 с при 1. К тому же одна и та же партия может каждый раз получать разные вердикты.',
  hash: 'Память поиска (hash)',
  hashWhy:
    'Здесь почти не влияет: каждая позиция начинается с чистой памяти, поэтому партия всегда получает одинаковые вердикты. Выше 16 МБ просто расходуется больше ОЗУ.',
  cap: 'Лимит времени на позицию',
  capNone: 'Нет',
  upToDate: 'Эта партия уже проанализирована с этими настройками.',
  keptDeeper: 'Уже выполненный более глубокий анализ сохраняется.',
  less: 'Меньше',
  more: 'Больше',
  deeper: 'Глубже',
  shallower: 'Менее глубоко',
  pastCurve: 'Выше 28 — за пределами графика: анализ партии может занять часы.',
  analysedAs: (depth, kind) =>
    `Проанализировано на глубине ${depth} · ${kind.toLowerCase()} движок`,
  layout: (engines, threads) => `${ENGINE(engines)} × ${THREAD(threads)}`,
  suggested: (cores, of) => `Рекомендуется: ${cores} из ${of}`,
  suggestion: cores => `Подчёркнуто рекомендуемое значение: ${cores}`,
  device: (cores, gigabytes) =>
    `${CORE(cores)} · ${gigabytes === null ? 'память не указана' : `${gigabytes} ГБ${gigabytes >= 8 ? ' или больше' : ''}`}`,
  coresMoved: (cores, engine) => {
    const kind = engine === 'full' ? 'полный' : 'лёгкий';
    const amount = engine === 'full' ? 'больше' : 'меньше';
    return `Переключено на ${CORE(cores)}, так как ${kind} движок требует ${amount} памяти.`;
  },
  total: (layout, megabytes) => `Итого: ${layout} · около ${megabytes} МБ памяти`,
  megabytes: value => `${value} МБ`,
  reanalyse: depth => `Проанализировать заново на глубине ${depth}`,
  reanalyseWith: kind => `Проанализировать заново: ${kind.toLowerCase()} движок`,
  running: depth => `Анализ на глубине ${depth}`,
  shiftTo: depth => `Вместо этого анализировать на глубине ${depth}`,
  left: (time, engines) => `Осталось ${time} · ${ENGINE(engines)}`,
  states: { engine: 'Движок', cloud: 'Облако', busy: 'Анализ' },
};
