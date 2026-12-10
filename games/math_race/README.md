# Math Race: answer fast, drive faster

A maths racing game for children (about ages 5 to 10). Race your vehicle against two rival cars: every right
answer zooms you forward, and three in a row fires a turbo boost. Topics are adding, taking away, missing
numbers, times tables and dividing. Every race ends at the finish line, so nobody gets stuck. Track, vehicles
and sounds are all made in code, and the device's voice reads questions aloud in the early races. No build step,
no dependencies, no image or sound files, and it plays fully offline.

## How it plays
- **The track:** three lanes. You're in the near lane, and the rivals Zoom and Dash are above you. A
  3-2-1-GO countdown starts each race. A race is 10 right answers (`raceLength`), shown as yellow dots along
  your lane.
- **Answering:** tap one of 3 or 4 big answer buttons, or type on a number pad for bigger numbers (it checks by
  itself once enough digits are typed). The keyboard works too: 1–4 picks a button; digits, Backspace and
  Enter work on the pad.
- **Right answers** move you one step with a rising ding. Every 3 in a row (`turboEvery`) fires a TURBO:
  flames, a whoosh, and an extra half step.
- **Wrong answers** shake the question and grey out that choice, and the engine sputters for a moment. The
  question stays until it's answered.
- **The rivals** drive at a steady pace (the faster one takes `pace` seconds per question, the other is
  `rivalSpread` times slower), with a little wobble so it looks like real driving.
- **Results:** 1st, 2nd or 3rd place with a podium medal.
  - Stars: 3 for winning with at most 2 mistakes, 2 for winning otherwise or for 2nd place, 1 for finishing.
  - Coins depend on the place, and buy vehicles in the Garage: racer, jeep, bus, tractor, rocket and UFO.
- **Modes:**
  - **Daily Race:** a different skill each weekday, the same race for everyone, with a calendar, a streak and a
    monthly trophy.
  - **Journey:** 60 races in 12 bands, from "+ up to 5" to "÷ 2 to 10". The rival gets a little faster within
    each band.
  - **Practice:** 15 races, or any single times table from × 2 to × 12.
- **Also:** Progress per skill (races, wins, % right, best streak), a 7-day gift, and Settings for sound
  effects, voice, reading questions aloud, music and the voice picker (shared with ABC Trace).

## For children's apps
- **Ads are off** (`ads.enabled: false`), and every ad button is hidden while they are off. See Google Play's
  Families Policy before turning them on.
- The game collects no data. Saves stay in localStorage under `mr_`.

## Files
- `js/maths.js`: the questions, believable wrong answers (one or two off, ten off, swapped digits, the
  neighbouring times-table fact; never negative, never outside the race's range), number words for the voice,
  and the Daily / Journey / Practice levels.
- `js/game.js`: the race (track, vehicles, rivals, countdown, turbo) and the answer buttons and pad.
- `js/voice.js`, `js/phrases.js`: the voice (it picks the most natural voice on the device; recorded clips are
  optional).
- `node tools/test-maths.js` checks 34,400 questions across every Journey race, Practice race and times table:
  every answer is right, whole, not negative and in range; answer choices are unique and include the answer; no
  question repeats one of the last few; and the Daily Race is the same for everyone. All pass.

## Reskin
- **Name, logo and UI colours:** `title`, `titleLines` and `theme` in `js/config.js`.
- **Races:** `practice` and `journey.bands` take `op` (add, sub, mix, miss, mul, div), `max` or `tables`, `pace`,
  `n` (3 or 4 choices), `input` ("choices" or "pad") and `read` (read questions aloud).
- **Also in the config:** `raceLength`, `turboEvery`, `rivalSpread`, the Daily Race by weekday, coins, the Garage
  vehicles (shape and colour), the rivals' names and colours, the daily gift, ads and the storage prefix.

## Testing hooks
In the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playPractice("add20")`, `UI.playTable(7)`,
`Game.go()` (skips the countdown), `Game.answerRight()`, `Game.answerWrong()`, `Game.state`, `Game.locked`,
`UI.newGame()`, `UI.journey()`, `UI.shop()`, `UI.stats()`, `UI.calendar()`.
