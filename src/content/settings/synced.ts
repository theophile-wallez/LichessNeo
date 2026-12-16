import { unzlibSync, zlibSync } from 'fflate';
import { z } from 'zod/mini';
import { parseJson } from '#shared/json.ts';
import { StorageKey } from '#shared/storage.ts';
import type { Settings } from './settings.ts';

// One sync item keeps all picks together. Most fit as plain JSON; a full set
// of themes, cards and replies can exceed Chrome's 8 KiB including the key.
const ITEM_BYTES = 8192 - StorageKey.settings.length;
const MAX_UNPACKED = 32 * 1024;
const PackedSchema = z.object({ zlib: z.string().check(z.maxLength(ITEM_BYTES)) });

export function syncValue(settings: Settings): Settings | z.infer<typeof PackedSchema> {
  const bytes = new TextEncoder().encode(JSON.stringify(settings));
  if (bytes.length <= ITEM_BYTES) return settings;
  if (bytes.length > MAX_UNPACKED) throw new Error('Settings too large');
  const packed = { zlib: btoa(String.fromCharCode(...zlibSync(bytes))) };
  if (JSON.stringify(packed).length > ITEM_BYTES) throw new Error('Settings exceed sync quota');
  return packed;
}

/** A damaged compressed item is a failed read, never a reason to save defaults over it. */
export function unpackSettings(value: unknown): unknown {
  const packed = PackedSchema.safeParse(value);
  if (!packed.success) return value;
  const bytes = Uint8Array.from(atob(packed.data.zlib), char => char.charCodeAt(0));
  const json = unzlibSync(bytes, { out: new Uint8Array(MAX_UNPACKED) });
  const fields = parseJson(new TextDecoder().decode(json), z.record(z.string(), z.unknown()));
  if (!fields) throw new Error('Unreadable synced settings');
  return fields;
}
