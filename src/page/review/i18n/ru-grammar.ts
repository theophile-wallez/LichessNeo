import type { Color, Piece, Role } from '#shared/chess/index.ts';
import { pieceToken } from '#page/review/comment/tokens.ts';
import { materialPhrase } from './material.ts';
import type { Material, Named, Viewer } from './types.ts';

// Russian grammar for the coach's sentences: a piece's gender and animacy pick
// its declension, and the reader's side its person: "ты" and "соперник" when the
// reader played the game, "белые" and "чёрные" when they watch it.

export type RuCase = 'nom' | 'gen' | 'dat' | 'acc' | 'ins' | 'pre';

const CASES: readonly RuCase[] = ['nom', 'gen', 'dat', 'acc', 'ins', 'pre'];
const ROLE_LIST: readonly Role[] = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];

// Each piece: 6 singular cases (nom, gen, dat, acc, ins, pre), then 6 plural.
const FORMS_RAW = `пешка|пешки|пешке|пешку|пешкой|пешке|пешки|пешек|пешкам|пешки|пешками|пешках
конь|коня|коню|коня|конём|коне|кони|коней|коням|коней|конями|конях
слон|слона|слону|слона|слоном|слоне|слоны|слонов|слонам|слонов|слонами|слонах
ладья|ладьи|ладье|ладью|ладьёй|ладье|ладьи|ладей|ладьям|ладьи|ладьями|ладьях
ферзь|ферзя|ферзю|ферзя|ферзём|ферзе|ферзи|ферзей|ферзям|ферзей|ферзями|ферзях
король|короля|королю|короля|королём|короле|короли|королей|королям|королей|королями|королях`;

const FORM_LISTS = FORMS_RAW.split('\n').map(line => line.split('|'));

/** Looks up a piece's form; the data above is fixed, so a missing form is a bug. */
function form(role: Role, ruCase: RuCase, plural = false): string {
  const list = FORM_LISTS[ROLE_LIST.indexOf(role)];
  if (list === undefined) throw new Error(`No forms for ${role}`);
  const value = list[CASES.indexOf(ruCase) + (plural ? 6 : 0)];
  if (value === undefined) throw new Error(`No ${ruCase} form for ${role}`);
  return value;
}

const FEMININE: Readonly<Set<Role>> = new Set(['pawn', 'rook']);

export const isFeminine = (piece: Piece): boolean => FEMININE.has(piece.role);

/** The Russian 3-form plural: "1 ход", "2 хода", "5 ходов". */
export function ruPlural(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

const POSSESSIVE: Readonly<Record<RuCase, readonly [string, string]>> = {
  nom: ['твой', 'твоя'],
  gen: ['твоего', 'твоей'],
  dat: ['твоему', 'твоей'],
  acc: ['твоего', 'твою'],
  ins: ['твоим', 'твоей'],
  pre: ['твоём', 'твоей'],
};

/** The plural possessive after "оба"/"обе" and their oblique forms. */
const POSSESSIVE_PL: Readonly<Record<RuCase, readonly [string, string]>> = {
  nom: ['твоих', 'твои'],
  gen: ['твоих', 'твоих'],
  dat: ['твоим', 'твоим'],
  acc: ['твоих', 'твоих'],
  ins: ['твоими', 'твоими'],
  pre: ['твоих', 'твоих'],
};

/** "[[p:kn]]коня", the piece declined in `ruCase`. */
export function pieceCase(piece: Piece, ruCase: RuCase = 'nom'): string {
  return pieceToken(piece) + form(piece.role, ruCase);
}

/** The piece in its plural, in `ruCase`. */
export function piecePlural(piece: Piece, ruCase: RuCase = 'nom'): string {
  return form(piece.role, ruCase, true);
}

/** "твой [[p:kn]]конь", "пешку соперника", "[[p:lg]]ладья": the piece, owned. */
export function owned(viewer: Viewer, piece: Piece, ruCase: RuCase = 'nom'): string {
  if (viewer === null) return pieceCase(piece, ruCase);
  if (viewer === piece.color) {
    const possessive = POSSESSIVE[ruCase][FEMININE.has(piece.role) ? 1 : 0];
    return `${possessive} ${pieceCase(piece, ruCase)}`;
  }
  return `${pieceCase(piece, ruCase)} соперника`;
}

/** `owned`, by its square when there's one: "твой [[p:bb]]слон на c4". */
export function ownedOn(viewer: Viewer, { piece, square }: Named, ruCase: RuCase = 'nom'): string {
  if (square === null) return owned(viewer, piece, ruCase);
  return `${owned(viewer, piece, ruCase)} на ${square}`;
}

/** "[[p:wp]]пешку на c6": the piece declined, or by its square. */
export function indefiniteOn(piece: Piece, square: string | null, ruCase: RuCase = 'acc'): string {
  if (square === null) return pieceCase(piece, ruCase);
  return `${pieceCase(piece, ruCase)} на ${square}`;
}

const BOTH: Readonly<Record<RuCase, readonly [string, string]>> = {
  nom: ['оба', 'обе'],
  gen: ['обоих', 'обеих'],
  dat: ['обоим', 'обеим'],
  acc: ['обоих', 'обеих'],
  ins: ['обоими', 'обеими'],
  pre: ['обоих', 'обеих'],
};

/** "оба [[p:bn]]коня", "обоих [[p:bn]]коней": a same-role pair; else both joined with "и". */
export function pairOf(
  viewer: Viewer,
  first: Piece,
  second: Piece,
  ruCase: RuCase = 'nom',
): string {
  if (first.role !== second.role)
    return `${owned(viewer, first, ruCase)} и ${owned(viewer, second, ruCase)}`;
  const feminine = FEMININE.has(first.role);
  const inanimateAcc = ruCase === 'acc' && feminine;
  const effectiveCase: RuCase = inanimateAcc ? 'nom' : ruCase;
  const both = BOTH[effectiveCase][feminine ? 1 : 0];
  // после оба/обе — родительный падеж единственного числа, после обоих/обеих — множественного
  const word =
    effectiveCase === 'nom'
      ? form(first.role, 'gen')
      : form(first.role, effectiveCase === 'acc' ? 'gen' : effectiveCase, true);
  const noun = `${pieceToken(first)}${word}`;
  if (viewer === null) return `${both} ${noun}`;
  if (viewer === first.color) {
    const possessive = POSSESSIVE_PL[effectiveCase][feminine ? 1 : 0];
    return `${both} ${possessive} ${noun}`;
  }
  return `${both} ${noun} соперника`;
}

const PRONOUNS: Readonly<Record<RuCase, readonly [string, string]>> = {
  nom: ['он', 'она'],
  gen: ['его', 'её'],
  dat: ['ему', 'ей'],
  acc: ['его', 'её'],
  ins: ['им', 'ей'],
  pre: ['нём', 'ней'],
};

/** "он", "её": the subject or object pronoun standing for the piece. */
export const pronoun = (piece: Piece, ruCase: RuCase = 'nom'): string =>
  PRONOUNS[ruCase][FEMININE.has(piece.role) ? 1 : 0];

const LEADING_TOKEN = /^(\[\[[^\]]+\]\])(.)/;

export const capitalize = (text: string): string => {
  if (text.length === 0) return text;
  const match = LEADING_TOKEN.exec(text);
  if (match?.[1] !== undefined && match[2] !== undefined)
    return `${match[1]}${match[2].toUpperCase()}${text.slice(match[0].length)}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** A side, as the coach names it to the reader. */
export interface Party {
  readonly nom: string;
  readonly gen: string;
  readonly dat: string;
  readonly acc: string;
  readonly ins: string;
  readonly pre: string;
  /** The reader: verbs take their second-person form. */
  readonly person: 'ty' | 'on' | 'oni';
}

/** The side of `color`. The reader's opponent always goes by "соперник": by its color too, a comment would seem to name two. */
export function partyOf(viewer: Viewer, color: Color): Party {
  if (viewer === color)
    return {
      nom: 'ты',
      gen: 'тебя',
      dat: 'тебе',
      acc: 'тебя',
      ins: 'тобой',
      pre: 'тебе',
      person: 'ty',
    };
  if (viewer !== null)
    return {
      nom: 'соперник',
      gen: 'соперника',
      dat: 'сопернику',
      acc: 'соперника',
      ins: 'соперником',
      pre: 'сопернике',
      person: 'on',
    };
  const white = color === 'white';
  return {
    nom: white ? 'белые' : 'чёрные',
    gen: white ? 'белых' : 'чёрных',
    dat: white ? 'белым' : 'чёрным',
    acc: white ? 'белых' : 'чёрных',
    ins: white ? 'белыми' : 'чёрными',
    pre: white ? 'белых' : 'чёрных',
    person: 'oni',
  };
}

/** The verb in the party's person: `conjugate(party, 'играешь', 'играет', 'играют')`. */
export const conjugate = (party: Party, ty: string, on: string, oni: string): string => {
  const verbs: Readonly<Record<Party['person'], string>> = { ty, on, oni };
  return verbs[party.person];
};

/** "Ты играешь", "Соперник играет", "Белые играют": a side and its verb, at the start of a sentence. */
export const says = (party: Party, ty: string, on: string, oni: string): string =>
  `${capitalize(party.nom)} ${conjugate(party, ty, on, oni)}`;

const COUNTS = ['', ...'один|два|три|четыре|пять|шесть|семь|восемь|девять|десять'.split('|')];

/** "два", "три": a count of moves, in words. */
export const countOf = (count: number): string => COUNTS[count] ?? String(count);

/** "на следующем ходу", "через два хода": how soon a line gets there. */
export const within = (moves: number): string =>
  moves <= 1
    ? 'на следующем ходу'
    : `через ${COUNTS[moves] ?? moves} ${ruPlural(moves, 'ход', 'хода', 'ходов')}`;

/** "сразу", "через два хода": how soon a line that starts now gets there. */
export const soon = (moves: number): string => (moves <= 1 ? 'сразу' : within(moves));

const COUNT_FEM_ACC = ['', '', 'две', 'три', 'четыре'];
const COUNT_MASC_ACC = ['', '', 'двух', 'трёх', 'четырёх'];

function manyAcc(piece: Piece, count: number): string | null {
  if (count < 2 || count >= COUNTS.length) return null;
  if (count <= 4) {
    const feminine = FEMININE.has(piece.role);
    const number = (feminine ? COUNT_FEM_ACC : COUNT_MASC_ACC)[count];
    const noun = form(piece.role, 'gen', !feminine);
    return `${number} ${pieceToken(piece)}${noun}`;
  }
  return `${COUNTS[count]} ${pieceToken(piece)}${form(piece.role, 'gen', true)}`;
}

/** "[[p:wq]]ферзя за [[p:wr]]ладью", "две [[p:wp]]пешки", "качество": what a side wins. */
export const materialRu = (material: Material): string | null =>
  materialPhrase(material, {
    one: (piece, square) => indefiniteOn(piece, square, 'acc'),
    many: manyAcc,
    and: 'и',
    for: 'за',
    exchange: 'качество',
  });
