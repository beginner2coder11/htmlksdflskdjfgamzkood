/* MEMORY MATCH — levels and the deal. Match.level(spec) gives { name, kind, pairs, peek, words, group };
   Match.deal(level, rng) picks the animals (no repeats) and returns the shuffled cards: { a: animal index,
   face: "pic" | "word" }. Match.grid(n, w, h) picks columns and rows so the cards are as big as they can be.
   Plain data, so node can test it. */
window.Match = (() => {
  const C = window.GAME_CONFIG;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (R, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const byId = id => C.practice.find(p => p.id === id) || C.practice[0];
  const weekday = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
  function band(n) { let b = C.journey.bands[0]; for (const x of C.journey.bands) if (x.from <= n) b = x; return b; }
  function level(sp) {
    const e = sp.mode === "daily" ? byId(C.dailyByWeekday[weekday(sp.key)]) : sp.mode === "journey" ? band(sp.n) : byId(sp.id);
    return { name: e.name, kind: e.kind, pairs: e.pairs, peek: e.peek || 0, words: !!e.words, group: e.group || null };
  }
  function seedOf(sp) {
    if (sp.mode === "daily") return +sp.key.replace(/-/g, "") * 13 + 7;
    if (sp.mode === "journey") return 88000 + sp.n * 149;
    return sp.seed >>> 0;
  }
  function deal(L, R) {
    const pool = C.animals.map((a, i) => i).filter(i => !L.group || C.animals[i].group === L.group);
    const pick = shuffle(R, pool).slice(0, Math.min(L.pairs, pool.length));
    return shuffle(R, pick.flatMap(a => [{ a, face: "pic" }, { a, face: L.words ? "word" : "pic" }]));
  }
  // columns × rows for n cards in a w × h box, cards about 4:5 (w:h)
  function grid(n, w, h, gap = 8) {
    let best = null;
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols); if (cols * rows - n >= cols) continue;
      const cw = Math.min((w - gap * (cols - 1)) / cols, ((h - gap * (rows - 1)) / rows) * 0.8);
      if (!best || cw > best.cw) best = { cols, rows, cw, ch: cw / 0.8 };
    }
    return best;
  }
  return { rng, level, seedOf, deal, grid, journeyBand: band, shuffle };
})();
