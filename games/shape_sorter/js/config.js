/* ==========================================================================
   SHAPE & COLOR SORTER — GAME CONFIG
   For ages 2 to 5. Drag friendly shapes into the holes they fit, into
   baskets of their colour or shape, or into the big or small box. The
   voice names every shape and colour as it's touched. Nothing can be
   failed: a wrong spot just sends the piece back. Everything is drawn and
   made in code; the voice is the device's own. Plays offline.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Shape & Color Sorter",
  // Short line under the logo on the title screen
  tagline: "Drag, drop and learn!",
  // the logo on the title screen, one entry per line
  titleLines: ["SHAPE", "SORTER"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#2a2440", "ink-2": "#6f6890", "paper": "#ffffff", "cream": "#fff8ef",
    "accent": "#ff7a45", "accent-d": "#d9572a", "green": "#2fbf71", "green-d": "#1f9154",
    "blue": "#3d8bff", "blue-d": "#2363d1", "gold": "#ffc83d", "red": "#ff5468"
  },

  // The shapes and colours, easiest first, and how the voice says them (change for another language)
  shapeOrder: ["circle", "square", "triangle", "star", "heart", "rectangle", "oval", "diamond", "moon", "cross", "pentagon", "hexagon"],
  shapeNames: { circle: "circle", square: "square", triangle: "triangle", star: "star", heart: "heart", rectangle: "rectangle", oval: "oval", diamond: "diamond", moon: "moon", cross: "cross", pentagon: "pentagon", hexagon: "hexagon" },
  colorOrder: ["red", "blue", "yellow", "green", "orange", "purple", "pink", "brown"],
  colorNames: { red: "red", blue: "blue", yellow: "yellow", green: "green", orange: "orange", purple: "purple", pink: "pink", brown: "brown" },
  colors: { red: "#ff4d5e", blue: "#3d8bff", yellow: "#ffd23f", green: "#3fbf5a", orange: "#ff9a1f", purple: "#9b5de5", pink: "#ff7eb6", brown: "#a0673a" },
  sizeNames: { big: "big", middle: "middle-sized", small: "small" },
  eyes: true,                      // friendly faces on the pieces
  rounds: 3,                       // rounds in one play

  // Kinds of rounds, for stats and colours
  sizes: {
    holes: { name: "Holes",  label: "Shape holes",  color: "#ff7a45", coins: 6 },
    color: { name: "Colors", label: "Sort colours", color: "#3d8bff", coins: 6 },
    shape: { name: "Shapes", label: "Sort shapes",  color: "#2fbf71", coins: 6 },
    size:  { name: "Sizes",  label: "Big & small",  color: "#9b5de5", coins: 6 }
  },
  // Practice. type = holes / color / shape / size; targets = holes or baskets; pieces = how many to sort;
  // shapes / colors = which ones can appear (the first N of shapeOrder / colorOrder)
  practice: [
    { id: "holes2", name: "2 holes",          type: "holes", targets: 2, shapes: 3 },
    { id: "holes4", name: "4 holes",          type: "holes", targets: 4, shapes: 6 },
    { id: "holes6", name: "6 holes",          type: "holes", targets: 6, shapes: 12 },
    { id: "color2", name: "2 colours",        type: "color", targets: 2, pieces: 4, colors: 4, shapes: 3 },
    { id: "color3", name: "3 colours",        type: "color", targets: 3, pieces: 6, colors: 6, shapes: 5 },
    { id: "color4", name: "4 colours",        type: "color", targets: 4, pieces: 8, colors: 8, shapes: 6 },
    { id: "shape2", name: "2 shapes",         type: "shape", targets: 2, pieces: 4, shapes: 4 },
    { id: "shape3", name: "3 shapes",         type: "shape", targets: 3, pieces: 6, shapes: 8 },
    { id: "size2",  name: "Big & small",      type: "size",  targets: 2, pieces: 4, shapes: 4 },
    { id: "size3",  name: "Big, middle, small", type: "size", targets: 3, pieces: 6, shapes: 6 }
  ],

  // The Daily Play: three rounds in a row, from these practice rounds by weekday (Sunday first)
  dailyByWeekday: [["holes4", "color3", "size2"], ["holes2", "color2", "shape2"], ["holes4", "shape2", "size2"], ["color3", "holes4", "shape3"],
                   ["holes4", "color3", "size3"], ["shape3", "color3", "holes4"], ["holes6", "color4", "size3"]],
  dailyBonus: 10,
  monthTrophy: 150,

  // Journey: 40 levels in bands (same fields as practice), getting a little harder each band
  journey: { count: 40, bands: [
    { from: 1,  name: "Shape holes",  type: "holes", targets: 2, shapes: 3 },
    { from: 5,  name: "Colours",      type: "color", targets: 2, pieces: 4, colors: 4, shapes: 3 },
    { from: 9,  name: "More holes",   type: "holes", targets: 3, shapes: 5 },
    { from: 13, name: "Shapes",       type: "shape", targets: 2, pieces: 4, shapes: 4 },
    { from: 17, name: "Big & small",  type: "size",  targets: 2, pieces: 4, shapes: 4 },
    { from: 21, name: "More colours", type: "color", targets: 3, pieces: 6, colors: 6, shapes: 5 },
    { from: 25, name: "Four holes",   type: "holes", targets: 4, shapes: 8 },
    { from: 29, name: "More shapes",  type: "shape", targets: 3, pieces: 6, shapes: 8 },
    { from: 33, name: "Three sizes",  type: "size",  targets: 3, pieces: 6, shapes: 8 },
    { from: 37, name: "Big sort",     type: "color", targets: 4, pieces: 8, colors: 8, shapes: 8 }
  ] },

  // Playrooms in the shop: the floor the game sits on
  themes: [
    { id: "room",   name: "Playroom", price: 0,   kind: "room",   bg: "#f3dcb8", bg2: "#ead0a8" },
    { id: "garden", name: "Garden",   price: 50,  kind: "garden", bg: "#a6dd84", bg2: "#98d475" },
    { id: "beach",  name: "Beach",    price: 100, kind: "beach",  bg: "#f7e3ac", bg2: "#7fd0f0" },
    { id: "snow",   name: "Snow",     price: 150, kind: "snow",   bg: "#eef6ff", bg2: "#dbe9f8" },
    { id: "candy",  name: "Candy",    price: 220, kind: "candy",  bg: "#ffe0ef", bg2: "#ffd0e6" },
    { id: "space",  name: "Space",    price: 320, kind: "space",  bg: "#1d2450", bg2: "#2a3470", dark: true }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [10, 15, 20, 25, 30, 40, 60],
  voiceLang: "",
  voiceClips: { enabled: false, path: "assets/voice/", ext: "mp3" },
  // Ads: off by default (apps for children have strict ad rules; see the README)
  ads: { enabled: false, simulate: true, interstitialEvery: 0 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "ss_"
};
