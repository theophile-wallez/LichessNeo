# The game page

Lichess's pitfalls on the game page (`styles/game`, `content/game`,
`page/game-over`), learned the hard way. The rules for the whole repo are in
the root's [AGENTS.md](../../../AGENTS.md).

- **Obfuscated tags.** The game move list's tag names change between Lichess
  releases (now `r7lV`, `DV2X`, `UkxZ`, `aux8`, `MaXN`, active class `bfCf`):
  our stylesheets list old and new ones in `:is()`, and `#shared/lichess-dom/round-tags.ts`
  lists them for the scripts. Until a release names new ones, `content/round-tags`
  tells them from the page's markup and puts our rules for the list under them,
  so the list keeps its look. `pnpm lichess:drift` says when they change: then
  put the new names first in both (lila's `ui/round/css/_constants.scss`), and
  the build checks that the stylesheets name each part.
- **Game over.** The end-of-game buttons are `.rcontrols > .follow-up`
  (rematch, new opponent, tournament, then the analysis link, always last).
  "New opponent" exists only for lobby and pool games; otherwise
  `content/game/new-game.ts` prepends its own `/?hook_like=<id>` button, and
  `content/game/chat-presets.ts` the user's quick replies (settings' Play
  page) in place of the chat's (`.mchat__presets`, whose keys tell the group
  due: start or end), which Lichess draws only in the chat's room, not while
  its notes are open.
  `page/game-over` puts its card at the head of these buttons, which are its
  foot (the new game first, the analysis link last, as Game Review). The round data has no clock
  history: move times come from `/game/export/<id>?clocks=true`, and every
  position of a game just over from its finished page (`/game/<id>`,
  `cfg.data.treeParts`), with its status and winner, which `page/game-over`
  reads rather than the page's words; its `treeParts` are the analysis page's
  mainline, start included, so the game page fills the review's cache under
  the key that page reads. A game opened once over has the same positions in
  its own data's `steps` (the first one's `uci` and `san` null), with its
  status and winner: no need to fetch them. Game pages are cross-origin isolated like analysis
  pages, so Lichess's Stockfish runs there too, but never before the game is
  over (Lichess's fair play rules). Lichess marks the kings with its own
  badges (`.cg-custom-svgs`), which ours replace. At a game's end Lichess
  leaves an empty `.crosstable` before the new one: it's hidden, and the
  filled one measured. In a scrolling grid, a track like `minmax(30px, auto)`
  never grows past its minimum: put the minimum on the items.
- **Variants.** Crazyhouse's pockets are grid areas `mat-top` / `mat-bot`
  that the game grid must place (`styles/game`). Three-check's checks are
  kings in `.material`, which our bars hide: `content/game/captured.ts`
  shows them. Racing Kings and Horde start with other pieces.
- **The first-move countdown.** `.expiration` shows in a game's first seconds
  only, in the bar of whoever must move (`bar-glider` on their own turn,
  `emerg` under 8 seconds), and its words are one text node around a
  `<strong>`: a phone's bar, which has no room for them, drops them with
  `font-size: 0` on the pill (`styles/game/layout-narrow.css`). Lichess hides
  the opponent's in its one-column layout, where ours keeps a top bar for it.
  Nothing has been captured that early, so the pill shares the captured
  pieces' row.
- **Zen mode** (`body.zenable.zen`) hides all but the board, clocks and
  controls; our `!important` layout rules must yield to it (`styles/game`).
  It exists only in a game the user plays (`body.zenable`). Lichess's way out
  (`#zentog`) still says "Zen mode" once in: `content/game/zen-exit.ts` gives
  it the words that leave. A game with no clock has an empty `.rclock-turn`
  in each clock's place while it's played, and nothing once it's over.
- **TV.** `/tv` and `/tv/<channel>` don't carry the game's id: take it from
  the move list's analysis link.
