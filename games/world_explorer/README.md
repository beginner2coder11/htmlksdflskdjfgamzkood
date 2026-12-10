# World Explorer: find the continents and oceans

A geography game for ages 5 to 9 on a friendly world map drawn in code. Every place is read aloud with a short fact,
each place found stamps your passport, and nothing can be failed. It plays fully offline. The animals are emoji, and
the voice is the device's own.

## How it plays
Each game is 8 places, mixing three kinds of question:
- **Find:** "Where is Africa?" Tap it on the map.
- **Name:** a place glows, with a bouncing arrow. Pick its name from the buttons.
- **Animals:** "Where do kangaroos live?" Tap the place, and the animal's sticker stays on the map for the rest of
  the game. There are 16 animals, from lions to emperor penguins to polar bears (Arctic Ocean).

**On a phone** the map is bigger than the screen: drag it sideways to spin the world, which wraps round like a globe.
A first-game hint says so. On a wide screen the whole world fits.

Mistakes are gentle:
- A wrong tap shows the name of the place that was tapped ("That's Asia").
- After two misses, the right place glows with an arrow and the map spins to it.
- Taps just off a continent's coast still count, for little fingers.

Each place found is read with a fact, like "Antarctica is the coldest place on Earth." Stats shows the **passport**:
a stamp for each of the 12 places and each animal met. Coins buy map styles: Bright, Pastel, Treasure map, Jungle,
Candy and Night.

**Modes:**
- **Daily Trip:** a trip by weekday, the same for everyone, with a calendar, a streak and a monthly trophy.
- **Journey:** 40 levels in this order: find continents, name continents, oceans, animal homes, then all together.
- **Practice:** six topics.

## The map
- The outlines in `js/world.js` are simplified by hand for young children, not survey-accurate.
- It has 7 continents: Australia includes New Guinea, North America includes Greenland and the Caribbean, and New
  Zealand is shown but not asked about. It also has 5 oceans.
- Ocean borders follow the usual simple rules: the Arctic north of 66°, the Southern Ocean south of 58°S, and the
  Indian Ocean between Africa and Australia (`Places.ocean` in `js/places.js`).
- Inland seas like the Caspian count as a lake.

## For children's apps
- **Ads are off** (`ads.enabled: false`), and every ad button is hidden while they are off. See Google Play's
  Families Policy before turning them on.
- The game collects no data. Saves stay in localStorage under `we_`.

## Files
- `js/world.js`: the map outlines.
- `js/places.js`: what is at a map point, the levels and question making.
- `js/game.js`: the map board (tapping, spinning, glow, stickers), and the globe for the logo and icon.
- `js/phrases.js`: everything the voice says. `node tools/voice-lines.js` lists the 226 lines, if you want to record
  clips (optional).
- `node tools/test-places.js` checks:
  - the map: no outline crosses itself, continents don't overlap, every place's name spot and every animal's
    sticker sits in the right place, and every place has room to tap;
  - 2,840 games (22,720 questions) are fair, with no place asked twice in a row;
  - the Daily Trip is the same for everyone.

  All pass.

## Reskin and translate
- **Places:** `places` holds each one's names, facts and colours.
- **Animals:** `animals` holds each one's emoji, name, home and sticker spot.
- **Levels:** `practice` and `journey.bands` take `kinds` (continent / ocean), `modes` (find / name / animal) and
  `choices`.
- **Map styles:** `themes`. A `land` colour makes all continents one colour, as on the treasure map.

## Testing hooks
In the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playPractice("an")`, `Game.tapAt(lon, lat)`,
`Game.answerRight()`, `Game.answerWrong()`, `Game.view`, `Game.state`.
