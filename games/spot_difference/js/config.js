/* ==========================================================================
   SPOT THE DIFFERENCE — GAME CONFIG
   Two pictures, a few small changes: tap them in either picture. Every
   picture is drawn in code (8 scenes, ~45 kinds of object), so there are
   no image files and endless puzzles. A new Daily every day (the same for
   every player, made from the date) with a monthly calendar and trophies,
   a 150-level Journey and endless games in 3 sizes.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Spot the Difference",
  // Short line under the logo on the title screen
  tagline: "Two pictures. Spot every change!",
  // the logo on the title screen, one entry per line
  titleLines: ["SPOT THE", "DIFFERENCE"],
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

  // Puzzle sizes. diffs = differences to find, scale = object size, minR = smallest object that can change,
  // extra = objects added to each part of the scene, hitMin = smallest tap circle (picture units, the picture is 400×300), types = how often each kind of change is used:
  // remove / add an object, recolour it, resize it, mirror it, move it, or take away / add a detail
  sizes: {
    easy:   { name: "Easy",   label: "5 diffs", diffs: 5, scale: 1.15, minR: 13, hitMin: 20, coins: 15, color: "#2fbf71", types: { remove: 3, color: 3, add: 2, size: 2 } },
    medium: { name: "Medium", label: "7 diffs", diffs: 7, scale: 1.0, extra: 1,  minR: 11, hitMin: 18, coins: 25, color: "#3d8bff", types: { remove: 2, color: 3, add: 2, size: 2, flip: 2, detail: 2, move: 1 } },
    hard:   { name: "Hard",   label: "9 diffs", diffs: 9, scale: 0.92, extra: 2, minR: 9,  hitMin: 16, coins: 40, color: "#ff7a45", types: { remove: 1, color: 2, add: 1, size: 1, flip: 2, detail: 3, move: 2 } }
  },
  // Daily puzzle size by weekday (Sunday first)
  dailyByWeekday: ["hard", "easy", "medium", "medium", "easy", "medium", "hard"],
  dailyBonus: 30,                  // extra coins for finishing the Daily
  monthTrophy: 500,                // coins for finishing every Daily of a month

  // Journey: level count and the size each level range uses
  journey: { count: 150, bands: [[1, "easy"], [26, "medium"], [86, "hard"]], seed: 6161 },

  hints: 3,                        // free hints per puzzle (more for an ad)
  missLimit: 0,                    // wrong taps allowed before the puzzle is lost (0 = no limit, just fewer stars)

  // Frame themes in the shop. frame = border around the pictures, ring = circle on a found difference
  themes: [
    { id: "classic", name: "Classic", price: 0,    bg: "#fff3e6", frame: "#2a2440", ring: "#2fbf71", given: "#2a2440", note: "#6f6890" },
    { id: "mint",    name: "Mint",    price: 300,  bg: "#e3f7ee", frame: "#1f5a44", ring: "#ff7a45", given: "#1f4a3a", note: "#3f7a62" },
    { id: "sky",     name: "Sky",     price: 500,  bg: "#e6f0ff", frame: "#2a4a8a", ring: "#ffb300", given: "#1d2a4a", note: "#56679a" },
    { id: "rose",    name: "Rose",    price: 700,  bg: "#fdeaf0", frame: "#6a2840", ring: "#2fbf71", given: "#4a1e2e", note: "#8a4a62" },
    { id: "night",   name: "Night",   price: 1000, bg: "#141a2e", frame: "#000814", ring: "#4fe08f", given: "#eef2ff", note: "#a9b6d8", dark: true },
    { id: "cocoa",   name: "Cocoa",   price: 1500, bg: "#2b1d16", frame: "#120b07", ring: "#ffc83d", given: "#fbeee0", note: "#c9ad95", dark: true }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [50, 80, 100, 150, 200, 300, 500],
  // Ads: enabled = show ads, simulate = fake ads in the browser (the APK uses real AdMob), interstitialEvery = an interstitial every N finished puzzles (0 = off)
  ads: { enabled: true, simulate: true, interstitialEvery: 3 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "sd_"
};
