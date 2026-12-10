/* Checks every level in Node: node tools/test-levels.js [from] [to] [--draw]
   - the stored play (level.order) clears the board
   - the solver finds a solution from the start
   - a casual random player: how often they clear the board with no help */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const ctx = { window: {}, console, Math, Date };
vm.createContext(ctx);
for (const f of ["js/config.js", "js/rules.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
const { Rules, GAME_CONFIG: C } = ctx.window;
const a = process.argv.slice(2).filter(x => !x.startsWith("--")).map(Number), from = a[0] || 1, to = a[1] || C.levels.count, draw = process.argv.includes("--draw");
let bad = 0, unsolvedStart = 0; const rows = [];
function randomPlayer(L, R) {   // picks a random available pair each time
  const st = Rules.newState(L);
  for (;;) { const m = Rules.moves(st); if (!m.length) return st.B.left === 0; const [x, y] = m[Math.floor(R() * m.length)]; Rules.match(st, x, y); }
}
let seed = 1; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const t0 = Date.now();
for (let n = from; n <= to; n++) {
  const L = Rules.level(n), st = Rules.newState(L);
  let ok = true; for (const [x, y] of L.order) if (!Rules.match(st, x, y)) { ok = false; break; }
  if (!ok || st.B.left) { bad++; console.log("level", n, "stored play FAILED"); }
  const kc = {}; for (const t of L.tiles) kc[t.kind] = (kc[t.kind] || 0) + 1;
  if (Object.values(kc).some(c => c % 2)) { bad++; console.log("level", n, "odd picture count"); }
  const s0 = Rules.newState(L), first = Rules.moves(s0).length, sol = Rules.solve(s0, 40000);
  if (sol === null) { bad++; console.log("level", n, "solver says unsolvable"); } else if (sol === undefined) unsolvedStart++;
  let wins = 0; for (let i = 0; i < 40; i++) wins += randomPlayer(L, R) ? 1 : 0;
  rows.push({ n, tiles: L.tiles.length, layers: Math.max(...L.tiles.map(t => t.z)) + 1, kinds: L.kinds, shape: L.shape, grid: L.cols + "x" + L.rows, first, random: wins / 40 });
  if (draw) {
    console.log(`\n#${n} ${L.shape} ${L.cols}x${L.rows} tiles ${L.tiles.length}`);
    const H = {}; for (const t of L.tiles) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const k = (t.y + dy) + "," + (t.x + dx); H[k] = Math.max(H[k] ?? -1, t.z); }
    for (let y = 0; y < L.rows * 2; y++) { let s = ""; for (let x = 0; x < L.cols * 2; x++) { const h = H[y + "," + x]; s += h == null ? " ." : " " + (h + 1); } console.log(s); }
  }
}
console.table(rows.filter((r, i) => !draw && (i < 12 || r.n % 10 === 0)));
const band = (lo, hi) => { const r = rows.filter(x => x.n >= lo && x.n <= hi); return r.length ? (r.reduce((s, x) => s + x.random, 0) / r.length * 100).toFixed(0) + "%" : "-"; };
console.log(`random player clears (no shuffles): 1-10 ${band(1, 10)}, 11-30 ${band(11, 30)}, 31-60 ${band(31, 60)}, 61-90 ${band(61, 90)}, 91-120 ${band(91, 120)}`);
const D = Rules.daily("2026-12-09"); const ds = Rules.newState(D); for (const [x, y] of D.order) Rules.match(ds, x, y);
console.log("daily 2026-12-09:", D.tiles.length, "tiles,", D.shape, ds.B.left === 0 ? "ok" : "FAILED");
console.log(bad ? bad + " PROBLEMS" : "all good", "· solver gave up at start on", unsolvedStart, "levels ·", ((Date.now() - t0) / 1000).toFixed(1) + "s");
process.exit(bad ? 1 : 0);
