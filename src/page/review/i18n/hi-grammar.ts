import type { Color, Piece, Role } from '#shared/chess/index.ts';
import { countPieces } from '#page/review/coach/swing.ts';
import { pieceToken } from '#page/review/comment/tokens.ts';
import type { Material, Named, Viewer } from './types.ts';

// Hindi grammar for the coach's sentences, from the reader's side: "आप" when
// the reader played the game, "प्रतिद्वंद्वी" for the other side, and "सफ़ेद"
// or "काला" when they watch it. Every piece is masculine in Hindi chess, so
// its possessives take "का" before a nominative noun and "के" before an
// oblique or plural one.

interface RoleWords {
  /** The nominative singular: "घोड़ा". */
  readonly nom: string;
  /** The oblique singular and nominative plural: "घोड़े". */
  readonly obl: string;
  /** The oblique plural before postpositions: "घोड़ों". */
  readonly oblPl: string;
}

const ROLE_NAMES: Readonly<Record<Role, RoleWords>> = {
  pawn: { nom: 'प्यादा', obl: 'प्यादे', oblPl: 'प्यादों' },
  knight: { nom: 'घोड़ा', obl: 'घोड़े', oblPl: 'घोड़ों' },
  bishop: { nom: 'ऊँट', obl: 'ऊँट', oblPl: 'ऊँटों' },
  rook: { nom: 'हाथी', obl: 'हाथी', oblPl: 'हाथियों' },
  queen: { nom: 'वज़ीर', obl: 'वज़ीर', oblPl: 'वज़ीरों' },
  king: { nom: 'राजा', obl: 'राजा', oblPl: 'राजाओं' },
};

/** A side, as the coach names it to the reader. */
export interface Party {
  /** "आप", "प्रतिद्वंद्वी", "सफ़ेद". */
  readonly name: string;
  /** The doer of a past verb: "आपने", "प्रतिद्वंद्वी ने". */
  readonly ergative: string;
  /** The object: "आपको", "प्रतिद्वंद्वी को". */
  readonly dative: string;
  /** Before a masculine nominative noun: "आपका", "प्रतिद्वंद्वी का". */
  readonly possM: string;
  /** Before a feminine noun: "आपकी", "प्रतिद्वंद्वी की". */
  readonly possF: string;
  /** Before an oblique or plural noun: "आपके", "प्रतिद्वंद्वी के". */
  readonly possObl: string;
  /** The reader: verbs and pronouns take their respectful form. */
  readonly you: boolean;
}

const READER: Party = {
  name: 'आप',
  ergative: 'आपने',
  dative: 'आपको',
  possM: 'आपका',
  possF: 'आपकी',
  possObl: 'आपके',
  you: true,
};

// The reader's opponent always goes by "प्रतिद्वंद्वी", even when watching
// would name its color: a comment must not seem to name two sides.
const OPPONENT: Party = {
  name: 'प्रतिद्वंद्वी',
  ergative: 'प्रतिद्वंद्वी ने',
  dative: 'प्रतिद्वंद्वी को',
  possM: 'प्रतिद्वंद्वी का',
  possF: 'प्रतिद्वंद्वी की',
  possObl: 'प्रतिद्वंद्वी के',
  you: false,
};

const WHITE: Party = {
  name: 'सफ़ेद',
  ergative: 'सफ़ेद ने',
  dative: 'सफ़ेद को',
  possM: 'सफ़ेद का',
  possF: 'सफ़ेद की',
  possObl: 'सफ़ेद के',
  you: false,
};

const BLACK: Party = {
  name: 'काला',
  ergative: 'काले ने',
  dative: 'काले को',
  possM: 'काले का',
  possF: 'काले की',
  possObl: 'काले के',
  you: false,
};

/** The side of `color`, from the viewer's seat. */
export function partyOf(viewer: Viewer, color: Color): Party {
  if (viewer === color) return READER;
  if (viewer !== null) return OPPONENT;
  return color === 'white' ? WHITE : BLACK;
}

/** Joins the words that are present, with spaces. */
const join = (...parts: readonly (string | null | undefined)[]): string =>
  parts.filter((part): part is string => part !== undefined && part !== null).join(' ');

export const capitalize = (text: string): string =>
  text.length === 0 ? text : text.charAt(0).toUpperCase() + text.slice(1);

/** "[[p:knight]]घोड़ा", the piece drawn before its name. */
export const pieceName = (piece: Piece): string => pieceToken(piece) + ROLE_NAMES[piece.role].nom;

/** "[[p:knight]]घोड़े", the piece in its oblique or plural form. */
export const pieceObl = (piece: Piece): string => pieceToken(piece) + ROLE_NAMES[piece.role].obl;

/** The owner of a piece as the reader names it, or null when they watch. */
const ownerOf = (viewer: Viewer, piece: Piece): Party | null =>
  viewer === null ? null : partyOf(viewer, piece.color);

/** "एक [[p:knight]]घोड़ा". */
export const indefinite = (piece: Piece): string => `एक ${pieceName(piece)}`;

/** "एक [[p:knight]]घोड़े", before a postposition such as "को". */
export const indefiniteObl = (piece: Piece): string => `एक ${pieceObl(piece)}`;

/** "c6 का [[p:knight]]घोड़ा", or `indefinite` without a square. */
export const indefiniteOn = (piece: Piece, square: string | null): string =>
  square === null ? indefinite(piece) : join(square, 'का', pieceName(piece));

/** "c6 के [[p:knight]]घोड़े", or `indefiniteObl` without a square. */
export const indefiniteOnObl = (piece: Piece, square: string | null): string =>
  square === null ? indefiniteObl(piece) : join(square, 'के', pieceObl(piece));

/** "आपका [[p:knight]]घोड़ा", or the bare piece when they watch. */
export function definite(viewer: Viewer, piece: Piece): string {
  return join(ownerOf(viewer, piece)?.possM, pieceName(piece));
}

/** "आपके [[p:knight]]घोड़े", or the bare piece when they watch: the oblique form. */
export function definiteObl(viewer: Viewer, piece: Piece): string {
  return join(ownerOf(viewer, piece)?.possObl, pieceObl(piece));
}

/** `definite`, by its square when there's one: "c4 का आपका [[p:bishop]]ऊँट". */
export function definiteOn(viewer: Viewer, { piece, square }: Named): string {
  if (square === null) return definite(viewer, piece);
  return join(square, 'का', ownerOf(viewer, piece)?.possM, pieceName(piece));
}

/** `definiteObl`, by its square when there's one: "c4 के आपके [[p:bishop]]ऊँट". */
export function definiteOnObl(viewer: Viewer, { piece, square }: Named): string {
  if (square === null) return definiteObl(viewer, piece);
  return join(square, 'के', ownerOf(viewer, piece)?.possObl, pieceObl(piece));
}

/** "दोनों [[p:knight]]घोड़े" for a same-role pair, else both joined with "और": a fork's pieces. */
export function pairOf(viewer: Viewer, first: Piece, second: Piece): string {
  if (first.role !== second.role)
    return `${definite(viewer, first)} और ${definite(viewer, second)}`;
  return join(ownerOf(viewer, first)?.possObl, 'दोनों', pieceObl(first));
}

/** `pairOf` in the oblique: the pieces before a postposition. */
export function pairOfObl(viewer: Viewer, first: Piece, second: Piece): string {
  if (first.role !== second.role)
    return `${definiteObl(viewer, first)} और ${definiteObl(viewer, second)}`;
  return pairOf(viewer, first, second);
}

const COUNTS: readonly string[] = [
  '',
  'एक',
  'दो',
  'तीन',
  'चार',
  'पाँच',
  'छह',
  'सात',
  'आठ',
  'नौ',
  'दस',
];

/** "दो", "तीन": a count, in words. */
export const countOf = (count: number): string => COUNTS[count] ?? String(count);

/** "अगली चाल में", "दो चालों में": how soon a line gets there. */
export const within = (moves: number): string =>
  moves <= 1 ? 'अगली चाल में' : `${countOf(moves)} चालों में`;

/** "तुरंत", "दो चालों में": how soon a line that starts now gets there. */
export const soon = (moves: number): string => (moves <= 1 ? 'तुरंत' : within(moves));

const pieceOblPl = (piece: Piece): string => pieceToken(piece) + ROLE_NAMES[piece.role].oblPl;

const isMinor = (piece: Piece | undefined): boolean =>
  piece?.role === 'knight' || piece?.role === 'bishop';

function piecesNamedHi(
  pieces: readonly Piece[],
  oblique: boolean,
  square: string | null = null,
): string | null {
  const counts = countPieces(pieces);
  if (counts.length === 0 || counts.length > 2) return null;
  const names = counts.map(({ piece, count }) => {
    if (count === 1) {
      const sq = pieces.length === 1 ? square : null;
      return oblique ? indefiniteOnObl(piece, sq) : indefiniteOn(piece, sq);
    }
    const number = COUNTS[count];
    if (number === undefined) return null;
    return `${number} ${oblique ? pieceOblPl(piece) : pieceObl(piece)}`;
  });
  return names.every(name => name !== null) ? names.join(' और ') : null;
}

/** "एक प्यादे के बदले एक घोड़ा", "दो प्यादे", "क्वालिटी": what a side wins. */
export function materialHi({ won, lost, square = null }: Material): string | null {
  if (won.length === 1 && won[0]?.role === 'rook' && lost.length === 1 && isMinor(lost[0]))
    return 'क्वालिटी';
  const gained = piecesNamedHi(won, false, square);
  if (gained === null || lost.length === 0) return gained;
  const given = piecesNamedHi(lost, true);
  return given === null ? null : `${given} के बदले ${gained}`;
}
