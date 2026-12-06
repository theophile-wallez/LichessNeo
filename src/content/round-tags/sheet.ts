import {
  ROUND_ASSETS_TOKEN,
  ROUND_ROLES,
  ROUND_TOKEN_PREFIX,
  type RoundNames,
} from '#shared/lichess-dom/round-tags.ts';

// The build's sheet of the move list's rules (scripts/lib/round-sheet.ts), its tokens
// filled in with the names a page uses and the extension's base URL.

const TOKEN = new RegExp(`${ROUND_TOKEN_PREFIX}(${ROUND_ROLES.join('|')})(?![\\w-])`, 'gu');

const isRole = (text: string): text is keyof RoundNames => ROUND_ROLES.some(role => role === text);

export function fillRoundSheet(sheet: string, names: RoundNames, assetsBase: string): string {
  return sheet
    .replaceAll(ROUND_ASSETS_TOKEN, assetsBase)
    .replace(TOKEN, (token: string, role: string) => (isRole(role) ? names[role] : token));
}
