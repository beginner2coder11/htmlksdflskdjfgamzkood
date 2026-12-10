/* ==========================================================================
   FLAG FIELD — GAME CONFIG
   A mine-sweeping logic puzzle where every board can be solved without
   guessing: each board is checked by a solver before you see it. Tap to
   open a square, flag the mines, and clear the field. A new Daily board
   every day (the same for every player) with a monthly calendar and
   trophies, a 150-level Journey and endless boards in 3 sizes.
   Everything is drawn in code, so there are no image files.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Flag Field",
  // Short line under the logo on the title screen
  tagline: "Pure logic. No guessing, ever.",
  // the logo on the title screen, one entry per line
  titleLines: ["FLAG", "FIELD"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#1f2a44",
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

  // Board sizes. w × h squares, mines, coins = reward
  sizes: {
    easy:   { name: "Easy",   label: "8×10",  w: 8,  h: 10, mines: 10, coins: 20, color: "#2fbf71" },
    medium: { name: "Medium", label: "10×14", w: 10, h: 14, mines: 24, coins: 30, color: "#3d8bff" },
    hard:   { name: "Hard",   label: "12×18", w: 12, h: 18, mines: 45, coins: 50, color: "#ff7a45" }
  },
  // Daily board size by weekday (Sunday first)
  dailyByWeekday: ["hard", "easy", "medium", "medium", "easy", "medium", "hard"],
  dailyBonus: 30,                  // extra coins for clearing the Daily
  monthTrophy: 500,                // coins for clearing every Daily of a month

  // Journey: level count and the size each level range uses
  journey: { count: 150, bands: [[1, "easy"], [41, "medium"], [111, "hard"]] },

  hints: 3,                        // free hints per board (more for an ad)
  longPress: 380,                  // ms to hold a square to flag it

  // Field themes in the shop. bg / bg2 = background, hid / hid2 = covered squares (checked), open / open2 = opened squares
  themes: [
    { id: "meadow", name: "Meadow", price: 0,    bg: "#4f9a3c", bg2: "#2f6b26", hid: "#8fd45a", hid2: "#7fc84c", open: "#f2dfb6", open2: "#e8d3a4" },
    { id: "ocean",  name: "Ocean",  price: 300,  bg: "#2a7fb8", bg2: "#17507a", hid: "#5ec4ef", hid2: "#4bb4e2", open: "#eaf6fb", open2: "#d9eef7" },
    { id: "desert", name: "Desert", price: 500,  bg: "#c98a3e", bg2: "#8f5a22", hid: "#f2c46d", hid2: "#e8b65a", open: "#fff3dc", open2: "#f7e6c4" },
    { id: "snow",   name: "Snow",   price: 700,  bg: "#6c8fb8", bg2: "#46658c", hid: "#dfeaf7", hid2: "#cfdcee", open: "#ffffff", open2: "#f1f5fb" },
    { id: "candy",  name: "Candy",  price: 1000, bg: "#c45a9a", bg2: "#8a3468", hid: "#ff9ed2", hid2: "#f78bc4", open: "#fff0f7", open2: "#fbe1ee" },
    { id: "night",  name: "Night",  price: 1500, bg: "#1b2033", bg2: "#10131f", hid: "#4b5688", hid2: "#414b7a", open: "#262c45", open2: "#20253b", dark: true }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [50, 80, 100, 150, 200, 300, 500],
  // Ads: enabled = show ads, simulate = fake ads in the browser (the APK uses real AdMob), interstitialEvery = an interstitial every N finished puzzles (0 = off)
  ads: { enabled: true, simulate: true, interstitialEvery: 3 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "ff_"
};
