/* ==========================================================================
   WORLD EXPLORER — GAME CONFIG
   For ages 5 to 9. Explore a friendly world map: find the continents and
   oceans, name the place that glows, and find where animals live. Every
   place is read aloud with a short fact, and each new place stamps your
   passport. The map is drawn in code; animals are emoji; plays offline.
   ========================================================================== */
window.GAME_CONFIG = {
  title: "World Explorer",
  tagline: "Find the continents and oceans!",
  titleLines: ["WORLD", "EXPLORER"],
  theme: {
    "ink": "#2a2440", "ink-2": "#6f6890", "paper": "#ffffff", "cream": "#fff8ef",
    "accent": "#ff7a45", "accent-d": "#d9572a", "green": "#2fbf71", "green-d": "#1f9154",
    "blue": "#3d8bff", "blue-d": "#2363d1", "gold": "#ffc83d", "red": "#ff5468"
  },

  // Places. say = how the voice says it; at = where its name goes on the map [lon, lat]; fact = said when found
  places: [
    { id: "africa",     kind: "continent", name: "Africa",          say: "Africa",          at: [20, 5],      color: "#ffc94d", fact: "Africa has the Sahara, a huge hot desert." },
    { id: "asia",       kind: "continent", name: "Asia",            say: "Asia",            at: [95, 48],     color: "#ff8a65", fact: "Asia is the biggest continent, with the most people." },
    { id: "europe",     kind: "continent", name: "Europe",          say: "Europe",          at: [25, 52],     color: "#4fd1c5", fact: "Europe has lots of countries close together." },
    { id: "namerica",   kind: "continent", name: "North America",   say: "North America",   at: [-100, 48],   color: "#7bd389", fact: "North America has huge forests and the Grand Canyon." },
    { id: "samerica",   kind: "continent", name: "South America",   say: "South America",   at: [-60, -12],   color: "#b48cff", fact: "South America has the Amazon, the biggest rainforest." },
    { id: "australia",  kind: "continent", name: "Australia",       say: "Australia",       at: [134, -25],   color: "#ff9ec4", fact: "Kangaroos and koalas live in Australia." },
    { id: "antarctica", kind: "continent", name: "Antarctica",      say: "Antarctica",      at: [20, -75],    color: "#f4f8ff", fact: "Antarctica is the coldest place on Earth." },
    { id: "pacific",    kind: "ocean",     name: "Pacific Ocean",   say: "the Pacific Ocean",   at: [-140, 5],  fact: "The Pacific is the biggest and deepest ocean." },
    { id: "atlantic",   kind: "ocean",     name: "Atlantic Ocean",  say: "the Atlantic Ocean",  at: [-35, 22],  fact: "The Atlantic is the second biggest ocean." },
    { id: "indian",     kind: "ocean",     name: "Indian Ocean",    say: "the Indian Ocean",    at: [78, -20],  fact: "The Indian Ocean is the warmest ocean." },
    { id: "arctic",     kind: "ocean",     name: "Arctic Ocean",    say: "the Arctic Ocean",    at: [0, 78],    fact: "The Arctic is the smallest ocean, and often covered in ice." },
    { id: "southern",   kind: "ocean",     name: "Southern Ocean",  say: "the Southern Ocean",  at: [-120, -62], fact: "The Southern Ocean goes all the way around Antarctica." }
  ],
  // Animals and where they live in the wild (home = a place id; at = where the sticker goes)
  animals: [
    { e: "🦘", n: "kangaroo", pl: "kangaroos", home: "australia", at: [134, -27] },
    { e: "🐨", n: "koala", pl: "koalas", home: "australia", at: [147, -29] },
    { e: "🐼", n: "giant panda", pl: "giant pandas", home: "asia", at: [104, 31] },
    { e: "🐅", n: "tiger", pl: "tigers", home: "asia", at: [80, 22] },
    { e: "🦧", n: "orangutan", pl: "orangutans", home: "asia", at: [114, 0] },
    { e: "🦁", n: "lion", pl: "lions", home: "africa", at: [30, -3] },
    { e: "🦒", n: "giraffe", pl: "giraffes", home: "africa", at: [35, 4] },
    { e: "🦓", n: "zebra", pl: "zebras", home: "africa", at: [25, -18] },
    { e: "🦛", n: "hippo", pl: "hippos", home: "africa", at: [22, -9] },
    { e: "🦍", n: "gorilla", pl: "gorillas", home: "africa", at: [14, 1] },
    { e: "🦙", n: "llama", pl: "llamas", home: "samerica", at: [-68, -17] },
    { e: "🦥", n: "sloth", pl: "sloths", home: "samerica", at: [-60, -5] },
    { e: "🦬", n: "bison", pl: "bison", home: "namerica", at: [-102, 44] },
    { e: "🦝", n: "raccoon", pl: "raccoons", home: "namerica", at: [-88, 38] },
    { e: "🐧", n: "emperor penguin", pl: "emperor penguins", home: "antarctica", at: [-20, -74] },
    { e: "🐻‍❄️", n: "polar bear", pl: "polar bears", home: "arctic", at: [-10, 80] }
  ],
  questionsPerGame: 8,

  sizes: {
    continent: { name: "continents", label: "Continents", color: "#ff8a65", coins: 2 },
    ocean:     { name: "oceans",     label: "Oceans",     color: "#3d8bff", coins: 2 },
    animal:    { name: "animals",    label: "Animals",    color: "#2fbf71", coins: 2 },
    mix:       { name: "mixed",      label: "Everything", color: "#ffb020", coins: 3 }
  },
  // Levels. kinds: continent / ocean; modes: find (tap the place), name (a place glows; pick its name),
  // animal (where does it live? tap the place); choices: answer buttons in name questions
  practice: [
    { id: "fc", name: "Find continents", kind: "continent", kinds: ["continent"], modes: ["find"], choices: 3 },
    { id: "nc", name: "Name continents", kind: "continent", kinds: ["continent"], modes: ["name"], choices: 3 },
    { id: "fo", name: "Find oceans",     kind: "ocean",     kinds: ["ocean"], modes: ["find"], choices: 3 },
    { id: "no", name: "Name oceans",     kind: "ocean",     kinds: ["ocean"], modes: ["name"], choices: 3 },
    { id: "an", name: "Animal homes",    kind: "animal",    kinds: ["continent", "ocean"], modes: ["animal"], choices: 3 },
    { id: "mx", name: "Everything",      kind: "mix",       kinds: ["continent", "ocean"], modes: ["find", "name", "animal"], choices: 4 }
  ],
  dailyByWeekday: ["mx", "fc", "nc", "fo", "an", "no", "mx"],
  dailyBonus: 10,
  monthTrophy: 150,
  journey: { count: 40, bands: [
    { from: 1,  name: "Find continents",       kind: "continent", kinds: ["continent"], modes: ["find"], choices: 3 },
    { from: 6,  name: "Name continents",       kind: "continent", kinds: ["continent"], modes: ["name", "find"], choices: 3 },
    { from: 11, name: "Find oceans",           kind: "ocean",     kinds: ["ocean"], modes: ["find"], choices: 3 },
    { from: 16, name: "Animal homes",          kind: "animal",    kinds: ["continent", "ocean"], modes: ["animal"], choices: 3 },
    { from: 21, name: "Name oceans",           kind: "ocean",     kinds: ["ocean"], modes: ["name", "find"], choices: 3 },
    { from: 26, name: "Continents and oceans", kind: "mix",       kinds: ["continent", "ocean"], modes: ["find"], choices: 4 },
    { from: 31, name: "Animals and places",    kind: "mix",       kinds: ["continent", "ocean"], modes: ["animal", "name"], choices: 4 },
    { from: 36, name: "World expert",          kind: "mix",       kinds: ["continent", "ocean"], modes: ["find", "name", "animal"], choices: 4 }
  ] },

  // Map styles in the shop: sea colours; land = one colour for all land (otherwise each continent's own colour)
  themes: [
    { id: "bright",   name: "Bright",       price: 0,   sea1: "#5cc2ff", sea2: "#2f8fe0", grid: "rgba(255,255,255,.16)", edge: "rgba(30,40,80,.35)" },
    { id: "pastel",   name: "Pastel",       price: 50,  sea1: "#bfe8ff", sea2: "#93d0f5", grid: "rgba(255,255,255,.4)",  edge: "rgba(30,40,80,.25)" },
    { id: "treasure", name: "Treasure map", price: 100, sea1: "#f1e2b8", sea2: "#dcc58e", grid: "rgba(120,80,30,.18)", edge: "#8a5a2b", land: "#c9a165" },
    { id: "jungle",   name: "Jungle",       price: 160, sea1: "#4fd1c5", sea2: "#1f9e95", grid: "rgba(255,255,255,.18)", edge: "rgba(20,60,40,.45)", land: "#7bd389" },
    { id: "candy",    name: "Candy",        price: 230, sea1: "#ffd1ec", sea2: "#ffa8d6", grid: "rgba(255,255,255,.4)",  edge: "rgba(140,40,100,.35)" },
    { id: "night",    name: "Night",        price: 330, sea1: "#22306b", sea2: "#121a45", grid: "rgba(255,255,255,.1)",  edge: "rgba(255,255,255,.55)", dark: true }
  ],

  daily: [10, 15, 20, 25, 30, 40, 60],
  voiceLang: "",
  voiceClips: { enabled: false, path: "assets/voice/", ext: "mp3" },
  ads: { enabled: false, simulate: true, interstitialEvery: 0 },
  storagePrefix: "we_"
};
