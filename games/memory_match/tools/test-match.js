// node tools/test-match.js: every animal has a picture and a sound; every level deals a fair board (each
// animal exactly twice, no repeats, word cards only on word levels, group boards only from their group);
// the grid fits every board size on a phone and a desktop; the Daily Match is the same for everyone.
global.window = {}; require("../js/config.js"); require("../js/match.js");
const fs = require("fs"), C = window.GAME_CONFIG, M = window.Match; let n = 0, bad = 0;
const fail = (m, o) => { if (bad++ < 10) console.log("FAIL", m, JSON.stringify(o || "").slice(0, 200)); };
const pics = fs.readFileSync(__dirname + "/../js/pictures.js", "utf8");
C.animals.forEach(a => { if (!new RegExp("\\b" + a.id + "\\(\\)").test(pics)) fail("no picture " + a.id); if (!a.sound || !a.name || !C.groups[a.group]) fail("animal " + a.id); });
if (new Set(C.animals.map(a => a.id)).size !== C.animals.length) fail("animal twice");
function check(sp, tag) {
  const L = M.level(sp), d = M.deal(L, M.rng(M.seedOf(sp))); n++;
  const cnt = {}; d.forEach(c => cnt[c.a] = (cnt[c.a] || 0) + 1);
  if (Object.keys(cnt).length !== L.pairs) fail(tag + " pairs " + Object.keys(cnt).length, L);
  if (Object.values(cnt).some(v => v !== 2)) fail(tag + " not pairs", d);
  if (!L.words && d.some(c => c.face === "word")) fail(tag + " word card", d);
  if (L.words && Object.keys(cnt).some(a => d.filter(c => c.a == a && c.face === "word").length !== 1)) fail(tag + " word pairs", d);
  if (L.group && d.some(c => C.animals[c.a].group !== L.group)) fail(tag + " group", d);
  [[351, 560], [960, 560], [320, 480]].forEach(([w, h]) => { const g = M.grid(d.length, w, h); if (!g || g.cols * g.rows < d.length || g.cw < (d.length > 20 ? 50 : 60)) fail(tag + ` grid ${w}x${h}`, g); });
}
for (let j = 1; j <= C.journey.count; j++) check({ mode: "journey", n: j }, "journey " + j);
C.practice.forEach(p => { for (let s = 0; s < 300; s++) check({ mode: "free", id: p.id, seed: s }, p.id); });
for (let d = 0; d < 400; d++) { const dt = new Date(2026, 0, 1 + d), key = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"), sp = { mode: "daily", key };
  if (JSON.stringify(M.deal(M.level(sp), M.rng(M.seedOf(sp)))) !== JSON.stringify(M.deal(M.level(sp), M.rng(M.seedOf(sp))))) fail("daily differs"); check(sp, "daily " + key); }
console.log(bad ? bad + " failures" : `all good (${C.animals.length} animals, ${n} boards)`); process.exit(bad ? 1 : 0);
