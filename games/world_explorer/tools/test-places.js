// node tools/test-places.js: the map is sound (no outline crosses itself; continents don't overlap; each place's
// name spot and each animal's sticker are in the right place) and every level makes fair games; the daily game
// is the same for everyone.
global.window = {}; require("../js/world.js"); require("../js/config.js"); require("../js/places.js");
const C = window.GAME_CONFIG, Wd = window.WORLD, K = window.Places; let n = 0, bad = 0;
const fail = (m, o) => { if (bad++ < 15) console.log("FAIL", m, JSON.stringify(o || "").slice(0, 200)); };
function cross(a, b, c, d) { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; }
for (const id in Wd.continents) Wd.continents[id].forEach((P, k) => { for (let i = 0; i < P.length; i++) for (let j = i + 2; j < P.length; j++) { if (i === 0 && j === P.length - 1) continue; if (cross(P[i], P[(i + 1) % P.length], P[j], P[(j + 1) % P.length])) fail(`${id}[${k}] crosses itself at ${JSON.stringify(P[i])} / ${JSON.stringify(P[j])}`); } });
let overlap = 0; for (let lon = -179.5; lon < 180; lon += 1) for (let lat = -79.5; lat < 84; lat += 1) { let c = 0; for (const id in Wd.continents) if (Wd.continents[id].some(P => K.inPoly(lon, lat, P))) c++; if (c > 1) overlap++; }
if (overlap > 3) fail("continents overlap at " + overlap + " points");
C.places.forEach(p => { const a = K.at(p.at[0], p.at[1]); if (a.id !== p.id) fail("name spot of " + p.id + " is in " + a.id); });
C.animals.forEach(an => { if (!K.byId(an.home)) fail("home " + an.n); const a = K.at(an.at[0], an.at[1]); if (a.id !== an.home) fail("sticker of " + an.n + " is in " + a.id); });
// every place has some area to tap
C.places.forEach(p => { let c = 0; for (let lon = -179.5; lon < 180; lon += 2) for (let lat = -79; lat < 84; lat += 2) if (K.at(lon, lat).id === p.id) c++; if (c < 8) fail("tiny " + p.id + " " + c); });
function check(sp, tag) {
  const L = K.level(sp), g = K.game(L, K.rng(K.seedOf(sp))); n++;
  if (g.length !== C.questionsPerGame) fail(tag + " count");
  g.forEach((q, i) => {
    const p = K.byId(q.id); if (!p) return fail(tag + " id", q);
    if (!L.modes.includes(q.type)) fail(tag + " type", q);
    if (q.type !== "animal" && !L.kinds.includes(p.kind)) fail(tag + " kind", q);
    if (q.type === "animal" && q.animal.home !== q.id) fail(tag + " animal", q);
    if (q.type === "name") { if (q.choices.length !== Math.min(L.choices, C.places.filter(x => x.kind === p.kind).length)) fail(tag + " choices", q); if (!q.choices.includes(q.id) || new Set(q.choices).size !== q.choices.length || q.choices.some(c => K.byId(c).kind !== p.kind)) fail(tag + " choice set", q); }
    if (i && g[i - 1].id === q.id) fail(tag + " same place twice in a row", q);
  });
}
for (let j = 1; j <= C.journey.count; j++) check({ mode: "journey", n: j }, "journey " + j);
C.practice.forEach(p => { for (let s = 0; s < 400; s++) check({ mode: "free", id: p.id, seed: s }, p.id); });
for (let d = 0; d < 400; d++) { const dt = new Date(2026, 0, 1 + d), key = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"), sp = { mode: "daily", key };
  if (JSON.stringify(K.game(K.level(sp), K.rng(K.seedOf(sp)))) !== JSON.stringify(K.game(K.level(sp), K.rng(K.seedOf(sp))))) fail("daily differs"); check(sp, "daily " + key); }
console.log(bad ? bad + " failures" : `all good (map checks; ${n} games, ${n * C.questionsPerGame} questions)`); process.exit(bad ? 1 : 0);
