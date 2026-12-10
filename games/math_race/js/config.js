/* ==========================================================================
   MATH RACE — GAME CONFIG
   Race against two rival cars by answering sums. Every right answer
   zooms your car forward; three in a row fires a turbo boost. Wrong
   answers never end the race: try again while the rivals keep driving.
   Addition, subtraction, missing numbers, times tables and division, a
   Daily Race (the same for everyone), a 60-race Journey and free practice.
   Everything (track, cars, sounds) is made in code; questions can be read
   aloud by the device's voice. Plays offline.
   ========================================================================== */
window.GAME_CONFIG = {
  // Game name (browser tab, app name default)
  title: "Math Race",
  // Short line under the logo on the title screen
  tagline: "Answer fast, drive faster!",
  // the logo on the title screen, one entry per line
  titleLines: ["MATH", "RACE"],
  // UI colours (buttons, panels, text): CSS variables from css/style.css
  theme: {
    "ink": "#2a2440", "ink-2": "#6f6890", "paper": "#ffffff", "cream": "#fff8ef",
    "accent": "#ff7a45", "accent-d": "#d9572a", "green": "#2fbf71", "green-d": "#1f9154",
    "blue": "#3d8bff", "blue-d": "#2363d1", "gold": "#ffc83d", "red": "#ff5468"
  },

  raceLength: 10,                  // right answers to reach the finish line (a turbo boost gets you there sooner)
  turboEvery: 3,                   // right answers in a row for a turbo boost (0 = no turbo)
  rivalSpread: 1.3,                // the second rival is this much slower than the first

  // Kinds of sums, for stats and colours
  sizes: {
    add:  { name: "Add",      label: "Adding",          color: "#2fbf71", coins: 10, sym: "+" },
    sub:  { name: "Subtract", label: "Taking away",     color: "#3d8bff", coins: 10, sym: "−" },
    mix:  { name: "Mix",      label: "Add & take away", color: "#8e5bd6", coins: 12, sym: "±" },
    miss: { name: "Missing",  label: "Missing numbers", color: "#ff9a1f", coins: 14, sym: "?" },
    mul:  { name: "Times",    label: "Times tables",    color: "#ff5468", coins: 14, sym: "×" },
    div:  { name: "Divide",   label: "Dividing",        color: "#00a3a3", coins: 16, sym: "÷" }
  },
  // Practice races. op / max / tables as in js/maths.js; pace = the faster rival's seconds per question;
  // input "pad" = type the answer on a number pad, "choices" = tap one of n answers; read = read questions aloud
  practice: [
    { id: "add5",   name: "+ up to 5",       op: "add",  max: 5,   pace: 7,   read: true },
    { id: "add10",  name: "+ up to 10",      op: "add",  max: 10,  pace: 6.5, read: true },
    { id: "add20",  name: "+ up to 20",      op: "add",  max: 20,  pace: 6.5, n: 4 },
    { id: "add100", name: "+ up to 100",     op: "add",  max: 100, pace: 9,   input: "pad" },
    { id: "sub10",  name: "− up to 10",      op: "sub",  max: 10,  pace: 6.5, read: true },
    { id: "sub20",  name: "− up to 20",      op: "sub",  max: 20,  pace: 6.5, n: 4 },
    { id: "sub100", name: "− up to 100",     op: "sub",  max: 100, pace: 10,  input: "pad" },
    { id: "mix10",  name: "+ − up to 10",    op: "mix",  max: 10,  pace: 6.5 },
    { id: "mix20",  name: "+ − up to 20",    op: "mix",  max: 20,  pace: 7,   n: 4 },
    { id: "miss10", name: "? up to 10",      op: "miss", max: 10,  pace: 7.5 },
    { id: "miss20", name: "? up to 20",      op: "miss", max: 20,  pace: 8,   n: 4 },
    { id: "mul2510", name: "× 2, 5, 10",     op: "mul",  tables: [2, 5, 10], pace: 6, n: 4 },
    { id: "mul34",  name: "× 3, 4",          op: "mul",  tables: [3, 4], pace: 6.5, n: 4 },
    { id: "mulall", name: "× 2 to 10",       op: "mul",  tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], pace: 7, input: "pad" },
    { id: "div",    name: "÷ 2 to 10",       op: "div",  tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], pace: 7.5, input: "pad" }
  ],
  // practice a single times table: × 2 … × 12
  tables: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],

  // The Daily Race: which practice race each weekday uses (Sunday first), a little faster than practice
  dailyByWeekday: ["mul2510", "add10", "sub10", "mix10", "add20", "miss10", "mix20"],
  dailyBonus: 15,
  monthTrophy: 200,

  // Journey: 60 races in steps. Each band runs from its "from" race to the next band; pace goes from its first
  // number to its second across the band (the rival gets faster)
  journey: { count: 60, bands: [
    { from: 1,  name: "+ to 5",     op: "add",  max: 5,   pace: [8, 6.5],  read: true },
    { from: 6,  name: "+ to 10",    op: "add",  max: 10,  pace: [7.5, 6],  read: true },
    { from: 11, name: "− to 10",    op: "sub",  max: 10,  pace: [7.5, 6],  read: true },
    { from: 16, name: "+ − to 10",  op: "mix",  max: 10,  pace: [7, 5.5] },
    { from: 21, name: "+ to 20",    op: "add",  max: 20,  pace: [7.5, 6],  n: 4 },
    { from: 26, name: "− to 20",    op: "sub",  max: 20,  pace: [7.5, 6],  n: 4 },
    { from: 31, name: "? to 10",    op: "miss", max: 10,  pace: [8, 6.5] },
    { from: 36, name: "+ − to 20",  op: "mix",  max: 20,  pace: [7.5, 6],  n: 4 },
    { from: 41, name: "× 2, 5, 10", op: "mul",  tables: [2, 5, 10], pace: [7, 5.5], n: 4 },
    { from: 46, name: "× 3, 4",     op: "mul",  tables: [3, 4], pace: [7.5, 6], n: 4 },
    { from: 51, name: "× 2 to 10",  op: "mul",  tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], pace: [8.5, 7], input: "pad" },
    { from: 56, name: "÷ 2 to 10",  op: "div",  tables: [2, 3, 4, 5, 6, 7, 8, 9, 10], pace: [9, 7.5], input: "pad" }
  ] },

  // The garage: your vehicle in the shop. kind = its shape (racer, jeep, bus, tractor, rocket, ufo)
  themes: [
    { id: "racer",   name: "Racer",   price: 0,   kind: "racer",   color: "#ff5468" },
    { id: "jeep",    name: "Jeep",    price: 80,  kind: "jeep",    color: "#2fbf71" },
    { id: "bus",     name: "Bus",     price: 150, kind: "bus",     color: "#ffc83d" },
    { id: "tractor", name: "Tractor", price: 220, kind: "tractor", color: "#3fa34d" },
    { id: "rocket",  name: "Rocket",  price: 350, kind: "rocket",  color: "#e8ecf5" },
    { id: "ufo",     name: "UFO",     price: 500, kind: "ufo",     color: "#8e5bd6" }
  ],
  // the two rivals
  rivals: [{ name: "Zoom", color: "#3d8bff" }, { name: "Dash", color: "#ff9a1f" }],

  // Daily gift: coins for day 1..7 of the login streak
  daily: [10, 15, 20, 25, 30, 40, 60],
  // The voice reads questions aloud where a race says read: true (and can be switched off in Settings)
  voiceLang: "",
  voiceClips: { enabled: false, path: "assets/voice/", ext: "mp3" },
  // Ads: off by default (apps for children have strict ad rules; see the README)
  ads: { enabled: false, simulate: true, interstitialEvery: 0 },
  // Save-data key prefix. Give each reskin its own so saves never mix
  storagePrefix: "mr_"
};
