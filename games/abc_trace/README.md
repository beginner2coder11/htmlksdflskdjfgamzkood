# ABC Trace & Sound: trace it, hear it, learn it

A letter-tracing game for young children (about ages 3 to 6). Kids trace capital letters, small letters and the
numbers 0 to 9 with a finger, following arrows in the right stroke order and direction. Then they hear the
letter, its sound and a word with a picture: "A says ah. A is for apple!" Numbers count their pictures out loud.
Every letter path, picture and sound is made in code, and the voice is the device's own text-to-speech, so there
are no image or audio files and it plays fully offline. No build step and no dependencies.

## How it plays
- **The writing card** has handwriting lines (top line, dashed middle line, baseline and tail line). The stroke
  to trace glows yellow with orange arrows, and a pulsing green dot shows where it starts and its number. Later
  strokes show their numbers in grey.
- **Tracing:** put a finger on the green dot and follow the line. The crayon only moves forward along the path
  and only while the finger stays near it, so letters can't be scribbled or traced backwards. Slip off the line
  and the crayon simply waits. Put the finger back where it stopped and carry on. A press away from the start
  dot makes the dot bounce with a gentle sound. When the next stroke starts where the finger already is (like
  the base of L), the child can keep going without lifting.
- **i and j:** trace the line, then tap the dot.
- **When a letter is done:** sparkles and a happy chord, the picture bounces, and the voice says the praise, the
  letter, its sound and its word. Numbers light up and count their pictures one by one ("Four! One, two, three,
  four"). Zero shows an empty nest.
- **Tools:** 🔊 Hear it (or tap the picture), 👆 Show me (a hand traces the stroke; it also plays at the start
  of each letter and after 7 idle seconds), 🔄 Start over.
- **Stars are for neatness, never speed:** 3 when the finger stayed close to the line with at most two slips,
  2 for mostly on the line, 1 for finishing. Coins buy crayon colours (red, blue, green, purple, orange and a
  rainbow crayon).
- **Letter of the Day:** the capital and small letter (Aa, Bb …), the same letter for everyone that day, with a
  calendar (missed days stay playable), a streak and a monthly trophy.
- **Journey:** 36 steps: Aa to Zz, then 0 to 9.
- **Practice:** any letter or number from the ABC / abc / 123 tabs, with its best stars shown.
- **Also:** progress per set (traced, 3-star letters, rounds), a 7-day gift, and settings for sound effects,
  voice and music. "For grown-ups" in ⚙️ explains the game to parents.

## For children's apps
- **Ads are off** (`ads.enabled: false` in `js/config.js`), and every ad button is hidden while they are off.
  Google Play's Families Policy only allows ad SDKs certified for families and bans interstitials that interrupt
  young children. Check those rules before turning ads on.
- The game collects no data. Saves (stars, coins, crayon) stay in the browser's localStorage under `abc_`.
- **The voice** works offline on Android and iOS, using the device's own text-to-speech. If a device has no voice,
  the game still works: it steps through the counting silently, and the words and pictures stay on screen.

## The voice
- **`js/voice.js` ranks the device's voices** and picks the most natural:
  1. "Natural", "Neural", "Premium" and "Enhanced" voices, and Google voices.
  2. Well-known good voices (Samantha, Ava, Karen, Daniel …).
  3. Never novelty voices (Zarvox, Bubbles, Trinoids …) or the old robotic ones (Fred, Grandpa …).

  It speaks at a natural pitch, barely slower than normal.
- **Whole sentences:** each line is one sentence ("ay says ah. ay is for apple!"), which sounds far smoother than
  fragments. Letters are spoken by name (`letterNames` in the config), so "A" isn't read as the word "a".
  Sounds are spelled so voices can say them ("fuh", not "fff", which some voices spell out).
- **Settings › Voice** lets a grown-up hear and choose any good voice on the device, and pick Slower or Normal.
  The choice is remembered. That screen also says where to download the free high-quality voices on iPhone/iPad
  (Spoken Content › Voices, "Enhanced"/"Premium") and Android (Speech Services by Google).
- **Recorded clips (the most natural option):** `node tools/voice-lines.js` lists all 116 lines and the file name
  for each (`--csv` gives a table for a voice artist or a batch text-to-speech job). Save the recordings as
  `assets/voice/<file>.mp3` and set `voiceClips.enabled: true`. Lines without a file use the device voice, so
  clips can be added a few at a time. Use your own recordings, or a voice service whose licence allows use in
  apps. The macOS and iOS system voices are licensed for personal use only, so don't export clips from them.
- **All the wording** lives in `js/phrases.js`, so the game and the line list always match.

## Files
- `js/letters.js`: the stroke paths of all 62 letters and numbers, built from lines, arcs and curves in a
  handwriting frame (top line 0, middle 50, baseline 100, tail 140), resampled every 2 units.
- **`tools/letters.html`:** open it to see every letter's strokes at once, numbered by colour with start dots and
  direction arrows. Use it to check a change to `js/letters.js`.
- `js/pictures.js`: 28 sticker-style pictures (apple … zebra, plus star and balloon for counting).
- `js/game.js`: the writing card, the tracing, cheering and the picture panel.
- `js/phrases.js`: everything the voice says. `js/voice.js`: clips or the best device voice. `tools/voice-lines.js`: the lines to record.

## Reskin
- **Name, logo and UI colours:** `title`, `titleLines` and `theme` in `js/config.js`.
- **Words:** `letters` in `js/config.js` gives each letter its word, its sound (written the way the voice should
  say it) and its picture. `letterNames` sets how letter names are said (use "zed" for British English).
  `voiceLang` picks an accent, for example "en-GB". Change these for another accent or language. Number words and number pictures are
  there too.
- **Difficulty:** `tolerance` sets how far the finger may stray from the line (the letters are 100 units tall).
  Bigger is easier.
- Also in the config: coins per letter, Daily bonus, month trophy, crayons, daily gift, ads and the storage
  prefix (`abc_`).

## Testing hooks
In the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playGlyph("g")`, `Game.traceStroke()` /
`Game.traceGlyph()` (traces perfectly, through the same code as a finger), `Game.strokeXY()` (the current
stroke in canvas points, to drive pointer events), `Game.showMe()`, `Game.again()`, `Game.state`,
`Sound.setVoice(false)`, `UI.newGame("num")`, `UI.journey()`, `UI.shop()`, `UI.stats()`, `UI.calendar()`.
