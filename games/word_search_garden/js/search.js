/* WORD SEARCH GARDEN — the puzzle maker. A puzzle = one word pack, an n×n letter grid and its hidden words.
   Words are placed longest first, in the directions the size allows, sharing letters where they cross.
   The rest of the grid is filled with letters, and every word must appear exactly once (in any direction),
   so there is never a second copy to confuse the player. The same seed always makes the same puzzle. */
window.Search = (() => {
  const C = window.GAME_CONFIG;
  const PACKS = window.PACKS.map(p => ({ name: p.name, icon: p.icon, words: [...new Set(p.words.trim().split(/\s+/).map(w => w.toUpperCase()).filter(w => /^[A-Z]{3,12}$/.test(w) && w !== [...w].reverse().join("")))] }));
  // right, down, down-right, up-right, then the same four backwards
  const DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
  const ALL8 = DIRS;
  const COMMON = "EEEEEAAAAIIIOOOTTTNNNSSSRRRLLLDDCCUUMMHHGPBFYWKV";
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(a, R) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // how many times a word can be read in the grid, in any of the 8 directions
  function count(grid, n, w) {
    let k = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (grid[r * n + c] !== w[0]) continue;
      for (const [dr, dc] of ALL8) {
        const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1); if (er < 0 || ec < 0 || er >= n || ec >= n) continue;
        let ok = true; for (let i = 1; i < w.length && ok; i++) ok = grid[(r + dr * i) * n + c + dc * i] === w[i];
        if (ok) k++;
      }
    }
    return k;
  }
  function build(sizeId, R, pack) {
    const sz = C.sizes[sizeId], n = sz.n, dirs = DIRS.slice(0, sz.dirs);
    for (let attempt = 0; attempt < 80; attempt++) {
      const pick = [];
      for (const w of shuffle(pack.words.filter(w => w.length <= n), R)) {
        if (pick.length >= sz.words) break;
        if (pick.some(p => p.includes(w) || w.includes(p))) continue;   // no word hiding inside another
        pick.push(w);
      }
      if (pick.length < sz.words) return null;
      pick.sort((a, b) => b.length - a.length);
      const grid = Array(n * n).fill(""), words = [];
      let ok = true;
      for (const w of pick) {
        const L = w.length, opts = [];
        for (let t = 0; t < 400 && opts.length < 24; t++) {
          const [dr, dc] = dirs[Math.floor(R() * dirs.length)];
          const rMin = dr < 0 ? L - 1 : 0, rMax = dr > 0 ? n - L : n - 1, cMin = dc < 0 ? L - 1 : 0, cMax = dc > 0 ? n - L : n - 1;
          const r0 = rMin + Math.floor(R() * (rMax - rMin + 1)), c0 = cMin + Math.floor(R() * (cMax - cMin + 1));
          const cells = []; let ov = 0, bad = false;
          for (let i = 0; i < L; i++) { const k = (r0 + dr * i) * n + c0 + dc * i; if (grid[k] && grid[k] !== w[i]) { bad = true; break; } if (grid[k]) ov++; cells.push(k); }
          if (bad || ov === L) continue;
          opts.push({ cells, ov });
        }
        if (!opts.length) { ok = false; break; }
        // usually take a spot that shares letters with words already placed (feels like a real puzzle)
        const best = Math.max(...opts.map(o => o.ov)), o = R() < 0.6 && best > 0 ? opts.find(x => x.ov === best) : opts[Math.floor(R() * opts.length)];
        o.cells.forEach((k, i) => grid[k] = w[i]);
        words.push({ word: w, cells: o.cells });
      }
      if (!ok) continue;
      const mix = pick.join("") + COMMON;
      for (let fill = 0; fill < 6; fill++) {
        const g = grid.map(x => x || mix[Math.floor(R() * mix.length)]);
        if (words.every(w => count(g, n, w.word) === 1)) {
          // list order: shortest first, then A–Z (the order players read the list in)
          const list = words.slice().sort((a, b) => a.word.length - b.word.length || a.word.localeCompare(b.word));
          return { n, size: sizeId, pack: pack.name, icon: pack.icon, grid: g, words: list };
        }
      }
    }
    return null;
  }
  const cache = {};
  function make(sizeId, seed, packIndex) {
    const id = sizeId + ":" + seed + ":" + packIndex; if (cache[id]) return cache[id];
    const R = rng(seed);
    let p = packIndex == null ? Math.floor(R() * PACKS.length) : packIndex;
    for (let k = 0; k < PACKS.length; k++, p = (p + 1) % PACKS.length) { const P = build(sizeId, R, PACKS[p]); if (P) return (cache[id] = P); }
    throw new Error("no puzzle for " + id);
  }
  // pack order for Dailies and the Journey: a fixed shuffle, so a pack never comes back within a few weeks
  const ORDER = shuffle(PACKS.map((_, i) => i), rng(20260101));
  function daily(key) {
    const [y, m, d] = key.split("-").map(Number), day = Math.round(Date.UTC(y, m - 1, d) / 864e5), size = C.dailyByWeekday[new Date(y, m - 1, d).getDay()];
    return make(size, +key.replace(/-/g, ""), ORDER[((day % ORDER.length) + ORDER.length) % ORDER.length]);
  }
  function journey(nLevel) {
    let size = C.journey.bands[0][1]; for (const [from, id] of C.journey.bands) if (nLevel >= from) size = id;
    return make(size, C.journey.seed * 1000 + nLevel, ORDER[(nLevel * 7) % ORDER.length]);
  }
  return { make, daily, journey, count, PACKS };
})();
