# Spot the Difference: two pictures, find every change

A classic spot-the-difference game. Two pictures look the same, but a few things have changed: tap each
difference in either picture to circle it. Every picture is drawn in code from about 50 kinds of object
across 8 scenes, so there are no image files and the puzzles never run out. Every day brings a new Daily
Puzzle (the same one for every player, made from the date) with a monthly calendar, a streak and a trophy for
each month you complete. There is also a 150-level Journey and endless games in three sizes. No build step,
no dependencies, no image or sound files, and it plays fully offline.

## Controls
Tap a difference in either picture. A wrong tap shows a red ✗ and counts as a miss. Esc pauses.
On a phone the pictures are stacked; on a wide screen they sit side by side.

## Features
- **8 scenes (js/scenes.js):** Garden, Beach, Cozy Room, Under the Sea, Night Town, Outer Space, Farm and
  Snow Day. Each has its own background and its own objects (trees, boats, cats, rockets, cows, snowmen…).
  Objects never overlap, so every change is in plain sight.
- **7 kinds of change:** an object removed or added, recoloured, bigger or smaller, mirrored, moved, or missing
  a detail (the apples on a tree, a chimney, a flag). Each change goes into one of the two pictures at random.
- **Three sizes:** Easy (5 differences, bigger objects, plain changes), Medium (7, adds mirrored / moved /
  detail changes) and Hard (9, busier scenes, smaller objects, mostly subtle changes).
- **Hint** draws a dashed circle round one difference (three free per puzzle, then a rewarded ad); **Find
  one** circles a difference for a rewarded ad.
- **Stars:** 3 = no hints and at most 2 misses, 2 = one hint and at most 6 misses, otherwise 1.
  `missLimit` in the config can end the puzzle after too many misses (off by default; a rewarded ad continues).
- **Daily Puzzle:** size by weekday (Hard at the weekend, Easy on Monday and Thursday), and the scene changes
  every day in a fixed order. Calendar of the last 12 months (play any missed day), streak and best streak, a
  trophy + coins for each fully solved month.
- **Journey:** 150 levels (Easy → Medium → Hard) that go through the scenes in turn, with stars.
- **Stats** per size and differences spotted, 6 frame themes in the shop (2 dark), a 7-day daily gift, double
  coins for an ad and an interstitial every few wins (`js/ads.js` uses the `GameAdsBridge` contract). The
  game in progress is saved and can be continued.
- **Sound (js/audio.js):** a chime for each difference (higher every time), a soft thud for a miss, a chime
  for hints, a sparkling run when you finish and a calm pad loop.

## Puzzle check
`node tools/test-puzzles.js` builds all 150 Journey levels, two years of Dailies and 200 random games per size
(1,480 puzzles) and checks every one: the right number of differences, each one a real change between the two
pictures (and every change has a tap circle), tap circles don't overlap, and no object leaves the picture or
overlaps another. They all pass; the slowest takes about 5 ms.

## Reskin
- **Name, logo and UI colours:** `title`, `titleLines` and `theme` in `js/config.js`; `js/skin.js` applies them.
- `js/config.js` also holds the sizes (differences, object scale, extra objects, smallest object that can
  change, tap circle size, how often each kind of change is used, coins), the Daily size by weekday and its
  bonus, the month trophy, the Journey length / bands / seed, free hints, the miss limit, frame themes
  (background, frame, ring colour), the daily gift, ads and the storage prefix (`sd_`).
- **Objects and scenes:** each object in `js/scenes.js` (`K`) has a size, a colour list, whether it can be
  mirrored, whether it has a removable detail and a small draw function. Each scene (`SCENES`) has a background
  and zones (a height band, how many objects, which kinds). Run `node tools/test-puzzles.js` after a change.

## Testing hooks
`Scenes.make("medium", seed)`, `Scenes.daily("2026-12-09")`, `Scenes.journey(n)`; in the page:
`UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playClassic("hard")`, `Game.tap(x, y, "A")`,
`Game.hint()`, `Game.reveal()`, `Game.state`, `Game.puzzle`, `Game.diffXY(i, "B")`, `UI.calendar()`,
`UI.journey()`, `UI.shop()`, `UI.stats()`.
