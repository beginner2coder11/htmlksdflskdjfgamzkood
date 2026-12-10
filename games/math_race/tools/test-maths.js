/* Checks the question maker: run `node tools/test-maths.js`.
   Thousands of questions for every Journey race, Practice race and times table: the answer is right, never
   negative, inside the race's range; answer choices are unique, include the answer and are never negative;
   no question repeats one of the last few; the Daily race is the same for everyone on a date. */
const fs = require("fs"), vm = require("vm"), path = require("path");
const box = { window: {}, console, Date }; vm.createContext(box);
for (const f of ["config.js", "maths.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../js", f), "utf8"), box);
const C = box.window.GAME_CONFIG, M = box.window.Maths;
let bad = 0, n = 0; const fail = m => { if (bad++ < 20) console.log("FAIL", m); };
function check(L, label) {
  const R = M.rng(label.length * 977 + 5), recent = [];
  for (let i = 0; i < 400; i++) {
    const q = M.question(L, R, recent); n++;
    const expr = q.text.replace("−", "-").replace("×", "*").replace("÷", "/").replace(/= \?$/, "");
    let ok;
    if (q.text.includes("?") && !q.text.endsWith("= ?")) { const s = q.text.replace("−", "-").replace("?", String(q.answer)).replace("=", "==="); ok = eval(s); }
    else ok = eval(expr) === q.answer;
    if (!ok) fail(`${label}: ${q.text} → ${q.answer}`);
    if (q.answer < 0 || !Number.isInteger(q.answer)) fail(`${label}: bad answer ${q.text} ${q.answer}`);
    if (L.max && /^\d+ [+−] \d+ = \?$/.test(q.text) && Math.max(...q.text.match(/\d+/g).map(Number), q.answer) > L.max) fail(`${label}: out of range ${q.text}`);
    if (recent.slice(-4).includes(q.key)) fail(`${label}: repeat ${q.text}`);
    recent.push(q.key); if (recent.length > 6) recent.shift();
    const ch = M.choices(q, L, R), k = L.n || 3;
    if (ch.length !== k || new Set(ch).size !== k || !ch.includes(q.answer) || ch.some(v => v < 0)) fail(`${label}: choices ${ch} for ${q.text}`);
    if (!q.say || /undefined/.test(q.say)) fail(`${label}: say "${q.say}"`);
  }
}
for (let j = 1; j <= C.journey.count; j++) check(M.journeyLevel(j), "journey " + j);
for (const p of C.practice) check(M.level({ mode: "free", id: p.id }), "practice " + p.id);
for (const t of C.tables) check(Object.assign({ op: "mul", tables: [t], n: 4, q: 10 }), "table " + t);
const a = M.level({ mode: "daily", key: "2026-12-09" }), b = M.level({ mode: "daily", key: "2026-12-09" });
const qa = M.question(a, M.rng(M.seedOf({ mode: "daily", key: "2026-12-09" }))).text, qb = M.question(b, M.rng(M.seedOf({ mode: "daily", key: "2026-12-09" }))).text;
if (qa !== qb) fail("daily not the same for everyone");
const pace = Array.from({ length: C.journey.count }, (_, i) => M.journeyLevel(i + 1).pace);
console.log(`journey paces ${Math.min(...pace)}–${Math.max(...pace)} s per question; ${C.dailyByWeekday.length} daily races; words(73) = ${M.words(73)}`);
console.log(bad ? `${bad} problems in ${n} questions` : `all good (${n} questions)`);
process.exit(bad ? 1 : 0);
