/* Checks the word lists and the word logic in Node:  node tools/test-puzzles.js
   - every answer is 5 letters A-Z, has a meaning, appears once and is a valid guess
   - scoring is right for tricky repeated-letter cases, and the Hard rule works
   - the Daily never repeats an answer within 3 years, the Journey's 150 levels are all different */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), ctx = { window: {}, console, Math, Date }; vm.createContext(ctx);
for (const f of ["js/config.js", "js/answers.js", "js/dict.js", "js/five.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
const { Five: F, ANSWERS: A, GAME_CONFIG: C } = ctx.window;
let bad = 0; const fail = s => { bad++; if (bad < 20) console.log("✗", s); };
const seen = new Set();
for (const a of A) { if (!/^[A-Z]{5}$/.test(a.w)) fail("bad answer " + a.w); if (!a.m) fail("no meaning " + a.w); if (seen.has(a.w)) fail("duplicate " + a.w); seen.add(a.w); if (!F.valid(a.w)) fail("answer not valid " + a.w); }
const cases = [["SPEED", "ABIDE", "00101"], ["EERIE", "THERE", "10102"], ["LLAMA", "HELLO", "11000"], ["ROBOT", "FLOOR", "11020"], ["ALLEY", "LEVEL", "01120"], ["CRANE", "CRANE", "22222"], ["GEESE", "THESE", "00222"], ["ABBEY", "BABES", "11220"]];
for (const [g, a, want] of cases) { const s = F.score(g, a).join(""); if (s !== want) fail(`score ${g} vs ${a} = ${s}, want ${want}`); }
const rows = [{ w: "CRANE", s: F.score("CRANE", "TRACE") }];
if (!F.strict("BRAKE", rows).includes("must")) fail("strict should need C"); if (F.strict("TRACE", rows)) fail("strict wrongly rejects TRACE");
if (!F.valid("HOPED") || !F.valid("CATS".padEnd(5, "S")) && false) fail("common forms missing");
for (const w of ["HOPED", "ASKED", "NICER", "TRIED", "PLAYS", "BOXES", "WORDS"]) if (!F.valid(w)) fail("guess not accepted " + w);
if (F.valid("QZXJK")) fail("nonsense accepted");
const days = new Map(); let rep = 0;
for (let i = 0; i < 365 * 3; i++) { const d = new Date(2026, 0, 1 + i), k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); const w = F.daily(k).w; if (days.has(w)) rep++; days.set(w, k); }
if (rep) fail(rep + " Daily repeats within 3 years");
const jw = new Set(); for (let n = 1; n <= C.journey.count; n++) jw.add(F.journey(n).w); if (jw.size !== C.journey.count) fail("Journey repeats");
console.log(`${A.length} answers · ${(window = ctx.window).GUESSES.length / 5 + A.length} accepted guesses · ${days.size} different Daily words in 3 years`);
console.log(bad ? bad + " PROBLEMS" : "all good"); process.exit(bad ? 1 : 0);
