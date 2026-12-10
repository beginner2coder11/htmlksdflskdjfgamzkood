# Logic Grid: who has what?

Classic logic grid puzzles. Read the clues, mark ✗ and ✓ in the grid, and work out which person goes with which
pet, drink, age and so on. Every puzzle is made in code and proven to be solvable by logic alone, with exactly
one answer and no guessing. Every day brings a new Daily Puzzle (the same one for every player, made from the
date) with a monthly calendar, a streak and a trophy for each month you complete. There is also a 150-level
Journey and endless puzzles in three sizes. No build step, no dependencies, no image or sound files; it plays
fully offline.

## Controls
Tap a cell once for ✗ (no), twice for ✓ (yes), three times to clear it. A ✓ fills the rest of its row and column
in that grid with light ✗s. Tap a header to see what an emoji means. Tap a clue to cross it off. Undo with the
button or Ctrl/Cmd+Z. Esc pauses.

## Features
- **A puzzle maker with a logic solver (js/logic.js):** the hidden answer is random; clues are picked from true
  statements about it, one at a time, until the solver can finish; then every clue that isn't needed is
  dropped. The solver only uses steps a person can follow (a clue rules something out, "only option left",
  "nobody else can"), so one answer, no guessing.
- **Six kinds of clue:** "Ava has a cat", "The tea drinker isn't the painter", "Ben is older than the cat
  owner", "Mia arrived 2 hours after Leo", "The 30-year-old is either Kai or the baker", "Ava, the cyclist and
  the person in red are three different people".
- **Nine everyday categories** (pets, drinks, hobbies, colours, fruit, travel, instruments, flowers, treats)
  shown as emoji in the grid, plus one ordered category in every puzzle (age, arrival time, floor or price).
- **Three sizes:** Easy 3×4 (3 categories, 4 people), Medium 4×4 (the full staircase grid), Hard 3×5 (five
  people, harder clue types and at most one direct "has" clue).
- **Hints that teach:** a hint first removes a wrong mark if there is one; otherwise it makes the next logical
  step, says why ("Clue 2: Hana didn't pay $3.") and highlights that clue. Three free per puzzle, then a
  rewarded ad. **Check** shows wrong marks in red. **Clear** wipes the grid (undo brings it back).
- **Daily Puzzle:** size by weekday (3×5 at the weekend), calendar of the last 12 months (play any missed day),
  streak and best streak, a trophy + coins for each fully solved month.
- **Journey:** 150 levels (Easy → Medium → Hard) with stars (3 = no hints).
- **Stats** per size, 6 board themes in the shop (2 dark), a 7-day daily gift, double coins for an ad and an
  interstitial every few wins (`js/ads.js` uses the `GameAdsBridge` contract). The game in progress is saved
  and can be continued.
- **Sound (js/audio.js):** a pencil tick for ✗, a pluck for ✓, a buzz when a check finds mistakes, a chime for
  hints, a sparkle when solved and a calm pad loop.

## Puzzle check
`node tools/test-puzzles.js` builds all 150 Journey levels, two years of Dailies and 200 random puzzles per size
(1,480 puzzles) and checks every one: the solver finishes with the clues alone, what it finds is the hidden
answer, every clue reads properly, and every clue is needed. They all pass; each takes a few milliseconds to
make. Average clues: Easy ~6, Medium ~8, Hard ~7.

## Reskin
- **Name, logo and UI colours:** `title`, `titleLines` and `theme` in `js/config.js`; `js/skin.js` applies them.
- `js/config.js` also holds the sizes (categories, people, coins, clue mix, direct-clue limit), the Daily size
  by weekday and its bonus, the month trophy, the Journey length / bands / seed, free hints, board themes,
  the daily gift, ads and the storage prefix (`lg_`).
- **Names and categories:** `NAMES`, `PLAIN` and `ORD` at the top of `js/logic.js`. A category needs an emoji
  and a name for each item (at least 5 items) and three phrases: `is` ("has a {x}"), `neg` ("doesn't have a
  {x}") and `np` ("the {x} owner"). Run `node tools/test-puzzles.js` after changes.

## Testing hooks
`Logic.make("hard", seed)`, `Logic.daily("2026-12-09")`, `Logic.journey(n)`, `Logic.solve(puzzle, clues, true)`;
in the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playClassic("medium")`,
`Game.tapCell(rowCat, colCat, i, j)`, `Game.hint()`, `Game.check()`, `Game.undo()`, `Game.state`, `Game.puzzle`,
`Game.cellXY(rowCat, colCat, i, j)`, `UI.calendar()`, `UI.journey()`, `UI.shop()`, `UI.stats()`.
