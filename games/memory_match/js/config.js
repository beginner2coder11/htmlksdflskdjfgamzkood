/* ==========================================================================
   MEMORY MATCH ANIMALS — GAME CONFIG
   For ages 3 to 7. Flip two cards; if they show the same animal, they
   stay up. The voice names every animal and says its sound ("Cow! Moo!").
   Easy boards show every card for a moment first; later boards match a
   picture with its written name, for early readers. Nothing can be failed.
   Everything is drawn and made in code; the voice is the device's own.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Memory Match Animals",
  // Short line under the logo on the title screen
  tagline: "Find the animal pairs!",
  // the logo on the title screen, one entry per line
  titleLines: ["MEMORY", "MATCH"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#2a2440", "ink-2": "#6f6890", "paper": "#ffffff", "cream": "#fff8ef",
    "accent": "#ff7a45", "accent-d": "#d9572a", "green": "#2fbf71", "green-d": "#1f9154",
    "blue": "#3d8bff", "blue-d": "#2363d1", "gold": "#ffc83d", "red": "#ff5468"
  },

  // The animals: id = picture in js/pictures.js, name = what the voice and word cards say, sound = the
  // animal's sound or a fun fact (change these for another language), group = farm / wild / water
  animals: [
    { id: "cow",       name: "cow",       sound: "Moo!",                 group: "farm" },
    { id: "pig",       name: "pig",       sound: "Oink oink!",           group: "farm" },
    { id: "sheep",     name: "sheep",     sound: "Baa!",                 group: "farm" },
    { id: "hen",       name: "hen",       sound: "Cluck cluck!",         group: "farm" },
    { id: "duck",      name: "duck",      sound: "Quack quack!",         group: "farm" },
    { id: "dog",       name: "dog",       sound: "Woof woof!",           group: "farm" },
    { id: "cat",       name: "cat",       sound: "Meow!",                group: "farm" },
    { id: "chick",     name: "chick",     sound: "Cheep cheep!",         group: "farm" },
    { id: "bunny",     name: "bunny",     sound: "Hop hop hop!",         group: "farm" },
    { id: "mouse",     name: "mouse",     sound: "Squeak squeak!",       group: "farm" },
    { id: "lion",      name: "lion",      sound: "Roar!",                group: "wild" },
    { id: "zebra",     name: "zebra",     sound: "It has black and white stripes!", group: "wild" },
    { id: "elephant",  name: "elephant",  sound: "Toot! Look at its long trunk!", group: "wild" },
    { id: "monkey",    name: "monkey",    sound: "Ooh ooh, ah ah!",      group: "wild" },
    { id: "bear",      name: "bear",      sound: "Grrr!",                group: "wild" },
    { id: "fox",       name: "fox",       sound: "It has a big fluffy tail!", group: "wild" },
    { id: "owl",       name: "owl",       sound: "Hoo hoo!",             group: "wild" },
    { id: "frog",      name: "frog",      sound: "Ribbit!",              group: "wild" },
    { id: "bee",       name: "bee",       sound: "Buzz buzz!",           group: "wild" },
    { id: "bug",       name: "ladybug",   sound: "It has spots!",        group: "wild" },
    { id: "fish",      name: "fish",      sound: "Blub blub!",           group: "water" },
    { id: "whale",     name: "whale",     sound: "Splash! A whale is very big!", group: "water" },
    { id: "crab",      name: "crab",      sound: "Snip snap!",           group: "water" },
    { id: "jellyfish", name: "jellyfish", sound: "Wibble wobble!",       group: "water" },
    { id: "turtle",    name: "turtle",    sound: "Slow and steady!",     group: "water" },
    { id: "penguin",   name: "penguin",   sound: "Waddle waddle!",       group: "water" }
  ],
  groups: { farm: "farm animals", wild: "wild animals", water: "water animals" },

  // Kinds of board, for stats and colours
  sizes: {
    small: { name: "Small",  label: "Small boards",  color: "#2fbf71", coins: 1 },
    big:   { name: "Big",    label: "Big boards",    color: "#3d8bff", coins: 1 },
    words: { name: "Words",  label: "Picture + word", color: "#ff7a45", coins: 2 }
  },
  // Practice boards. pairs = how many pairs; peek = seconds every card shows first (0 = none);
  // words = one card of each pair is the animal's written name; group = only that group's animals
  practice: [
    { id: "p2",    name: "2 pairs",          kind: "small", pairs: 2,  peek: 3 },
    { id: "p3",    name: "3 pairs",          kind: "small", pairs: 3,  peek: 3 },
    { id: "p4",    name: "4 pairs",          kind: "small", pairs: 4,  peek: 2 },
    { id: "p6",    name: "6 pairs",          kind: "big",   pairs: 6,  peek: 0 },
    { id: "p8",    name: "8 pairs",          kind: "big",   pairs: 8,  peek: 0 },
    { id: "p10",   name: "10 pairs",         kind: "big",   pairs: 10, peek: 0 },
    { id: "farm",  name: "Farm animals",     kind: "big",   pairs: 6,  peek: 0, group: "farm" },
    { id: "wild",  name: "Wild animals",     kind: "big",   pairs: 6,  peek: 0, group: "wild" },
    { id: "water", name: "Water animals",    kind: "big",   pairs: 6,  peek: 0, group: "water" },
    { id: "w3",    name: "Picture + word, 3", kind: "words", pairs: 3,  peek: 3, words: true },
    { id: "w6",    name: "Picture + word, 6", kind: "words", pairs: 6,  peek: 0, words: true }
  ],

  // The Daily Match: one board by weekday (Sunday first)
  dailyByWeekday: ["p8", "p4", "farm", "w3", "wild", "p6", "water"],
  dailyBonus: 10,
  monthTrophy: 150,

  // Journey: 40 boards in bands (same fields as practice)
  journey: { count: 40, bands: [
    { from: 1,  name: "2 pairs",          kind: "small", pairs: 2,  peek: 3 },
    { from: 5,  name: "3 pairs",          kind: "small", pairs: 3,  peek: 3 },
    { from: 9,  name: "4 pairs",          kind: "small", pairs: 4,  peek: 2 },
    { from: 13, name: "5 pairs",          kind: "small", pairs: 5,  peek: 0 },
    { from: 17, name: "6 pairs",          kind: "big",   pairs: 6,  peek: 0 },
    { from: 21, name: "Picture + word",   kind: "words", pairs: 3,  peek: 3, words: true },
    { from: 25, name: "8 pairs",          kind: "big",   pairs: 8,  peek: 0 },
    { from: 29, name: "Picture + word",   kind: "words", pairs: 5,  peek: 0, words: true },
    { from: 33, name: "10 pairs",         kind: "big",   pairs: 10, peek: 0 },
    { from: 37, name: "12 pairs",         kind: "big",   pairs: 12, peek: 0 }
  ] },

  // Card backs in the shop (CSS backgrounds)
  themes: [
    { id: "paws",    name: "Paw prints", price: 0,   back: "#3d8bff", mark: "🐾" },
    { id: "leaf",    name: "Leaves",     price: 50,  back: "#2fbf71", mark: "🍃" },
    { id: "star",    name: "Stars",      price: 100, back: "#8e5bd6", mark: "⭐" },
    { id: "heart",   name: "Hearts",     price: 150, back: "#ff5a8a", mark: "💗" },
    { id: "rainbow", name: "Rainbow",    price: 220, back: "linear-gradient(135deg,#ff5468,#ff9a1f,#ffd23f,#2fbf71,#3d8bff,#8e5bd6)", mark: "🌈" },
    { id: "space",   name: "Space",      price: 320, back: "#1d2450", mark: "🚀" }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [10, 15, 20, 25, 30, 40, 60],
  voiceLang: "",
  voiceClips: { enabled: false, path: "assets/voice/", ext: "mp3" },
  // Ads: off by default (apps for children have strict ad rules; see the README)
  ads: { enabled: false, simulate: true, interstitialEvery: 0 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "mm_"
};
