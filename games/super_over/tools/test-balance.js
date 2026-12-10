/* Plays thousands of chases with a computer batter in Node and prints win rates, to balance the targets:
   node tools/test-balance.js
   The bot swings with a timing error drawn from a bell curve (sigma = its skill, in seconds) and lofts when
   it needs more than about a run a ball. Also checks every Journey level and two years of Dailies are valid. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), ctx = { window: {}, console, Math, Date }; vm.createContext(ctx);
for (const f of ["js/config.js", "js/cricket.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
const { Cricket: K, GAME_CONFIG: C } = ctx.window;
function gauss(R) { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function sim(m, sigma, R) {
  const r = C.sizes[m.size], f = K.field(m.plan, R); let runs = 0, wk = 0, stats = { six: 0, four: 0, out: 0 };
  for (let b = 0; b < m.balls; b++) {
    const need = m.target - runs, left = m.balls - b, d = K.bowl(r, m.style, R);
    const loft = need / left > 1.3, dt = gauss(R) * sigma;
    const res = K.play(d, dt, loft, r, f, R);
    runs += res.runs; if (res.six) stats.six++; if (res.four) stats.four++;
    if (res.out) { wk++; stats.out++; if (wk >= m.wickets) break; }
    if (runs >= m.target) return { win: true, stats };
  }
  return { win: false, stats };
}
const R = K.rng(99);
for (const size of Object.keys(C.sizes)) {
  const row = [];
  for (const sigma of [0.04, 0.07, 0.1, 0.14]) {
    let w = 0, six = 0, four = 0, out = 0; const N = 3000;
    for (let i = 0; i < N; i++) { const m = K.chase(size, 1000 + i); const s = sim(m, sigma, R); if (s.win) w++; six += s.stats.six; four += s.stats.four; out += s.stats.out; }
    row.push(`σ${sigma}: ${(w / N * 100).toFixed(0)}% (6s ${(six / N).toFixed(1)}, 4s ${(four / N).toFixed(1)}, outs ${(out / N).toFixed(1)})`);
  }
  console.log(size.padEnd(7), row.join("  |  "));
}
let bad = 0;
for (let n = 1; n <= C.journey.count; n++) { const m = K.journey(n); if (!(m.target > 0 && C.sizes[m.size])) bad++; }
for (let i = 0; i < 730; i++) { const d = new Date(2026, 0, 1 + i), k = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); const m = K.daily(k); if (!(m.target > 0)) bad++; }
// every ball's path stays finite, perfect lofts mostly clear the rope
let sixes = 0; for (let i = 0; i < 500; i++) { const r = C.sizes.medium, d = K.bowl(r, "pace", R), res = K.play(d, 0, true, r, K.field("balanced", R), R); if (res.six) sixes++; if (res.path.some(p => !isFinite(p.x + p.y + p.z))) bad++; }
console.log("perfect lofted shots that go for six:", (sixes / 5).toFixed(0) + "%");
console.log(bad ? bad + " PROBLEMS" : "all good"); process.exit(bad ? 1 : 0);
