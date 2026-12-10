/* NUMBER GARDEN — numbers and questions. Nums.level(spec), Nums.game(level, rng) → questions:
     count: { type, n, thing, choices }        plant: { type, n, plots }        match: { type, n, thing, choices }
   Wrong choices are one or two away (the counts children really get). Nums.plots(level) is how many patches of
   soil a plant question has. Plain data, so node can test it. */
window.Nums = (() => {
  const C = window.GAME_CONFIG;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (R, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const prac = id => C.practice.find(p => p.id === id) || C.practice[0];
  const weekday = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
  function band(n) { let b = C.journey.bands[0]; for (const x of C.journey.bands) if (x.from <= n) b = x; return b; }
  function level(sp) {
    const e = sp.mode === "daily" ? prac(C.dailyByWeekday[weekday(sp.key)]) : sp.mode === "journey" ? band(sp.n) : prac(sp.id);
    return Object.assign({ choices: 3, rows: false }, e);
  }
  function seedOf(sp) {
    if (sp.mode === "daily") return +sp.key.replace(/-/g, "") * 31 + 9;
    if (sp.mode === "journey") return 55000 + sp.n * 163;
    return sp.seed >>> 0;
  }
  const plots = L => L.max <= 5 ? 8 : L.max <= 10 ? 15 : 24;
  function near(L, R, n) {
    const out = [], lo = 1, hi = Math.max(L.max, n + 2), add = x => { if (x >= lo && x <= hi && x !== n && !out.includes(x)) out.push(x); };
    shuffle(R, [1, -1]).forEach(d => add(n + d)); shuffle(R, [2, -2, 3, -3]).forEach(d => add(n + d));
    return shuffle(R, out.slice(0, L.choices - 1).concat([n]));
  }
  function game(L, R) {
    const qs = []; let last = 0, bag = [];
    for (let i = 0; i < C.questionsPerGame; i++) {
      const type = L.modes[i % L.modes.length];
      if (!bag.length) { bag = []; for (let v = L.min; v <= L.max; v++) bag.push(v); bag = shuffle(R, bag); }
      let k = bag.length - 1; while (k > 0 && bag[k] === last) k--; const n = bag.splice(k, 1)[0]; last = n;
      const thing = C.things[Math.floor(R() * C.things.length)];
      if (type === "plant") qs.push({ type, n: Math.min(n, plots(L) - 2), plots: plots(L) });
      else qs.push({ type, n, thing, choices: near(L, R, n) });
    }
    return qs;
  }
  return { rng, level, seedOf, game, plots, journeyBand: band };
})();
