# Jigsaw Daily: a new picture to piece together every day

A jigsaw puzzle game. Every picture is drawn in code (8 scenes: garden, beach, room, sea, town, space, farm and
snow, built from about 45 kinds of object) and cut into real jigsaw pieces with tabs and blanks. Drag pieces out
of the tray onto the board and they snap in when they're near their spot. Every day brings a new Daily jigsaw
(the same for every player, made from the date) with a monthly calendar, a streak and a trophy for each month
you complete. There is also a 150-level Journey and endless puzzles in three sizes. No build step, no
dependencies, no image or sound files. It plays fully offline.

## Controls
- **Place a piece:** drag it out of the tray onto the board. Within about 40% of a cell of its spot it snaps
  in with a click. Anywhere else, it slides back to the tray.
- **Tray:** below the board on tall screens (slides left and right), beside it on wide screens (slides up and
  down). Sliding along the tray scrolls it; pulling a piece across it picks the piece up. On touch screens the
  piece floats a little above your finger so you can see where it goes. Tap a piece to see it glow.
- **Esc** pauses.

## Rules and features
- **Three sizes:**
  - Easy: 4 × 3 = 12 pieces. The board shows a faint copy of the picture and the piece outlines.
  - Medium: 6 × 4 = 24 pieces. The board shows faint piece outlines.
  - Hard: 8 × 6 = 48 pieces. An empty board.
- **🧩 Edges:** shows only the edge pieces in the tray (with a count), the classic way to start.
- **👁️ Peek:** hold it to see the whole picture.
- **💡 Hint** (three free per puzzle, then a rewarded ad): flies a piece into place. It picks an edge piece
  while the frame is unfinished, then the piece with the most placed neighbours.
- **Stars:** 3 = no hints, 2 = up to 2 hints, 1 = finished. Your time is kept per size.
- **Daily jigsaw:** size by weekday (Hard at the weekend). Calendar of the last 12 months (play any missed day),
  streak and best streak, a trophy + coins for each finished month.
- **Journey:** 150 levels (Easy → Medium → Hard), cycling through the 8 scenes.
- **Also:** stats per size (finished, best and average time, pieces placed), 6 tables in the shop (table, frame
  and board colours), a 7-day daily gift, double coins for an ad and an interstitial every few wins
  (`js/ads.js` uses the `GameAdsBridge` contract). A puzzle in progress is saved and can be continued.
- **Sound (js/audio.js):** a soft pick-up, a wooden snap when a piece fits, a slide back to the tray, a sparkle
  for hints, bells for a finished picture and a calm loop.

## Pictures and pieces
- `js/pictures.js`: `make(seed, scene)` builds a picture, `draw(ctx, picture, scale)` paints it (400 × 300
  units), `cut(cols, rows, seed)` makes the jigsaw cut (every inner edge gets a random tab direction, position
  and size) and `outline(ctx, cut, col, row)` traces one piece.
- `js/game.js` draws the picture once at board size, cuts each piece out of it into its own small canvas (with
  a bevel), and draws the board, tray, dragged piece and effects on one canvas.
- `node tools/test-jigsaw.js` checks that pictures and cuts are the same for the same seed, every scene draws,
  every piece outline is closed and stays near its cell, and neighbouring pieces share the same edge.
  All pass.

## Reskin
- **Name, logo and UI colours:** `title`, `titleLines` and `theme` in `js/config.js`; `js/skin.js` applies them.
- `js/config.js` also holds the sizes (columns, rows, board guide, coins), the Daily size by weekday and its
  bonus, the month trophy, the Journey length / bands, free hints, tables (desk, desk pattern, frame and board
  colours), the daily gift, ads and the storage prefix (`jd_`).

## Testing hooks
In the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playClassic("hard")`, `Game.hint()`,
`Game.placeTest(i)` (puts piece i in place as a correct drop would), `Game.trayXY(i)` / `Game.homeXY(i)`
(canvas points to drag from and to), `Game.toggleEdges()`, `Game.setPeek(true)`, `Game.state`, `Game.picture`,
`Game.layout`, `UI.calendar()`, `UI.journey()`, `UI.shop()`, `UI.stats()`.
