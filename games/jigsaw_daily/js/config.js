/* ==========================================================================
   JIGSAW DAILY — GAME CONFIG
   A picture drawn in code, cut into real jigsaw pieces. Drag pieces from
   the tray onto the board and they snap into place. Every picture is made
   in code (8 scenes, ~45 kinds of object), so there are no image files and
   endless puzzles. A new Daily jigsaw every day (the same for every player)
   with a monthly calendar and trophies, a 150-level Journey and endless
   puzzles in 3 sizes.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Jigsaw Daily",
  // Short line under the logo on the title screen
  tagline: "A new picture to piece together every day.",
  // the logo on the title screen, one entry per line
  titleLines: ["JIGSAW", "DAILY"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#2a2440",
    "ink-2": "#6f6890",
    "paper": "#ffffff",
    "cream": "#fff8ef",
    "accent": "#ff7a45",
    "accent-d": "#d9572a",
    "green": "#2fbf71",
    "green-d": "#1f9154",
    "blue": "#3d8bff",
    "blue-d": "#2363d1",
    "gold": "#ffc83d",
    "red": "#ff5468"
  },

  // Puzzle sizes. cols × rows pieces (the picture is 4:3), guide = what the board shows under the pieces:
  // "ghost" = a faint copy of the picture, "grid" = faint piece outlines, "none" = an empty board
  sizes: {
    easy:   { name: "Easy",   label: "12 pieces", cols: 4, rows: 3, guide: "ghost", coins: 20, color: "#2fbf71" },
    medium: { name: "Medium", label: "24 pieces", cols: 6, rows: 4, guide: "grid",  coins: 35, color: "#3d8bff" },
    hard:   { name: "Hard",   label: "48 pieces", cols: 8, rows: 6, guide: "none",  coins: 60, color: "#ff7a45" }
  },
  // Daily puzzle size by weekday (Sunday first)
  dailyByWeekday: ["hard", "easy", "medium", "medium", "easy", "medium", "hard"],
  dailyBonus: 30,                  // extra coins for finishing the Daily
  monthTrophy: 500,                // coins for finishing every Daily of a month

  // Journey: level count and the size each level range uses
  journey: { count: 150, bands: [[1, "easy"], [31, "medium"], [91, "hard"]], seed: 7373 },

  hints: 3,                        // free hints per puzzle (each puts one piece in place; more for an ad)

  // Tables in the shop. desk = the table the puzzle sits on, desk2 = its pattern, frame = the board's frame, board = under the pieces
  themes: [
    { id: "classic", name: "Oak",      price: 0,    desk: "#c9935a", desk2: "#b8834c", frame: "#5a3a22", board: "#efe3cf" },
    { id: "felt",    name: "Green Felt", price: 300, desk: "#2f7d4f", desk2: "#2a7147", frame: "#1d2b22", board: "#d9e7d6" },
    { id: "slate",   name: "Slate",    price: 500,  desk: "#4a5468", desk2: "#434c5e", frame: "#1f2430", board: "#dfe4ee" },
    { id: "rose",    name: "Rose",     price: 700,  desk: "#e6a5b8", desk2: "#dc97ab", frame: "#6a2840", board: "#fbeef2" },
    { id: "night",   name: "Night",    price: 1000, desk: "#151b2e", desk2: "#121726", frame: "#05070d", board: "#2a3350", dark: true },
    { id: "walnut",  name: "Walnut",   price: 1500, desk: "#5b3a26", desk2: "#523320", frame: "#1e120a", board: "#e9dcc6" }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [50, 80, 100, 150, 200, 300, 500],
  // Ads: enabled = show ads, simulate = fake ads in the browser (the APK uses real AdMob), interstitialEvery = an interstitial every N finished puzzles (0 = off)
  ads: { enabled: true, simulate: true, interstitialEvery: 3 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "jd_"
};
