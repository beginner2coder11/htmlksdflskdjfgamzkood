# Flag Field: pure logic, no guessing, ever

A mine-sweeping logic puzzle. Tap a square to dig it; a number tells you how many mines touch it. Flag the mines
and clear every safe square. **Every board can be solved by logic alone:** a solver checks each board before you see
it, so you never have to guess. Everything is drawn in code (no image files), and it plays offline.

## How it plays
- **Dig:** tap a square. A 0 opens everything around it.
- **Flag:** hold a square, right-click, or switch the ⛏️ tool to 🚩.
- **Clear around a number:** tap a number whose mines are all flagged to dig every other square around it.
- **Mines:** hitting a mine shows a BOOM! sheet. ↩️ Undo takes it back (it counts against the stars).
- **Hints:** 💡 rings a square that is sure to be safe, or a flag that is wrong. You get 3 per board, and more for a
  rewarded ad.
- **Stars:** 3 for no mines hit and no hints; 2 for at most 1 mine and 2 hints; otherwise 1.

**Modes:**
- **Daily Field:** the same board for everyone, with a calendar, a streak and a monthly trophy.
- **Journey:** 150 levels: Easy, then Medium from level 41, then Hard from level 111.
- **New Game:** endless boards in 3 sizes:

  | Size | Board | Mines |
  |---|---|---|
  | Easy | 8×10 | 10 |
  | Medium | 10×14 | 24 |
  | Hard | 12×18 | 45 |

There's also a themes shop (Meadow, Ocean, Desert, Snow, Candy, Night), Stats, a 7-day gift, and Settings for sound
and music. Games are saved and can be continued.

## Files
- `js/field.js`: board making and the logic solver.
  - The solver uses the single-number rules, the subset rule between two numbers, and the mine count.
  - The same solver gives hints.
- `js/game.js`: the field, drawing, input, undo, hints and saving.
- `js/ui.js`: menus and sheets. `js/config.js` holds sizes, the Journey, themes, coins, gifts and ads.
- `node tools/test-boards.js` checks 1,450 boards: all 150 Journey levels, 400 Daily boards and 300 new boards of
  each size. Each has the right size and mine count, starts on a safe opening, and the hint solver clears it square
  by square without touching a mine. All pass, at about 0.3 ms per board.

## Ads
`ads.enabled: true` with `interstitialEvery: 3`. Rewarded ads give extra hints and double coins. In the browser they
are simulated; the APK uses real AdMob.

## Testing hooks
In the page: `UI.playDaily("2026-12-10")`, `UI.playJourney(n)`, `UI.playClassic("hard")`, `Game.tap(i, flag)`,
`Game.solveStep()`, `Game.hint()`, `Game.undo()`, `Game.board`, `Game.state`.
