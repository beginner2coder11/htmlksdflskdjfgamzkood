# Phonics Word Builder: sound it out, build the word

A phonics game for early readers (ages 4 to 7). A picture appears and the voice says its word; the child builds
it from letter tiles, one sound per box. When it's built, the tiles light up one at a time as the voice blends the
sounds: "c… a… t… cat!" There are 51 picture words. The pictures, tiles and sounds are all made in code, and the
voice is the device's own. No image or sound files, and it plays fully offline.

## How it plays
- **Hearing:** tap the picture card (or its speaker) to hear the word again. Tap a tile to hear its sound, and
  picking a tile up says it too.
- **Building:** drag a tile into a box. A right tile clicks in. A wrong one slides back and the voice says its
  sound ("muh. Try another one!").
- **Help:**
  - After two misses on a box, the box shows a faint copy of the letter it needs, and the voice says its sound.
  - After 10 quiet seconds the voice sounds the word out ("Listen. b… a… g… bag"), the next box glows and its tile
    wiggles.
  - The first two Journey bands always show faint letters to copy.
- **Blending:** when the word is built, the tiles light up in turn with rising notes as each sound is said, then the
  whole word, a bounce and confetti.
- **Colours:** vowels are red and consonants blue. Two-letter sounds (sh, ch, th, ck, ll) are one tile, so "chick" is
  built from ch · i · ck.
- **A game is 5 words** (`wordsPerGame`). Stars: 3 for at most 1 oops, 2 for up to 3, 1 for finishing.
- **Coins** buy desks to play on: desk, chalkboard, garden, under the sea, candy and space.
- **Modes:**
  - **Daily Words:** five words by weekday, the same for everyone, with a calendar, a streak and a monthly trophy.
  - **Journey:** 40 levels: short a, e, i, o, u; mixed words with one and then two spare tiles; blends (frog, drum,
    tent); sh, ch, th, ck; then everything.
  - **Practice:** 10 games.
- **Also:** Progress shows each kind of game and which of the 51 words have been built. There's a 7-day gift, and
  Settings for sound, voice, music and the voice picker.

## About the letter sounds
Speech engines say letter *names* for single letters ("bee", not /b/), so `sounds` in `js/config.js` holds
spellings that come out close to each sound ("buh", "muh", "ih"). Stretched spellings like "mmm" don't work:
voices spell them out ("em em em"). The "uh" on the end is not how a teacher says /m/, so the sounds are
understandable but not as clean as a teacher's.
- **For the best result, record the sounds:** `node tools/voice-lines.js` lists all 169 lines (sounds, words and
  praise) with their file names.
  - Put the files in `assets/voice/` and set `voiceClips.enabled: true`.
  - Any line without a clip falls back to the device voice.
- **To improve a single sound without recording,** change its spelling in `sounds`.

## For children's apps
- **Ads are off** (`ads.enabled: false`), and every ad button is hidden while they are off. See Google Play's
  Families Policy before turning them on.
- The game collects no data. Saves stay in localStorage under `pw_`.

## Files
- `js/words.js`: splits words into tiles, picks the words for each level, and adds spare tiles.
- `js/pictures.js`: 70 pictures drawn in code (28 from ABC Trace and 42 new ones). Open `tools/pictures.html` to
  see them all.
- `js/game.js`: the board, the dragging and the blending.
- `js/phrases.js`: everything the voice says.
- `node tools/test-words.js` checks:
  - every word has a picture and sounds;
  - 3,440 generated games are all buildable;
  - spare tiles are never letters of the word, and no word repeats within a game;
  - the Daily Words are the same for everyone.

  All pass.

## Adding words
Add the word to a group in `words`, and draw a picture with the same name in `js/pictures.js` (a 100-unit box,
-50 to 50). The test tells you if anything is missing.

## Testing hooks
In the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playPractice("digraph")`, `Game.placeOne()`,
`Game.dropWrong()`, `Game.points()` (where every tile, box and the card are, for driving real pointer events),
`Game.state`.
