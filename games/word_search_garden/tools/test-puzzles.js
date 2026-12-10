/* Builds every Journey level, two years of Dailies and 300 random games per size in Node and checks them:
   node tools/test-puzzles.js [--show N]
   - every word is in the grid exactly once (in any direction) and at the cells the puzzle says
   - words run in a direction the size allows; no word sits inside another; the word count is right
   - reports build time and how the packs are spread */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), ctx = { window: {}, console, Math, Date }; vm.createContext(ctx);
for (const f of ["js/config.js", "js/words.js", "js/search.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
const { Search: X, GAME_CONFIG: C } = ctx.window;
const show = process.argv.includes("--show") ? +process.argv[process.argv.indexOf("--show") + 1] : 0;
const DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
const specs = [];
for (let n = 1; n <= C.journey.count; n++) specs.push({ name: "journey " + n, get: () => X.journey(n) });
const d0 = new Date(2026, 0, 1);
for (let i = 0; i < 730; i++) { const d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i), k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); specs.push({ name: "daily " + k, daily: true, get: () => X.daily(k) }); }
for (const s of Object.keys(C.sizes)) for (let i = 0; i < 300; i++) specs.push({ name: s + " #" + i, get: () => X.make(s, 99000 + i * 7919) });
let bad = 0, maxMs = 0; const packs = {}, t0 = Date.now(); let lastPack = null, sameInRow = 0;
for (const sp of specs) {
  const t = Date.now(), P = sp.get(), ms = Date.now() - t; maxMs = Math.max(maxMs, ms);
  const sz = C.sizes[P.size], n = P.n, err = [], allowed = DIRS.slice(0, sz.dirs);
  if (P.words.length !== sz.words) err.push("word count " + P.words.length);
  if (P.grid.length !== n * n || P.grid.some(c => !/^[A-Z]$/.test(c))) err.push("bad grid");
  for (const w of P.words) {
    if (X.count(P.grid, n, w.word) !== 1) err.push(w.word + " found " + X.count(P.grid, n, w.word) + "×");
    if (w.cells.map(i => P.grid[i]).join("") !== w.word) err.push(w.word + " cells wrong");
    const dr = Math.sign(Math.floor(w.cells[1] / n) - Math.floor(w.cells[0] / n)), dc = Math.sign(w.cells[1] % n - w.cells[0] % n);
    if (!allowed.some(([a, b]) => a === dr && b === dc)) err.push(w.word + " direction");
    if (P.words.some(o => o !== w && o.word.includes(w.word))) err.push(w.word + " inside another");
  }
  packs[P.pack] = (packs[P.pack] || 0) + 1;
  if (sp.daily) { if (P.pack === lastPack) sameInRow++; lastPack = P.pack; }
  if (err.length) { bad++; console.log(sp.name, err.join(", ")); }
  if (show && specs.indexOf(sp) < show) { console.log(`\n${sp.name}: ${P.icon} ${P.pack} (${n}x${n}, ${ms}ms)`); for (let r = 0; r < n; r++) console.log("  " + P.grid.slice(r * n, r * n + n).join(" ")); console.log("  " + P.words.map(w => w.word).join(", ")); }
}
console.log(`${specs.length} puzzles · ${Object.keys(packs).length} of ${X.PACKS.length} packs used · daily pack same as the day before: ${sameInRow} · slowest ${maxMs}ms · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
console.log(bad ? bad + " PROBLEMS" : "all good");
process.exit(bad ? 1 : 0);
