# Shape & Color Sorter: drag, drop and learn

A first shapes-and-colours game for ages 2 to 5. Friendly shapes with faces wait in a tray; the child drags each
one where it belongs: into the hole it fits, into the basket of its colour or shape, or into the big, middle or
small box. The voice names every shape and colour. No reading is needed and nothing can be failed. Everything is
drawn and made in code (no image or sound files), the voice is the device's own, and it plays fully offline.

## How it plays
- **Four kinds of round:**
  - **Holes:** a wooden board with shape-shaped holes.
  - **Colours:** coloured baskets.
  - **Shapes:** baskets labelled with a shape.
  - **Sizes:** big, middle and small boxes.
- **A game is 3 short rounds** (`rounds`), with dots at the bottom for progress.
- **Picking a piece up** says the word that matters for the round: "star", "red" or "big". Tapping a piece wiggles it and
  says it in full ("a red star").
- **Right spot:** the piece snaps or plops in with sparkles and praise ("Great job! Red!").
- **Wrong spot:** the piece slides back with a hint ("This one is red. Find the red basket!"). Dropping it in an
  empty spot just sends it home, without counting as an oops.
- **Help:** after 9 quiet seconds a piece wiggles and its target glows. A piece that has missed twice makes its target glow while
  it's being dragged.
- **Look-alike shapes** (circle and oval, square and rectangle or diamond, pentagon and hexagon) never appear in
  the same round.
- **Stars:** 3 for at most 1 oops, 2 for up to 4, 1 for finishing. Coins buy rooms to play in: playroom, garden,
  beach, snow, candy and space.
- **Modes:**
  - **Daily Play:** 3 rounds picked by weekday, the same for everyone, with a calendar, a streak and a monthly
    trophy.
  - **Journey:** 40 levels in 10 bands, from 2 holes to sorting 8 colours.
  - **Practice:** 10 games.
- **Also:** progress per kind of round, a 7-day gift, and Settings for sound, voice, music and the voice picker.

## For children's apps
- **Ads are off** (`ads.enabled: false`), and every ad button is hidden while they are off. See Google Play's
  Families Policy before turning them on.
- The game collects no data. Saves stay in localStorage under `ss_`.

## Files
- `js/sorter.js`: the 12 shapes (drawn as paths), rounds, and the Daily, Journey and Practice levels.
- `js/game.js`: the board, the drag and drop, the help, and the drawing (pieces with faces, the wooden board,
  baskets, boxes, rooms).
- `js/phrases.js`: everything the voice says. `node tools/voice-lines.js` lists all 293 lines, if you want to
  record clips (optional, see `voiceClips`).
- `node tools/test-sorter.js` builds 36,180 rounds across every level and checks each one:
  - every piece has exactly one right target, and every target is used;
  - holes get one piece each;
  - no look-alike shapes share a round;
  - the Daily Play is the same for everyone.

  All pass.

## Reskin and translate
- **Language:** shape, colour and size words are in `shapeNames`, `colorNames` and `sizeNames`; the sentences are
  in `js/phrases.js`.
- **Colours:** in `colors`.
- **Rounds:** `practice` and `journey.bands` take `type`, `targets`, `pieces`, and `shapes` or `colors` (how many of
  `shapeOrder` or `colorOrder` can appear).
- **Rooms:** in `themes`.

## Testing hooks
In the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playPractice("color3")`, `Game.solveOne()`,
`Game.dropWrong()`, `Game.points()` (where every piece and target is, for driving real pointer events),
`Game.state`.
