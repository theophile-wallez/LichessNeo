import { z } from 'zod/mini';
import { readStoredJson, StorageKey, writeStoredJson } from '#shared/storage.ts';

// The shapes a player draws on the board: their colors, picked in the settings
// (content/settings/board-shapes-card.ts), and whether they show as the drag
// goes or once it's let go. Kept for the page world, which draws them (page/board).

/** Lichess's brushes for a right-button drag, by the keys held: none, Shift (or Ctrl), Alt (or ⌘), both. */
export const BRUSHES = ['green', 'red', 'blue', 'yellow'] as const;

export type Brush = (typeof BRUSHES)[number];

/** What a brush draws: an arrow, or a square marked by a click. */
export const SHAPE_KINDS = ['arrows', 'squares'] as const;

export type ShapeKind = (typeof SHAPE_KINDS)[number];

// As an <input type="color"> gives it.
const HexSchema = z.string().check(z.regex(/^#[0-9a-f]{6}$/));

const BrushSetSchema = z.object({
  green: HexSchema,
  red: HexSchema,
  blue: HexSchema,
  yellow: HexSchema,
});

export const BrushColorsSchema = z.object({ arrows: BrushSetSchema, squares: BrushSetSchema });

export type BrushColors = z.infer<typeof BrushColorsSchema>;

// Lichess's default green arrow is our orange, and its yellow our green. A marked square is red
// by default, so Shift's red fills it orange to stay apart.
export const DEFAULT_BRUSH_COLORS: BrushColors = {
  arrows: { green: '#ffaa00', red: '#f8553f', blue: '#48c1f9', yellow: '#9fcf3f' },
  squares: { green: '#eb6150', red: '#ffaa00', blue: '#48c1f9', yellow: '#9fcf3f' },
};

export const BoardShapesSchema = z.object({
  /** The arrow being dragged is drawn as it goes, as Lichess does; off, once it's let go. */
  live: z.boolean(),
  colors: BrushColorsSchema,
});

export type BoardShapes = z.infer<typeof BoardShapesSchema>;

export const DEFAULT_BOARD_SHAPES: BoardShapes = { live: true, colors: DEFAULT_BRUSH_COLORS };

/** The settings' board shapes as last kept, for the page world and before the settings are read. */
export const keptBoardShapes = (): BoardShapes =>
  readStoredJson(StorageKey.boardShapes, BoardShapesSchema) ?? DEFAULT_BOARD_SHAPES;

export function keepBoardShapes(shapes: BoardShapes): void {
  writeStoredJson(StorageKey.boardShapes, shapes);
}

/** "#rrggbb" as "r,g,b", the form the board's shapes take their colors in. */
export const rgbOf = (hex: string): string =>
  [1, 3, 5].map(start => Number.parseInt(hex.slice(start, start + 2), 16)).join(',');
