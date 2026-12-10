/* ==========================================================================
   POCKET POOL — GAME CONFIG
   Clear the table before your shots run out. Drag to aim, pull the power
   bar to shoot. Every layout has been cleared by the computer under the
   same physics, so every one can be done. A new Daily table every day
   (the same for every player) with a monthly calendar and trophies, a
   150-level Journey and endless tables in 3 sizes. Drawn in code.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Pocket Pool",
  // Short line under the logo on the title screen
  tagline: "Clear the table in as few shots as you can.",
  // the logo on the title screen, one entry per line
  titleLines: ["POCKET", "POOL"],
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

  // Sizes. balls = object balls on the table, slack = shots allowed beyond the computer's own count (par),
  // order = must hit the lowest number first (9-ball style), pocketGap = how close to a pocket a ball may start,
  // guide = "full" (aim line, ghost ball and where both balls go), "ghost" (aim line and ghost ball) or "line"
  sizes: {
    easy:   { name: "Easy",   label: "5 balls",            balls: 5, slack: 4, order: false, pocketGap: 0.1,  guide: "full",  coins: 20, color: "#2fbf71" },
    medium: { name: "Medium", label: "7 balls",            balls: 7, slack: 3, order: false, pocketGap: 0.14, guide: "ghost", coins: 35, color: "#3d8bff" },
    hard:   { name: "Hard",   label: "9 balls · in order", balls: 9, slack: 3, order: true,  pocketGap: 0.14, guide: "line",  coins: 55, color: "#ff7a45" }
  },
  // Daily table size by weekday (Sunday first)
  dailyByWeekday: ["hard", "easy", "medium", "medium", "easy", "medium", "hard"],
  dailyBonus: 30,                  // extra coins for clearing the Daily table
  monthTrophy: 500,                // coins for finishing every Daily of a month

  // Journey: level count and the mode each level range uses
  journey: { count: 150, bands: [[1, "easy"], [41, "medium"], [101, "hard"]] },

  hints: 3,                        // free hints per table (more for an ad)
  undos: 1,                        // free shot undos per table (more for an ad)
  extraShots: 2,                   // shots added by the "out of shots" ad (once per table)

  // Tables in the shop. felt / felt2 = cloth, rail = wooden rails, trim = diamonds and pocket rims, bg = room
  themes: [
    { id: "classic", name: "Classic",  price: 0,    felt: "#1f8a4c", felt2: "#16703c", rail: "#7a4a24", rail2: "#5a3418", trim: "#e9d8a6", bg: "#1d2b22" },
    { id: "blue",    name: "Tour Blue", price: 300, felt: "#2a6fc9", felt2: "#2059a8", rail: "#3b3f4a", rail2: "#24272e", trim: "#d8dde6", bg: "#141c2b" },
    { id: "wine",    name: "Wine",     price: 500,  felt: "#9b2340", felt2: "#7c1a32", rail: "#4a2a1c", rail2: "#321b11", trim: "#f0c987", bg: "#22141a" },
    { id: "teal",    name: "Teal",     price: 700,  felt: "#178f8a", felt2: "#10736f", rail: "#e6e1d6", rail2: "#bfb8a8", trim: "#6b5a3c", bg: "#13282a" },
    { id: "night",   name: "Neon",     price: 1000, felt: "#2b2563", felt2: "#211c4f", rail: "#151320", rail2: "#0b0a12", trim: "#ff4fd8", bg: "#09080f", dark: true },
    { id: "gold",    name: "Golden",   price: 1500, felt: "#2f6b3a", felt2: "#25562e", rail: "#2a1d10", rail2: "#1a1209", trim: "#ffd166", bg: "#16120b" }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [50, 80, 100, 150, 200, 300, 500],
  // Ads: enabled = show ads, simulate = fake ads in the browser (the APK uses real AdMob), interstitialEvery = an interstitial every N finished puzzles (0 = off)
  ads: { enabled: true, simulate: true, interstitialEvery: 3 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "pp_"
};
