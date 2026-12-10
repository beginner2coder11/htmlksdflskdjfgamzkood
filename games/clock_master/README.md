# Clock Master: learn to tell the time

A telling-the-time game for ages 5 to 8, on a big friendly clock: a short red hour hand and a long blue minute hand.
Every time is read aloud, nothing can be failed, and it plays fully offline. The clocks, sounds and confetti are all
made in code; the voice is the device's own.

## How it plays
Each game is 8 clocks, mixing three kinds of question:
- **Read the clock:** the clock shows a time and your child picks the words ("quarter to 4"). The wrong answers are
  the mistakes children really make: the hour one off, the hands swapped, quarter past mixed up with quarter to.
- **Set the clock:** the voice asks for a time, sometimes as a moment of the day ("Bedtime is at 8 o'clock. Show 8
  o'clock!"). Your child drags the hands and taps Check. The hands are geared like a real clock, so winding the long
  hand past 12 moves the hour on. On o'clock levels only the hour hand moves.
- **Digital:** a digital clock shows a time ("2:45") and your child finds the clock face that matches.

Mistakes are gentle:
- A wrong answer is greyed out and the voice says which hand to look at, and that hand glows.
- After two misses setting a clock, faint hands show where to go.
- Quarter and five-minute levels shade the "past" and "to" halves of the clock.

Stars count oopses. Coins buy clock faces: Classic, Sunshine, Watermelon, Ocean, Candy and Night sky.

**Modes:**
- **Daily Clock:** a set of clocks by weekday, the same for everyone, with a calendar, a streak and a monthly trophy.
- **Journey:** 40 levels in this order: read o'clock, set o'clock, half past, quarters, digital, five minutes, then
  everything.
- **Practice:** six topics.

There's also a Progress page, a 7-day gift and Settings (sound, voice, music and the voice picker).

## For children's apps
- **Ads are off** (`ads.enabled: false`), and every ad button is hidden while they are off. See Google Play's
  Families Policy before turning them on.
- The game collects no data. Saves stay in localStorage under `cm_`.

## Files
- `js/clock.js`: time words, levels and question making (the believable wrong answers).
- `js/game.js`: the clock face, the draggable geared hands, answer buttons, and mini clocks for digital questions.
- `js/phrases.js`: everything the voice says. `node tools/voice-lines.js` lists all 587 lines (every five-minute
  time), if you want to record clips (optional).
- `node tools/test-clock.js` checks:
  - the time words, like "quarter to 1" at 12:45 and "twenty to 4" at 3:40;
  - 2,840 games (22,720 questions) are fair: the answer is always among the choices, the choices are distinct, and
    they only use the level's minutes;
  - the Daily Clock is the same for everyone.

  All pass.

## Reskin and translate
- **Time words:** `words` in `js/config.js` (`{h}` the hour, `{n}` the next hour, `{m}` the minutes in words).
- **Moments of the day:** `routines`.
- **Levels:** `practice` and `journey.bands` take `steps` (minutes allowed), `modes` (read / set / digital), `show`
  (words / digital / both), `choices` and `halves`.
- **Clock faces:** `themes`.

## Testing hooks
In the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playPractice("qt")`, `Game.answerRight()`,
`Game.answerWrong()`, `Game.handPoint(h, m)`, `Game.state`.
