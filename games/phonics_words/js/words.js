/* WORD BUILDER — words and levels. Words.tiles("chick") → ["ch", "i", "ck"]. Words.level(spec) gives
   { name, kind, extra, hint, pool }; Words.game(level, rng) picks the play's words (no repeats) and, for each,
   the tiles to build it from: the word's own tiles plus spare letters, shuffled. Plain data, so node can test it. */
window.Words = (() => {
  const C = window.GAME_CONFIG;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (R, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function tiles(w) { const out = []; for (let i = 0; i < w.length;) { const d = C.digraphs.find(g => w.startsWith(g, i)); if (d) { out.push(d); i += 2; } else { out.push(w[i]); i++; } } return out; }
  const VOW = "aeiou", isVowel = t => VOW.includes(t[0]);
  const byId = id => C.practice.find(p => p.id === id) || C.practice[0];
  const weekday = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
  function band(n) { let b = C.journey.bands[0]; for (const x of C.journey.bands) if (x.from <= n) b = x; return b; }
  const pool = e => e.groups.flatMap(g => C.words[g]);
  function level(sp) {
    const e = sp.mode === "daily" ? byId(C.dailyByWeekday[weekday(sp.key)]) : sp.mode === "journey" ? band(sp.n) : byId(sp.id);
    return { name: e.name, kind: e.kind, extra: e.extra || 0, hint: !!e.hint, pool: pool(e) };
  }
  function seedOf(sp) {
    if (sp.mode === "daily") return +sp.key.replace(/-/g, "") * 11 + 3;
    if (sp.mode === "journey") return 77000 + sp.n * 131;
    return sp.seed >>> 0;
  }
  function game(L, R) {
    const words = shuffle(R, L.pool).slice(0, Math.min(C.wordsPerGame, L.pool.length));
    return words.map(word => {
      const t = tiles(word), have = new Set(word.split(""));
      const spare = shuffle(R, C.extraLetters.split("").filter(ch => !have.has(ch))).slice(0, L.extra);
      return { word, tiles: t, deck: shuffle(R, t.concat(spare)) };
    });
  }
  const sound = t => C.sounds[t] || t;
  return { rng, tiles, isVowel, level, seedOf, game, sound, journeyBand: band, shuffle };
})();
