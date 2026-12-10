// node tools/test-shop.js: money words; every level makes fair games (count coins add up and use the level's
// coins; every price can be paid with the level's coins; change is right; the answer is among distinct, positive
// choices); the Daily Shop is the same for everyone.
global.window = {}; require("../js/config.js"); require("../js/shop.js");
const C = window.GAME_CONFIG, K = window.Shop; let n = 0, bad = 0;
const fail = (m, o) => { if (bad++ < 10) console.log("FAIL", m, JSON.stringify(o || "").slice(0, 220)); };
[[45, "45¢", "45 cents"], [1, "1¢", "1 cent"], [100, "$1", "1 dollar"], [125, "$1.25", "1 dollar and 25 cents"], [301, "$3.01", "3 dollars and 1 cent"]].forEach(([v, f, s]) => { if (K.fmt(v) !== f) fail("fmt " + v + " " + K.fmt(v)); if (K.say(v) !== s) fail("say " + v + " " + K.say(v)); });
// payable by DP (not only greedy), and greedy finds it for each level's coin set
function payable(v, vals) { const ok = [true]; for (let i = 1; i <= v; i++) ok[i] = vals.some(c => c <= i && ok[i - c]); return ok[v]; }
function check(sp, tag) {
  const L = K.level(sp), g = K.game(L, K.rng(K.seedOf(sp))); n++;
  if (g.length !== C.questionsPerGame) fail(tag + " count");
  g.forEach(q => {
    if (!q || !L.modes.includes(q.type)) return fail(tag + " type", q);
    if (q.type === "count") {
      if (q.coins.reduce((a, b) => a + b, 0) !== q.answer) fail(tag + " sum", q);
      if (q.coins.some(c => !L.coins.includes(c))) fail(tag + " coin", q);
      if (q.answer > L.max || q.coins.length > Math.max(8, L.max)) fail(tag + " size", q);
    }
    if (q.type === "pay") { if (q.price < 1 || q.price > L.max || q.price % L.step) fail(tag + " price", q); if (!K.greedy(q.price, L.coins)) fail(tag + " not payable", q); }
    if (q.type === "change") { if (q.paid - q.price !== q.answer || q.answer <= 0) fail(tag + " change", q); if (q.paidCoins.reduce((a, b) => a + b, 0) !== q.paid) fail(tag + " paid coins", q); }
    if (q.type !== "pay") {
      if (q.choices.length !== L.choices) fail(tag + " choices " + q.choices.length, q);
      if (q.choices.filter(c => c === q.answer).length !== 1) fail(tag + " answer", q);
      if (new Set(q.choices.map(K.fmt)).size !== q.choices.length) fail(tag + " dupes", q);
      if (q.choices.some(c => c <= 0)) fail(tag + " not positive", q);
    }
  });
  for (let v = 1; v <= L.max; v++) if (v % L.step === 0 && payable(v, L.coins) && !K.greedy(v, L.coins)) fail(tag + " greedy misses " + v);
}
for (let j = 1; j <= C.journey.count; j++) check({ mode: "journey", n: j }, "journey " + j);
C.practice.forEach(p => { for (let s = 0; s < 400; s++) check({ mode: "free", id: p.id, seed: s }, p.id); });
for (let d = 0; d < 400; d++) { const dt = new Date(2026, 0, 1 + d), key = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"), sp = { mode: "daily", key };
  if (JSON.stringify(K.game(K.level(sp), K.rng(K.seedOf(sp)))) !== JSON.stringify(K.game(K.level(sp), K.rng(K.seedOf(sp))))) fail("daily differs"); check(sp, "daily " + key); }
console.log(bad ? bad + " failures" : `all good (${n} games, ${n * C.questionsPerGame} questions)`); process.exit(bad ? 1 : 0);
