import type { Color } from '#shared/chess/index.ts';
import { capitalize, conjugate, partyOf, ruPlural, type Party } from './ru-grammar.ts';
import type { TrajectorySentences, Viewer } from './types.ts';

// How a move changed the game: « Равновесие нарушено: теперь у соперника есть явное преимущество. »

/** "Ты", "Соперник", "Белые": a side at the start of a sentence. */
const subject = (party: Party): string => capitalize(party.nom);

/** "у тебя есть явное преимущество", "у соперника есть небольшое преимущество". */
const holds = (party: Party, advantage: string): string => `у ${party.gen} есть ${advantage}`;

/** "в один ход", "в три хода": a mate's length. */
const mateIn = (moves: number): string =>
  moves === 1 ? 'мат в один ход' : `мат в ${moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')}`;

const was = (advantage: string): string => {
  if (advantage === 'выигрышная позиция') return 'была';
  if (advantage.startsWith('мат') || advantage === 'форсированный мат') return 'был';
  return 'было';
};

const GEN_ADVANTAGES: Readonly<Record<string, string>> = {
  'небольшое преимущество': 'небольшого преимущества',
  'явное преимущество': 'явного преимущества',
  'выигрышная позиция': 'выигрышной позиции',
  'форсированный мат': 'форсированного мата',
};

const genAdvantage = (advantage: string): string =>
  GEN_ADVANTAGES[advantage] ??
  (advantage.startsWith('мат ') ? `мата ${advantage.slice(4)}` : advantage);

type Changes = Pick<
  TrajectorySentences,
  'wasBalanced' | 'nowBalanced' | 'grows' | 'shrinks' | 'swings'
>;

// The sentences for an advantage that changes.
function changesRu(viewer: Viewer): Changes {
  const party = (color: Color): Party => partyOf(viewer, color);
  return {
    wasBalanced: (after, forMover) => {
      const has = holds(party(after.side), after.advantage);
      return [
        `Партия была равной, ${forMover ? 'и' : 'но'} теперь ${has}.`,
        `Равновесие нарушено: теперь ${has}.`,
        `Больше не поровну: ${has}.`,
        `Чаши весов склоняются: ${has}.`,
      ];
    },
    nowBalanced: before => [
      `У ${party(before.side).gen} ${was(before.advantage)} ${before.advantage}, но теперь позиция равна.`,
      'Позиция снова стала равной.',
      'Возврат к равенству.',
      'Равенство восстановлено.',
    ],
    grows: (color, from, to) => {
      const ahead = party(color);
      return [
        `Преимущество растёт: с ${genAdvantage(from)} до ${genAdvantage(to)}.`,
        `Разрыв увеличивается: теперь ${holds(ahead, to)}.`,
        `${subject(ahead)} ${conjugate(ahead, 'укрепляешь', 'укрепляет', 'укрепляют')} перевес: ${to}.`,
        `Ещё лучше для ${ahead.gen}: ${to}.`,
      ];
    },
    shrinks: (color, from, to) => {
      const ahead = party(color);
      return [
        `Преимущество тает: с ${genAdvantage(from)} до ${genAdvantage(to)}.`,
        `Разрыв сокращается: остаётся ${to}.`,
        `У ${ahead.gen} перевес тает: с ${genAdvantage(from)} до ${genAdvantage(to)}.`,
        `Перевес снижается до ${genAdvantage(to)} для ${ahead.gen}.`,
      ];
    },
    swings: (before, after) => {
      const has = holds(party(after.side), after.advantage);
      return [
        `У ${party(before.side).gen} ${was(before.advantage)} ${before.advantage}, но теперь ${has}.`,
        `Ход партии меняется: теперь ${has}.`,
        `Полный перелом: теперь ${has}.`,
        `Всё меняется: теперь ${has}.`,
      ];
    },
  };
}

export function trajectoryRu(viewer: Viewer): TrajectorySentences {
  const party = (color: Color): Party => partyOf(viewer, color);
  return {
    ...changesRu(viewer),
    advantages: [
      '',
      'небольшое преимущество',
      'явное преимущество',
      'выигрышная позиция',
      'форсированный мат',
    ],
    mateIn,
    mates: (side, moves) => {
      const ahead = party(side);
      const mate = moves === null ? 'форсированный мат' : mateIn(moves);
      return [
        `Теперь ${holds(ahead, mate)}.`,
        `Это уже больше, чем преимущество: ${holds(ahead, mate)}.`,
        `Партия решена: ${holds(ahead, mate)}.`,
      ];
    },
    stillBalanced: [
      'Партия остаётся равной.',
      'Равновесие сохраняется.',
      'По-прежнему поровну.',
      'Пока никто не впереди.',
      'Шансы остаются равными.',
    ],
    stillAhead: ({ side, advantage }) => {
      const ahead = party(side);
      return [
        `У ${ahead.gen} по-прежнему ${advantage}.`,
        `У ${ahead.gen} ${advantage} сохраняется.`,
        `Ничего не меняется: всё ещё ${advantage} у ${ahead.gen}.`,
      ];
    },
    turningPoint: [
      'Здесь партия переломилась.',
      'Переломный момент партии.',
      'Партия решилась здесь.',
      'Ключевой момент партии.',
    ],
  };
}
