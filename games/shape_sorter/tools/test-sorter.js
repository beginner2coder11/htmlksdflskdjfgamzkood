// node tools/test-sorter.js: builds thousands of rounds for every Journey level, Practice entry and Daily Play and
// checks each one can be finished: every piece has exactly one right target, every target is used, and holes
// have one piece each with distinct shapes.
global.window = {}; require("../js/config.js"); require("../js/sorter.js");
const C = window.GAME_CONFIG, X = window.Sorter; let n = 0, bad = 0;
const fail = (m, o) => { if (bad++ < 10) console.log("FAIL", m, JSON.stringify(o).slice(0, 300)); };
function check(L, R, tag) {
  const r = X.round(L, R); n++;
  if (!r.targets.length || !r.pieces.length) return fail(tag + " empty", r);
  const used = new Set();
  r.pieces.forEach(p => {
    const t = r.targets[p.to]; used.add(p.to);
    if (!t) return fail(tag + " no target", p);
    const fits = r.targets.map(t => r.type === "holes" || r.type === "shape" ? t.shape === p.shape : r.type === "color" ? t.color === p.color : t.size === p.size);
    if (!fits[p.to] || fits.filter(Boolean).length !== 1) fail(tag + " ambiguous", { p, t: r.targets });
    if (!C.colors[p.color]) fail(tag + " colour", p);
    if (!X.shapes.includes(p.shape)) fail(tag + " shape", p);
  });
  if (used.size !== r.targets.length) fail(tag + " unused target", r);
  if (r.type === "holes" && r.pieces.length !== r.targets.length) fail(tag + " holes count", r);
  const LA = [["circle", "oval"], ["square", "rectangle"], ["square", "diamond"], ["pentagon", "hexagon"]], ts = r.targets.map(t => t.shape);
  if (LA.some(([a, b]) => ts.includes(a) && ts.includes(b))) fail(tag + " look-alikes together", ts);
  if (r.pieces.length > 9) fail(tag + " too many pieces", r);
}
for (let j = 1; j <= C.journey.count; j++) { const sp = { mode: "journey", n: j }, LV = X.level(sp), R = X.rng(X.seedOf(sp)); for (let k = 0; k < 200; k++) LV.rounds.forEach(L => check(L, R, "journey " + j)); }
C.practice.forEach(p => { const R = X.rng(7); for (let k = 0; k < 400; k++) X.level({ mode: "free", id: p.id, seed: k }).rounds.forEach(L => check(L, R, p.id)); });
for (let d = 0; d < 60; d++) { const dt = new Date(2026, 0, 1 + d), key = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
  const sp = { mode: "daily", key }, a = X.level(sp), R1 = X.rng(X.seedOf(sp)), R2 = X.rng(X.seedOf(sp));
  a.rounds.forEach(L => { const r1 = JSON.stringify(X.round(L, R1)), r2 = JSON.stringify(X.round(L, R2)); if (r1 !== r2) fail("daily not the same " + key, {}); check(L, X.rng(d), "daily " + key); }); }
console.log(bad ? bad + " failures" : `all good (${n} rounds)`); process.exit(bad ? 1 : 0);
