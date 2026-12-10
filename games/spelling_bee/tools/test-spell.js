// node tools/test-spell.js: word lists are sound (lowercase letters, each sentence uses its word, no word in
// two lists, every letter has a name); every level makes fair games (all the word's letters are among the bees,
// spares aren't in the word, no word twice); the daily game is the same for everyone.
global.window = {}; require("../js/config.js"); require("../js/spell.js");
const C = window.GAME_CONFIG, K = window.Spell; let n = 0, bad = 0;
const fail = (m, o) => { if (bad++ < 12) console.log("FAIL", m, JSON.stringify(o || "").slice(0, 200)); };
const seen = {};
for (const id in C.lists) C.lists[id].words.forEach(([w, s]) => {
  if (!/^[a-z]+$/.test(w)) fail("letters " + w);
  if (!new RegExp("\\b" + w + "\\b", "i").test(s)) fail("sentence doesn't use " + w, s);
  if (seen[w]) fail("twice " + w); seen[w] = id;
  w.split("").forEach(ch => { if (!C.letterNames[ch]) fail("letter name " + ch); });
});
function check(sp, tag) {
  const L = K.level(sp), g = K.game(L, K.rng(K.seedOf(sp))); n++;
  if (g.length !== C.wordsPerGame) fail(tag + " count");
  if (new Set(g.map(x => x.w)).size !== g.length) fail(tag + " repeat");
  g.forEach(x => {
    if (!L.lists.includes(x.list)) fail(tag + " list", x);
    if (x.tiles.length !== x.w.length + L.spare) fail(tag + " tile count", x);
    const left = x.tiles.map(t => t.ch); for (const ch of x.w) { const i = left.indexOf(ch); if (i < 0) fail(tag + " missing " + ch, x); else left.splice(i, 1); }
    if (left.some(ch => x.w.includes(ch))) fail(tag + " spare in word", x);
  });
}
for (let j = 1; j <= C.journey.count; j++) check({ mode: "journey", n: j }, "journey " + j);
C.practice.forEach(p => { for (let s = 0; s < 400; s++) check({ mode: "free", id: p.id, seed: s }, p.id); });
for (let d = 0; d < 400; d++) { const dt = new Date(2026, 0, 1 + d), key = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"), sp = { mode: "daily", key };
  if (JSON.stringify(K.game(K.level(sp), K.rng(K.seedOf(sp)))) !== JSON.stringify(K.game(K.level(sp), K.rng(K.seedOf(sp))))) fail("daily differs"); check(sp, "daily " + key); }
console.log(bad ? bad + " failures" : `all good (${Object.keys(seen).length} words, ${n} games, ${n * C.wordsPerGame} words spelled)`); process.exit(bad ? 1 : 0);
