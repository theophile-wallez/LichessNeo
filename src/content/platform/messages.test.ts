import { describe, expect, it } from 'vitest';
import en from '#locales/en/messages.json' with { type: 'json' };
import fr from '#locales/fr/messages.json' with { type: 'json' };
import hi from '#locales/hi/messages.json' with { type: 'json' };
import ru from '#locales/ru/messages.json' with { type: 'json' };
import { bundledMessage, type Language } from './messages.ts';

const LOCALES: Readonly<Record<Language, Readonly<Record<string, { readonly message: string }>>>> =
  { en, fr, hi, ru };

const placeholders = (text: string): string[] =>
  [...text.matchAll(/\$\d/g)].map(match => match[0]).toSorted();

describe('bundledMessage', () => {
  it('reads a message in any supported language, its placeholders filled in', () => {
    expect(bundledMessage('en', 'pdashAgainst', ['1500'])).toBe('vs puzzles rated 1500');
    expect(bundledMessage('fr', 'pdashAgainst', ['1500'])).toBe(
      'face à des problèmes classés 1500',
    );
    expect(bundledMessage('hi', 'pdashAgainst', ['1500'])).toContain('1500');
    expect(bundledMessage('hi', 'messagesLanguage', [])).toBe('hi');
    expect(bundledMessage('ru', 'pdashAgainst', ['1500'])).toContain('1500');
    expect(bundledMessage('ru', 'messagesLanguage', [])).toBe('ru');
  });

  it('is empty for a message there is none of, as chrome.i18n is', () => {
    expect(bundledMessage('fr', 'noSuchMessage', [])).toBe('');
  });

  it.each(['fr', 'hi', 'ru'] as const)('ships every key and placeholder of en in %s', language => {
    const target = LOCALES[language];
    expect(Object.keys(target).toSorted()).toEqual(Object.keys(en).toSorted());
    expect(target.messagesLanguage?.message).toBe(language);
    for (const [key, entry] of Object.entries(en)) {
      const translated = target[key]?.message ?? '';
      expect(translated, `${language}.${key}`).not.toBe('');
      expect(placeholders(translated), `${language}.${key}`).toEqual(placeholders(entry.message));
    }
  });
});
