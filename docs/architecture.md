# Architecture

How the code is built. The rules it follows are in
[AGENTS.md](../AGENTS.md).

## The three scripts

A Lichess tab runs two scripts of ours, in two JavaScript worlds that share
only the DOM and `window.postMessage`. A third runs in the background.

| Script                       | Source                        | Can reach                                             | Can't reach                                         |
| ---------------------------- | ----------------------------- | ----------------------------------------------------- | --------------------------------------------------- |
| `content.js` + `content.css` | `src/content/`, `src/styles/` | the extension's files and APIs (`chrome.*`)           | Lichess's objects (`site`, the analysis controller) |
| `page.js`                    | `src/page/`                   | Lichess's objects, its sound player, its translations | the extension's APIs                                |
| `background.js`              | `src/background/`             | the extension's APIs                                  | any page                                            |

`src/shared/` holds what several of them use, and must not touch `chrome.*`:
the page world would crash on it.

| Module                                                         | What it gives                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dom.ts`, `owned-element.ts`, `svg.ts`                         | typed lookups, element builders, writes that skip unchanged values, an element of ours kept in a Lichess container                                                                                                                                                                                                                                                                                        |
| `html.ts`, `escape.ts`                                         | the escaping `html` template and `setHtml`; the escaping alone, for the build's scripts                                                                                                                                                                                                                                                                                                                   |
| `protocol.ts`, `dev-check.ts`                                  | the messages between the worlds, and with the background worker                                                                                                                                                                                                                                                                                                                                           |
| `json.ts`, `zod.ts`, `guards.ts`                               | parsing and validating outside data                                                                                                                                                                                                                                                                                                                                                                       |
| `storage.ts`, `prefix.ts`                                      | the `ln-ext` prefix and every storage key; writes that survive a full or blocked storage, reads that throw on a blocked one, and other tabs' changes                                                                                                                                                                                                                                                      |
| `page-init-data.ts`, `round-init.ts`, `game-path.ts`           | the page's init data (its one `application/json` script), captured before Lichess removes it; a game page's, read for a game just begun; what a game page's path holds (`/game/<id>`)                                                                                                                                                                                                                     |
| `lichess-dom/`                                                 | Lichess's parts more than one feature finds, named once per area (`round.ts`, `analysis.ts`, `game-meta.ts`), and the game move list's renamed tags (`round-tags.ts`)                                                                                                                                                                                                                                     |
| `features.ts`, `bot-check.ts`, `frame.ts`, `poll.ts`           | starting features, but not on Cloudflare's bot check, once-per-frame work, waiting for Lichess's globals                                                                                                                                                                                                                                                                                                  |
| `build-mode.ts`                                                | whether this is a dev build, which reloads itself when rebuilt, and the name of the draft a preview build shows and its page                                                                                                                                                                                                                                                                              |
| `review-engine/`, `ui-motion.ts`                               | the Debrief's engine settings (depth, light or full engine, cores, threads, table, time cap), kept for the page world, and their panel, shared by the review's popover and the settings' Analysis page: its texts, its curve of a game's time against depth, the times measured on the device; the interface's small motions, run by Motion (a text that rolls, a part that grows in, a popup that opens) |
| `confetti.ts`, `end-animation.ts`, `practice-page.ts`          | a one-off shower of confetti (a game's winner, a cheer of opening practice); what plays over the board as a game ends (the board's wave, confetti or nothing), kept for the page world, and the game's end it tells the content script; the address of opening practice's page                                                                                                                            |
| `lang.ts`, `text.ts`, `math.ts`, `geometry.ts`                 | the page's language, small text and number helpers, points and boxes                                                                                                                                                                                                                                                                                                                                      |
| `time-control.ts`, `clock-time.ts`, `time-since.ts`            | a time control in words, for a "New 10+5" button; a clock's time; how long ago something was                                                                                                                                                                                                                                                                                                              |
| `player-bar.ts`, `flag.ts`, `ratings-shown.ts`                 | a player as their bar on the game page shows them; the image of a profile's flag; whether Lichess shows ratings on the page                                                                                                                                                                                                                                                                               |
| `avatar.ts`, `own-avatar.ts`, `own-name.ts`                    | users' avatars, a coach on a color picked from their name; the signed-in user's own avatar and name                                                                                                                                                                                                                                                                                                       |
| `hugeicons.ts`, `hugeicons-svg.ts`                             | Hugeicons drawn inline, or as files for the stylesheets (`pnpm icons`)                                                                                                                                                                                                                                                                                                                                    |
| `chess/`, `chessground.ts`, `piece-glyph.ts`, `still-board.ts` | chess basics (squares, FEN, piece letters and values, attacks, SAN played on a board), a board's pieces read from chessground's classes, a piece of ours in the board's set, a still board in chessground's markup                                                                                                                                                                                        |
| `charts/`, `coach.ts`, `coach-voice.ts`, `sounds.ts`           | chart pieces, the coach's moods, the coach picked (`coachPick`: one, none or one at random on each page, the default; `OFFERED_COACHES` leaves out the ones held back while reworked, the knight), the one a page shows (`shownCoach`), the home's own (`homeCoach`) and the switches (`coachOptions`), its words typed out as it talks, the sounds a pack may have                                       |
| `board/`, `coach-drawings.ts`                                  | the coach's drawing on a board (its marks, their colors and squares, a run's pills), and the kinds of it the settings show or hide                                                                                                                                                                                                                                                                        |
| `packs/`, `backlit.ts`                                         | packs: their `pack.json`, links, files and stored form, the download the worker runs, its messages; the backlit boards and their settings                                                                                                                                                                                                                                                                 |
| `chesscom-rating/`                                             | a Lichess rating's Chess.com equivalent, from the study's table, the speed of a rating Lichess shows, its swap in place, and the settings' switch                                                                                                                                                                                                                                                         |
| `testing/`                                                     | helpers only tests import, and the vitest setup filling happy-dom's gaps                                                                                                                                                                                                                                                                                                                                  |

Each directory has its own `tsconfig.json`, so a page-world file that names
`chrome` fails to type-check, and the linter says why.

`src/manifest.ts` defines the manifest for every target (Chrome, the Chrome
Web Store, Firefox). `scripts/build.ts` bundles each script with rolldown into
an IIFE, joins the stylesheets, copies `public/`, `LICENSE` and the bundled
packages' licenses (`scripts/lib/licenses.ts`) and writes the manifest. It
builds beside `dist/<target>/`, then swaps the result in whole: the browser,
and its dev reload, never see a half-written or failed build.

## Features

Each world's `index.ts` lists its features in the order they start. A feature
is a module exporting a `Feature` (`src/shared/features.ts`): a name and a
`start()`. One that throws is logged and the others still start.

Content features that follow the page as Lichess redraws it register a task
with `onEveryTick` (`src/content/sync-loop.ts`): one 250 ms interval runs them
all, in registration order, while the tab shows (a hidden tab catches up as
it shows again), plus one tick as soon as the page is parsed and one once
Lichess's modules have drawn, so what they add is in with the page rather
than an interval behind it. A task must cost next to nothing when there's
nothing to do.
What goes in the game setup dialog follows it with `followSetup`
(`src/content/game-setup/redraws.ts`) instead: Lichess draws the dialog as a
click opens it, and anew on some picks, so it syncs on the frames after a
click and on each redraw too, before the browser paints Lichess's own controls.

A feature's folder splits what it does into small modules: pure logic
(parsing, geometry, text, classification) apart from what touches the DOM,
so the logic can be unit-tested without a page.

## Feature folders

`src/content/`, the isolated-world script:

- `packs`: the board, pieces and sounds: our themes, Lichess's or imported
  packs, their pickers, our themes' settings and the settings' import, in the
  pickers when signed out, and Lichess's piece variables made whole URLs for
  Firefox (`piece-urls.ts`).
- `bootstrap`.
- `layout`: `MARKS`, the `data-ln-ext-has` flags, the Lichess preferences
  our parts follow (`data-ln-ext-prefs`), inset, zoom (the board's handle
  and the user menu's Size slider), controls height, and the right-hand
  panel's tabs, which give the moves, the chat and the game info (and on a
  broadcast's game the round's games and its live board) one area to share.
- `round-tags`: the game move list's tag names, told from its markup, and our
  rules for it under those names the day Lichess renames them (the build's
  copy of those rules, `scripts/lib/round-sheet.ts`), kept for the next page.
- `game`.
- `board-tools`: the cog, bookmark star and flip button beside the game and
  analysis boards, the star's row in their menus, the analysis menu floating
  from the cog, and its "Continue from here" as a sub-menu.
- `analysis`: the players' bars, the eval gauge, the engine settings' sliders,
  the free board's FEN and PGN, opened from the analysis menu, the variations
  drawn as a tree, long runs folded into a pill.
- `puzzle`: the puzzle page's one panel, its menu and coach, and the verdict and
  rating change on its end card.
- `learn`: a Learn stage's coach, saying the level's goal and how it ended.
- `practice`: a practice drill's coach, saying the exercise's goal and how it
  ended, with whose turn it is, the last move's verdict and the hint on its
  card; the lesson's steps kept in view as they scroll, and what "Load next
  exercise immediately" does.
- `study`: a study's chapter bar over the board, whose title opens Lichess's
  chapter list as a sheet over it and whose + adds a chapter for those who
  can edit the study, and the study's head at the top of the
  panel (its flair, name, likes and share button, which click Lichess's own).
- `pages`.
- `inbox`: the inbox's title, the word "online" in a conversation's head, and
  its challenge button beside the message box, a link of ours.
- `ui`: tooltips, hover card, tab bars, users' avatars, the user's own name
  where Lichess writes it, the interface's Foley sounds behind the settings'
  switch, the copy fields kept out of Chrome's refill on going back, a dropdown
  closed by a click outside it.
- `charts`.
- `command-palette`: the sidebar's search button and the palette it opens
  (⌘K / Ctrl+K, or Lichess's own `s` and `/`, which focus its search box,
  kept out of sight): the sidebar's pages, a few actions, the settings' pages,
  and the players Lichess finds, picked with the arrows.
- `coach`: the coach's 3D mascots, the coaches' names, the Game Review's
  coach picker, and its coach card for the places outside the review that say
  a goal (`card.ts`: Learn, practice), and the live coach of the closed
  review's folded strip, in the result's face (`peek.ts`).
- `board-wave`: a colourful wave over the board, rewritten from Jakub Antalik's
  distortion-waves (MIT, `public/licenses/distortion-waves.md`): one of the game intros
  (`game/intro/ripple.ts`), up the board from the player's side, and as the player's game
  ends unless the settings pick the confetti or nothing, a ring in the result's colour out of the
  mated king or the last move's square, or the centre for a draw (`plan.ts`). The wave
  itself (`wave/`) is the ES chunk `board-wave.js`, loaded with `import()` when one first
  plays, or ahead with its shaders on a game's page, whose renderer the next wave takes: a clear WebGL 2 canvas of ours fixed over the board, which bends a picture of it
  (`wave/capture`: the board's tree with its computed styles in an SVG `<foreignObject>`,
  its images inlined) and lays its colour over the live board. In Firefox the picture's
  image is the page's own (`capture/page-image.ts`), or the canvas is tainted. Without
  WebGL 2 there is no wave; without a picture, the colour crosses the board alone.
- `computer`: the computer's robot and the level slider of the computer's
  game setup.
- `game-setup`: the game setup dialog's tiles for the variant, the time
  control and the side, the panels they switch, the panel easing to
  its new content as it changes, and `followSetup`, which syncs a feature as the setup opens and
  redraws.
- `profile`: a profile's medals, from `/api/user`, its last five games over
  its activity (`recent-games`; "See all" opens the games tab in place), its
  awards won more than once folded into one tile with their count, and on the
  user's own, their avatar's link to the settings'.
  `perf-stat` redraws a rating's stats page (`/@/<user>/perf/<perf>`) as
  cards, read off lila's markup with its labels, so they come in the page's
  language; Lichess's sections stay, hidden.
- `recent-games`: a player's last games, from `/api/games/user`, and what each
  shows (its board, the opponent, the outcome, the pace), for the profile's
  cards and the home's list (`pages/home-games`), which sits by the puzzle of
  the day, filters them by speed and has a button to analyse each.
- `simul-form`: the simul form's sections as cards, the host's color as
  buttons, the clock's time control and the host's time with its extra
  minutes, and beside the form the simul's card as the list will show it, a
  summary and the form's button.
- `form-help`: the help link a page form opens with (an arena's tips, a
  broadcast's guide), copied to the end of the page's title.
- `player-card`: what the hover card says about a player besides Lichess's
  own fragment, from its public API and only while their name is hovered:
  who they are and when they last played, the rating they play most with its
  progress, its last month and where it stands, their games won, drawn and
  lost, their form and their best win. A row still loading holds its room
  with a skeleton, so the card keeps its size.
- `clock-bar`: Lichess's clock bar, hidden unless the user picks Yes for it on
  Lichess's preferences page, whose radios show Neo's choice, tagged Neo.
- `review-engine`: the Debrief's engine settings, between the extension's settings
  and the page world: kept where the page reads them as it starts, told to it as they
  change, and saved once a pick rests (`chrome.storage.sync` takes 120 writes a minute).
- `board-shapes`: the shapes a player draws on the board, from the settings to
  the page world, which draws them (`page/board`): whether they show as the drag
  goes, and each brush's colors (`#shared/board/brushes.ts`), kept where the page
  reads them as it starts and told to it as they change.
- `review-rating`: the rating the review says each side played at, under its
  accuracy in the summary, hidden unless the settings show it.
- `chesscom-ratings`: with the settings' Chess.com ratings on, every rating
  Lichess writes (`SPOTS`: a game's bars and info, mini games, game lists,
  rating cards and stats pages, our cards of those, hover cards, leaderboards,
  the lobby, arenas, Swiss tournaments, TV) swapped in place for its Chess.com
  equivalent, the Lichess one in its tooltip; the rating history chart is drawn
  in them. The change beside a rating (a game's, a profile's progress) follows:
  the gap between the two ratings it spans, each converted, as the scales'
  slopes differ.
- `puzzle-dashboard`: the puzzle dashboard's overview with its coach's tips,
  its improvement areas and strengths, from `/api/puzzle/dashboard`, and the
  puzzle history's week, puzzles to retry and session cards.
- `dev`: auto-reload, and the name of the draft a preview shows (`pnpm preview --name`),
  linked to the pages to review it on (`--url`).
- `platform`: the extension APIs it uses, and its messages in the page's language, which
  `chrome.i18n` takes from the browser's.
- `settings`: the extension's settings, a section of the account pages whose
  menu gets a link for each of its pages, each named for where its settings
  show, under headings where a page has groups: Appearance (the nav as a
  rail, the default, a sidebar, unfolded or not, or a header, then the color
  scheme, the color themes, Lichess's Roundness and the interface's own
  sounds), Board & sounds (the sounds, the board and the pieces and their
  black's color, the extension's, the packs' and Lichess's, followed in the
  other tabs, the boards in sections: classic, each family's, then the user's
  own and the packs', over a preview board that shows a board or a set while
  its tile is hovered, then the Packs card, which its own link scrolls to),
  Coach (the coach, none (no robot either, each place closing the room it
  left) or one at random, the home hero's own the same way or the same one,
  and the coaches' 3D), Analysis (the Debrief's engine, in the panel its popover shows, the times given for
  a game of 40 moves, then the review's badges for its good moves,
  icons or dots, and the coach's drawings on the board, all, none or the kinds
  picked, each kind's drawing shown on a little board as its tile is
  hovered; then the coach on the free analysis board), Games (a game's animations over a preview of them, its intro and what plays at its end
  (the board's wave, confetti or nothing) after the results picked, the
  chat's quick replies at a game's start and end: Lichess's at first, five at
  most, to change, reorder, take off or add to; and the home's quick pairing
  cards: a speed's or the player's own, changed, moved, taken off or put back
  to the defaults, and cards suggested from their recent games), Profile &
  ratings (the user's own avatar, a coach on a color or a picture, and their
  own name, which only their browser shows; then the sidebar's rating, or
  none, the Chess.com ratings and the study behind them in a frame, and the
  points at stake), then, a step below, Backup (every setting, pick and pack,
  and opening practice's records, exported to a JSON file, and put back from
  one), and Support (the user's coach under an arc of stars, then a star on
  GitHub and a review on the store the extension came from, the other store a
  quieter link). A control waits for the stored settings, and a change is
  saved over them, never over the defaults. The links of pages since merged
  open where their cards went. The settings stay readable by older versions:
  past `chrome.storage.sync`'s 8 KiB per item, replies or custom themes go
  compressed in a second item. A whole item compressed by 0.2.546 is split
  on read (`synced.ts`). A failed save
  restores the last saved picks and shows a toast. The coach's (the home's
  own too), the avatar's and the name's picks live in localStorage, where
  the page world reads them. A restore checks the pack images before writing
  and rolls back completed writes if another store fails (`backup.ts`).
- `favorites`: the settings pinned with the star on their settings card, in
  the user menu over its sub-menus (five rows and a half, then they scroll),
  each in a view of its own (`views.ts`): a switch, or a menu of its choices.
- `colors`: the color themes, one picked for each of Lichess's schemes.
- `sidebar`: the Donate item, its folding to icons, and its shape (the
  settings' pick: unfolded, its sections folding open on a click and kept so,
  a rail or a header),
  the Learn section's link to opening practice (dev builds only until it's
  finished), the preferences cog, the account's rating, the
  light / dark switch, the drawer below 1020px, and Play's Lobby, which leads
  to the home's lobby tab rather than Lichess's game setup.
- `notices`: Lichess's connection status, the server's announcements and the
  success or failure a form's next page flashes, as stacked toasts; a flash
  with a link in it stays in the page, a card. A feature that knows what its
  form did has the toast say so (`expected-flash.ts`: joining or leaving a
  team, `pages/team-show`).

`src/page/`, the page-world script:

- `motion`.
- `dasher`: Lichess's user menu (`#dasher_app`) preloaded when idle and its
  `/dasher` lists cached in storage, reconciled with the page's picks, so it
  opens without waiting on the network.
- `sounds`: `synth`, the Ascent sound set, played live by Foley; a sound's
  takes, one at random, the long moves that slide, and a mate's sound after
  its move.
- `labels`: Lichess's words for what the content script adds, copied onto
  `<html>`.
- `board`: shapes (the arrow being dragged too, unless the settings wait for its release, in the brushes' colors they pick), checkmate, the coach's drawings.
- `backlit`: the backlit boards' light around each move.
- `piece-squares`: each piece's square, light or dark, on the piece, for the
  rings a set of ours draws where a piece blends into its square.
- `review`: the Game Review, and opening practice on the free board
  (`#ln-ext-practice`, `src/page/review/README.md`). Its coach explains the
  opening's theory, read from a public study per language on lichess.org
  (`review/theory`, `coach/theory.ts`, `coach/common-mistake.ts`, looked up in
  `view/opening-lookups.ts`), which `tools/openings/theory.py` writes from
  `tools/openings/theory/*.json` (split by `split.py` where Lichess's chapter
  limits call for it) and `study.py` pushes; `wikibooks.py` reads the
  Wikibooks pages its texts are partly rewritten from, and `generate.py` the
  openings practice offers.
- `charts`: a game's advantage and move times, the rating distribution, and
  the insights page's answer, read off the data it fetches.
- `server-analysis`: Lichess's server analysis at the end of a game's move
  list, which our layout took from under the board: its request and its
  analysis on the device (Lichess's editor, `#page/lichess/local-analysis.ts`),
  its progress, its chart and each side's errors. Plain, below the Debrief.
- `game-over`: kings' badges, the end's animation the settings pick, played off the score and
  the board as Lichess shows them (the board's wave, which it asks of the content script with
  the square it starts from, or confetti), the
  coach's card in the panel, which folds down to its buttons. Its engine boots once the wave is
  over (`after-wave.ts`): the boot would stop the wave for half a second.
- `chat`: the chat's lines marked for their bubbles, its game events in the
  page's language.
- `seek`: a game's "New opponent" (and the review's new game, beside its tabs)
  seeking in place, and the home's cards of the player's own.
- `setup-warmup`: the home's game setup dialog's stylesheets, loaded when
  idle and held, so it opens at once rather than after their download.
- `color-scheme`: the settings' scheme pick, saved as Lichess's own.
- `roundness`: the settings' Roundness, already on the page, saved as
  Lichess's own once the slider rests.
- `looks`: Lichess's boards, piece sets and sound sets picked in the
  settings, saved as Lichess's own, or shown unsaved while their tile is
  hovered, and the settings' preview board, which plays a short game.
- `lichess/`: typed facades over Lichess's globals, and `prefs.ts`, which
  saves one of the user's preferences as Lichess's menus do.

## Packs

Each of the board, the pieces and the sounds shows one of the extension's
themes (`themes.ts`: our board in the color theme's accent, the default,
two-tone boards in each color theme's accent and those the user saved,
`flat-boards.ts` and `saved-boards.ts`, the one they color, `custom-board.ts`,
the material boards, in three families (the woods, the marbles, the rest), and
the backlit ones, each family listed under one tile, `materials.ts` and
`family.ts`, its piece sets, `piece-sets.ts`, and the Ascent and Boxwood sound
sets), a
pack the user imported from GitHub or their own files (`docs/packs.md`), or Lichess's own. They're picked in the user
menu's own panels, under an Extension, a Packs and a Lichess tab (`dasher.ts`,
`panel.ts`, `choices.ts`); packs are imported and removed in the extension's
settings (`import-section.ts`: the user's own items in a row of tiles per
kind, `item-tiles.ts`, a sound set's a player, `sound-player.ts`, then the packs imported, each with its repository and
a button that downloads it again, `pack-rows.ts`, and `import-form.ts`), or,
signed out, in the panels themselves, all in `src/content/packs/`:

- `src/shared/packs/download.ts` reads a `pack.json`, then each file it
  names, one request each, from GitHub's raw host, or through its API with a
  token for a private repository, checks what each file is, and turns it into
  a `data:` URL. It runs in the background worker (`src/background/packs.ts`),
  as Firefox holds a content script's requests to the page's CSP. `import.ts`
  asks for them, six files at a time, so no message carries more than a file;
  `src/shared/packs/assemble.ts` puts them together, a stored pack for the
  `pack.json`'s lone parts and one for each board, piece set or sound set it
  lists; `drawable.ts` then checks that each image decodes, which needs a DOM.
- The user's own files, dropped on a zone (`drop-zone.ts`, `local-zones.ts`,
  `local-files.ts`), open the import dialog (`import-dialog.ts`, its slots in
  `piece-body.ts`, `board-body.ts` and `sound-body.ts`, sorted by
  `src/shared/packs/assign.ts` and `slots.ts`), where they're named; then
  (`local-import.ts`) they go the same way through `src/shared/packs/local.ts`: a
  folder or zip with its `pack.json` is read as GitHub's are, and loose files
  make items of the zone's kind (`loose.ts`, `loose-names.ts`), a board,
  piece set or sound set each, stored on its own under a name of the user's
  (`items.ts`), and opened in the dialog again to be edited, its files read
  back from what's stored (`item-files.ts`); a board that names no colors takes its
  squares' (`board-colors.ts`). `src/shared/packs/export.ts` writes the
  pack the user puts together in the settings' composer, a dialog
  (`compose-dialog.ts`, its choices in `composer.ts`), as a
  `pack.json` and its files, zipped (`zip.ts`, fflate), named as the GitHub
  repository to share it from, `LichessNeoPack_` and its name, with the
  `lichess-neo-pack` topic (`sharing.ts`).
- `store.ts` keeps the packs in an IndexedDB database of the page's origin;
  `library.ts` keeps what each part shows in localStorage, so the content
  script knows it at `document_start`, shows a theme or Lichess's at once, and
  hides a part whose pack is picked until it's read, 2 s at most. A
  `pack.json` imported again replaces every stored pack it gave before. Only the
  picked packs are read then; the menu and the settings read the others when
  they open.
- `apply.ts` names the board in `data-ln-ext-board` (a theme's id, `pack`, or
  none for Lichess's) and writes one stylesheet: a pack's pieces override the
  variables Lichess draws its own from, its board comes as `--ln-ext-board-img`.
  A piece set of ours is named in `data-ln-ext-pieces`, and
  `styles/board/piece-sets.css` puts its bundled images in those variables.
  Some of ours ring a piece where it blends into its square
  (`#shared/piece-rings.ts`): `src/page/piece-squares` marks each piece's
  square, and `styles/board/piece-rings.css` draws a ring outside it, a shade
  of a light square or a sheen of a dark one, as strong as the contrast
  between the pieces' edges and that square lacks. Its masks and the edges'
  lightness come from `tools/piece-sets/rings.py`. A transform makes each piece
  a stacking context, which a blend can't see out of: hence the marks. Only our
  boards' squares, and a pack's that names them, have known colors.
  The sounds go to the page world as bytes
  (`ln-ext:sounds`), where `src/page/sounds` puts them in Lichess's player. With
  no pack, Lichess's player is left alone.
- A theme's settings are rows in its panel (`options.ts`: options,
  `option-row.ts`, sliders, `slider-row.ts`, colors, `swatch-row.ts` and
  `color-row.ts`), kept in localStorage (`stored-option.ts`). The black pieces'
  color (`black-pieces.ts`) is a row under both tabs of the Piece set panel and
  at the foot of the settings' card: an SVG filter of ours, on `<body>`, maps
  their black to it and keeps their white, so it holds for any set. The Ascent set
  comes to the page in the same message, with no file and its placement, and
  `src/page/sounds/synth` plays it through Foley's Web Audio. Boxwood's
  recorded takes (`public/sounds/boxwood`, `#shared/recorded-sounds.ts`) are
  read by the background worker, which no page CSP holds, and come to the page
  as a pack's do, several takes a sound: each time, one at random
  (`page/sounds/takes.ts`), a slide's by how far the piece went
  (`page/sounds/gesture.ts`); a knight's jump and a promotion that captures
  have their own. A backlit board
  puts its settings in `data-ln-ext-backlit` on `<html>`, only while it's
  shown, and `src/page/backlit` lights the keys around each move on a canvas
  of its own, under the pieces, drawing only while something is lit. Their
  keys come in the shape picked (gap and corners, `keyBox` of
  `src/shared/backlit.ts`), drawn as an image on the board and its tiles
  (`backlit-keys.ts`).

A two-tone board may have a texture (`textures.ts`): the relief of a material,
drawn by `tools/board-materials/generate.py` into `public/img/boards`, which
`styles/board/pieces.css` lays over the squares' colors in `hard-light`
(mid-grey leaves a color as it is), under a veil of the same colors that its
strength makes see-through. It holds each channel around its shade's own mean,
so a square may carry its own color rather than only its own shade of the
next one's. So any colors take any texture: the custom board picks one and its
strength under its colors (`texture-row.ts`), a saved board keeps them, and a
material board is one texture over the mean colors it was drawn in. An
extension URL can only be written in the CSS, so each texture is a variable
there (`styles/board/textures.css`) that the content script names. Ten of the
textures are not drawn at all: the nine woods and the Portoro each reproduce
one real board the project holds the photographs of, cut out of them square by
square (`upscale.py`, `photo.py`, `rectify.py`, `focus.py`). The chequerboard
calibrates everything itself: the corners where four squares meet give the
perspective and the lens together, so a photograph needs no ruler and no lens
model, and the boundaries between squares, being steps between two known
levels, give its blur, which `focus.py` takes back off as far as the pixel grid
allows and no further. What makes the squares sharp, though, is none of that
but their size: 50 to 230 pixels across in the photographs where a texture
wants 256, so `upscale.py` enlarges each photograph four times through
Stability's fast upscaler on Bedrock before anything else runs. That model
draws plausible grain rather than recovering the board's own, so a square's
shape, shade, color and figure are the real board's, measured off the
photographs, and its finest grain is the model's. Every square is cut from
whichever photograph shows it largest, the
photographs are put on one scale by the board's own two colors, and the 32 kept
per shade span the whole range of how figured that board's squares are, rather
than the 32 best resolved, which would all come from the close-ups and be the
plainest. Each tile is laid turned any quarter, as the makers lay a real board.

## Styles

`src/styles/index.css` imports each page's stylesheet in cascade order; a
stylesheet longer than 400 lines is a folder of partials with its own
`index.css`. The build inlines the imports, byte for byte, into
`content.css`, scales each corner written in px by Lichess's Roundness
(`scripts/lib/css-roundness.ts`), and in a release drops the comments, blank
lines and indentation (`scripts/lib/css-strip.ts`). Content-script CSS loses ties
with Lichess's, hence the many `!important`s; scope every rule to its page
(`main.round …`).

Colors follow Lichess's scheme, light under `html.light`, dark otherwise.
`theme/palette.css` writes them: a ramp of neutrals from the page's deepest
background (1) to its strongest text (14) in either scheme, tinted by the
color theme; the hues, deeper on light; the text's color and black at every
strength (`--ln-ext-lift-N`, `--ln-ext-shade-N`). `theme/base.css` names
their roles and points Lichess's `--c-*` variables at them. A color theme
(`src/content/colors`) is a palette per scheme, three variables each:
`apply.ts` writes the picked ones in a stylesheet of ours, from
`document_start`, out of a copy the settings leave in localStorage. The
settings' Appearance card (`src/content/settings/appearance.ts`) picks them,
and the scheme too, which `src/page/color-scheme` saves as Lichess's own
preference, as its Theme menu does. Users make their own in its editor
(`theme-editor.ts`): kept in the settings beside the built-in ones
(`colors/built-in.ts`), checked by the same schema, and shared as a code
(`colors/share.ts`).

## The site

`site/` is the extension's promotional page, published on GitHub Pages
(<https://lichessneo.com/>) by `.github/workflows/pages.yml`
whenever a push to `main` changes it or what it draws from. `scripts/site.ts`
builds it into `dist/site` (`pnpm site` serves it on localhost:5181, rebuilt on
every change): the page as written, its sheets joined into one and minified
(`scripts/lib/site-sheets.ts`), the pictures and Boxwood's takes they name
copied from the repository (`scripts/lib/site-assets.ts`), the Hugeicons they
name, and
`site/demo` bundled. `site/compare` holds before-and-after shots of lichess.org,
with and without the extension, for the page's comparison, and `site/coaches`
the stills of the coaches on the review's tile in the mood of their move,
captured from the playground (its "Capture PNG", on a 186 by 150 stage framed
on its bottom 114 pixels, room above for a tall coach).

`site/demo` is a live Debrief of Morphy's Opera Game. It runs no engine: the
records come from `opera.json`, which `scripts/site/record-demo.ts` writes by
hand as the review on lichess.org's analysis board would: Lichess's own engine
build run in Node (`scripts/site/stockfish-web.ts`), set up and limited as the
review's, and the masters' explorer for the book. The opening's theory comes
from `theory.json`, the
studies' positions along the game, which `scripts/site/theory-snapshot.ts`
writes by hand (from lichess.org, or from the PGNs `theory.py` wrote in a
folder it is given). The review's own code (`src/page/review`)
judges the moves, writes the coach's words and draws its summary, key moments
and buttons from them, so the page shows what the extension would. What the
extension does through Lichess (its board, its move list, its panel) the demo
draws itself, in the same markup where it can, for the review's stylesheets'
look, which `site/css` copies in the site's own tokens. The page's motion
(`site/demo/motion`: the hero's 3D cascade entrance, the coaches' jump, the panel's tabs, a
look's reveal) is [Motion](https://motion.dev)'s, and its figures roll with
[NumberFlow](https://number-flow.barvian.me): two dev dependencies the extension
never bundles. The Elo tile's stakes come from the extension's own rules
(`content/game/stakes`), the sounds tile plays our two sets as the extension
does (Ascent through `page/sounds/synth`), the boards' pieces ring where they blend
into their square as the extension's do (`site/css/piece-rings.css`, the edges from
`#shared/piece-rings.ts`), the menus of the hero's window and of
the little Lichess open, fold and collapse as the sidebar's (`site/demo/menu.ts`,
after `styles/sidebar`), and the bar's star count comes from GitHub's API. The page is dark unless the visitor turns it light
(`site/demo/scheme.ts`): its sheets write a surface's lightness for the dark
scheme, which the light one turns around, and a hairline or a lift as the
text's color at a few percent (`--glow`), so each rule is written once.
