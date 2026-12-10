/* CLOCK MASTER — times and questions. Clock.words(h, m) → "quarter to 4"; Clock.digital(h, m) → "3:45".
   Clock.level(spec) gives the level; Clock.game(level, rng) makes the play's questions:
   { type: read | set | digital, h, m, choices: [{ h, m }] (read and digital), routine }. Wrong choices are
   the mistakes children really make: the hour one off (half past 3 read as half past 4), hour and minute hands
   swapped, the same minutes at another hour, or another minute on the same hour. Plain data, so node can
   test it. */
window.Clock = (() => {
  const C = window.GAME_CONFIG, Wd = C.words;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (R, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const one = (R, a) => a[Math.floor(R() * a.length)];
  const nextH = h => h % 12 + 1, wrapH = h => ((h - 1) % 12 + 12) % 12 + 1;
  const fill = (s, h, m) => s.replace("{h}", h).replace("{n}", nextH(h)).replace("{m}", m);
  function words(h, m) {
    if (m === 0) return fill(Wd.oclock, h); if (m === 30) return fill(Wd.half, h); if (m === 15) return fill(Wd.qpast, h); if (m === 45) return fill(Wd.qto, h);
    return m < 30 ? fill(Wd.past, h, Wd.mins[m] || m) : fill(Wd.to, h, Wd.mins[60 - m] || 60 - m);
  }
  const digital = (h, m) => h + ":" + String(m).padStart(2, "0");
  const label = (L, h, m) => L.show === "digital" ? digital(h, m) : L.show === "both" ? words(h, m) : words(h, m);
  const same = (a, b) => a.h === b.h && a.m === b.m;

  const byId = id => C.practice.find(p => p.id === id) || C.practice[0];
  const weekday = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
  function band(n) { let b = C.journey.bands[0]; for (const x of C.journey.bands) if (x.from <= n) b = x; return b; }
  function level(sp) {
    const e = sp.mode === "daily" ? byId(C.dailyByWeekday[weekday(sp.key)]) : sp.mode === "journey" ? band(sp.n) : byId(sp.id);
    return Object.assign({ choices: 3, show: "words", halves: false }, e);
  }
  function seedOf(sp) {
    if (sp.mode === "daily") return +sp.key.replace(/-/g, "") * 17 + 1;
    if (sp.mode === "journey") return 66000 + sp.n * 113;
    return sp.seed >>> 0;
  }
  // believable wrong times
  function wrongs(L, t, R) {
    const S = L.steps, out = [], add = x => { if (x.h >= 1 && x.h <= 12 && S.includes(x.m) && !same(x, t) && !out.some(o => same(o, x))) out.push(x); };
    if (t.m >= 30) add({ h: nextH(t.h), m: t.m });          // read the hour the hand is nearly at
    else add({ h: wrapH(t.h - 1), m: t.m });
    if (t.m % 5 === 0 && t.m !== 0 && t.m / 5 !== t.h) add({ h: t.m / 5, m: (t.h % 12) * 5 });   // hands swapped
    if (S.length > 1) shuffle(R, S).forEach(m => add({ h: t.h, m }));                         // right hour, wrong minutes
    if (t.m === 15 || t.m === 45) add({ h: t.h, m: 60 - t.m });                                  // quarter past vs to
    for (let k = 0; out.length < 8 && k < 40; k++) add({ h: 1 + Math.floor(R() * 12), m: one(R, S) });
    return out;
  }
  function question(L, R, type, recent) {
    let t; for (let k = 0; k < 30; k++) { t = { h: 1 + Math.floor(R() * 12), m: one(R, L.steps) }; if (!recent.some(x => same(x, t))) break; }
    const q = { type, h: t.h, m: t.m };
    if (type !== "set") { const w = shuffle(R, wrongs(L, t, R)).slice(0, L.choices - 1); q.choices = shuffle(R, w.concat([{ h: t.h, m: t.m }])); }
    else if (R() < 0.45) { const r = one(R, C.routines); q.routine = r; if (L.steps.length === 1 || R() < 0.5) { q.h = one(R, r.hours); q.m = L.steps.includes(0) && R() < 0.5 ? 0 : one(R, L.steps); } }
    return q;
  }
  function game(L, R) {
    const qs = [], recent = [];
    for (let i = 0; i < C.questionsPerGame; i++) { const type = L.modes[i % L.modes.length], q = question(L, R, type, recent); qs.push(q); recent.push(q); if (recent.length > 5) recent.shift(); }
    return qs;
  }
  // hand angles (radians, 0 = 12 o'clock, clockwise)
  const angles = (h, m) => ({ hour: ((h % 12) + m / 60) / 12 * Math.PI * 2, min: m / 60 * Math.PI * 2 });
  return { rng, words, digital, label, same, level, seedOf, game, wrongs, angles, journeyBand: band, nextH, wrapH };
})();
