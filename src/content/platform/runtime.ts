import { supportedLang } from '#shared/lang.ts';
import { bundledMessage } from './messages.ts';

// The extension APIs the content script uses, in one place.

/** A bundled file's URL, from its path in public/ (`img/…`). */
export const extensionUrl = (path: string): string => chrome.runtime.getURL(path);

/**
 * Whether this content script still belongs to a running extension (not orphaned by a reload).
 * Unit tests run without the extension APIs at all.
 */
export const isConnected = (): boolean =>
  typeof chrome !== 'undefined' && chrome.runtime?.id !== undefined;

/** Whether the extension runs in Firefox, whose files are served from moz-extension: URLs. */
export const isFirefox = (): boolean => chrome.runtime.getURL('').startsWith('moz-extension:');

/** The extension's version, as its manifest gives it. */
export const extensionVersion = (): string => chrome.runtime.getManifest().version;

/** Sends the background worker a message, and its answer, unchecked. */
export const askWorker = (message: unknown): Promise<unknown> =>
  chrome.runtime.sendMessage<unknown, unknown>(message);

// chrome.i18n speaks the browser's language, which may not be Lichess's (an English
// Chrome on a French Lichess): the page world's review follows Lichess's, and so do these.
const browserLanguage = (): string => chrome.i18n.getMessage('messagesLanguage', []);

/** One of the extension's messages (public/_locales), in the page's language, `$1`… filled in. */
export function message(name: string, ...substitutions: string[]): string {
  const language = supportedLang();
  if (language === supportedLang(browserLanguage()))
    return chrome.i18n.getMessage(name, substitutions);
  return bundledMessage(language, name, substitutions);
}

/** Read related items together so a save can't fall between two reads. */
export async function readSynced(keys: string[]): Promise<Record<string, unknown>> {
  return chrome.storage.sync.get(keys);
}

export const writeSynced = (items: Record<string, unknown>): Promise<void> =>
  chrome.storage.sync.set(items);

/** A single save may change several keys, or only one of them. */
export function onSyncedChange(
  keys: string[],
  listener: (items: Record<string, unknown>) => void,
): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    const items: Record<string, unknown> = {};
    for (const key of keys) {
      const change = changes[key];
      if (change) items[key] = change.newValue;
    }
    if (Object.keys(items).length) listener(items);
  });
}
