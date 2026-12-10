# Super Over Cricket: one over, one target, time your shots

An arcade cricket batting game. You have one over (6 balls) and 2 wickets to chase a target. Tap just as the
ball reaches the bat: perfect timing hits hardest, early sends it to the leg side (left), late to the off side
(right). Switch between **Ground** (safe: fours, twos, singles) and **Loft** (sixes, but a fielder can catch
it). Miss a straight ball and you're bowled; an edge can be caught behind. A camera behind the batter shows the
ball coming at you, then flies up over the whole ground when you hit it. Every day brings a new Daily Chase
(the same balls for every player, made from the date) with a monthly calendar, a streak and a trophy for each
month you complete. There is also a 150-level Journey and endless matches in three sizes. Everything (ground,
players, crowd, sounds) is drawn or made in code, with no build step, no dependencies and no image or sound
files. It plays fully offline.

## Controls
Tap or click anywhere on the ground (or press Space / Enter) to swing. L switches Ground / Loft. Esc pauses.

## Features
- **Three sizes:**
  - Easy: gentle pace, targets 9 to 14, a ring that closes on the bat and a marker where the ball will bounce.
  - Medium: quick, targets 13 to 19, yorkers, bouncers and slower balls, and a bounce marker early on.
  - Hard: express pace, targets 15 to 21, tighter timing, sharper fielders, no guides.
- **Bowlers:** pace, swing or spin, each with its own movement. Each chase has a field plan (balanced, attacking
  or death-overs) where fielders run to stop the ball or get under a high one.
- **Slow-mo:** one free per chase (more for a rewarded ad) slows a ball down.
- **Free hit:** after a loss, one extra ball you can't be out on (rewarded ad, once per chase).
- **Stars:** 3 = won without losing a wicket and with a ball to spare; 2 = won; 1 = won with the free hit.
  Each ball to spare adds 5 coins.
- **Daily Chase:** size by weekday (Hard at the weekend). Calendar of the last 12 months (play any missed
  day), streak and best streak, a trophy + coins for each fully won month.
- **Journey:** 150 levels (Easy → Medium → Hard) whose targets climb through each band.
- **Also:** stats per size (wins, win %, best score, total sixes and fours), 6 kits in the shop (team shirts,
  grass and stands, including a floodlit night match), a 7-day daily gift, double coins for an ad and an
  interstitial every few wins (`js/ads.js` uses the `GameAdsBridge` contract). A match in progress is saved and
  can be continued.
- **Sound (js/audio.js):** a swing whoosh, a bat knock (a bigger crack on a perfect hit), the bounce, the stumps
  rattling, crowd roars for fours and sixes, a groan for a wicket and an upbeat loop.

## Balance check
`node tools/test-balance.js` plays 3,000 chases per size with a computer batter at four timing skills and
prints win rates (for example, Medium: about 88% for a sharp batter, about 22% for a sloppy one). It also checks
every Journey level and two years of Dailies, and that ball paths are always valid. Run it again after
changing anything in `sizes`.

## Reskin
- **Name, logo and UI colours:** `title`, `titleLines` and `theme` in `js/config.js`; `js/skin.js` applies them.
- `js/config.js` also holds the sizes (ball speed, timing windows, targets, delivery mix, fielding, guides),
  balls and wickets, the Daily size by weekday and its bonus, the month trophy, the Journey length / bands,
  free slow-mo balls, kits (shirt, grass, stand and sky colours), the daily gift, ads and the storage prefix
  (`soc_`).
- `js/cricket.js` holds the match logic (deliveries, shots, fields); `js/game.js` draws it.

## Testing hooks
`Cricket.chase(size, seed)`, `Cricket.daily("2026-12-09")`, `Cricket.journey(n)`, `Cricket.bowl(...)`,
`Cricket.play(...)`; in the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playClassic("hard")`,
`Game.swing()`, `Game.toggleLoft()`, `Game.useSlow()`, `Game.advance(seconds)` (steps the game while paused),
`Game.state`, `Game.match`, `Game.ball`, `UI.calendar()`, `UI.journey()`, `UI.shop()`, `UI.stats()`.
