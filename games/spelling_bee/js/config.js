/* ==========================================================================
   SPELLING BEE GARDEN — GAME CONFIG
   For ages 6 to 9. The voice says a word and a sentence; spell it by
   tapping the letter bees, which fly into place. Every word spelled makes
   a flower bloom in your garden. From short words to "magic e", vowel
   teams and tricky words. Nothing can be failed. Drawn and made in code;
   plays offline.
   ========================================================================== */
window.GAME_CONFIG = {
  title: "Spelling Bee Garden",
  tagline: "Spell words, grow flowers!",
  titleLines: ["SPELLING BEE", "GARDEN"],
  theme: {
    "ink": "#2a2440", "ink-2": "#6f6890", "paper": "#ffffff", "cream": "#fff8ef",
    "accent": "#ff7a45", "accent-d": "#d9572a", "green": "#2fbf71", "green-d": "#1f9154",
    "blue": "#3d8bff", "blue-d": "#2363d1", "gold": "#ffc83d", "red": "#ff5468"
  },

  // How the voice says each letter's name (single letters read badly on some devices)
  letterNames: { a: "ay", b: "bee", c: "see", d: "dee", e: "ee", f: "ef", g: "jee", h: "aitch", i: "eye", j: "jay", k: "kay", l: "el", m: "em",
    n: "en", o: "oh", p: "pee", q: "cue", r: "ar", s: "ess", t: "tee", u: "you", v: "vee", w: "double you", x: "ex", y: "why", z: "zee" },
  // Letters children mix up, used as the spare bees
  confusable: { b: "dp", d: "bp", p: "bq", q: "pg", m: "nw", n: "mu", u: "nv", e: "ia", i: "ey", a: "eo", o: "au", c: "ks", k: "c", s: "cz", g: "jq", j: "g", v: "fw", f: "v", w: "vu", y: "i", t: "f", h: "n", l: "i", r: "w", x: "z", z: "s" },

  // Word lists: [word, sentence]. Each sentence uses the word, so words that sound alike (one / won) are clear
  lists: {
    short: { name: "Short words", words: [
      ["cat", "The cat is asleep on the mat."], ["dog", "My dog likes to run."], ["sun", "The sun is hot today."], ["bed", "I go to bed at night."],
      ["pig", "The pig rolls in the mud."], ["fox", "A fox has a bushy tail."], ["hat", "Put on your hat."], ["cup", "Fill the cup with milk."],
      ["net", "Catch a fish with a net."], ["bus", "We ride the bus to school."], ["map", "Look at the map."], ["hen", "The hen sits on her eggs."],
      ["rug", "The rug is soft."], ["six", "I have six crayons."], ["web", "The spider made a web."], ["jam", "I like jam on toast."] ] },
    blends: { name: "Blends and sh, ch, th", words: [
      ["ship", "The ship sails on the sea."], ["chip", "Can I have a chip?"], ["that", "Look at that bird!"], ["duck", "The duck can swim."],
      ["frog", "The frog can jump high."], ["stop", "Stop at the red light."], ["swim", "Fish swim in the pond."], ["hand", "Hold my hand."],
      ["milk", "The milk is cold."], ["best", "You are my best friend."], ["jump", "Can you jump over the box?"], ["crab", "A crab walks sideways."],
      ["flag", "The flag waves in the wind."], ["drum", "Bang the drum!"], ["lunch", "We eat lunch at noon."], ["shell", "I found a shell on the beach."] ] },
    magic: { name: "Magic e", words: [
      ["cake", "We had cake at the party."], ["bike", "I ride my bike to the park."], ["home", "Let's go home."], ["cute", "The puppy is so cute."],
      ["game", "Let's play a game."], ["kite", "The kite flies high."], ["rope", "Hold on to the rope."], ["tube", "Squeeze the tube of paint."],
      ["lake", "We swam in the lake."], ["time", "What time is it?"], ["nose", "A clown has a red nose."], ["bone", "The dog has a bone."],
      ["plane", "The plane flies in the sky."], ["smile", "You have a big smile."], ["slide", "Go down the slide!"], ["snake", "The snake says hiss."] ] },
    teams: { name: "Vowel teams", words: [
      ["rain", "The rain makes puddles."], ["play", "Can you come out to play?"], ["feet", "I have two feet."], ["tree", "A bird sits in the tree."],
      ["boat", "The boat floats on the water."], ["snow", "Snow is cold and white."], ["moon", "The moon shines at night."], ["food", "The food smells good."],
      ["night", "The stars come out at night."], ["light", "Turn on the light."], ["seed", "Plant a seed in the soil."], ["train", "The train goes choo choo."],
      ["sheep", "The sheep says baa."], ["coat", "Put on your warm coat."], ["green", "Grass is green."], ["spoon", "Eat your soup with a spoon."] ] },
    tricky: { name: "Tricky words", words: [
      ["said", "Mom said it is time for bed."], ["they", "They are my friends."], ["was", "It was a sunny day."], ["what", "What is your name?"],
      ["where", "Where is my shoe?"], ["have", "I have a red ball."], ["come", "Come and see!"], ["some", "Can I have some water?"],
      ["one", "I have one brother."], ["were", "We were at the zoo."], ["from", "This card is from me."], ["your", "Is this your hat?"],
      ["could", "Could you help me?"], ["very", "The elephant is very big."], ["friend", "My friend lives next door."], ["again", "Let's play again!"] ] },
    bigger: { name: "Bigger words", words: [
      ["after", "We play after lunch."], ["happy", "I am happy today."], ["garden", "Flowers grow in the garden."], ["water", "Fish live in water."],
      ["little", "A little mouse ran by."], ["yellow", "A banana is yellow."], ["school", "We learn at school."], ["people", "Lots of people came to the show."],
      ["always", "I always brush my teeth."], ["before", "Wash your hands before you eat."], ["family", "I love my family."], ["animal", "A lion is a big animal."],
      ["rabbit", "The rabbit hops away."], ["puppy", "The puppy wags its tail."], ["window", "Look out of the window."], ["flower", "Smell the pretty flower."] ] }
  },
  wordsPerGame: 6,

  // Kinds (stats and colours)
  sizes: {
    short:  { name: "short words",  label: "Short words",  color: "#ff7a45", coins: 2 },
    blends: { name: "blends",       label: "Blends",       color: "#3d8bff", coins: 2 },
    magic:  { name: "magic e",      label: "Magic e",      color: "#9b5de5", coins: 2 },
    teams:  { name: "vowel teams",  label: "Vowel teams",  color: "#2fbf71", coins: 3 },
    tricky: { name: "tricky words", label: "Tricky words", color: "#ff5ab0", coins: 3 },
    bigger: { name: "bigger words", label: "Bigger words", color: "#ffb020", coins: 3 }
  },
  // Levels. lists: which word lists; peek: seconds the word is shown before it's covered (0 = spell from
  // listening); spare: extra letter bees that aren't in the word
  practice: [
    { id: "sh", name: "Short words",           kind: "short",  lists: ["short"],  peek: 3, spare: 2 },
    { id: "bl", name: "Blends and sh, ch, th", kind: "blends", lists: ["blends"], peek: 3, spare: 2 },
    { id: "me", name: "Magic e",               kind: "magic",  lists: ["magic"],  peek: 2, spare: 3 },
    { id: "vt", name: "Vowel teams",           kind: "teams",  lists: ["teams"],  peek: 2, spare: 3 },
    { id: "tr", name: "Tricky words",          kind: "tricky", lists: ["tricky"], peek: 2, spare: 3 },
    { id: "bg", name: "Bigger words",          kind: "bigger", lists: ["bigger"], peek: 2, spare: 3 }
  ],
  dailyByWeekday: ["bg", "sh", "bl", "me", "vt", "tr", "me"],
  dailyBonus: 10,
  monthTrophy: 150,
  journey: { count: 40, bands: [
    { from: 1,  name: "Short words",          kind: "short",  lists: ["short"],            peek: 3, spare: 2 },
    { from: 6,  name: "Blends",               kind: "blends", lists: ["blends"],           peek: 3, spare: 2 },
    { from: 11, name: "Magic e",              kind: "magic",  lists: ["magic"],            peek: 2, spare: 3 },
    { from: 16, name: "Vowel teams",          kind: "teams",  lists: ["teams"],            peek: 2, spare: 3 },
    { from: 21, name: "Tricky words",         kind: "tricky", lists: ["tricky"],           peek: 2, spare: 3 },
    { from: 26, name: "Listen and spell",     kind: "blends", lists: ["short", "blends"],  peek: 0, spare: 3 },
    { from: 31, name: "Listen: magic e and teams", kind: "teams", lists: ["magic", "teams"], peek: 0, spare: 4 },
    { from: 36, name: "Spelling champion",    kind: "bigger", lists: ["tricky", "bigger"], peek: 0, spare: 4 }
  ] },

  // Flowers in the shop (style = how it's drawn; colors = petal colours, one per plot)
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
  storagePrefix: "sb_"
};
