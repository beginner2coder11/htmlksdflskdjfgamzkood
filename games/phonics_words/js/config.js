/* ==========================================================================
   PHONICS WORD BUILDER — GAME CONFIG
   For ages 4 to 7. A picture appears and the voice says its word; the
   child builds it from letter tiles, sound by sound. Tap a tile to hear its
   sound. When the word is built, the tiles light up one by one as the voice
   blends the sounds ("c… a… t… cat!"). Nothing can be failed: a wrong tile
   slides back, and after two misses the slot shows the letter it needs.
   Everything is drawn and made in code; the voice is the device's own.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Phonics Word Builder",
  // Short line under the logo on the title screen
  tagline: "Sound it out, build the word!",
  // the logo on the title screen, one entry per line
  titleLines: ["WORD", "BUILDER"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#2a2440", "ink-2": "#6f6890", "paper": "#ffffff", "cream": "#fff8ef",
    "accent": "#ff7a45", "accent-d": "#d9572a", "green": "#2fbf71", "green-d": "#1f9154",
    "blue": "#3d8bff", "blue-d": "#2363d1", "gold": "#ffc83d", "red": "#ff5468"
  },

  // Words, by group. Each needs a picture of the same name in js/pictures.js. Two-letter sounds (sh, ch, th,
  // ck, ll) become one tile each, so "fish" is built from f · i · sh.
  words: {
    a: ["cat", "hat", "van", "map", "jam", "bag", "fan", "cap", "pan"],
    e: ["bed", "hen", "pen", "net", "jet", "web", "leg", "egg"],
    i: ["pig", "bin", "lip", "pin", "wig", "zip", "six"],
    o: ["dog", "pot", "fox", "box", "log", "mop"],
    u: ["sun", "bus", "cup", "bug", "mug", "nut", "rug"],
    blend: ["frog", "crab", "drum", "flag", "tent", "hand", "lamp", "nest"],
    digraph: ["fish", "ship", "duck", "sock", "chick", "bath"]
  },
  digraphs: ["sh", "ch", "th", "ck", "ll"],
  // How the device voice says each sound. Speech engines say letter NAMES for single letters ("em" for m), and
  // spell out runs like "mmm" letter by letter, so each sound is written as a short word the voice will read as
  // one sound. For the clearest sounds, record clips (see the README).
  sounds: {
    a: "ah", b: "buh", c: "kuh", d: "duh", e: "eh", f: "fuh", g: "guh", h: "huh", i: "ih", j: "juh", k: "kuh",
    l: "luh", m: "muh", n: "nuh", o: "aw", p: "puh", q: "kwuh", r: "ruh", s: "suh", t: "tuh", u: "uh", v: "vuh",
    w: "wuh", x: "ecks", y: "yuh", z: "zuh", sh: "shh", ch: "chuh", th: "thuh", ck: "kuh", ll: "luh"
  },
  vowelColor: "#e8445a",           // vowels are red on the tiles, consonants blue (a common classroom cue)
  consonantColor: "#2363d1",
  extraLetters: "bcdfghjklmnprstvwz",  // spare tiles are picked from these (never letters in the word)
  wordsPerGame: 5,

  // Kinds of play, for stats and colours
  sizes: {
    a:       { name: "short a", label: "Short a",  color: "#ff7a45", coins: 2 },
    e:       { name: "short e", label: "Short e",  color: "#3d8bff", coins: 2 },
    i:       { name: "short i", label: "Short i",  color: "#2fbf71", coins: 2 },
    o:       { name: "short o", label: "Short o",  color: "#9b5de5", coins: 2 },
    u:       { name: "short u", label: "Short u",  color: "#ff5ab0", coins: 2 },
    mix:     { name: "mixed",   label: "Mixed",    color: "#ffb020", coins: 3 },
    blend:   { name: "blends",  label: "Blends",   color: "#16a6a0", coins: 3 },
    digraph: { name: "sh ch th ck", label: "Digraphs", color: "#d9572a", coins: 3 }
  },
  // Practice games. groups = which word groups; extra = spare tiles that aren't in the word;
  // hint = faint letters in the slots to copy (for the very first words)
  practice: [
    { id: "a",       name: "Short a words",    kind: "a",       groups: ["a"], extra: 0 },
    { id: "e",       name: "Short e words",    kind: "e",       groups: ["e"], extra: 0 },
    { id: "i",       name: "Short i words",    kind: "i",       groups: ["i"], extra: 0 },
    { id: "o",       name: "Short o words",    kind: "o",       groups: ["o"], extra: 0 },
    { id: "u",       name: "Short u words",    kind: "u",       groups: ["u"], extra: 0 },
    { id: "cvc1",    name: "Mixed words",      kind: "mix",     groups: ["a", "e", "i", "o", "u"], extra: 1 },
    { id: "cvc2",    name: "Mixed, tricky",    kind: "mix",     groups: ["a", "e", "i", "o", "u"], extra: 2 },
    { id: "blend",   name: "Blends (frog, drum)",  kind: "blend",   groups: ["blend"], extra: 1 },
    { id: "digraph", name: "sh, ch, th, ck",   kind: "digraph", groups: ["digraph"], extra: 1 },
    { id: "all",     name: "Everything",       kind: "mix",     groups: ["a", "e", "i", "o", "u", "blend", "digraph"], extra: 2 }
  ],

  // The Daily Words: five words from these practice games, by weekday (Sunday first)
  dailyByWeekday: ["cvc1", "a", "e", "i", "o", "u", "all"],
  dailyBonus: 10,
  monthTrophy: 150,

  // Journey: 40 levels in bands (same fields as practice)
  journey: { count: 40, bands: [
    { from: 1,  name: "Short a",        kind: "a",       groups: ["a"], extra: 0, hint: true },
    { from: 5,  name: "Short e",        kind: "e",       groups: ["e"], extra: 0, hint: true },
    { from: 9,  name: "Short i",        kind: "i",       groups: ["i"], extra: 0 },
    { from: 13, name: "Short o",        kind: "o",       groups: ["o"], extra: 0 },
    { from: 17, name: "Short u",        kind: "u",       groups: ["u"], extra: 0 },
    { from: 21, name: "Mixed words",    kind: "mix",     groups: ["a", "e", "i", "o", "u"], extra: 1 },
    { from: 25, name: "Mixed, tricky",  kind: "mix",     groups: ["a", "e", "i", "o", "u"], extra: 2 },
    { from: 29, name: "Blends",         kind: "blend",   groups: ["blend"], extra: 1 },
    { from: 33, name: "sh, ch, th, ck", kind: "digraph", groups: ["digraph"], extra: 1 },
    { from: 37, name: "Everything",     kind: "mix",     groups: ["a", "e", "i", "o", "u", "blend", "digraph"], extra: 2 }
  ] },

  // Desks in the shop: the table the game sits on
  themes: [
    { id: "desk",   name: "Desk",       price: 0,   kind: "desk",   bg: "#f3dcb8", bg2: "#ead0a8", tile: "#fff7e6" },
    { id: "chalk",  name: "Chalkboard", price: 50,  kind: "chalk",  bg: "#2f5d4a", bg2: "#2a5342", tile: "#fff7e6", dark: true },
    { id: "garden", name: "Garden",     price: 100, kind: "garden", bg: "#a6dd84", bg2: "#98d475", tile: "#fff7e6" },
    { id: "sea",    name: "Under sea",  price: 160, kind: "sea",    bg: "#6cc4e8", bg2: "#5ab6dd", tile: "#fff7e6" },
    { id: "candy",  name: "Candy",      price: 230, kind: "candy",  bg: "#ffe0ef", bg2: "#ffd0e6", tile: "#ffffff" },
    { id: "space",  name: "Space",      price: 330, kind: "space",  bg: "#1d2450", bg2: "#2a3470", tile: "#fff7e6", dark: true }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [10, 15, 20, 25, 30, 40, 60],
  voiceLang: "",
  voiceClips: { enabled: false, path: "assets/voice/", ext: "mp3" },
  // Ads: off by default (apps for children have strict ad rules; see the README)
  ads: { enabled: false, simulate: true, interstitialEvery: 0 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "pw_"
};
