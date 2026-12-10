# Pocket Pool: clear the table in as few shots as you can

A pool puzzle game. Pot every ball before your shots run out. Drag on the table to aim, pull the power bar and
let go to shoot. Balls roll, click, bank off cushions and drop into pockets under real physics. Every table has
already been cleared by the computer under the same physics, and its shot count is the table's **par**, so every
table can be done. Every day brings a new Daily table (the same for every player) with a monthly calendar, a
streak and a trophy for each month you complete. There is also a 150-level Journey and endless tables in three
sizes. Everything (table, balls, cue, sounds) is drawn or made in code, with no build step, no dependencies and
no image or sound files. It plays fully offline.

## Controls
- **Aim:** drag anywhere on the table and the cue points the ball toward your finger. ↺ ↻ fine-tune it (hold
  them to turn faster).
- **Shoot:** press the power bar, drag right, and let go. Drag back to the start before letting go to cancel.
- **Keyboard:** ← → aim (Shift for bigger steps), hold Space or Enter to build up power, release to shoot.
  Esc pauses.
- The table stands upright on tall screens and lies flat on wide ones.

## Rules and features
- **Three sizes:**
  - Easy: 5 balls, par + 4 shots. Aim guide shows the ghost ball and where both balls go.
  - Medium: 7 balls, par + 3 shots. Aim line and ghost ball.
  - Hard: 9 balls, par + 3 shots, 9-ball rule (you must hit the lowest number first). Aim line only.
- Potting the cue ball (a scratch) costs an extra shot, and it comes back on the head spot. On Hard, hitting the
  wrong ball first is a foul and costs an extra shot.
- **Hint** (three free per table, then a rewarded ad) asks the computer for its best shot. It sets your aim and
  puts a white mark on the power bar.
- **Undo** (one free per table, then an ad) takes a shot back.
- **Out of shots:** +2 shots for an ad (once per table), try again, or go home.
- **Stars:** 3 = at par or better with no hints, 2 = at par, or within half the spare shots, 1 = cleared.
  Each spare shot adds 5 coins.
- **Daily table:** size by weekday (Hard at the weekend). Calendar of the last 12 months (play any missed day),
  streak and best streak, a trophy + coins for each fully cleared month.
- **Journey:** 150 levels (Easy → Medium → Hard). New tables skip layouts you've played recently.
- **Also:** stats per size (cleared, at par, fewest shots, balls potted), 6 tables in the shop (cloth, rails and
  room, including a Neon table), a 7-day daily gift, double coins for an ad and an interstitial every few wins
  (`js/ads.js` uses the `GameAdsBridge` contract). A table in progress is saved and can be continued.
- **Sound (js/audio.js):** the cue's tock (louder for harder shots), ball clicks by how hard they meet,
  cushion thuds, a ball dropping and rolling down the pocket, a foul buzz and a lounge loop.

## Layouts
- `js/racks.js` holds 300 layouts per size, each cleared by the computer player in `js/pool.js` (ghost-ball
  aiming, each shot tried for real), with its par.
- `node tools/test-racks.js` checks the counts, no repeats, balls inside the table and not overlapping. It
  re-solves a sample within par + spare shots and checks that shots pot, scratches are caught and simulating
  never changes its input. All pass.
- `node tools/find-racks.js` rebuilds `js/racks.js` (about 2 minutes). Run it again after changing the
  physics in `js/pool.js` or a size's ball count.

## Reskin
- **Name, logo and UI colours:** `title`, `titleLines` and `theme` in `js/config.js`; `js/skin.js` applies them.
- `js/config.js` also holds the sizes (balls, spare shots, 9-ball rule, guides, coins), the Daily size by
  weekday and its bonus, the month trophy, the Journey length / bands, free hints and undos, the extra-shots
  ad, tables (cloth, rail, trim and room colours), the daily gift, ads and the storage prefix (`pp_`).

## Testing hooks
`Pool.unpack(RACKS.easy[0][1])`, `Pool.simulate(state, angle, power)`, `Pool.best(state, rules)`,
`Pool.solve(state, rules)`; in the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`,
`UI.playClassic("hard")`, `Game.hint()`, `Game.shoot(power)`, `Game.settle()` (plays the shot out at once),
`Game.undo()`, `Game.state`, `Game.phase`, `UI.calendar()`, `UI.journey()`, `UI.shop()`, `UI.stats()`.
