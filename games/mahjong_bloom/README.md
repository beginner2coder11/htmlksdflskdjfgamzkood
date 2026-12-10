# Mahjong Bloom: calm mahjong solitaire template

Picture tiles are stacked in layers. Tap two **free** tiles with the same picture and they glide together and
burst into petals. A tile is free when nothing lies on top of it and its left or its right side is open; covered
tiles are drawn darker. Clear every tile to finish the board. Tiles and effects are drawn in code and the pictures
are emoji, with no build step, no dependencies and no image or sound files. It plays fully offline.

## Controls
Tap a tile to pick it, then tap its twin. Tap a picked tile again to drop it. P or Esc pauses.

## Features
- **120 levels** in 6 pastel picture sets (Bloom, Orchard, Tea time, Meadow, Lagoon, Dreamy), built from 9 board
  shapes (rectangle, diamond, circle, heart, cross, flower, hourglass, ring, butterfly) with up to 6 layers and 18
  kinds of picture. Every 10th level is HARD (more tiles, one more layer, double coins). Boards are mirrored.
- **Always solvable:** on the empty board a legal play is acted out (two free tiles leave at a time until the board
  is empty) and each pair of that play gets one picture. That play is stored as `level.order`, and the test below
  replays it. Boards are also picked so they open with 3–10 matches to see.
- **Daily puzzle:** a new board every day, the same for every player, with bonus coins and a solved counter.
- **Boosters:** Hint (lights up a pair the solver says keeps the board solvable), Shuffle (re-deals the tiles left
  into a fresh board that can still be cleared) and Undo (puts the last pair back).
- **No matches left?** A sheet offers a shuffle (booster, rewarded ad or coins), undo or restart.
- **Look and feel:** chunky tiles with bevelled sides, layer offsets and soft shadows; picked tiles lift and glow;
  pairs glide together and burst into petals and sparkles; LOVELY! / SWEET! / BLOOMING! combos; drifting petals
  behind the board; a petal shower on a win. A "matches" counter turns red when only one is left.
- **Stars by time** (★★★ within `parSeconds` per tile), a tiles-left bar and a clock.
- **6 tile styles** in the shop (Ivory, Blush, Matcha, Lavender, Jade, Night), a 7-day daily gift, double coins
  on a win and an interstitial every 3 wins (`js/ads.js` uses the `GameAdsBridge` contract).
- **Sound (js/audio.js):** porcelain clicks, wind-chime matches that rise with combos, hint sparkle, shuffle swish
  and a calm pentatonic bell-and-pad loop, with separate sound and music toggles.

## Level test
`node tools/test-levels.js` checks all 120 levels (and today's daily board) in Node: the stored play clears every
board, every picture appears an even number of times and the solver agrees each board is solvable. It also
reports how often a random player clears a board with no help (about 70% of levels 1–10, 50% of 11–30, 40% of
31–90 and 25% of 91–120). `node tools/test-levels.js 1 12 --draw` prints the board shapes.

```js
const L = Rules.level(n), st = Rules.newState(L);
for (const [a, b] of L.order) Rules.match(st, a, b);   // the last one returns { won: true }
```

## Reskin
- **Name, logo and UI colours:** `title`, `titleLines` (one entry per logo line) and `theme` (the CSS variables
  from `css/style.css`) in `js/config.js`. `js/skin.js` applies them when the game starts.
- **Pictures:** `sets` in `js/config.js`. Any emoji (or single characters) work; give each set 18 and its own
  background colours. Tile looks are `tileStyles`.
- `js/config.js` also holds the level count, seed and difficulty curve (tiles, layers, kinds), the daily puzzle
  size and bonus, booster prices, coins, par time, the daily gift, ads and the storage prefix (`mb_`).

## Testing hooks
`Rules.level(n)` (with `order`, the stored solution), `Rules.daily("YYYY-MM-DD")`, `Rules.newState(level)`,
`Rules.match(state, a, b)`, `Rules.moves(state)`, `Rules.isFree(state, id)`, `Rules.hint(state)`,
`Rules.shuffle(state)`, `Rules.undo(state)`, `Rules.solve(state)`; in the page: `Game.start(n)`,
`Game.startDaily(key)`, `Game.tap(id)`, `Game.pair(a, b)`, `Game.hint()`, `Game.shuffle()`, `Game.undo()`,
`Game.step(dt, n)`, `Game.busy()`, `Game.tileXY(id)`, `Game.state`, `Game.moves`, `UI.levels()`,
`UI.dailySheet()`, `UI.shop(tab)`, `UI.gift()` and `UI.state` (the save).
