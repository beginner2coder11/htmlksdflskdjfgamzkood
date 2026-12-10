# Money Shop: count coins and go shopping

A money game for ages 5 to 8, set at a little market stall. Every price is read aloud, nothing can be failed, and it
plays fully offline. The coins, notes, stalls and sounds are all made in code; the things to buy are emoji, and the
voice is the device's own.

## How it plays
Each game is 6 questions, mixing three kinds:
- **Count:** coins lie on the counter and your child picks how much money it is. The wrong answers are real slips:
  one coin more or less, or every coin counted as 1.
- **Pay:** a thing on the stall has a price tag (🍎 12¢). Your child taps coins in the purse to put them on the
  counter and taps Pay. Any coins that add up are right.
  - Tap a coin on the counter to take it back, or ↺ to take them all back.
  - Early levels show the running total; later ones don't.
- **Change:** you paid with a coin or a note; how much comes back? One wrong answer is always the price itself.

Mistakes are gentle:
- The voice says "That's too much!", "Not enough yet. Add 5 cents more." or "Count the big coins first".
- After two misses paying, the purse glows the next coin to add.

Stars count oopses. Coins buy market stalls: Berry, Mint, Sky, Lemonade, Candy shop and Night market.

**Modes:**
- **Daily Shop:** a set of questions by weekday, the same for everyone, with a calendar, a streak and a monthly trophy.
- **Journey:** 40 levels in this order: pennies, 1¢ and 5¢, dimes, quarters, paying without the total, dollars,
  change, then everything.
- **Practice:** seven topics.

There's also a Progress page, a 7-day gift and Settings (sound, voice, music and the voice picker).

## For children's apps
- **Ads are off** (`ads.enabled: false`), and every ad button is hidden while they are off. See Google Play's
  Families Policy before turning them on.
- The game collects no data. Saves stay in localStorage under `ms_`.
- The coins are plain, generic coins with their value written on them, not pictures of any real coin.

## Files
- `js/shop.js`: money formatting and words, levels, and question making.
- `js/game.js`: the stall, coins and notes, the purse, paying and taking back, and the hint glow.
- `js/phrases.js`: everything the voice says. `node tools/voice-lines.js` lists the 1,861 lines (every amount up to
  $3), if you want to record clips (optional).
- `node tools/test-shop.js` checks:
  - money words, like "1 dollar and 25 cents";
  - 3,240 games (19,440 questions) are fair: counted coins add up and use only the level's coins, every price can
    be paid with the level's coins, change is right, and the answer is among distinct, positive choices;
  - the Daily Shop is the same for everyone.

  All pass.

## Reskin for another currency
`money` and `coins` in `js/config.js` hold the symbol, the words ("cent", "dollar") and each coin's value and look.
For example, pounds: 1p 2p 5p 10p 20p 50p £1 £2, with `sym: "£"`, `small: "p"` and `bigOne: "pound"`. Then set
each level's `coins`. The test checks every price can still be paid with the fewest coins. Things to buy are in
`items`, and stalls in `themes`.

## Testing hooks
In the page: `UI.playDaily("2026-12-09")`, `UI.playJourney(n)`, `UI.playPractice("ch")`, `Game.add(25)`,
`Game.takeBack(i)`, `Game.pay()`, `Game.answerRight()`, `Game.answerWrong()`, `Game.state`.
