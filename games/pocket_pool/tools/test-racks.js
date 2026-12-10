/* Checks js/racks.js: node tools/test-racks.js
   - every size has its layouts, no repeats, every ball inside the table and not overlapping
   - a sample is cleared again by the computer within its par + slack
   - physics sanity: a straight shot pots, a scratch is caught, undo-by-copy restores a layout exactly */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), ctx = { window: {}, console, Math }; vm.createContext(ctx);
for (const f of ["js/config.js", "js/pool.js", "js/racks.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
const { Pool: P, GAME_CONFIG: C, RACKS } = ctx.window; let bad = 0; const fail = m => { bad++; console.log("FAIL", m); };
for (const size of Object.keys(C.sizes)) {
  const r = C.sizes[size], list = RACKS[size]; if (!list || list.length < 100) { fail(size + " missing"); continue; }
  const seen = new Set();
  list.forEach(([par, pk], i) => {
    const k = JSON.stringify(pk); if (seen.has(k)) fail(size + " repeat " + i); seen.add(k);
    if (pk.length !== r.balls + 1) fail(size + " ball count " + i);
    const s = P.unpack(pk);
    s.balls.forEach(b => { if (b.x < P.R || b.x > P.L - P.R || b.y < P.R || b.y > P.T - P.R) fail(size + " outside " + i); });
    for (let a = 0; a < s.balls.length; a++) for (let b = a + 1; b < s.balls.length; b++) if (Math.hypot(s.balls[a].x - s.balls[b].x, s.balls[a].y - s.balls[b].y) < 2 * P.R) fail(size + " overlap " + i);
  });
  let solved = 0; const sample = list.filter((_, i) => i % 15 === 0);
  sample.forEach(([par, pk]) => { const n = P.solve(P.unpack(pk), r); if (n <= par + r.slack) solved++; else fail(size + " not re-solved"); });
  const pars = list.map(x => x[0]);
  console.log(size.padEnd(7), list.length, "layouts · par", Math.min(...pars) + "–" + Math.max(...pars), "· re-solved", solved + "/" + sample.length);
}
const mk = (cx, cy, bx, by) => ({ balls: [{ id: 0, x: cx, y: cy, vx: 0, vy: 0, on: true }, { id: 1, x: bx, y: by, vx: 0, vy: 0, on: true }] });
const r = P.simulate(mk(1.0, 0.5, 1.8, 0.5), 0, 0.5); if (r.first !== 1) fail("first contact");
const st = mk(0.4, 0.4, 1.0, 0.4), c = P.candidates(st, { order: false }); if (!c.length) fail("no candidate");
const corner = mk(0.5, 0.5, 1.0, 0.5), cc = P.candidates(corner, { order: false });
const pot = P.simulate(corner, cc[0].angle, cc[0].power); if (!pot.potted.includes(1)) fail("candidate shot did not pot");
const sc = P.simulate(mk(0.3, 0.3, 1.5, 0.9), Math.atan2(-0.3, -0.3), 0.6); if (!sc.scratch) fail("scratch not caught");
const a = P.unpack(RACKS.easy[0][1]), b = P.copy(a); P.simulate(a, 0, 1); if (JSON.stringify(a) !== JSON.stringify(b)) fail("simulate changed its input");
console.log(bad ? bad + " PROBLEMS" : "all good"); process.exit(bad ? 1 : 0);
