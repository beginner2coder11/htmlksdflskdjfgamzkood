# Spelling Bee Garden: spell words, grow flowers

A spelling game for ages 6 to 9. The voice says a word in a sentence, and your child spells it by tapping letter
bees, which fly into place. Every word spelled makes a flower bloom in the garden. Nothing can be failed, and it plays
fully offline. The garden, bees, flowers and sounds are all made in code; the voice is the device's own.

## How it plays
- **Hear the word:** "Jump. The frog can jump high. Spell jump." Tap 🔊 to hear it again.
- **Look, cover, spell:** early levels show the word for a moment, then cover it. Later levels are listen and spell.
- **Spell with the bees:** tap the bee with the next letter. It flies into its slot, and the voice says the letter's
  name. The voice reads letter names from a list ("ay", "bee", "see"), because single letters read badly on some
  devices.
- **Mistakes are gentle:**
  - A wrong bee wiggles and buzzes back.
  - After two misses on one letter, the right bee glows.
  - Spare bees are letters children often mix up: b and d, m and n, other vowels.
- **When the word is done:** the voice spells it out as each letter lights up ("jay, you, em, pee, jump!"). A flower
  blooms in the garden, and a butterfly visits if there were no oopses.
- **Stars and coins:** each game is 6 words, and stars count oopses. Coins buy new flowers: daisies, tulips,
  sunflowers, poppies, roses and moon lilies.
- **Modes:**
  - **Daily Spelling:** a list by weekday, the same for everyone, with a calendar, a streak and a monthly trophy.
  - **Journey:** 40 levels, from look-cover-spell short words to listen-and-spell tricky and bigger words.
  - **Practice:** six word lists.
- **Also:** Progress shows each list and how many words your child has learned. There's a 7-day gift, and Settings
  for sound, voice, music and the voice picker.

## Word lists (96 words)
| List | Examples |
|---|---|
| Short words | cat, dog, sun, bed |
| Blends and sh, ch, th | ship, frog, jump, lunch |
| Magic e | cake, bike, home, smile |
| Vowel teams | rain, tree, boat, night |
| Tricky words | said, they, was, friend |
| Bigger words | garden, yellow, school, people |

Each word has its own sentence, so words that sound alike (one / won) are clear.

## For children's apps
- **Ads are off** (`ads.enabled: false`), and every ad button is hidden while they are off. See Google Play's
  Families Policy before turning them on.
- The game collects no data. Saves stay in localStorage under `sb_`.

## Files
- `js/spell.js`: the levels, and making each game's words and letter bees.
- `js/game.js`: the slots, the letter bees and their flight, and the garden with its blooming flowers.
- `js/phrases.js`: everything the voice says. `node tools/voice-lines.js` lists the 614 lines, if you want to record
  clips (optional).
- `node tools/test-spell.js` checks:
  - the word lists: lowercase letters only, every sentence uses its word, no word appears in two lists, and every
    letter has a name;
  - 2,840 games (17,040 words) are fair: all of a word's letters are among the bees, spare bees aren't in the word,
    and no word appears twice in a game;
  - the Daily Spelling is the same for everyone.

  All pass.

## Reskin and translate
- **Words:** `lists` holds each list's words and sentences.
- **Letters:** `letterNames` holds how each letter is said, and `confusable` the spare letters.
- **Levels:** `practice` and `journey.bands` take `lists`, `peek` (seconds) and `spare`.
- **Flowers:** `themes` holds each flower's style, colours and sky.

## Testing hooks
In the page: `UI.playDaily("2026-12-10")`, `UI.playJourney(n)`, `UI.playPractice("tr")`, `Game.tapLetter("c")`,
`Game.answerRight()`, `Game.answerWrong()`, `Game.state`.
