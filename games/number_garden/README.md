# Number Garden: count, plant and grow

A counting game for ages 3 to 5, set in a little garden. The voice counts along with every tap, nothing needs
reading (🔊 repeats the question), and nothing can be failed. It plays fully offline. The garden, flowers, bees,
apples, ladybugs, butterflies and sounds are all made in code; the voice is the device's own.

## How it plays
Each game is 6 questions, mixing three kinds:
- **Count:** flowers, bees, apples, ladybugs or butterflies are in the garden. Your child taps each one to count
  it: it lights up with its number, and the voice says "one, two, three…". Then they tap how many from three big
  number buttons.
  - A wrong number leads to **counting together**: every thing lights up in turn as the voice counts, then your
    child tries again.
  - Numbers up to 20 are set out in rows of five, like a ten frame.
- **Plant:** "Plant seven seeds!" Your child taps the soil to plant a seed; tap it again to take it out. Then they
  tap ✓, and when it's right every seed blooms into a flower.
  - Too many or too few, and the voice says how many were planted ("That's eight. Too many!").
- **Match:** a number stands on a garden sign. Your child taps the group that has that many. On a phone the groups
  are big rows; on a wide screen they sit side by side.

Stars count oopses. Coins buy gardens: daisies, tulips, sunflowers, poppies, roses and moon lilies.

**Modes:**
- **Daily Garden:** a game by weekday, the same for everyone, with a calendar, a streak and a monthly trophy.
- **Journey:** 40 levels: count, plant and match to 5, then to 10, then count to 20, then all together.
- **Practice:** eight topics.

There's also a Progress page (with a count of everything counted), a 7-day gift and Settings (sound, voice, music
and the voice picker).

## For children's apps
- **Ads are off** (`ads.enabled: false`), and every ad button is hidden while they are off. See Google Play's
  Families Policy before turning them on.
- The game collects no data. Saves stay in localStorage under `ng_`.

## Files
- `js/numbers.js`: the levels and question making.
- `js/game.js`: the garden, the things to count, the soil to plant in, the number sign and match groups, and
  counting together. It shares its flower, bee and garden drawing with Spelling Bee Garden.
- `js/phrases.js`: everything the voice says. `node tools/voice-lines.js` lists the 815 lines, if you want to record
  clips (optional).
- `node tools/test-numbers.js` checks:
  - 3,640 games (21,840 questions) are fair: numbers stay in the level's range, the answer is among three distinct
    choices one to three away, every plant number fits the soil, and no number appears twice in a row;
  - the Daily Garden is the same for everyone.

  All pass.

## Reskin and translate
- **Numbers:** `numberWords` holds the number words.
- **Things to count:** `things` holds each one's names.
- **Levels:** `practice` and `journey.bands` take `modes` (count / plant / match), `min` and `max`, `choices` and
  `rows`.
- **Gardens:** `themes`.

## Testing hooks
In the page: `UI.playDaily("2026-12-10")`, `UI.playJourney(n)`, `UI.playPractice("p10")`, `Game.tapThing(i)`,
`Game.tapPlot(i)`, `Game.checkPlant()`, `Game.answerRight()`, `Game.answerWrong()`, `Game.state`.
