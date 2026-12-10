// node tools/test-numbers.js: every level makes fair games (numbers in range, the answer among distinct positive
// choices one to three away, plant numbers fit the soil, no number twice in a row); the daily game is the same
// for everyone.
global.window = {}; require("../js/config.js"); require("../js/numbers.js");
const C = window.GAME_CONFIG, K = window.Nums; let n = 0, bad = 0;
const fail = (m, o) => { if (bad++ < 12) console.log("FAIL", m, JSON.stringify(o || "").slice(0, 200)); };
if (C.numberWords.length !== 21) fail("number words");
function check(sp, tag) {
  const L = K.level(sp), g = K.game(L, K.rng(K.seedOf(sp))); n++;
  if (g.length !== C.questionsPerGame) fail(tag + " count");
  g.forEach((q, i) => {
    if (!L.modes.includes(q.type)) fail(tag + " type", q);
    if (q.n < 1 || q.n > L.max || (q.type !== "plant" && q.n < L.min)) fail(tag + " range", q);
    if (q.type === "plant") { if (q.n > q.plots - 2) fail(tag + " plots", q); }
    else {
      if (q.choices.length !== L.choices || !q.choices.includes(q.n) || new Set(q.choices).size !== q.choices.length) fail(tag + " choices", q);
      if (q.choices.some(c => c < 1 || Math.abs(c - q.n) > 3 || c > 22)) fail(tag + " choice values", q);
      if (!C.things.includes(q.thing)) fail(tag + " thing", q);
    }
    if (i && g[i - 1].n === q.n) fail(tag + " same number twice", q);
  });
}
for (let j = 1; j <= C.journey.count; j++) check({ mode: "journey", n: j }, "journey " + j);
C.practice.forEach(p => { for (let s = 0; s < 400; s++) check({ mode: "free", id: p.id, seed: s }, p.id); });
for (let d = 0; d < 400; d++) { const dt = new Date(2026, 0, 1 + d), key = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"), sp = { mode: "daily", key };
  if (JSON.stringify(K.game(K.level(sp), K.rng(K.seedOf(sp)))) !== JSON.stringify(K.game(K.level(sp), K.rng(K.seedOf(sp))))) fail("daily differs"); check(sp, "daily " + key); }
console.log(bad ? bad + " failures" : `all good (${n} games, ${n * C.questionsPerGame} questions)`); process.exit(bad ? 1 : 0);
