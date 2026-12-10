/* Builds every Journey level, two years of Dailies and 200 random games per size in Node and checks them:
   node tools/test-puzzles.js
   - the right number of differences, each a real change between the two pictures
   - tap circles don't overlap, every object stays inside the picture, no two objects overlap
   - reports change types, scenes and build time (drawing is checked in the browser) */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), ctx = { window: {}, console, Math, Date }; vm.createContext(ctx);
for (const f of ["js/config.js", "js/scenes.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
const { Scenes: X, GAME_CONFIG: C } = ctx.window;
const specs = [];
for (let n = 1; n <= C.journey.count; n++) specs.push({ name: "journey " + n, get: () => X.journey(n) });
for (let i = 0; i < 730; i++) { const d = new Date(2026, 0, 1 + i), k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); specs.push({ name: "daily " + k, get: () => X.daily(k) }); }
for (const s of Object.keys(C.sizes)) for (let i = 0; i < 200; i++) specs.push({ name: s + " #" + i, get: () => X.make(s, 31000 + i * 7919) });
const rad = o => X.KINDS[o.k].r * o.s, key = o => [o.k, o.x.toFixed(1), o.y.toFixed(1), o.s.toFixed(3), o.c, o.d, o.f].join("|");
let bad = 0, maxMs = 0; const t0 = Date.now(), types = {}, scenes = {}; let objs = 0;
for (const sp of specs) {
  const t = Date.now(), P = sp.get(), ms = Date.now() - t; maxMs = Math.max(maxMs, ms);
  const err = [], sz = C.sizes[P.size];
  if (P.diffs.length !== sz.diffs) err.push("diff count " + P.diffs.length);
  P.diffs.forEach((d, i) => { types[d.type] = (types[d.type] || 0) + 1; P.diffs.forEach((e, j) => { if (j > i && Math.hypot(d.x - e.x, d.y - e.y) < d.r + e.r) err.push("tap circles overlap"); }); });
  for (const L of [P.A, P.B]) { L.forEach((o, i) => { if (o.x - rad(o) < 0 || o.x + rad(o) > X.W || o.y - rad(o) < 0 || o.y + rad(o) > X.H) err.push("outside " + o.k); L.forEach((q, j) => { if (j > i && Math.hypot(o.x - q.x, o.y - q.y) < rad(o) + rad(q)) err.push("overlap " + o.k + "/" + q.k); }); }); }
  // every difference must sit on an object that differs between A and B
  const a = new Set(P.A.map(key)), b = new Set(P.B.map(key)), changed = [...P.A.filter(o => !b.has(key(o))), ...P.B.filter(o => !a.has(key(o)))];
  P.diffs.forEach(d => { if (!changed.some(o => Math.hypot(o.x - d.x, o.y - d.y) <= d.r + 1)) err.push("difference with no change (" + d.type + ")"); });
  changed.forEach(o => { if (!P.diffs.some(d => Math.hypot(o.x - d.x, o.y - d.y) <= d.r + 1)) err.push("change with no tap circle " + o.k); });
  scenes[P.scene] = (scenes[P.scene] || 0) + 1; objs += P.A.length;
  if (err.length) { bad++; if (bad < 12) console.log(sp.name, [...new Set(err)].join(", ")); }
}
console.log("change types:", JSON.stringify(types));
console.log("scenes:", JSON.stringify(scenes), "· avg objects", (objs / specs.length).toFixed(1));
console.log(`${specs.length} puzzles · slowest ${maxMs}ms · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
console.log(bad ? bad + " PROBLEMS" : "all good");
process.exit(bad ? 1 : 0);
