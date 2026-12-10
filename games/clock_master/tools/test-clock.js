// node tools/test-clock.js: time words are right; every level makes fair games (the answer is among the
// choices, choices are distinct, all choices use the level's minutes, read/set/digital as the level says);
// the Daily Clock is the same for everyone.
global.window = {}; require("../js/config.js"); require("../js/clock.js");
const C = window.GAME_CONFIG, K = window.Clock; let n = 0, bad = 0;
const fail = (m, o) => { if (bad++ < 10) console.log("FAIL", m, JSON.stringify(o || "").slice(0, 200)); };
const W = { "3:0": "3 o'clock", "3:30": "half past 3", "3:15": "quarter past 3", "3:45": "quarter to 4", "12:45": "quarter to 1", "3:5": "five past 3", "3:25": "twenty-five past 3", "3:40": "twenty to 4", "11:55": "five to 12", "12:50": "ten to 1" };
Object.entries(W).forEach(([k, v]) => { const [h, m] = k.split(":").map(Number); if (K.words(h, m) !== v) fail("words " + k + " → " + K.words(h, m)); });
if (K.digital(3, 5) !== "3:05") fail("digital");
const a = K.angles(3, 30); if (Math.abs(a.hour - (3.5 / 12) * Math.PI * 2) > 1e-9 || Math.abs(a.min - Math.PI) > 1e-9) fail("angles");
function check(sp, tag) {
  const L = K.level(sp), g = K.game(L, K.rng(K.seedOf(sp))); n++;
  if (g.length !== C.questionsPerGame) fail(tag + " count");
  g.forEach(q => {
    if (!L.modes.includes(q.type)) fail(tag + " type", q);
    if (q.h < 1 || q.h > 12 || !L.steps.includes(q.m)) fail(tag + " time", q);
    if (q.type !== "set") {
      if (q.choices.length !== L.choices) fail(tag + " choices " + q.choices.length, q);
      if (q.choices.filter(c => K.same(c, q)).length !== 1) fail(tag + " answer", q);
      if (new Set(q.choices.map(c => c.h + ":" + c.m)).size !== q.choices.length) fail(tag + " dupes", q);
      if (q.choices.some(c => !L.steps.includes(c.m) || c.h < 1 || c.h > 12)) fail(tag + " choice minutes", q);
      if (new Set(q.choices.map(c => K.label(L, c.h, c.m))).size !== q.choices.length) fail(tag + " labels look the same", q);
    }
  });
}
for (let j = 1; j <= C.journey.count; j++) check({ mode: "journey", n: j }, "journey " + j);
C.practice.forEach(p => { for (let s = 0; s < 400; s++) check({ mode: "free", id: p.id, seed: s }, p.id); });
for (let d = 0; d < 400; d++) { const dt = new Date(2026, 0, 1 + d), key = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"), sp = { mode: "daily", key };
  if (JSON.stringify(K.game(K.level(sp), K.rng(K.seedOf(sp)))) !== JSON.stringify(K.game(K.level(sp), K.rng(K.seedOf(sp))))) fail("daily differs"); check(sp, "daily " + key); }
console.log(bad ? bad + " failures" : `all good (${n} games, ${n * C.questionsPerGame} questions)`); process.exit(bad ? 1 : 0);
