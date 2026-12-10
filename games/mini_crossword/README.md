# Mini Crossword Daily: small crosswords with a Daily puzzle

Quick 4×4, 5×5 and 6×6 crosswords with short, friendly clues. Every day brings a new Daily Crossword (the same
puzzle for every player, made from the date) with a monthly calendar, a streak and a trophy for each month you
complete. There is also a 150-level Journey and endless games in three sizes. Everything (puzzles, board, sound)
is made in code, with no build step, no dependencies and no image or sound files. It plays fully offline.

## Controls
Tap a square, then type on the on-screen keyboard (or a real one). Tap the selected square again, or press Space,
to switch between Across and Down. The clue bar arrows (or Tab / Shift+Tab, Enter) jump between clues; arrow keys
move; Backspace erases. Esc pauses.

## Features
- **A crossword maker (js/cross.js):** fills symmetric grid shapes from a 2,300-word list (js/words.js, one
  `WORD|clue` per line) with a backtracking search. Every square is in both an Across and a Down word, every answer
  is a real word with a clue, and no word repeats in a grid. A seed always makes the same puzzle, and a Daily never
  repeats a grid used in the 30 days before it.
- **Check** the current word (or the whole puzzle from the pause menu); wrong letters turn red. An option shows
  wrong letters straight away.
- **Letter hint:** three free per puzzle, one more for each rewarded ad. **Word reveal** for a rewarded ad.
- **Clue list** with every Across and Down clue; finished ones fade out.
- **Juicy board:** letters pop in, a wave of light runs along every word you get right, a rainbow cascade when you
  win, and revealed squares get a small corner mark.
- **Daily Crossword:** size by weekday (6×6 at the weekend, 4×4 on Wednesday, 5×5 otherwise), calendar of the last
  12 months (play any missed day), streak and best streak, a trophy + coins for each fully solved month.
- **Journey:** 150 levels (4×4 → 5×5 → 6×6) with stars (3 = nothing revealed).
- **Stats** per size, 6 board themes in the shop (2 dark), a 7-day daily gift, double coins for an ad and an
  interstitial every few wins (`js/ads.js` uses the `GameAdsBridge` contract). The game in progress is saved
  and can be continued.
- **Sound (js/audio.js):** soft key taps, a tick when you switch direction, a gentle buzz for a wrong letter, a
  sparkling run for each right word and a calm pad loop.

## Puzzle check
`node tools/test-puzzles.js` builds all 150 Journey levels and two years of Dailies (880 puzzles) and checks every
one: all squares crossed, all answers in the word list with a clue, no repeated words, numbering in order, and no
Daily the same as one in the 30 days before it. They all pass; the slowest takes about 0.25 s (most take a few
ms). `node tools/find-shapes.js 5` lists the grid shapes of a size that fill reliably with good variety.

## Reskin
- **Name, logo and UI colours:** `title`, `titleLines` and `theme` in `js/config.js`; `js/skin.js` applies them.
- `js/config.js` also holds the sizes (grid size, coins), the Daily size by weekday and its bonus, the month
  trophy, the Journey length / bands / seed, free hints, board themes (every colour on the board), the daily
  gift, ads and the storage prefix (`mc_`).
- **Words and clues:** edit `js/words.js` (3–5 letters, one `WORD|clue` per line), then run
  `node tools/test-puzzles.js`.

## Testing hooks
`Cross.make(n, seed)`, `Cross.daily("2026-12-09")`; in the page: `UI.playDaily("2026-12-09")`,
`UI.playJourney(n)`, `UI.playClassic("big")`, `Game.select(i)`, `Game.type("A")`, `Game.hint()`, `Game.check()`,
`Game.state`, `Game.puzzle`, `UI.calendar()`, `UI.journey()`, `UI.shop()`, `UI.stats()`.
