# Five Letters: guess the hidden word

A five-letter word-guessing game. Type any real word and press ENTER: each tile turns green (right letter, right
spot), gold (in the word, wrong spot) or grey (not in the word). Use what you learn to find the hidden word in
as few guesses as you can. Every day brings a new Daily Word (the same one for every player, made from the
date) with a monthly calendar, a streak and a trophy for each month you complete. There is also a 150-level
Journey and endless games in three sizes. No build step, no dependencies, no image or sound files, and it plays
fully offline.

## Controls
Tap the on-screen keyboard, or type on a real keyboard (letters, Backspace, Enter). Esc pauses.

## Features
- **1,252 answers (js/answers.js):** everyday words, each with a short meaning shown after the game
  ("TIDAL: Like ocean waves").
- **About 16,700 accepted guesses (js/dict.js):** the answers plus a large word list, including plurals and
  past tenses. A guess that isn't a word shakes the row ("Not in the word list").
- **Three sizes:** Easy (7 guesses), Medium (6) and Hard (6, strict: letters you've found must be used again,
  e.g. "The 1st letter must be C").
- **Letter** 💡 shows one letter in its spot (three free per word, then a rewarded ad); **Remove** ✂️ takes 3
  letters that aren't in the word off the keyboard for a rewarded ad.
- **Out of guesses:** one more guess for a rewarded ad, or show the word and its meaning.
- **Stars:** 3 = solved in 1–3 guesses, 2 = 4–5, 1 = more; a hint or an extra guess costs a star.
- **Daily Word:** size by weekday (Hard at the weekend, Easy on Monday and Thursday). The answers come in a
  fixed shuffled order, so no Daily word repeats for over three years. Calendar of the last 12 months (play any
  missed day), streak and best streak, a trophy + coins for each fully solved month.
- **Journey:** 150 levels (Easy → Medium → Hard), each its own word, with stars. New games skip words you've
  had recently.
- **Stats** per size with a guess chart, 6 tile themes in the shop (2 dark), a 7-day daily gift, double coins
  for an ad and an interstitial every few wins (`js/ads.js` uses the `GameAdsBridge` contract). The game in
  progress is saved and can be continued.
- **Sound (js/audio.js):** key taps, a note as each tile turns (brighter for right letters), a buzz for a guess
  that isn't allowed, a rising run on a win and a calm pad loop.

## Word check
`node tools/test-puzzles.js` checks that every answer is 5 letters, has a meaning, appears once and is
accepted as a guess; that scoring is right for tricky repeated letters (EERIE against THERE, ALLEY against
LEVEL…); that the strict rule works; that common forms like HOPED, ASKED and BOXES are accepted; that no Daily
word repeats within 3 years; and that the 150 Journey words are all different. All checks pass.

## Reskin
- **Name, logo and UI colours:** `title`, `titleLines` and `theme` in `js/config.js`; `js/skin.js` applies them.
- `js/config.js` also holds the sizes (guesses, strict rule, coins), the Daily size by weekday and its bonus,
  the month trophy, the Journey length / bands / seed, free hints, how many letters Remove takes away, tile
  themes (tile, edge, text, right / near / miss colours, keys), the daily gift, ads and the storage prefix
  (`fl_`).
- **Answers:** edit `js/answers.js` (`WORD|meaning`, one per line), then run `node tools/test-puzzles.js`.
  Extra accepted guesses are in `js/dict.js`, packed five letters each.

## Testing hooks
`Five.score("CRANE", "TRACE")`, `Five.daily("2026-12-09")`, `Five.journey(n)`, `Five.valid(word)`; in the
page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playClassic("hard")`, `Game.type("A")`,
`Game.submit()`, `Game.hint()`, `Game.removeLetters()`, `Game.state`, `UI.calendar()`, `UI.journey()`,
`UI.shop()`, `UI.stats()`.
