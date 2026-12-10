/* ==========================================================================
   ABC TRACE & SOUND — GAME CONFIG
   Kids trace capital letters, small letters and numbers with a finger,
   following arrows in the right stroke order, then hear the letter, its
   sound and a word with a picture ("A says ah. A is for apple!"). Every
   letter, picture and sound is made in code; the voice uses the device's
   own text-to-speech, so it works offline. A Letter of the Day with a
   calendar and trophies, a 36-step Journey (Aa to Zz, then 0 to 9) and
   free practice of any letter.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "ABC Trace & Sound",
  // Short line under the logo on the title screen
  tagline: "Trace it, hear it, learn it!",
  // the logo on the title screen, one entry per line
  titleLines: ["ABC", "TRACE"],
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

  // What can be traced. name = the short label, label = the long one, coins = coins for each letter traced
  sizes: {
    upper: { name: "ABC", label: "Capital letters", coins: 5, color: "#ff7a45" },
    lower: { name: "abc", label: "Small letters",   coins: 5, color: "#3d8bff" },
    num:   { name: "123", label: "Numbers",         coins: 5, color: "#2fbf71" }
  },
  // The words, the sound each letter makes and the picture (any id from js/pictures.js). The sound is read by
  // the device's voice, so spell it the way it should be said: a short vowel + "uh" reads far better than "fff"
  // (which some voices spell out as "F F F"). Change the words for another language or accent.
  letters: {
    A: ["apple", "ah", "apple"],      B: ["ball", "buh", "ball"],     C: ["cat", "kuh", "cat"],
    D: ["duck", "duh", "duck"],       E: ["egg", "eh", "egg"],        F: ["fish", "fuh", "fish"],
    G: ["grapes", "guh", "grapes"],   H: ["hat", "huh", "hat"],       I: ["ice cream", "eye", "icecream"],
    J: ["jellyfish", "juh", "jellyfish"], K: ["kite", "kuh", "kite"], L: ["lion", "luh", "lion"],
    M: ["moon", "muh", "moon"],       N: ["nest", "nuh", "nest"],     O: ["orange", "aw", "orange"],
    P: ["pig", "puh", "pig"],         Q: ["quilt", "kwuh", "quilt"],  R: ["rainbow", "ruh", "rainbow"],
    S: ["sun", "sss", "sun"],         T: ["tree", "tuh", "tree"],     U: ["umbrella", "uh", "umbrella"],
    V: ["van", "vuh", "van"],         W: ["watermelon", "wuh", "watermelon"], X: ["xylophone", "zuh", "xylophone"],
    Y: ["yo-yo", "yuh", "yoyo"],      Z: ["zebra", "zuh", "zebra"]
  },
  // How each letter's name is said ("ay", not "a", so it isn't read as the word "a"). Use "zed" for British English.
  letterNames: { A: "ay", B: "bee", C: "see", D: "dee", E: "ee", F: "eff", G: "jee", H: "aitch", I: "eye", J: "jay", K: "kay", L: "ell", M: "em",
    N: "en", O: "oh", P: "pee", Q: "cue", R: "ar", S: "ess", T: "tee", U: "you", V: "vee", W: "double-you", X: "ex", Y: "why", Z: "zee" },
  // The voice. voiceLang = the language/accent to look for (blank = the device's). voiceClips: play your own
  // recordings instead of the device voice. Put them in assets/voice/ named as `node tools/voice-lines.js` lists
  // (any missing line falls back to the device voice), then set enabled: true.
  voiceLang: "",
  voiceClips: { enabled: false, path: "assets/voice/", ext: "mp3" },
  // Number words, and the picture counted for each number (0 = an empty nest)
  numbers: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"],
  numberPics: ["nest", "sun", "ball", "fish", "apple", "star", "egg", "duck", "balloon", "orange"],
  // How close the finger must stay to the line, in handwriting units (the letters are 100 units tall). Bigger = easier.
  tolerance: 17,

  // The Letter of the Day: big and small letter one after the other (the same letter for everyone that day)
  dailyBonus: 15,                  // extra coins for the Letter of the Day
  monthTrophy: 200,                // coins for doing every Letter of the Day of a month
  dailyByWeekday: ["upper", "upper", "upper", "upper", "upper", "upper", "upper"],

  // Journey: Aa, Bb … Zz (big then small letter), then the numbers 0 to 9
  journey: { count: 36, bands: [[1, "upper"], [27, "num"]] },

  // Crayons in the shop: crayon = the colour you write with, paper = the writing card
  themes: [
    { id: "red",     name: "Red",     price: 0,   crayon: "#ef3b3b", paper: "#ffffff", bg: "#fff3e6" },
    { id: "blue",    name: "Blue",    price: 60,  crayon: "#2a6fe0", paper: "#ffffff", bg: "#e8f2ff" },
    { id: "green",   name: "Green",   price: 100, crayon: "#1fa65a", paper: "#fbfff6", bg: "#e6f7ea" },
    { id: "purple",  name: "Purple",  price: 150, crayon: "#8e3bd6", paper: "#fffaff", bg: "#f3e9ff" },
    { id: "orange",  name: "Orange",  price: 200, crayon: "#ff7a1a", paper: "#fffdf7", bg: "#fff0dc" },
    { id: "rainbow", name: "Rainbow", price: 400, crayon: "rainbow", paper: "#ffffff", bg: "#fff6fb" }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [10, 15, 20, 25, 30, 40, 60],
  // Ads: off by default (apps for children have strict ad rules; see the README). enabled = show ads,
  // simulate = fake ads in the browser, interstitialEvery = an interstitial every N rounds (0 = off)
  ads: { enabled: false, simulate: true, interstitialEvery: 0 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "abc_"
};
