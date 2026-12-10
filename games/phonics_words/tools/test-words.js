// node tools/test-words.js: every word has a picture and known sounds; every level makes buildable games
// (the deck holds the word's tiles, spare tiles are never letters of the word, no word repeats within a game);
// the Daily Words are the same for everyone.
global.window = {}; require("../js/config.js"); require("../js/words.js");
const fs = require("fs"), C = window.GAME_CONFIG, W = window.Words; let n = 0, bad = 0;
const fail = (m, o) => { if (bad++ < 10) console.log("FAIL", m, JSON.stringify(o || "").slice(0, 200)); };
const pics = fs.readFileSync(__dirname + "/../js/pictures.js", "utf8");
const all = Object.values(C.words).flat();
if (new Set(all).size !== all.length) fail("a word is listed twice");
all.forEach(w => { if (!new RegExp("\\b" + w + "\\(\\)").test(pics)) fail("no picture for " + w); W.tiles(w).forEach(t => { if (!C.sounds[t]) fail("no sound for " + t + " in " + w); }); if (W.tiles(w).join("") !== w) fail("tiles " + w); });
if (W.tiles("chick").join("·") !== "ch·i·ck" || W.tiles("egg").join("·") !== "e·g·g") fail("digraph split");
function check(sp, tag) {
  const L = W.level(sp), g = W.game(L, W.rng(W.seedOf(sp))); n++;
  if (g.length !== Math.min(C.wordsPerGame, L.pool.length)) fail(tag + " count", g);
  if (new Set(g.map(x => x.word)).size !== g.length) fail(tag + " repeat", g);
  g.forEach(x => { const d = x.deck.slice(); x.tiles.forEach(t => { const i = d.indexOf(t); if (i < 0) fail(tag + " missing tile", x); else d.splice(i, 1); });
    if (d.length !== L.extra) fail(tag + " spare count", x); d.forEach(s => { if (x.word.includes(s)) fail(tag + " spare in word", x); }); });
}
for (let j = 1; j <= C.journey.count; j++) check({ mode: "journey", n: j }, "journey " + j);
C.practice.forEach(p => { for (let s = 0; s < 300; s++) check({ mode: "free", id: p.id, seed: s }, p.id); });
for (let d = 0; d < 400; d++) { const dt = new Date(2026, 0, 1 + d), key = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"), sp = { mode: "daily", key };
  if (JSON.stringify(W.game(W.level(sp), W.rng(W.seedOf(sp)))) !== JSON.stringify(W.game(W.level(sp), W.rng(W.seedOf(sp))))) fail("daily differs " + key); check(sp, "daily " + key); }
console.log(bad ? bad + " failures" : `all good (${all.length} words, ${n} games)`); process.exit(bad ? 1 : 0);
