/* MINI CROSSWORD DAILY — puzzles (no drawing). A puzzle is a small grid shape (black squares placed with
   180° symmetry) filled from js/words.js by a seeded search, so the same seed always gives the same puzzle
   and every player gets the same Daily. Every white square belongs to an Across and a Down word of 3+ letters,
   no word repeats inside a grid, and every answer has a clue. */
window.Cross = (() => {
  const C = window.GAME_CONFIG;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- the word list ---------- */
  const CLUE = {}, BY = {};                 // BY[len] = [words]
  for (const line of (window.WORDS || "").split("\n")) {
    const m = line.match(/^\s*([A-Za-z]+)\s*\|\s*(.+?)\s*$/); if (!m) continue;
    const w = m[1].toUpperCase(); if (CLUE[w] || w.length < 3) continue;
    CLUE[w] = m[2]; (BY[w.length] = BY[w.length] || []).push(w);
  }
  // index: IDX[len][pos][letter] = Set of word indexes, for fast pattern matching
  const IDX = {};
  for (const L in BY) { IDX[L] = []; for (let p = 0; p < L; p++) { IDX[L][p] = {}; BY[L].forEach((w, i) => (IDX[L][p][w[p]] = IDX[L][p][w[p]] || []).push(i)); } }

  /* ---------- grid shapes: "#" = black square, "." = white. Symmetric by 180° rotation ---------- */
  // (only shapes that fill reliably from the word list are kept: tools/find-shapes.js finds them)
  const SHAPES = {
    4: ["....|....|....|....", "#...|....|....|...#", "...#|....|....|#..."],
    5: ["#....|#....|.....|....#|....#", "##...|.....|.....|.....|...##", "##...|#....|.....|....#|...##", "##...|##...|.....|...##|...##", "...##|....#|.....|#....|##...", "...##|...##|.....|##...|##..."],
    6: ["###...|#.....|#.....|.....#|.....#|...###", "###...|##....|#.....|.....#|....##|...###", "...###|....##|.....#|#.....|##....|###..."]
  };
  function slotsOf(shape) {
    const rows = shape.split("|"), n = rows.length, black = [], slots = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) black.push(rows[r][c] === "#");
    for (const dir of ["across", "down"]) for (let a = 0; a < n; a++) {
      let run = [];
      for (let b = 0; b <= n; b++) {
        const i = dir === "across" ? a * n + b : b * n + a;
        if (b < n && !black[i]) run.push(i); else { if (run.length >= 2) slots.push({ dir, cells: run }); run = []; }
      }
    }
    return { n, black, slots };
  }

  /* ---------- the filler: most-constrained slot first, seeded candidate order, no repeats ---------- */
  function fill(shape, R, limit = 300000, CAP = 400) {
    const { n, black, slots } = slotsOf(shape);
    if (slots.some(s => s.cells.length < 3 || !BY[s.cells.length])) return null;
    const grid = new Array(n * n).fill(""), used = new Set(), word = new Array(slots.length).fill(null);
    const cellSlots = grid.map(() => []); slots.forEach((s, k) => s.cells.forEach(i => cellSlots[i].push(k)));
    let nodes = 0;
    function cands(s) {
      const L = s.cells.length; let set = null;
      for (let p = 0; p < L; p++) { const ch = grid[s.cells[p]]; if (!ch) continue; const ids = IDX[L][p][ch] || []; set = set ? set.filter(x => ids.includes(x)) : ids.slice(); if (!set.length) return set; }
      return set || BY[L].map((_, i) => i);
    }
    function rec() {
      if (++nodes > limit) throw 0;
      let best = -1, bc = null;
      // the very first word goes in a random longest slot (more variety than starting from a short one)
      if (nodes === 1) { const L = Math.max(...slots.map(s => s.cells.length)), long = slots.map((s, k) => k).filter(k => slots[k].cells.length === L); best = long[Math.floor(R() * long.length)]; bc = cands(slots[best]); }
      else for (let k = 0; k < slots.length; k++) if (!word[k]) { const c = cands(slots[k]); if (!bc || c.length < bc.length) { best = k; bc = c; if (!c.length) return false; } }
      if (best < 0) return true;
      const s = slots[best], L = s.cells.length, order = bc.map(i => [i, R()]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
      for (const wi of order.slice(0, CAP)) {
        const w = BY[L][wi]; if (used.has(w)) continue;
        const prev = s.cells.map(i => grid[i]);
        s.cells.forEach((i, p) => grid[i] = w[p]); word[best] = w; used.add(w);
        // words completed across this one must be real (and new)
        let ok = true; const done = [];
        for (const i of s.cells) for (const k of cellSlots[i]) if (k !== best && !word[k] && slots[k].cells.every(j => grid[j])) {
          const ww = slots[k].cells.map(j => grid[j]).join("");
          if (!CLUE[ww] || used.has(ww)) { ok = false; break; } word[k] = ww; used.add(ww); done.push(k);
        }
        if (ok && rec()) return true;
        for (const k of done) { used.delete(word[k]); word[k] = null; }
        used.delete(w); word[best] = null; s.cells.forEach((i, p) => grid[i] = prev[p]);
      }
      return false;
    }
    try { if (!rec()) return null; } catch (e) { return null; }
    return { n, black, slots, grid, words: word };
  }

  /* ---------- numbering + clues ---------- */
  function finish(f, shape) {
    const { n, black, grid } = f, num = new Array(n * n).fill(0), across = [], down = [];
    let k = 0;
    for (let i = 0; i < n * n; i++) {
      if (black[i]) continue;
      const r = Math.floor(i / n), c = i % n;
      const a = (c === 0 || black[i - 1]) && c + 1 < n && !black[i + 1], d = (r === 0 || black[i - n]) && r + 1 < n && !black[i + n];
      if (a || d) num[i] = ++k;
    }
    for (const s of f.slots) { const w = s.cells.map(i => grid[i]).join(""); (s.dir === "across" ? across : down).push({ dir: s.dir, num: num[s.cells[0]], cells: s.cells, answer: w, clue: CLUE[w] }); }
    across.sort((a, b) => a.num - b.num); down.sort((a, b) => a.num - b.num);
    return { n, shape, black, solution: grid.map(ch => ch || null), num, across, down };
  }

  const cache = {};
  // size n (4..7), seed → puzzle. Tries shapes and seeds in a fixed order, so it is the same everywhere.
  function make(n, seed) {
    const key = n + ":" + seed; if (cache[key]) return cache[key];
    const list = SHAPES[n] || SHAPES[5];
    for (let attempt = 0; attempt < 40; attempt++) {
      const R = rng((Math.imul(seed | 0, 0x9E3779B1) ^ Math.imul(attempt + 1, 0x85EBCA77) ^ Math.imul(n, 0xC2B2AE3D)) >>> 0), shape = list[Math.floor(R() * list.length)];
      const f = fill(shape, R);
      if (f) return (cache[key] = finish(f, shape));
    }
    throw new Error("no puzzle for " + key);
  }
  // the Daily for "YYYY-MM-DD": its size comes from the weekday; it never repeats a grid from the 30 days before
  function daily(key) {
    if (cache["d" + key]) return cache["d" + key];
    const [y, m, d] = key.split("-").map(Number), day = new Date(y, m - 1, d), n = C.sizes[C.dailyByWeekday[day.getDay()]].n, seed = +key.replace(/-/g, "");
    const recent = new Set();
    for (let i = 1; i <= 30; i++) {
      const p = new Date(y, m - 1, d - i); if (C.sizes[C.dailyByWeekday[p.getDay()]].n !== n) continue;
      const k = p.getFullYear() * 10000 + (p.getMonth() + 1) * 100 + p.getDate(); recent.add(make(n, k).solution.join(""));
    }
    for (let v = 0; v < 20; v++) { const P = make(n, seed + v * 1000003); if (!recent.has(P.solution.join("")) || v === 19) return (cache["d" + key] = P); }
  }
  return { make, daily, fill, slotsOf, SHAPES, CLUE, BY, words: () => Object.keys(CLUE).length };
})();
