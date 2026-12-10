/* ==========================================================================
   FIVE LETTERS — GAME CONFIG
   Guess the hidden five-letter word. After each guess the tiles show which
   letters are in the right spot, which are in the word but elsewhere, and
   which aren't in it at all. A new Daily word every day (the same for every
   player, made from the date) with a monthly calendar and trophies, a
   150-level Journey and endless games in 3 sizes. Answers live in
   js/answers.js (with a meaning shown after each game).
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Five Letters",
  // Short line under the logo on the title screen
  tagline: "One hidden word. How few guesses do you need?",
  // the logo on the title screen, one entry per line
  titleLines: ["FIVE", "LETTERS"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#232540",
    "ink-2": "#6a6f92",
    "paper": "#ffffff",
    "cream": "#f5f3ff",
    "accent": "#7b5cff",
    "accent-d": "#5a3fd6",
    "green": "#20b486",
    "green-d": "#168a66",
    "blue": "#4d7cff",
    "blue-d": "#2f5ad6",
    "gold": "#ffc23d",
    "red": "#ff5468"
  },

  // Sizes. rows = guesses allowed, strict = letters you've found must be used again in later guesses, coins = reward
  sizes: {
    easy:   { name: "Easy",   label: "7 guesses", rows: 7, strict: false, coins: 15, color: "#20b486" },
    medium: { name: "Medium", label: "6 guesses", rows: 6, strict: false, coins: 25, color: "#4d7cff" },
    hard:   { name: "Hard",   label: "6 · strict", rows: 6, strict: true, coins: 40, color: "#ff7a45" }
  },
  // Daily word size by weekday (Sunday first)
  dailyByWeekday: ["hard", "easy", "medium", "medium", "easy", "medium", "hard"],
  dailyBonus: 30,                  // extra coins for solving the Daily
  monthTrophy: 500,                // coins for solving every Daily of a month

  // Journey: level count and the size each level range uses
  journey: { count: 150, bands: [[1, "easy"], [31, "medium"], [101, "hard"]], seed: 7171 },

  hints: 3,                        // free letter hints per word (more for an ad)
  removeLetters: 3,                // letters the "Remove" tool greys out on the keyboard (rewarded ad)

  // Tile themes in the shop. tile = empty tile, edge = tile border, text = letters,
  // hit = right spot, near = wrong spot, miss = not in the word, key = keyboard keys, note = small text
  themes: [
    { id: "classic", name: "Classic", price: 0,    bg: "#f3f1ff", tile: "#ffffff", edge: "#d9d5f0", text: "#232540", hit: "#20b486", near: "#ffb21f", miss: "#8f93ad", key: "#ffffff", note: "#6a6f92" },
    { id: "candy",   name: "Candy",   price: 300,  bg: "#fff0f6", tile: "#ffffff", edge: "#f3cfe0", text: "#4a1f36", hit: "#ff4f9a", near: "#7b5cff", miss: "#a99aa4", key: "#ffffff", note: "#8a5670" },
    { id: "ocean",   name: "Ocean",   price: 500,  bg: "#e8f6ff", tile: "#ffffff", edge: "#c6e2f5", text: "#173a55", hit: "#1590e0", near: "#ff9a3d", miss: "#8aa1b3", key: "#ffffff", note: "#4f7290" },
    { id: "forest",  name: "Forest",  price: 700,  bg: "#eef6e6", tile: "#ffffff", edge: "#d3e6c4", text: "#253a1c", hit: "#4b9a2e", near: "#e0a21b", miss: "#93a089", key: "#ffffff", note: "#5a7350" },
    { id: "night",   name: "Night",   price: 1000, bg: "#151a2e", tile: "#1f2640", edge: "#323b5e", text: "#eef2ff", hit: "#1fc98e", near: "#f5b833", miss: "#2a3048", key: "#4a5582", note: "#a9b2d6", dark: true },
    { id: "neon",    name: "Neon",    price: 1500, bg: "#120f1f", tile: "#1d1832", edge: "#352c5a", text: "#f6f0ff", hit: "#00d1c1", near: "#ff3d9a", miss: "#2a2440", key: "#463c6e", note: "#b4a8d8", dark: true }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [50, 80, 100, 150, 200, 300, 500],
  // Ads: enabled = show ads, simulate = fake ads in the browser (the APK uses real AdMob), interstitialEvery = an interstitial every N finished games (0 = off)
  ads: { enabled: true, simulate: true, interstitialEvery: 3 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "fl_"
};
