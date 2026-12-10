/* ==========================================================================
   WORD SEARCH GARDEN — GAME CONFIG
   Find the hidden words, grow a garden: every word you find plants a flower.
   A new Daily every day (the same puzzle for every player, made from the date)
   with a monthly calendar and trophies, a 150-level Journey and endless games
   in 3 sizes. Word packs (themes) live in js/words.js. Drawn in code.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Word Search Garden",
  // Short line under the logo on the title screen
  tagline: "Find the words, grow the garden",
  // the logo on the title screen, one entry per line
  titleLines: ["WORD SEARCH", "GARDEN"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#24402f",
    "ink-2": "#5f7a68",
    "paper": "#ffffff",
    "cream": "#f3f8ef",
    "accent": "#ff7aa2",
    "accent-d": "#d9507b",
    "green": "#3cbf6a",
    "green-d": "#258f4c",
    "blue": "#45a6e8",
    "blue-d": "#2a7fbf",
    "gold": "#ffc83d",
    "red": "#ff5468"
  },

  // Puzzle sizes. n = grid size, words = hidden words, dirs = directions they can run in
  // (2 = right and down, 4 = + both diagonals, 8 = also backwards), coins = reward
  sizes: {
    easy:   { name: "Seedling", label: "8×8",   n: 8,  words: 7,  dirs: 2, coins: 15, color: "#3cbf6a" },
    medium: { name: "Blossom",  label: "10×10", n: 10, words: 10, dirs: 4, coins: 25, color: "#ff7aa2" },
    hard:   { name: "Grove",    label: "12×12", n: 12, words: 13, dirs: 8, coins: 40, color: "#8a63e8" }
  },
  // Daily puzzle size by weekday (Sunday first)
  dailyByWeekday: ["hard", "easy", "medium", "medium", "easy", "medium", "hard"],
  dailyBonus: 30,                  // extra coins for finishing the Daily
  monthTrophy: 500,                // coins for finishing every Daily of a month

  // Journey: level count and the size each level range uses
  journey: { count: 150, bands: [[1, "easy"], [21, "medium"], [81, "hard"]], seed: 7373 },

  hints: 3,                        // free hints per puzzle (more for an ad)

  // Board themes in the shop. board = letter area, bold = frame, given = letters, note = small text,
  // sel = the line you are dragging, soil / grass = the garden strip under the board
  themes: [
    { id: "meadow",   name: "Meadow",   price: 0,    bg: "#eaf6e4", board: "#ffffff", bold: "#2f5a3e", given: "#24402f", note: "#5f7a68", sel: "#ffd23f", soil: "#8a5a3c", grass: "#7cc46a" },
    { id: "paper",    name: "Paper",    price: 300,  bg: "#f3ead8", board: "#fffaf0", bold: "#5a4630", given: "#3e2f1e", note: "#7a6346", sel: "#f2b84b", soil: "#7a5236", grass: "#a8c46a" },
    { id: "blossom",  name: "Blossom",  price: 500,  bg: "#fdeaf0", board: "#ffffff", bold: "#7a3550", given: "#4a1e2e", note: "#8a4a62", sel: "#ffcf5a", soil: "#8a5a4c", grass: "#8fd08a" },
    { id: "lavender", name: "Lavender", price: 700,  bg: "#efe9fb", board: "#ffffff", bold: "#4b3a7a", given: "#2e2450", note: "#6c5f92", sel: "#ffd23f", soil: "#6f5242", grass: "#8bc98a" },
    { id: "night",    name: "Night",    price: 1000, bg: "#122030", board: "#1f3347", bold: "#0a1420", given: "#eaf4ff", note: "#9fb6cc", sel: "#e0a92e", soil: "#4a3424", grass: "#2f7a4a", dark: true },
    { id: "pond",     name: "Pond",     price: 1500, bg: "#0d2c33", board: "#164650", bold: "#06181c", given: "#e6fbff", note: "#9cd0d8", sel: "#3fd1b4", soil: "#3e3020", grass: "#2f8a5a", dark: true }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [50, 80, 100, 150, 200, 300, 500],
  // Ads: enabled = show ads, simulate = fake ads in the browser (the APK uses real AdMob), interstitialEvery = an interstitial every N finished puzzles (0 = off)
  ads: { enabled: true, simulate: true, interstitialEvery: 3 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "wsg_"
};
