/* ==========================================================================
   MONEY SHOP — GAME CONFIG
   For ages 5 to 8. Run a little market stall: count coins, pay for snacks
   and toys with the right coins, and work out the change. From pennies up
   to dollars. The voice reads every price. Nothing can be failed.
   Coins and stalls are drawn in code; items are emoji; plays offline.
   ========================================================================== */
window.GAME_CONFIG = {
  title: "Money Shop",
  tagline: "Count coins and go shopping!",
  titleLines: ["MONEY", "SHOP"],
  theme: {
    "ink": "#2a2440", "ink-2": "#6f6890", "paper": "#ffffff", "cream": "#fff8ef",
    "accent": "#ff7a45", "accent-d": "#d9572a", "green": "#2fbf71", "green-d": "#1f9154",
    "blue": "#3d8bff", "blue-d": "#2363d1", "gold": "#ffc83d", "red": "#ff5468"
  },

  // Money. Values are in the smallest unit (cents). To reskin for another currency, change the coins and words
  // (e.g. pounds: 1p 2p 5p 10p 20p 50p £1 £2 with sym "£", small "p", big "pound").
  money: { sym: "$", small: "¢", one: "cent", many: "cents", bigOne: "dollar", bigMany: "dollars", and: "and", per: 100 },
  // Coins and notes: value, how it looks (c1 → c2 gradient, ring colour, size 0..1), bill = paper money
  coins: [
    { v: 1,   c1: "#f0a36b", c2: "#b8642c", ring: "#8e4a1c", size: 0.78 },
    { v: 5,   c1: "#eef1f6", c2: "#a7b0c0", ring: "#7c8596", size: 0.9 },
    { v: 10,  c1: "#f4f6fa", c2: "#b8c0cf", ring: "#8790a2", size: 0.72 },
    { v: 25,  c1: "#f7f8fb", c2: "#aab3c4", ring: "#7c8596", size: 1.0 },
    { v: 100, bill: true, c1: "#a8e6b0", c2: "#5fbf74", ring: "#2f7a42", size: 1.0 },
    { v: 500, bill: true, c1: "#c9d8ff", c2: "#7f9cf0", ring: "#3b55a8", size: 1.0 }
  ],
  // Things to buy (emoji and name)
  items: [
    { e: "🍎", n: "apple" }, { e: "🍌", n: "banana" }, { e: "🍪", n: "cookie" }, { e: "🧁", n: "cupcake" }, { e: "🍦", n: "ice cream" },
    { e: "🥕", n: "carrot" }, { e: "🍓", n: "strawberry" }, { e: "🧃", n: "juice box" }, { e: "🍩", n: "donut" }, { e: "🥨", n: "pretzel" },
    { e: "🎈", n: "balloon" }, { e: "✏️", n: "pencil" }, { e: "🧸", n: "teddy bear" }, { e: "⚽", n: "ball" }, { e: "🪁", n: "kite" },
    { e: "🖍️", n: "crayon" }, { e: "📒", n: "notebook" }, { e: "🦆", n: "rubber duck" }, { e: "🍉", n: "watermelon" }, { e: "🥐", n: "croissant" },
    { e: "🍐", n: "pear" }, { e: "🍋", n: "lemon" }, { e: "🎨", n: "paint set" }, { e: "🪀", n: "yo-yo" }
  ],
  questionsPerGame: 6,

  // Kinds of play (stats and colours)
  sizes: {
    pennies:  { name: "pennies",   label: "Pennies",        color: "#c8783c", coins: 1 },
    fives:    { name: "1¢ and 5¢", label: "1¢ and 5¢",      color: "#7c8596", coins: 1 },
    dimes:    { name: "dimes",     label: "Up to 10¢",      color: "#3d8bff", coins: 2 },
    quarters: { name: "quarters",  label: "Up to 25¢",      color: "#2fbf71", coins: 2 },
    dollars:  { name: "dollars",   label: "Dollars",        color: "#1f9154", coins: 2 },
    change:   { name: "change",    label: "Change",         color: "#ff5ab0", coins: 3 },
    mix:      { name: "mixed",     label: "Everything",     color: "#ffb020", coins: 3 }
  },
  // Levels. modes: count (how much money is this?), pay (tap coins to pay the price), change (how much back?).
  // coins: which coins and notes are used; max: highest price/total; step: prices are multiples of this;
  // total: show the running total while paying; choices: answer buttons
  practice: [
    { id: "p1",  name: "Pennies",         kind: "pennies",  modes: ["count", "pay"],  coins: [1],                  max: 10,  step: 1, total: true,  choices: 3 },
    { id: "p5",  name: "1¢ and 5¢",       kind: "fives",    modes: ["count", "pay"],  coins: [1, 5],               max: 20,  step: 1, total: true,  choices: 3 },
    { id: "p10", name: "Add dimes",       kind: "dimes",    modes: ["count", "pay"],  coins: [1, 5, 10],           max: 50,  step: 1, total: true,  choices: 4 },
    { id: "p25", name: "Add quarters",    kind: "quarters", modes: ["count", "pay"],  coins: [1, 5, 10, 25],       max: 99,  step: 1, total: true,  choices: 4 },
    { id: "pd",  name: "Dollars",         kind: "dollars",  modes: ["count", "pay"],  coins: [5, 10, 25, 100],     max: 300, step: 5, total: true,  choices: 4 },
    { id: "ch",  name: "Change",          kind: "change",   modes: ["change"],        coins: [5, 10, 25, 100],     max: 95,  step: 5, total: true,  choices: 4 },
    { id: "mx",  name: "Everything",      kind: "mix",      modes: ["count", "pay", "change"], coins: [1, 5, 10, 25, 100], max: 99, step: 1, total: false, choices: 4 }
  ],
  dailyByWeekday: ["mx", "p1", "p5", "p10", "p25", "pd", "ch"],
  dailyBonus: 10,
  monthTrophy: 150,

  journey: { count: 40, bands: [
    { from: 1,  name: "Count pennies",       kind: "pennies",  modes: ["count"],          coins: [1],              max: 10,  step: 1, total: true,  choices: 3 },
    { from: 5,  name: "Pay with pennies",    kind: "pennies",  modes: ["pay", "count"],   coins: [1],              max: 10,  step: 1, total: true,  choices: 3 },
    { from: 9,  name: "Count 1¢ and 5¢",     kind: "fives",    modes: ["count"],          coins: [1, 5],           max: 20,  step: 1, total: true,  choices: 3 },
    { from: 13, name: "Pay with 1¢ and 5¢",  kind: "fives",    modes: ["pay", "count"],   coins: [1, 5],           max: 20,  step: 1, total: true,  choices: 3 },
    { from: 17, name: "Add dimes",           kind: "dimes",    modes: ["count", "pay"],   coins: [1, 5, 10],       max: 50,  step: 1, total: true,  choices: 4 },
    { from: 21, name: "Add quarters",        kind: "quarters", modes: ["count", "pay"],   coins: [1, 5, 10, 25],   max: 99,  step: 1, total: true,  choices: 4 },
    { from: 25, name: "Pay without peeking", kind: "quarters", modes: ["pay", "count"],   coins: [1, 5, 10, 25],   max: 99,  step: 1, total: false, choices: 4 },
    { from: 29, name: "Dollars",             kind: "dollars",  modes: ["count", "pay"],   coins: [5, 10, 25, 100], max: 300, step: 5, total: true,  choices: 4 },
    { from: 33, name: "Change",              kind: "change",   modes: ["change"],         coins: [5, 10, 25, 100], max: 95,  step: 5, total: true,  choices: 4 },
    { from: 37, name: "Everything",          kind: "mix",      modes: ["count", "pay", "change"], coins: [1, 5, 10, 25, 100], max: 99, step: 1, total: false, choices: 4 }
  ] },

  // Market stalls in the shop: awning stripes, wall and counter colours
  themes: [
    { id: "berry",  name: "Berry stall",  price: 0,   a1: "#ff5468", a2: "#ffffff", wall: "#fff3e6", wood: "#d9925a", wood2: "#b86f3a", bg: "#ffe9dc" },
    { id: "mint",   name: "Mint stall",   price: 50,  a1: "#2fbf71", a2: "#ffffff", wall: "#effbf3", wood: "#d8a06a", wood2: "#b07a45", bg: "#e2f7ea" },
    { id: "sky",    name: "Sky stall",    price: 100, a1: "#3d8bff", a2: "#ffe066", wall: "#eef5ff", wood: "#c98d5b", wood2: "#a26a3b", bg: "#e3efff" },
    { id: "lemon",  name: "Lemonade",     price: 160, a1: "#ffc83d", a2: "#fff7d6", wall: "#fffbe8", wood: "#e0a96f", wood2: "#bb8248", bg: "#fff4cc" },
    { id: "candy",  name: "Candy shop",   price: 230, a1: "#ff5ab0", a2: "#b48cff", wall: "#fff0fa", wood: "#d79a7a", wood2: "#b27255", bg: "#ffe3f3" },
    { id: "night",  name: "Night market", price: 330, a1: "#9b5de5", a2: "#ffc83d", wall: "#2c2a52", wood: "#8a5a3b", wood2: "#6b4128", bg: "#1f1d3d", dark: true }
  ],

  daily: [10, 15, 20, 25, 30, 40, 60],
  voiceLang: "",
  voiceClips: { enabled: false, path: "assets/voice/", ext: "mp3" },
  ads: { enabled: false, simulate: true, interstitialEvery: 0 },
  storagePrefix: "ms_"
};
