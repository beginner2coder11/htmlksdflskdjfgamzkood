// node tools/test-boards.js: every board (all 150 Journey levels, 400 Daily boards and 300 new boards of each
// size) has the right size and mine count, starts on an opening with no mine near it, and can be cleared from its
// opening by logic alone: the hint solver is played square by square to the end, never touching a mine.
global.window = {}; require("../js/config.js"); require("../js/field.js");
const C = window.GAME_CONFIG, F = window.Field; let n = 0, bad = 0, ms = 0;
const fail = (m) => { if (bad++ < 12) console.log("FAIL", m); };
const seedOf = sp => sp.mode === "daily" ? +sp.key.replace(/-/g, "") * 7 + 3 : sp.mode === "journey" ? 7000 + sp.n * 101 : sp.seed >>> 0;
const jsize = k => { let d = C.journey.bands[0][1]; for (const [f, id] of C.journey.bands) if (k >= f) d = id; return d; };
function check(sp, tag) {
  const z = C.sizes[sp.size], t0 = Date.now(), b = F.make(z.w, z.h, z.mines, seedOf(sp)); ms += Date.now() - t0; n++;
  if (b.w !== z.w || b.h !== z.h || b.count !== z.mines || b.mine.reduce((a, x) => a + x, 0) !== z.mines) return fail(tag + " size");
  if (b.mine[b.start] || b.num[b.start] !== 0 || b.N[b.start].some(c => b.mine[c])) return fail(tag + " start");
  const open = F.startOpen(b); let steps = 0;
  for (;;) { const i = F.deduce(b, open); if (i < 0) break; if (b.mine[i]) return fail(tag + " hint on a mine"); F.flood(b, open, i); if (++steps > 999) break; }
  for (let i = 0; i < b.w * b.h; i++) if (!b.mine[i] && !open[i]) return fail(tag + " not solvable by logic");
}
for (let k = 1; k <= C.journey.count; k++) check({ mode: "journey", n: k, size: jsize(k) }, "journey " + k);
for (let d = 0; d < 400; d++) { const dt = new Date(2026, 0, 1 + d), key = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
  check({ mode: "daily", key, size: C.dailyByWeekday[dt.getDay()] }, "daily " + key); }
Object.keys(C.sizes).forEach(size => { for (let s = 0; s < 300; s++) check({ mode: "classic", size, seed: s * 7919 + 13 }, size + " " + s); });
console.log(bad ? bad + " failures" : `all good (${n} boards, ${(ms / n).toFixed(1)} ms each to make)`); process.exit(bad ? 1 : 0);
