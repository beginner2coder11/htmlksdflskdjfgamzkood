# Word Search Garden: find the words, grow a garden

A cozy word search. Drag across a hidden word (or tap its first and last letter) to circle it; every word you
find plants a flower in the garden under the board, and the whole garden blooms when the puzzle is done.
Every day brings a new Daily Puzzle (the same one for every player, made from the date) with a monthly
calendar, a streak and a trophy for each month you complete. There is also a 150-level Journey and endless
games in three sizes. Everything (puzzles, board, garden, sound) is made in code, with no build step, no
dependencies and no image or sound files. It plays fully offline.

## Controls
Drag from the first letter to the last (the line snaps to rows, columns and diagonals), or tap the first letter
and then the last. A word can be picked from either end. Esc pauses.

## Features
- **36 themed word packs (js/words.js):** Flowers, In the Garden, Fruits, Birds, Ocean, Weather, Sweet Treats,
  Space, Fairy Tale, Picnic and more, about 28 words each. Each puzzle uses one pack, shown above the word list.
- **A puzzle maker (js/search.js):** words go in longest first, often crossing and sharing letters; the rest
  of the grid is filled with look-alike letters. Every word appears exactly once (in any direction), no word
  hides inside another, and a seed always makes the same puzzle.
- **Three sizes:** Seedling 8×8 (7 words, across and down), Blossom 10×10 (10 words, + diagonals), Grove 12×12
  (13 words, + backwards).
- **The garden:** one flower per word, in that word's colour (tulips, daisies, sunflowers); they sway, and
  butterflies come out when the garden is full.
- **Hint** rings the first letter of a word (three free per puzzle, then a rewarded ad); **Find a word**
  circles a whole word for a rewarded ad.
- **Daily Puzzle:** size by weekday (12×12 at the weekend, 8×8 on Monday and Thursday), and the pack changes
  every day in a fixed order, so the same pack never comes back on the next day. Calendar of the last 12 months
  (play any missed day), streak and best streak, a trophy + coins for each fully solved month.
- **Journey:** 150 levels (8×8 → 10×10 → 12×12) with stars (3 = no hints).
- **Stats** per size and words found, 6 board themes in the shop (2 dark), a 7-day daily gift, double coins for
  an ad and an interstitial every few wins (`js/ads.js` uses the `GameAdsBridge` contract). The game in
  progress is saved and can be continued.
- **Sound (js/audio.js):** ticks that climb as your line grows, a sparkle for each word (higher every time), a
  pop as its flower grows, a soft thud for a miss and a calm pad loop.

## Puzzle check
`node tools/test-puzzles.js` builds all 150 Journey levels, two years of Dailies and 300 random games per size
(1,780 puzzles) and checks every one: each word is in the grid exactly once and where the puzzle says, runs in
a direction its size allows, doesn't hide inside another word, and the word count is right. They all pass; the
slowest takes about 25 ms.

## Reskin
- **Name, logo and UI colours:** `title`, `titleLines` and `theme` in `js/config.js`; `js/skin.js` applies them.
- `js/config.js` also holds the sizes (grid size, word count, directions, coins), the Daily size by weekday and
  its bonus, the month trophy, the Journey length / bands / seed, free hints, board themes (board, letters,
  frame, garden soil and grass), the daily gift, ads and the storage prefix (`wsg_`).
- **Word packs:** edit `js/words.js` (a name, an emoji and words of 3–12 letters), then run
  `node tools/test-puzzles.js`. A pack needs at least 13 usable words for the 12×12 size.

## Testing hooks
`Search.make("medium", seed)`, `Search.daily("2026-12-09")`, `Search.journey(n)`; in the page:
`UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playClassic("hard")`, `Game.submit(cells)`,
`Game.hint()`, `Game.revealWord()`, `Game.state`, `Game.puzzle`, `Game.cellXY(i)`, `UI.calendar()`,
`UI.journey()`, `UI.shop()`, `UI.stats()`.
