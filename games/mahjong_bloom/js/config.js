/* ==========================================================================
   MAHJONG BLOOM — GAME CONFIG
   A calm mahjong solitaire. Tiles with pictures are stacked in layers.
   Tap two free tiles with the same picture to match them and clear the
   board. A tile is free when nothing lies on top of it and its left or its
   right side is open. Every level is generated from a seed and is always
   solvable; shuffles re-deal the remaining tiles so they stay solvable.
   Tiles are drawn in code; the pictures are emoji (change the sets below).
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Mahjong Bloom",
  // Short line under the logo on the title screen
  tagline: "Match pairs. Let it bloom.",
  // the logo on the title screen, one entry per line
  titleLines: ["MAHJONG", "BLOOM"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#4a3550",
    "ink-2": "#8f7396",
    "paper": "#fffafc",
    "cream": "#fdf0f5",
    "accent": "#f2789f",
    "accent-d": "#cc5179",
    "green": "#5cc59a",
    "green-d": "#3b9a72",
    "blue": "#8a8cf0",
    "blue-d": "#6264c8",
    "gold": "#ffcb5c",
    "red": "#ff5f7a"
  },

  // Picture sets: a level uses one set (in turn) and its first N pictures (levels.curve kinds).
  // bg = the board background gradient. Use 18 pictures per set.
  sets: [
    { id: "bloom",  name: "Bloom",     bg: ["#fff0f5", "#f9c9da"], tiles: ["🌸", "🌷", "🌹", "🌻", "🌼", "🌺", "💐", "🍀", "🍄", "🦋", "🐝", "🐞", "🌿", "🍁", "🌵", "🌱", "🍂", "🌾"] },
    { id: "fruit",  name: "Orchard",   bg: ["#fff7e6", "#ffd9a8"], tiles: ["🍓", "🍒", "🍑", "🍋", "🍊", "🍎", "🍐", "🍇", "🍉", "🍌", "🍍", "🥝", "🥥", "🫐", "🥭", "🍏", "🥑", "🍈"] },
    { id: "tea",    name: "Tea time",  bg: ["#fdf3ec", "#efcfc0"], tiles: ["🧁", "🍰", "🍩", "🍪", "🍫", "🍬", "🍭", "🍮", "🍯", "🍦", "🍵", "🥐", "🎂", "🍡", "🥧", "🍨", "🧇", "🥞"] },
    { id: "meadow", name: "Meadow",    bg: ["#eefaf0", "#bfe8c9"], tiles: ["🐰", "🦊", "🐻", "🐼", "🐨", "🐱", "🐶", "🐹", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐥", "🐧", "🦉", "🦔"] },
    { id: "ocean",  name: "Lagoon",    bg: ["#eaf7ff", "#b9e0f7"], tiles: ["🐚", "🐠", "🐙", "🦀", "🐳", "🐬", "🐡", "🦈", "🐢", "🦑", "🦞", "🦐", "🐟", "🦭", "🐋", "🪸", "⚓", "⛵"] },
    { id: "sky",    name: "Dreamy",    bg: ["#f2efff", "#cfc6f5"], tiles: ["⭐", "🌙", "☁️", "🌈", "☀️", "❄️", "⚡", "🪐", "💫", "🎈", "🪁", "🌍", "☄️", "🔥", "💧", "🌀", "🍃", "💎"] }
  ],

  levels: {
    count: 120,                    // levels in the game
    seed: 2718,                    // change it for a whole new set of levels
    hardEvery: 10,                 // every Nth level is HARD: more tiles, one more layer and picture, double coins
    // difficulty steps: a level uses the first step whose upTo >= its number.
    // tiles = about how many tiles (always even), layers = stack height, kinds = different pictures
    curve: [
      { upTo: 1,   tiles: 20,  layers: 1, kinds: 5 },
      { upTo: 3,   tiles: 28,  layers: 2, kinds: 6 },
      { upTo: 8,   tiles: 40,  layers: 2, kinds: 8 },
      { upTo: 20,  tiles: 52,  layers: 3, kinds: 10 },
      { upTo: 40,  tiles: 64,  layers: 3, kinds: 12 },
      { upTo: 70,  tiles: 76,  layers: 4, kinds: 14 },
      { upTo: 100, tiles: 88,  layers: 4, kinds: 16 },
      { upTo: 999, tiles: 100, layers: 5, kinds: 18 }
    ]
  },
  // Daily puzzle: a new board every day (same for every player), with bonus coins
  dailyPuzzle: { tiles: 72, layers: 4, kinds: 14, coins: 150 },

  // Boosters: price in coins. hint = show a pair that keeps the board solvable, shuffle = re-deal the tiles left, undo = take back the last pair
  boosters: {
    hint:    { name: "Hint",    price: 60,  start: 3 },
    shuffle: { name: "Shuffle", price: 100, start: 2 },
    undo:    { name: "Undo",    price: 80,  start: 3 }
  },
  coins: { win: 20, hard: 40, perStar: 5 },
  parSeconds: 2.2,                 // ★★★ if cleared within this many seconds per tile (★★ within 2×)

  // Tile looks in the shop (face, edge = tile side, line = outline)
  tileStyles: [
    { id: "ivory",    name: "Ivory",    price: 0,    face: ["#fffdf8", "#f4ead9"], edge: "#d9b98f", line: "#b8976c" },
    { id: "blush",    name: "Blush",    price: 300,  face: ["#fff8fb", "#fcdbe7"], edge: "#e79ab6", line: "#c9718f" },
    { id: "matcha",   name: "Matcha",   price: 500,  face: ["#fafff5", "#ddf0cf"], edge: "#93c47d", line: "#6f9f5b" },
    { id: "lavender", name: "Lavender", price: 800,  face: ["#fbf9ff", "#e3dbfb"], edge: "#a99ae0", line: "#8274c0" },
    { id: "jade",     name: "Jade",     price: 1200, face: ["#f4fffb", "#cdeee2"], edge: "#4fa98a", line: "#35866a" },
    { id: "night",    name: "Night",    price: 1600, face: ["#4d4670", "#37315a"], edge: "#1e1b38", line: "#15132a" }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [50, 80, 100, 150, 200, 300, 500],
  // Ads: enabled = show ads, simulate = fake ads in the browser (the APK uses real AdMob), interstitialEvery = an interstitial every N finished rounds (0 = off)
  ads: { enabled: true, simulate: true, interstitialEvery: 3 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "mb_"
};
