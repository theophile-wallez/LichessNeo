import { closestTo, isParsing, setData } from '#shared/dom.ts';
import type { Feature } from '#shared/features.ts';
import { oncePerFrame } from '#shared/frame.ts';
import { ROUND_PARTS } from '#shared/lichess-dom/round.ts';
import { ANALYSIS_PARTS } from '#shared/lichess-dom/analysis.ts';
import { GAME_PLAYERS } from '#shared/lichess-dom/game-meta.ts';

// What the page holds, one word each in `data-ln-ext-has` on <html>, for the rules
// that would otherwise use `html:has(main.round)` or `main.analyse:has(.mchat)`.
// <html> and <main> hold the board, and Chrome checked a `:has()` on them again
// on every move, restyling everything the rule styles.

const CLOCK_EXTRAS = ':is(.berserked, .go-berserk, .moretime, .tour-rank, .rclock-turn__text)';

const FLAGS: Readonly<Record<string, string>> = {
  round: 'main.round',
  'round-chat': 'main.round .mchat',
  'tv-channels': 'main.round.tv-single > .round__side > .subnav',
  pocket: 'main.round .pocket',
  'round-voice': 'main.round #voice-bar',
  'round-crosstable': 'main.round .round__underboard > .crosstable',
  // The game over's card (page/game-over), which says the result Zen's column has no room for.
  'round-end-card': `${ROUND_PARTS.page} ${ROUND_PARTS.controls} .ln-ext-end__card`,
  // A game with no clock, whose clocks' room Zen gives to its column. Lichess draws an empty
  // .rclock-turn in their place while it's played, and nothing once it's over.
  'round-clockless': 'main.round:not(:has(.rclock:not(.rclock-turn)))',
  'clock-extras-top': `main.round .rclock-top > ${CLOCK_EXTRAS}`,
  'clock-extras-bottom': `main.round .rclock-bottom > ${CLOCK_EXTRAS}`,
  // A game's stakes on show in a bar (content/game/stakes): the name leaves them room, and a
  // phone's bars grow for them.
  'round-stakes-top': 'main.round > .ln-ext-stakes--top:not([hidden])',
  'round-stakes-bottom': 'main.round > .ln-ext-stakes--bottom:not([hidden])',
  analyse: 'main.analyse',
  'analyse-chat': 'main.analyse > .mchat',
  // A game's analysis, told from Lichess's own game info, which it serves with the page: the
  // player bars' room is then reserved on the first paint, rather than once our bars are in
  // (`analyse-players`) and the board has been drawn 112px too tall.
  'analyse-game': `${ANALYSIS_PARTS.page} ${GAME_PLAYERS}`,
  'analyse-players': 'main.analyse > .ln-ext-player',
  'analyse-clock': 'main.analyse .analyse__clock',
  'analyse-captured': 'main.analyse > .ln-ext-captured',
  'analyse-white': `${ANALYSIS_PARTS.page} ${ANALYSIS_PARTS.board} > .orientation-white`,
  'analyse-black': `${ANALYSIS_PARTS.page} ${ANALYSIS_PARTS.board} > .orientation-black`,
  'round-black': `${ROUND_PARTS.page} ${ROUND_PARTS.board} > .orientation-black`,
  // Lichess's "clock on the left", a touch device's setting, in its one-column layout.
  'round-swap-clock': 'main.round .round__app.swap-clock',
  'relay-tour': 'main.analyse.has-relay-tour',
  // A broadcast picker's click-away mask, kept in <body>: Lichess points it at the open one.
  'menu-mask': 'body > .mselect__fullscreen-mask[for]',
  'study-side': 'main.analyse > .analyse__side > .study__side',
  practice: 'main.analyse .practice__side',
  'practice-box': 'main.analyse .practice-box',
  'keyboard-move': 'main.analyse .keyboard-move',
  puzzle: 'main.puzzle',
  'puzzle-keyboard': 'main.puzzle > .keyboard-move',
  'puzzle-session': 'main.puzzle > .puzzle__session',
  storm: 'main > .storm',
  'storm-play': 'main > .storm--play',
  // The keyboard move input, there with Lichess's pref for it (lila 95e75db).
  'storm-keyboard': 'main > .storm--play > .keyboard-move',
  swiss: 'main.swiss',
  tour: 'main.tour',
  simul: 'main.simul',
  'board-editor': 'main > .board-editor',
  lobby: 'main.lobby',
  // The user's last games (content/pages/home-games), which take a row of the home's grid.
  'lobby-games': 'main.lobby > .ln-ext-home-games',
  'coach-list': 'main.coach-list',
  'team-list': 'main.team-list',
  'team-events': 'main.team-events',
  // A page of the Teams menu, which keeps the scrollbar's room (styles/team-menu.css).
  'team-menu': "main.page-menu > .subnav a[href$='/team/all']",
  // A leaderboard's top players (/player/top/<n>/<mode>).
  'leaderboard-top': 'main.box > table.slist-leaderboard',
  // A form in a padded card beside a side menu: a new team, a broadcast, a coach's profile.
  'menu-form': 'main.page-menu:not(.account) > .page-menu__content.box-pad > form',
  // A team's tournaments page, whose <main> has no class.
  'team-tournaments': 'main:not(.page-menu) > .box > .team-tournaments',
  'user-show': 'main.page-menu .user-show',
  account: 'main.account:not(.dgt)',
  'perf-stat': 'main.page-menu > .perf-stat',
  'puzzle-themes': 'main.page-menu .puzzle-themes',
  'tournament-calendar': 'main.box > #tournament-calendar',
  inbox: 'main.msg-app',
  // A team's updates, drawn as the inbox is (styles/team-updates).
  'team-updates': 'main.team-update',
  // The leagues' page is one of Lichess's plain pages: told by its first section.
  'leagues-page': 'main.page #lichess-streamer-battles',
  // Auth pages (login, signup, password reset, magic link, OAuth authorize, email confirm).
  auth: 'main.auth, main.oauth, main.email-confirm, main.signup-confirm',
};

/** The words for what `root` holds, space-separated. */
export function presentFlags(root: ParentNode): string {
  return Object.entries(FLAGS)
    .filter(([, selector]) => root.querySelector(selector))
    .map(([flag]) => flag)
    .join(' ');
}

export function syncHasFlags(): void {
  const root = document.documentElement;
  const flags = presentFlags(document);
  if (root.dataset['lnExtHas'] === flags) return;
  setData(root, 'lnExtHas', flags);
  // The layouts these flags key move the board, which chessground's cached bounds don't follow:
  // a tap would pick the square beside, until a scroll clears them.
  document.dispatchEvent(new Event('scroll'));
}

// The pieces and the clock's digits change all the time and hold none of the
// flags, so a change there alone isn't worth a check.
const isBoardOrClock = (record: MutationRecord): boolean =>
  closestTo(record.target, 'cg-container, .time', Element) !== null;

export const hasFlags: Feature = {
  name: 'has flags',
  start: () => {
    // Before the next frame, so a rule never shows the page without its flag. While the page
    // parses, at once instead: a frame later is a frame of the page laid out without its
    // flags, and the lookups are affordable on the parser's handful of chunks, where they
    // wouldn't be on a board's mutations.
    const syncSoon = oncePerFrame(syncHasFlags);
    new MutationObserver(records => {
      if (records.every(isBoardOrClock)) return;
      if (isParsing()) syncHasFlags();
      else syncSoon();
    }).observe(document, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'for'],
    });
    syncHasFlags();
  },
};
