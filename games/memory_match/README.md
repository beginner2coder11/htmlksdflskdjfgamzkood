# Memory Match Animals: find the animal pairs

A memory game for ages 3 to 7. Flip two cards; if they show the same animal, they stay up and the voice says the
animal's sound ("A match! Cow! Moo!"). There are 26 friendly animals from the farm, the wild and the water. Later
boards pair each animal with its written name, for early readers. Pictures, cards and sounds are all made in code
and the voice is the device's own. No image or sound files, and it plays fully offline.

## How it plays
- **Flipping:** tap a card and it flips with a real 3D turn while the voice names the animal. Tap a second card:
  - **The same animal** makes a pair, which bounces, sparkles, gets a green border and stays up. Tapping a found
    pair says its sound again.
  - **Different animals** turn back after 1.3 s, or straight away when a third card is tapped, so quick players
    never wait.
- **Peek:** easy boards show every card for 2–3 seconds first ("Look carefully!").
- **Picture + word boards:** one card of each pair is the animal's name. The voice reads it when it's flipped, so
  pre-readers can still play.
- **Stars** count misses: 3 for no more misses than there are pairs, 2 for up to twice that, and 1 for finishing.
  Coins buy card backs: paw prints, leaves, stars, hearts, rainbow and space.
- **Modes:**
  - **Daily Match:** a board by weekday, the same for everyone, with a calendar, a streak and a monthly trophy.
  - **Journey:** 40 boards, from 2 pairs to 12 pairs (24 cards), including two picture + word bands.
  - **Practice:** 11 boards, including farm, wild and water animals only.
- **Also:** Progress shows each kind of board and which of the 26 animals your child has met. There's a 7-day gift,
  and Settings for sound, voice, music and the voice picker.

## For children's apps
- **Ads are off** (`ads.enabled: false`), and every ad button is hidden while they are off. See Google Play's
  Families Policy before turning them on.
- The game collects no data. Saves stay in localStorage under `mm_`.

## Files
- `js/match.js`: the levels, the deal, and the grid that makes the cards as big as the screen allows.
- `js/game.js`: the cards (real buttons with a CSS 3D flip), the matching, the peek, and the meadow and confetti.
- `js/pictures.js`: 82 pictures drawn in code, including 12 new animals (cow, sheep, owl, bear, bunny, mouse,
  penguin, turtle, elephant, monkey, bee, whale). Open `tools/pictures.html` to see them all.
- `js/phrases.js`: everything the voice says. `node tools/voice-lines.js` lists the 88 lines, if you want to record
  clips (optional).
- `node tools/test-match.js` checks:
  - every animal has a picture and a sound;
  - 3,740 dealt boards are fair: each animal appears exactly twice, word cards appear only on word boards, and group
    boards use only their group;
  - every board size fits a phone and a desktop;
  - the Daily Match is the same for everyone.

  All pass.

## Reskin and translate
- **Animals:** `animals` holds each one's picture id, name and sound. To add one, draw a picture with the same id.
- **Boards:** `practice` and `journey.bands` take `pairs`, `peek` (seconds), `words` and `group`.
- **Card backs:** `themes` holds each back's colour or gradient and its emoji mark.

## Testing hooks
In the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playPractice("w6")`, `Game.flip(i)`,
`Game.solveOne()`, `Game.missOne()`, `Game.state`.
