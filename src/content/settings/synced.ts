import { unzlibSync, zlibSync } from 'fflate';
import { z } from 'zod/mini';
import { parseJson } from '#shared/json.ts';
import { StorageKey } from '#shared/storage.ts';
import { CustomThemeSchema } from '#content/colors/themes.ts';
import { ChatRepliesSchema, DEFAULT_REPLIES } from '#content/game/chat-replies.ts';
import type { Settings } from './settings.ts';

export const SYNC_KEYS = [StorageKey.settings, StorageKey.settingsOverflow];
const ITEM_BYTES = 8192;
const MAX_UNPACKED = 32 * 1024;
const PackedSchema = z.object({ zlib: z.string().check(z.maxLength(ITEM_BYTES)) });
const FieldsSchema = z.record(z.string(), z.unknown());
const OverflowSchema = z.strictObject({
  customThemes: z.optional(z.array(CustomThemeSchema)),
  chatReplies: z.optional(ChatRepliesSchema),
});

const encode = (value: unknown): Uint8Array => new TextEncoder().encode(JSON.stringify(value));

function pack(value: z.infer<typeof OverflowSchema>): z.infer<typeof PackedSchema> {
  const bytes = encode(value);
  if (bytes.length > MAX_UNPACKED) throw new Error('Settings too large');
  const packed = { zlib: btoa(String.fromCharCode(...zlibSync(bytes))) };
  if (JSON.stringify(packed).length + StorageKey.settingsOverflow.length > ITEM_BYTES)
    throw new Error('Settings exceed sync quota');
  return packed;
}

const fits = (settings: Settings): boolean =>
  encode(settings).length + StorageKey.settings.length <= ITEM_BYTES;

// Older clients replace the entire settings item. Leave them ordinary settings,
// including room for the defaults they'll write for any fields kept separately.
export function syncItems(settings: Settings): Record<string, unknown> {
  const main = StorageKey.settings;
  const extra = StorageKey.settingsOverflow;
  // Clear a previous overflow in the same write, including on a smaller restore.
  if (fits(settings)) return { [main]: settings, [extra]: null };
  const { customThemes, chatReplies } = settings;
  const plain = { ...settings, chatReplies: DEFAULT_REPLIES };
  if (fits(plain)) return { [main]: plain, [extra]: pack({ chatReplies }) };
  const withoutThemes = { ...settings, customThemes: [] };
  if (fits(withoutThemes)) return { [main]: withoutThemes, [extra]: pack({ customThemes }) };
  plain.customThemes = [];
  if (!fits(plain)) throw new Error('Settings exceed sync quota');
  return { [main]: plain, [extra]: pack({ customThemes, chatReplies }) };
}

/** A damaged compressed item is a failed read, never a reason to save defaults over it. */
function unpack(value: unknown): Record<string, unknown> {
  const { zlib } = PackedSchema.parse(value);
  const bytes = Uint8Array.from(atob(zlib), char => char.charCodeAt(0));
  const json = unzlibSync(bytes, { out: new Uint8Array(MAX_UNPACKED) });
  const fields = parseJson(new TextDecoder().decode(json), FieldsSchema);
  if (!fields) throw new Error('Unreadable synced settings');
  return fields;
}

/** 0.2.546 packed the whole item. It supersedes any overflow still in sync. */
export function unpackSettings(items: Record<string, unknown>): {
  fields: unknown;
  migrate: boolean;
} {
  const value = items[StorageKey.settings];
  if (value && typeof value === 'object' && 'zlib' in value)
    return { fields: unpack(value), migrate: true };
  const extra = items[StorageKey.settingsOverflow];
  if (extra == null) return { fields: value, migrate: false };
  const overflow = OverflowSchema.parse(unpack(extra));
  return { fields: { ...FieldsSchema.parse(value), ...overflow }, migrate: false };
}
