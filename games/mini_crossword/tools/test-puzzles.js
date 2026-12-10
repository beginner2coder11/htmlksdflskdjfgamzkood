/* Builds every Journey level and two years of Dailies in Node and checks them:
   node tools/test-puzzles.js [--show N]
   - every white square is in an Across and a Down word, every answer is a real word with a clue
   - no word repeats inside a grid; numbers run 1, 2, 3…
   - reports build time and how often words come back */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), ctx = { window: {}, console, Math, Date }; vm.createContext(ctx);
for (const f of ["js/config.js", "js/words.js", "js/cross.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
const { Cross: X, GAME_CONFIG: C } = ctx.window;
const show = process.argv.includes("--show") ? +process.argv[process.argv.indexOf("--show") + 1] : 0;
const jSize = n => { let d = C.journey.bands[0][1]; for (const [from, id] of C.journey.bands) if (n >= from) d = id; return d; };
const specs = [];
for (let n = 1; n <= C.journey.count; n++) specs.push({ name: "journey " + n, size: jSize(n), seed: C.journey.seed * 1000 + n });
const d0 = new Date(2026, 0, 1);
for (let i = 0; i < 730; i++) { const d = new Date(d0.getTime() + i * 864e5), k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); specs.push({ name: "daily " + k, daily: k, size: C.dailyByWeekday[d.getDay()], seed: +k.replace(/-/g, "") }); }
const last = {}; let bad = 0, slow = 0, maxMs = 0; const use = {}, grids = new Set(); let dupGrids = 0; const t0 = Date.now();
for (const sp of specs) {
  const t = Date.now(), P = sp.daily ? X.daily(sp.daily) : X.make(C.sizes[sp.size].n, sp.seed), ms = Date.now() - t; maxMs = Math.max(maxMs, ms); if (ms > 400) slow++;
  const n = P.n, words = [...P.across, ...P.down], err = [];
  for (let i = 0; i < n * n; i++) if (!P.black[i]) { const a = P.across.some(w => w.cells.includes(i)), d = P.down.some(w => w.cells.includes(i)); if (!a || !d) err.push("unchecked square " + i); if (!P.solution[i]) err.push("empty " + i); }
  const seen = new Set(); for (const w of words) { if (!X.CLUE[w.answer]) err.push("no clue " + w.answer); if (w.answer.length < 3) err.push("short " + w.answer); if (seen.has(w.answer)) err.push("repeat " + w.answer); seen.add(w.answer); use[w.answer] = (use[w.answer] || 0) + 1; }
  const nums = [...new Set(P.num.filter(Boolean))]; if (nums.some((v, i) => v !== i + 1)) err.push("numbering");
  const g = P.solution.map(c => c || "#").join(""); if (grids.has(g)) dupGrids++; grids.add(g);
  if (sp.daily) { const i = specs.indexOf(sp); for (let j = Math.max(0, i - 30); j < i; j++) if (specs[j].daily && last[j] === g) { bad++; console.log(sp.name, "repeats", specs[j].name); } last[i] = g; }
  if (err.length) { bad++; console.log(sp.name, err.join(", ")); }
  if (show && specs.indexOf(sp) < show) { console.log(`\n${sp.name} (${n}x${n}, ${ms}ms)`); for (let r = 0; r < n; r++) console.log("  " + P.solution.slice(r * n, r * n + n).map(c => c || "■").join(" ")); for (const w of words) console.log(`  ${w.num}${w.dir[0].toUpperCase()} ${w.answer.padEnd(6)} ${w.clue}`); }
}
const top = Object.entries(use).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([w, c]) => w + "×" + c).join(" ");
console.log(`${specs.length} puzzles · ${Object.keys(use).length} different words used of ${X.words()} · same grid twice: ${dupGrids} · slowest ${maxMs}ms (${slow} over 400ms) · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
console.log("most used:", top);
console.log(bad ? bad + " PROBLEMS" : "all good");
process.exit(bad ? 1 : 0);
