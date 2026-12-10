/* ==========================================================================
   NUMBER GARDEN — GAME CONFIG
   For ages 3 to 5. Count the flowers, bees and apples in a little garden,
   plant the right number of seeds, and find the group that matches a
   number. The voice counts along with every tap; a wrong answer leads to
   counting together. From 1-5 to 1-20. Nothing can be failed. Drawn and
   made in code; plays offline.
   ========================================================================== */
window.GAME_CONFIG = {
  title: "Number Garden",
  tagline: "Count, plant and grow!",
  titleLines: ["NUMBER", "GARDEN"],
  theme: {
    "ink": "#2a2440", "ink-2": "#6f6890", "paper": "#ffffff", "cream": "#fff8ef",
    "accent": "#ff7a45", "accent-d": "#d9572a", "green": "#2fbf71", "green-d": "#1f9154",
    "blue": "#3d8bff", "blue-d": "#2363d1", "gold": "#ffc83d", "red": "#ff5468"
  },
  // Number words the voice uses (change for another language)
  numberWords: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen",
    "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"],
  // Things to count (drawn in code): one and many
  things: [
    { id: "flower", one: "flower", many: "flowers" }, { id: "bee", one: "bee", many: "bees" }, { id: "apple", one: "apple", many: "apples" },
    { id: "ladybug", one: "ladybug", many: "ladybugs" }, { id: "butterfly", one: "butterfly", many: "butterflies" }
  ],
  questionsPerGame: 6,

  sizes: {
    to5:  { name: "1 to 5",   label: "1 to 5",   color: "#ff7a45", coins: 1 },
    to10: { name: "1 to 10",  label: "1 to 10",  color: "#3d8bff", coins: 2 },
    to20: { name: "1 to 20",  label: "1 to 20",  color: "#9b5de5", coins: 2 },
    mix:  { name: "mixed",    label: "Everything", color: "#2fbf71", coins: 3 }
  },
  // Levels. modes: count (how many? tap a number), plant (plant N seeds in the soil, then tap ✓), match (find
  // the group that shows a number); min..max: the numbers asked; choices: answer buttons; rows: count things set
  // out in rows of five (easier for big numbers)
  practice: [
    { id: "c5",  name: "Count to 5",       kind: "to5",  modes: ["count"], min: 1, max: 5,  choices: 3 },
    { id: "p5",  name: "Plant to 5",       kind: "to5",  modes: ["plant"], min: 1, max: 5,  choices: 3 },
    { id: "m5",  name: "Match to 5",       kind: "to5",  modes: ["match"], min: 1, max: 5,  choices: 3 },
    { id: "c10", name: "Count to 10",      kind: "to10", modes: ["count"], min: 3, max: 10, choices: 3 },
    { id: "p10", name: "Plant to 10",      kind: "to10", modes: ["plant"], min: 3, max: 10, choices: 3 },
    { id: "m10", name: "Match to 10",      kind: "to10", modes: ["match"], min: 3, max: 10, choices: 3 },
    { id: "c20", name: "Count to 20",      kind: "to20", modes: ["count"], min: 8, max: 20, choices: 3, rows: true },
    { id: "mx",  name: "Everything",       kind: "mix",  modes: ["count", "plant", "match"], min: 1, max: 12, choices: 3 }
  ],
  dailyByWeekday: ["mx", "c5", "p5", "m5", "c10", "p10", "m10"],
  dailyBonus: 10,
  monthTrophy: 150,
  journey: { count: 40, bands: [
    { from: 1,  name: "Count to 5",          kind: "to5",  modes: ["count"],          min: 1, max: 5,  choices: 3 },
    { from: 6,  name: "Plant to 5",          kind: "to5",  modes: ["plant", "count"], min: 1, max: 5,  choices: 3 },
    { from: 11, name: "Match to 5",          kind: "to5",  modes: ["match", "count"], min: 1, max: 5,  choices: 3 },
    { from: 16, name: "Count to 10",         kind: "to10", modes: ["count"],          min: 3, max: 10, choices: 3 },
    { from: 21, name: "Plant to 10",         kind: "to10", modes: ["plant", "count"], min: 3, max: 10, choices: 3 },
    { from: 26, name: "Match to 10",         kind: "to10", modes: ["match", "count"], min: 3, max: 10, choices: 3 },
    { from: 31, name: "Count to 20",         kind: "to20", modes: ["count"],          min: 8, max: 20, choices: 3, rows: true },
    { from: 36, name: "Garden expert",       kind: "mix",  modes: ["count", "plant", "match"], min: 5, max: 20, choices: 3, rows: true }
  ] },

  // Gardens in the shop (style = how the flowers are drawn; colors = petal colours)
  themes: [
    { id: "daisy",     name: "Daisies",     price: 0,   style: "daisy",     colors: ["#ffffff", "#fff3a8", "#ffd6ec"], sky1: "#bfe8ff", sky2: "#eaf8ff" },
    { id: "tulip",     name: "Tulips",      price: 50,  style: "tulip",     colors: ["#ff5468", "#ffb020", "#ff5ab0", "#9b5de5"], sky1: "#c7e9ff", sky2: "#f2fbff" },
    { id: "sunflower", name: "Sunflowers",  price: 100, style: "sunflower", colors: ["#ffc83d", "#ffb020", "#ffd84d"], sky1: "#a8ddff", sky2: "#fff6d8" },
    { id: "poppy",     name: "Poppies",     price: 160, style: "poppy",     colors: ["#ff4b3e", "#ff7a45", "#ff3d6e"], sky1: "#bfe3ff", sky2: "#fff0ea" },
    { id: "rose",      name: "Roses",       price: 230, style: "rose",      colors: ["#e8445a", "#ff8ab0", "#fff0b0", "#ffb0b0"], sky1: "#d6e6ff", sky2: "#fff2f6" },
    { id: "night",     name: "Moon lilies", price: 330, style: "lily",      colors: ["#c9b8ff", "#9fe8ff", "#ffffff"], sky1: "#1d2450", sky2: "#3a3f7a", dark: true }
  ],

  daily: [10, 15, 20, 25, 30, 40, 60],
  voiceLang: "",
  voiceClips: { enabled: false, path: "assets/voice/", ext: "mp3" },
  ads: { enabled: false, simulate: true, interstitialEvery: 0 },
  storagePrefix: "ng_"
};
