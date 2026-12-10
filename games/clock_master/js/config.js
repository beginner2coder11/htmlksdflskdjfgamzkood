/* ==========================================================================
   CLOCK MASTER — GAME CONFIG
   For ages 5 to 8. Learn to tell the time on a friendly clock: read the
   clock and pick the time, drag the hands to show a time, and match
   digital times to clock faces. From o'clock to half past, quarter past
   and to, then five-minute times. The voice reads every time. Nothing can
   be failed. Everything is drawn and made in code; plays offline.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Clock Master",
  // Short line under the logo on the title screen
  tagline: "Learn to tell the time!",
  // the logo on the title screen, one entry per line
  titleLines: ["CLOCK", "MASTER"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#2a2440", "ink-2": "#6f6890", "paper": "#ffffff", "cream": "#fff8ef",
    "accent": "#ff7a45", "accent-d": "#d9572a", "green": "#2fbf71", "green-d": "#1f9154",
    "blue": "#3d8bff", "blue-d": "#2363d1", "gold": "#ffc83d", "red": "#ff5468"
  },

  // Time words (change for another language). {h} is the hour; {n} the next hour; {m} minutes in words
  words: {
    oclock: "{h} o'clock", half: "half past {h}", qpast: "quarter past {h}", qto: "quarter to {n}",
    past: "{m} past {h}", to: "{m} to {n}",
    mins: { 5: "five", 10: "ten", 20: "twenty", 25: "twenty-five" }
  },
  // Little moments of the day, used in "show me" questions (emoji, words, the hour it usually happens)
  routines: [
    { e: "🥣", t: "Breakfast", hours: [7, 8] }, { e: "🎒", t: "School starts", hours: [8, 9] }, { e: "🍎", t: "Snack time", hours: [10, 3] },
    { e: "🥪", t: "Lunch", hours: [12, 1] }, { e: "⚽", t: "Play time", hours: [4, 5] }, { e: "🍝", t: "Dinner", hours: [6, 5] },
    { e: "🛁", t: "Bath time", hours: [7, 6] }, { e: "📚", t: "Story time", hours: [7, 8] }, { e: "🌙", t: "Bedtime", hours: [8, 7] }
  ],
  questionsPerGame: 8,

  // Kinds of play, for stats and colours. steps = which minutes can appear
  sizes: {
    hour:    { name: "o'clock",     label: "O'clock",       color: "#ff7a45", coins: 1 },
    half:    { name: "half past",   label: "Half past",     color: "#3d8bff", coins: 1 },
    quarter: { name: "quarters",    label: "Quarters",      color: "#2fbf71", coins: 2 },
    digital: { name: "digital",     label: "Digital",       color: "#9b5de5", coins: 2 },
    five:    { name: "5 minutes",   label: "Five minutes",  color: "#ff5ab0", coins: 2 },
    mix:     { name: "mixed",       label: "Mixed",         color: "#ffb020", coins: 2 }
  },
  // Practice games. steps = minutes that can appear; modes = question types (read: pick the time;
  // set: drag the hands; digital: match a digital time to a clock); show = how answers are written
  // (words / digital / both); halves = shade the "past" and "to" halves of the clock
  practice: [
    { id: "hr",  name: "O'clock",              kind: "hour",    steps: [0],             modes: ["read", "set"], show: "words", choices: 3 },
    { id: "hf",  name: "Half past",            kind: "half",    steps: [0, 30],         modes: ["read", "set"], show: "words", choices: 3 },
    { id: "qt",  name: "Quarter past & to",    kind: "quarter", steps: [0, 15, 30, 45], modes: ["read", "set"], show: "words", choices: 4, halves: true },
    { id: "dg",  name: "Digital to clock",     kind: "digital", steps: [0, 15, 30, 45], modes: ["digital", "read"], show: "digital", choices: 3 },
    { id: "fv",  name: "Five minutes",         kind: "five",    steps: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], modes: ["read", "set"], show: "both", choices: 4, halves: true },
    { id: "mx",  name: "Everything",           kind: "mix",     steps: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], modes: ["read", "set", "digital"], show: "both", choices: 4 }
  ],

  // The Daily Clock: one practice game by weekday (Sunday first)
  dailyByWeekday: ["mx", "hr", "hf", "qt", "dg", "fv", "qt"],
  dailyBonus: 10,
  monthTrophy: 150,

  // Journey: 40 levels in bands (same fields as practice)
  journey: { count: 40, bands: [
    { from: 1,  name: "Read o'clock",       kind: "hour",    steps: [0],             modes: ["read"],         show: "words", choices: 3 },
    { from: 5,  name: "Set o'clock",        kind: "hour",    steps: [0],             modes: ["set", "read"],  show: "words", choices: 3 },
    { from: 9,  name: "Read half past",     kind: "half",    steps: [0, 30],         modes: ["read"],         show: "words", choices: 3 },
    { from: 13, name: "Set half past",      kind: "half",    steps: [0, 30],         modes: ["set", "read"],  show: "words", choices: 3 },
    { from: 17, name: "Read quarters",      kind: "quarter", steps: [0, 15, 30, 45], modes: ["read"],         show: "words", choices: 4, halves: true },
    { from: 21, name: "Set quarters",       kind: "quarter", steps: [0, 15, 30, 45], modes: ["set", "read"],  show: "words", choices: 4, halves: true },
    { from: 25, name: "Digital to clock",   kind: "digital", steps: [0, 15, 30, 45], modes: ["digital", "read"], show: "digital", choices: 3 },
    { from: 29, name: "Read five minutes",  kind: "five",    steps: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], modes: ["read"], show: "both", choices: 4, halves: true },
    { from: 33, name: "Set five minutes",   kind: "five",    steps: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], modes: ["set", "read"], show: "both", choices: 4 },
    { from: 37, name: "Everything",         kind: "mix",     steps: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], modes: ["read", "set", "digital"], show: "both", choices: 4 }
  ] },

  // Clock faces in the shop: rim, face, number and hand colours
  themes: [
    { id: "classic",  name: "Classic",    price: 0,   rim: "#3d8bff", face: "#ffffff", num: "#2a2440", hour: "#ff5468", min: "#2363d1", bg: "#e8f3ff" },
    { id: "sun",      name: "Sunshine",   price: 50,  rim: "#ffb020", face: "#fff8e1", num: "#7a4a00", hour: "#ff5468", min: "#2363d1", bg: "#fff3d6" },
    { id: "melon",    name: "Watermelon", price: 100, rim: "#2fbf71", face: "#ffe1e6", num: "#1f6d43", hour: "#e8445a", min: "#1f6d43", bg: "#e4f8ec" },
    { id: "ocean",    name: "Ocean",      price: 160, rim: "#16a6a0", face: "#e8fbff", num: "#0d4f6b", hour: "#ff7a45", min: "#0d4f6b", bg: "#dcf4fa" },
    { id: "candy",    name: "Candy",      price: 230, rim: "#ff5ab0", face: "#fff0f8", num: "#8e2a63", hour: "#9b5de5", min: "#ff5ab0", bg: "#ffe6f3" },
    { id: "night",    name: "Night sky",  price: 330, rim: "#ffc83d", face: "#1d2450", num: "#ffffff", hour: "#ff7a45", min: "#7fd0ff", bg: "#2a3470", dark: true }
  ],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [10, 15, 20, 25, 30, 40, 60],
  voiceLang: "",
  voiceClips: { enabled: false, path: "assets/voice/", ext: "mp3" },
  // Ads: off by default (apps for children have strict ad rules; see the README)
  ads: { enabled: false, simulate: true, interstitialEvery: 0 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "cm_"
};
