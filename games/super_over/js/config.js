/* ==========================================================================
   SUPER OVER CRICKET — GAME CONFIG
   One over, a target to chase. Tap to swing: timing decides how well you
   hit it and where it goes (early = leg side, late = off side). Switch to
   Loft for big hits that can be caught. A new Daily chase every day (the
   same for every player) with a monthly calendar and trophies, a 150-level
   Journey and endless games in 3 sizes. Everything is drawn in code.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Super Over Cricket",
  // Short line under the logo on the title screen
  tagline: "One over. One target. Time your shots!",
  // the logo on the title screen, one entry per line
  titleLines: ["SUPER OVER", "CRICKET"],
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

  // Sizes. speed = seconds from release to bat, perfect / good / edge = timing windows (seconds either side),
  // targets = runs to chase, variety = share of yorkers / bouncers / slower balls and how much it swings or spins,
  // fieldSpeed = fielders' running speed (m/s), catchP = chance a catchable ball is held, edgeCatch = chance an edge is caught,
  // guide = "full" (where it bounces + a timing ring), "bounce" (where it bounces) or "none"
  sizes: {
    easy:   { name: "Easy",   label: "Gentle pace", speed: 1.2,  perfect: 0.07,  good: 0.17,  edge: 0.24, targets: [9, 14],  coins: 20, color: "#2fbf71",
              variety: { yorker: 0, short: 0.08, slower: 0, swing: 0.3 }, fieldSpeed: 5.8, catchP: 0.7, edgeCatch: 0.15, guide: "full" },
    medium: { name: "Medium", label: "Quick",       speed: 0.98, perfect: 0.05,  good: 0.14,  edge: 0.2,  targets: [13, 19], coins: 35, color: "#3d8bff",
              variety: { yorker: 0.12, short: 0.15, slower: 0.1, swing: 0.6 }, fieldSpeed: 6.6, catchP: 0.82, edgeCatch: 0.3, guide: "bounce" },
    hard:   { name: "Hard",   label: "Express",     speed: 0.8,  perfect: 0.038, good: 0.115, edge: 0.17, targets: [15, 21], coins: 55, color: "#ff7a45",
              variety: { yorker: 0.2, short: 0.2, slower: 0.15, swing: 1 }, fieldSpeed: 7.1, catchP: 0.85, edgeCatch: 0.4, guide: "none" }
  },
  balls: 6,                        // balls in the over
  wickets: 2,                      // wickets you can lose (a real super over has 2)
  // Daily chase size by weekday (Sunday first)
  dailyByWeekday: ["hard", "easy", "medium", "medium", "easy", "medium", "hard"],
  dailyBonus: 30,                  // extra coins for winning the Daily chase
  monthTrophy: 500,                // coins for finishing every Daily of a month

  // Journey: level count and the mode each level range uses
  journey: { count: 150, bands: [[1, "easy"], [41, "medium"], [101, "hard"]] },

  slowmo: 1,                       // free slow-motion balls per chase (more for an ad)

  // Kits in the shop. bat = your team's shirts, bowl = the other team, grass / grass2 = pitch stripes, stand = crowd stands
  themes: [
    { id: "classic", name: "Classic",  price: 0,    bat: "#2b6fe0", bowl: "#e0344a", grass: "#4caf50", grass2: "#43a047", stand: "#2d3a5a", sky: "#7fc8ff" },
    { id: "sunset",  name: "Sunset",   price: 300,  bat: "#ff8a1f", bowl: "#2b2f7a", grass: "#5cae4e", grass2: "#529d45", stand: "#5a2d4a", sky: "#ffb37a" },
    { id: "lime",    name: "Lime",     price: 500,  bat: "#9bd12a", bowl: "#6a2bd1", grass: "#3fa35a", grass2: "#37904f", stand: "#24433a", sky: "#9fe0d0" },
    { id: "royal",   name: "Royal",    price: 700,  bat: "#7b3fe0", bowl: "#ffc23d", grass: "#4aa857", grass2: "#40974d", stand: "#2e2550", sky: "#b9a6ff" },
    { id: "night",   name: "Floodlit", price: 1000, bat: "#ff4f9a", bowl: "#1fc9c9", grass: "#2f8f4a", grass2: "#287d40", stand: "#11162a", sky: "#0c1430", dark: true },
    { id: "gold",    name: "Golden",   price: 1500, bat: "#d4a017", bowl: "#1d1d1d", grass: "#57a94a", grass2: "#4d9741", stand: "#3a2a14", sky: "#ffd98a" }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [50, 80, 100, 150, 200, 300, 500],
  // Ads: enabled = show ads, simulate = fake ads in the browser (the APK uses real AdMob), interstitialEvery = an interstitial every N finished puzzles (0 = off)
  ads: { enabled: true, simulate: true, interstitialEvery: 3 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "soc_"
};
