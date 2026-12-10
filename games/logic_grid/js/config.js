/* ==========================================================================
   LOGIC GRID — GAME CONFIG
   Classic logic grid puzzles: read the clues, mark ✗ and ✓ in the grid and
   work out who has what. Every puzzle is made in code and checked so it can
   be solved by logic alone (no guessing) with exactly one answer. A new Daily
   every day with a monthly calendar and trophies, a 150-level Journey and
   endless games in 3 sizes. Categories and names live in js/logic.js.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Logic Grid",
  // Short line under the logo on the title screen
  tagline: "Read the clues. Work out who's who.",
  // the logo on the title screen, one entry per line
  titleLines: ["LOGIC", "GRID"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#272445",
    "ink-2": "#6c6890",
    "paper": "#ffffff",
    "cream": "#f5f3fc",
    "accent": "#7a5cff",
    "accent-d": "#5638d6",
    "green": "#2fbf71",
    "green-d": "#1f9154",
    "blue": "#3d8bff",
    "blue-d": "#2363d1",
    "gold": "#ffc83d",
    "red": "#ff5468"
  },

  // Puzzle sizes. cats = categories (people + others), items = people (and items per category).
  // clues = how often each clue type is picked: same ("Ava has the cat"), diff ("…doesn't…"),
  // order ("…is older than…"), exact ("…is 2 years older than…"), either ("…is either … or …"),
  // allDiff ("A, B and C are three different people"); maxSame = most "same" clues a puzzle may use
  sizes: {
    easy:   { name: "Easy",   label: "3×4", cats: 3, items: 4, coins: 15, color: "#2fbf71", clues: { same: 35, diff: 35, order: 20, either: 10 } },
    medium: { name: "Medium", label: "4×4", cats: 4, items: 4, coins: 25, color: "#3d8bff", maxSame: 3, clues: { same: 20, diff: 30, order: 25, exact: 10, either: 15 } },
    hard:   { name: "Hard",   label: "3×5", cats: 3, items: 5, coins: 40, color: "#7a5cff", maxSame: 1, clues: { same: 10, diff: 28, order: 25, exact: 14, either: 15, allDiff: 8 } }
  },
  // Daily puzzle size by weekday (Sunday first)
  dailyByWeekday: ["hard", "easy", "medium", "easy", "medium", "medium", "hard"],
  dailyBonus: 30,                  // extra coins for finishing the Daily
  monthTrophy: 500,                // coins for finishing every Daily of a month

  // Journey: level count and the size each level range uses
  journey: { count: 150, bands: [[1, "easy"], [31, "medium"], [91, "hard"]], seed: 4242 },

  hints: 3,                        // free hints per puzzle (more for an ad)

  // Board themes in the shop. board = cells, alt = every other cell, line = thin lines, bold = frame and
  // lines between categories, head = header cells, given = text, sel = row/column you touched,
  // no = ✗ marks, yes = ✓ marks, note = small text
  themes: [
    { id: "classic", name: "Classic", price: 0,    bg: "#efedf9", board: "#ffffff", alt: "#f7f6fd", line: "#dedbf0", bold: "#272445", head: "#ebe7ff", given: "#272445", sel: "#fff3c4", no: "#b3aecb", yes: "#2fbf71", note: "#6c6890" },
    { id: "paper",   name: "Paper",   price: 300,  bg: "#f3ead8", board: "#fffaf0", alt: "#fbf3e3", line: "#e8dcc2", bold: "#4a3826", head: "#f3e4c4", given: "#3e2f1e", sel: "#ffe7a6", no: "#bfae8f", yes: "#3d9a5a", note: "#7a6346" },
    { id: "mint",    name: "Mint",    price: 500,  bg: "#e3f7ee", board: "#ffffff", alt: "#f2fbf6", line: "#cbeadb", bold: "#1f5a44", head: "#d2f2e2", given: "#1f4a3a", sel: "#fff1b8", no: "#9cc4b2", yes: "#1f9e5e", note: "#3f7a62" },
    { id: "rose",    name: "Rose",    price: 700,  bg: "#fdeaf0", board: "#ffffff", alt: "#fff5f8", line: "#f2d3de", bold: "#6a2840", head: "#fbdbe6", given: "#4a1e2e", sel: "#fff0b8", no: "#d0a8b8", yes: "#2fae6a", note: "#8a4a62" },
    { id: "night",   name: "Night",   price: 1000, bg: "#141a2e", board: "#222b47", alt: "#262f4e", line: "#334066", bold: "#090d1c", head: "#2e3a63", given: "#eef2ff", sel: "#3d4a78", no: "#6f7ba3", yes: "#4fe08f", note: "#a9b6d8", dark: true },
    { id: "ocean",   name: "Ocean",   price: 1500, bg: "#0d2c3f", board: "#174a66", alt: "#1a5170", line: "#2a6585", bold: "#061a26", head: "#1f5f80", given: "#eafaff", sel: "#256f8f", no: "#6fa3bb", yes: "#5ff0b0", note: "#9cd0e0", dark: true }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [50, 80, 100, 150, 200, 300, 500],
  // Ads: enabled = show ads, simulate = fake ads in the browser (the APK uses real AdMob), interstitialEvery = an interstitial every N finished puzzles (0 = off)
  ads: { enabled: true, simulate: true, interstitialEvery: 3 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "lg_"
};
