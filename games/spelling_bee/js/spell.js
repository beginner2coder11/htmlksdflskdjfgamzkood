/* SPELLING BEE GARDEN — words and games. Spell.level(spec), Spell.game(level, rng) → [{ w, s (sentence), list,
   tiles: [{ ch, id }] }]: the word's letters plus spare letters children mix up (b/d, m/n, other vowels),
   shuffled. No word twice in a game. Plain data, so node can test it. */
window.Spell = (() => {
  const C = window.GAME_CONFIG;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (R, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const prac = id => C.practice.find(p => p.id === id) || C.practice[0];
  const weekday = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
  function band(n) { let b = C.journey.bands[0]; for (const x of C.journey.bands) if (x.from <= n) b = x; return b; }
  function level(sp) {
    const e = sp.mode === "daily" ? prac(C.dailyByWeekday[weekday(sp.key)]) : sp.mode === "journey" ? band(sp.n) : prac(sp.id);
    return Object.assign({ peek: 0, spare: 3 }, e);
  }
  function seedOf(sp) {
    if (sp.mode === "daily") return +sp.key.replace(/-/g, "") * 29 + 7;
    if (sp.mode === "journey") return 99000 + sp.n * 157;
    return sp.seed >>> 0;
  }
  function spares(R, w, n) {
    const out = [], ok = ch => ch && !w.includes(ch) && !out.includes(ch);
    shuffle(R, [...new Set(w)]).forEach(ch => (C.confusable[ch] || "").split("").forEach(x => { if (out.length < n && ok(x) && R() < 0.8) out.push(x); }));
    const abc = "abcdefghijklmnopqrstuvwxyz";
    while (out.length < n) { const x = abc[Math.floor(R() * 26)]; if (ok(x)) out.push(x); }
    return out;
  }
  function game(L, R) {
    const pool = shuffle(R, L.lists.flatMap(id => C.lists[id].words.map(([w, s]) => ({ w, s, list: id }))));
    return pool.slice(0, C.wordsPerGame).map(o => {
      const tiles = shuffle(R, o.w.split("").concat(spares(R, o.w, L.spare))).map((ch, id) => ({ ch, id }));
      return Object.assign({ tiles }, o);
    });
  }
  return { rng, level, seedOf, game, journeyBand: band };
})();
