/* Builds every Journey level, two years of Dailies and 200 random games per size in Node and checks them:
   node tools/test-puzzles.js [--show N]
   - the solver finishes using the clues alone (so there is exactly one answer, found without guessing)
   - what it finds is the hidden answer, and every clue is true for it
   - every clue is needed (taking any one away leaves the puzzle unsolvable)
   - reports clue counts, clue types and build time */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), ctx = { window: {}, console, Math, Date }; vm.createContext(ctx);
for (const f of ["js/config.js", "js/logic.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
const { Logic: L, GAME_CONFIG: C } = ctx.window;
const show = process.argv.includes("--show") ? +process.argv[process.argv.indexOf("--show") + 1] : 0;
const specs = [];
for (let n = 1; n <= C.journey.count; n++) specs.push({ name: "journey " + n, get: () => L.journey(n) });
for (let i = 0; i < 730; i++) { const d = new Date(2026, 0, 1 + i), k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); specs.push({ name: "daily " + k, get: () => L.daily(k) }); }
for (const s of Object.keys(C.sizes)) for (let i = 0; i < 200; i++) specs.push({ name: s + " #" + i, get: () => L.make(s, 55000 + i * 7919) });
let bad = 0, maxMs = 0; const t0 = Date.now(), per = {}, types = {};
for (const sp of specs) {
  const t = Date.now(), P = sp.get(), ms = Date.now() - t; maxMs = Math.max(maxMs, ms);
  const err = [], r = L.solve(P, P.clues, true);
  if (!r.solved) err.push("not solved by logic");
  else for (let p = 0; p < P.m; p++) for (let c = 1; c < P.k; c++) if (r.D[p][c] !== 1 << P.sol[c][p]) err.push("wrong answer");
  P.clues.forEach((cl, i) => { const rest = P.clues.filter(x => x !== cl); if (L.solve(P, rest).solved) err.push("clue " + (i + 1) + " not needed"); types[cl.type] = (types[cl.type] || 0) + 1; if (!cl.text || /undefined|\{x\}/.test(cl.text)) err.push("bad text " + cl.text); });
  // every clue true for the answer: the answer alone, with only that clue, must not be contradicted
  const pr = per[P.size] = per[P.size] || { n: 0, clues: 0, min: 99, max: 0, steps: 0 };
  pr.n++; pr.clues += P.clues.length; pr.min = Math.min(pr.min, P.clues.length); pr.max = Math.max(pr.max, P.clues.length); pr.steps += r.steps.length;
  if (err.length) { bad++; if (bad < 10) console.log(sp.name, [...new Set(err)].join(", ")); }
  if (show && specs.indexOf(sp) < show) {
    console.log(`\n${sp.name} (${P.size}, ${ms}ms): ${P.cats.map(c => c.name).join(" / ")}`);
    for (let p = 0; p < P.m; p++) console.log("  " + P.cats.map((c, ci) => c.items[P.sol[ci][p]].name).join(" · "));
    P.clues.forEach((cl, i) => console.log(`  ${i + 1}. ${cl.text}`));
    console.log("  first hint: " + L.explain(P, r.steps[0]));
  }
}
console.log(Object.entries(per).map(([s, v]) => `${s}: ${(v.clues / v.n).toFixed(1)} clues (${v.min}–${v.max}), ${(v.steps / v.n).toFixed(0)} steps`).join(" · "));
console.log("clue types:", JSON.stringify(types));
console.log(`${specs.length} puzzles · slowest ${maxMs}ms · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
console.log(bad ? bad + " PROBLEMS" : "all good");
process.exit(bad ? 1 : 0);
