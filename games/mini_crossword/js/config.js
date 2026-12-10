/* ==========================================================================
   MINI CROSSWORD DAILY — GAME CONFIG
   Small, friendly crosswords you finish in a few minutes. A new Daily every
   day (the same puzzle for every player, made from the date) with a monthly
   calendar and trophies, a 150-level Journey and endless games in 3 sizes.
   Grids are filled from the word list in js/words.js (add words to get more
   variety). Check, letter hints and word reveals. Drawn in code.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Mini Crossword Daily",
  // Short line under the logo on the title screen
  tagline: "A little crossword, every day",
  // the logo on the title screen, one entry per line
  titleLines: ["MINI", "CROSSWORD"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#22263a",
    "ink-2": "#6b7290",
    "paper": "#ffffff",
    "cream": "#f4f5fb",
    "accent": "#3d7bff",
    "accent-d": "#2557d1",
    "green": "#2fbf71",
    "green-d": "#1f9154",
    "blue": "#3d7bff",
    "blue-d": "#2557d1",
    "gold": "#ffc83d",
    "red": "#ff5468"
  },

  // Puzzle sizes. n = grid size (4, 5 or 6), coins = reward
  sizes: {
    quick:   { name: "Quick",   label: "4×4", n: 4, coins: 15, color: "#2fbf71" },
    classic: { name: "Mini",    label: "5×5", n: 5, coins: 25, color: "#3d7bff" },
    big:     { name: "Big",     label: "6×6", n: 6, coins: 40, color: "#ff8a3d" }
  },
  // Daily puzzle size by weekday (Sunday first)
  dailyByWeekday: ["big", "classic", "classic", "quick", "classic", "classic", "big"],
  dailyBonus: 30,                  // extra coins for finishing the Daily
  monthTrophy: 500,                // coins for finishing every Daily of a month

  // Journey: level count and the size each level range uses
  journey: { count: 150, bands: [[1, "quick"], [16, "classic"], [101, "big"]], seed: 5151 },

  hints: 3,                        // free letter hints per puzzle (more for an ad)

  // Board themes in the shop. board = white squares, bold = black squares + frame, given = letters,
  // user = typed letters, sel = selected square, area = current word, note = clue numbers
  themes: [
    { id: "classic", name: "Classic", price: 0,    bg: "#eef1fa", board: "#ffffff", line: "#c9cfe0", bold: "#22263a", given: "#22263a", user: "#22263a", sel: "#ffd23f", area: "#d6e4ff", same: "#e8eeff", note: "#4a5170" },
    { id: "paper",   name: "Paper",   price: 300,  bg: "#f3ead8", board: "#fffaf0", line: "#e0d2b6", bold: "#4a3826", given: "#3e2f1e", user: "#3e2f1e", sel: "#f2b84b", area: "#f6e2bd", same: "#f6ead2", note: "#7a6346" },
    { id: "mint",    name: "Mint",    price: 500,  bg: "#e3f7ee", board: "#ffffff", line: "#bfe6d2", bold: "#1f5a44", given: "#1f4a3a", user: "#1f4a3a", sel: "#ffd23f", area: "#c8f0db", same: "#e2f6ec", note: "#3f7a62" },
    { id: "rose",    name: "Rose",    price: 700,  bg: "#fdeaf0", board: "#ffffff", line: "#f2cbd8", bold: "#6a2840", given: "#4a1e2e", user: "#4a1e2e", sel: "#ffcf5a", area: "#fbd3e1", same: "#fdebf1", note: "#8a4a62" },
    { id: "night",   name: "Night",   price: 1000, bg: "#121a30", board: "#26314f", line: "#3a4769", bold: "#0b1022", given: "#eef2ff", user: "#eef2ff", sel: "#e0a92e", area: "#34507e", same: "#2b3a5c", note: "#a9b6d8", dark: true },
    { id: "ocean",   name: "Ocean",   price: 1500, bg: "#0d2c3f", board: "#174a66", line: "#2a6585", bold: "#061a26", given: "#eafaff", user: "#eafaff", sel: "#3fd1b4", area: "#1f6a8a", same: "#1a5573", note: "#9cd0e0", dark: true }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [50, 80, 100, 150, 200, 300, 500],
  // Ads: enabled = show ads, simulate = fake ads in the browser (the APK uses real AdMob), interstitialEvery = an interstitial every N finished puzzles (0 = off)
  ads: { enabled: true, simulate: true, interstitialEvery: 3 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "mc_"
};
