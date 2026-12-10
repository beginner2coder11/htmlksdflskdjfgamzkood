/* MAHJONG BLOOM — rules (no drawing): layouts, which tiles are free, the dealer, the solver and the moves.
   Positions are in half-tile units: a tile covers x..x+2, y..y+2 on layer z.
   A tile is FREE when no tile on a higher layer overlaps it and its left or its right side is open
   (no tile on the same layer touching that side).
   SOLVABLE BY CONSTRUCTION: on the empty layout a legal play is acted out (two free tiles leave at a time,
   until the board is empty), then each of those pairs gets one picture. That play is kept as level.order.
   Shuffles re-deal the tiles that are left the same way, so a shuffled board is solvable again. */
window.Rules = (() => {
  const C = window.GAME_CONFIG;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const step = n => C.levels.curve.find(s => n <= s.upTo) || C.levels.curve[C.levels.curve.length - 1];
  const isHard = n => n > 0 && C.levels.hardEvery > 0 && n % C.levels.hardEvery === 0;

  /* ---------- layouts ---------- */
  // u, v run -1..1 across the grid (left→right, top→bottom)
  const MASKS = {
    rect: () => true,
    diamond: (u, v) => Math.abs(u) + Math.abs(v) <= 1.3,
    circle: (u, v) => u * u + v * v <= 1.2,
    heart: (u, v) => { const x = u * 1.2, y = -v * 1.2 + 0.2; return (x * x + y * y - 1) ** 3 - x * x * y * y * y <= 0; },
    cross: (u, v) => Math.abs(u) < 0.5 || Math.abs(v) < 0.45,
    flower: (u, v) => { const r = Math.hypot(u, v), a = Math.atan2(v, u); return r <= 0.78 + 0.36 * Math.cos(5 * a - Math.PI / 2) || r < 0.55; },
    hourglass: (u, v) => Math.abs(u) <= Math.abs(v) * 0.9 + 0.38,
    ring: (u, v) => { const r = Math.hypot(u, v); return r > 0.42 && r <= 1.2; },
    butterfly: (u, v) => { const a = Math.abs(u); return (a < 0.2 && Math.abs(v) < 0.85) || ((a - 0.55) ** 2 / 0.22 + (v + 0.35) ** 2 / 0.42 <= 1) || ((a - 0.5) ** 2 / 0.18 + (v - 0.55) ** 2 / 0.22 <= 1); }
  };
  const SHAPES = Object.keys(MASKS);
  const covers = (b, a) => b.z > a.z && Math.abs(b.x - a.x) < 2 && Math.abs(b.y - a.y) < 2;
  const overlap = (a, b) => { const dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y); return dx < 2 && dy < 2 ? (2 - dx) * (2 - dy) : 0; };
  const uv = (x, y, cols, rows) => [((x / 2) - (cols - 1) / 2) / Math.max(0.5, (cols - 1) / 2), ((y / 2) - (rows - 1) / 2) / Math.max(0.5, (rows - 1) / 2)];

  function baseCount(mask, cols, rows) { let c = 0; for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const [u, v] = uv(2 * k, 2 * r, cols, rows); if (mask(u, v)) c++; } return c; }
  function layout(R, want, layers) {
    const shape = want <= 24 ? (R() < 0.5 ? "rect" : "diamond") : SHAPES[Math.floor(R() * SHAPES.length)], mask = MASKS[shape];
    // layer sizes shrink upward like a pyramid
    const w = Array.from({ length: layers }, (_, z) => 0.72 ** z), ws = w.reduce((a, b) => a + b, 0);
    const need = w.map(q => Math.round(want * q / ws));
    // grid (in tiles) whose shape holds about as many tiles as the bottom layer needs; portrait-friendly
    let best = null;
    for (let cols = 4; cols <= 8; cols++) for (let rows = Math.max(4, cols - 1); rows <= Math.min(10, Math.ceil(cols * 1.7)); rows++) {
      const c = baseCount(mask, cols, rows), d = Math.abs(c - need[0]) + Math.abs(rows - cols * 1.25) * 0.6 + R() * 0.5;
      if (!best || d < best.d) best = { cols, rows, d };
    }
    const { cols, rows } = best, tiles = [];
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const [u, v] = uv(2 * k, 2 * r, cols, rows); if (mask(u, v)) tiles.push({ x: 2 * k, y: 2 * r, z: 0 }); }
    // upper layers: aligned, or shifted half a tile, filled from the middle out; every tile must rest fully on tiles below
    const offX = R() < 0.5, offY = R() < 0.35;
    let extra = 0;
    for (let z = 1; z < layers; z++) {
      const ox = offX && z % 2 ? 1 : 0, oy = offY && z % 2 ? 1 : 0, below = tiles.filter(t => t.z === z - 1), units = [];
      for (let y = oy; y <= 2 * rows - 2; y += 2) for (let x = ox; x <= 2 * cols - 2; x += 2) {
        const mx = 2 * cols - 2 - x; if (x > mx) continue;
        const ok = p => below.reduce((s, b) => s + overlap(p, b), 0) >= 4;
        if (!ok({ x, y }) || !ok({ x: mx, y })) continue;
        const [u, v] = uv(x, y, cols, rows);
        units.push({ d: Math.hypot(u, v * 0.9) + R() * 0.3, p: x === mx ? [[x, y]] : [[x, y], [mx, y]] });
      }
      units.sort((a, b) => a.d - b.d);
      let got = 0; const goal = need[z] + extra;
      for (const un of units) { if (got >= goal) break; for (const [x, y] of un.p) tiles.push({ x, y, z }); got += un.p.length; }
      extra = Math.max(0, goal - got);
    }
    if (tiles.length % 2) {
      // odd: drop an uncovered tile on the middle column (keeps the board mirrored), else the last top tile
      const mid = tiles.map((t, i) => i).filter(i => tiles[i].x === cols - 1 && !tiles.some(b => covers(b, tiles[i]))).sort((a, b) => tiles[b].z - tiles[a].z)[0];
      tiles.splice(mid != null ? mid : tiles.length - 1, 1);
    }
    return { tiles, cols, rows, shape };
  }

  /* ---------- the board graph + live counts ---------- */
  function graph(tiles) {
    const n = tiles.length, above = [], under = [], left = [], right = [];
    for (let i = 0; i < n; i++) { above.push([]); under.push([]); left.push([]); right.push([]); }
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      if (a === b) continue;
      const A = tiles[a], B = tiles[b];
      if (covers(B, A)) { above[a].push(b); under[b].push(a); }
      if (B.z === A.z && Math.abs(B.y - A.y) < 2) { if (B.x === A.x - 2) left[a].push(b); if (B.x === A.x + 2) right[a].push(b); }
    }
    return { n, above, under, left, right };
  }
  function board(G, alive) {
    const up = new Int16Array(G.n), lc = new Int16Array(G.n), rc = new Int16Array(G.n); let left = 0;
    for (let i = 0; i < G.n; i++) {
      if (!alive[i]) continue; left++;
      for (const b of G.above[i]) if (alive[b]) up[i]++;
      for (const b of G.left[i]) if (alive[b]) lc[i]++;
      for (const b of G.right[i]) if (alive[b]) rc[i]++;
    }
    return { G, alive, up, lc, rc, left };
  }
  const freeB = (B, i) => B.alive[i] === 1 && B.up[i] === 0 && (B.lc[i] === 0 || B.rc[i] === 0);
  function removeB(B, i) { const G = B.G; B.alive[i] = 0; B.left--; for (const a of G.under[i]) B.up[a]--; for (const a of G.right[i]) B.lc[a]--; for (const a of G.left[i]) B.rc[a]--; }
  function restoreB(B, i) { const G = B.G; B.alive[i] = 1; B.left++; for (const a of G.under[i]) B.up[a]++; for (const a of G.right[i]) B.lc[a]++; for (const a of G.left[i]) B.rc[a]++; }

  /* ---------- dealer: act out a legal play on the (remaining) layout ---------- */
  function playOrder(G, alive, R) {
    const B = board(G, Uint8Array.from(alive)), order = [];
    while (B.left > 0) {
      const free = [];
      for (let i = 0; i < G.n; i++) if (freeB(B, i)) {
        // tiles that hold others back (things on them, neighbours) leave earlier, with some chance
        let hold = 0; for (const a of G.under[i]) if (B.alive[a]) hold++;
        for (const a of G.left[i]) if (B.alive[a]) hold += 0.5; for (const a of G.right[i]) if (B.alive[a]) hold += 0.5;
        free.push({ i, s: hold * 1.2 + R() * 2.5 });
      }
      if (free.length < 2) return null;
      free.sort((a, b) => b.s - a.s);
      const ai = Math.floor(R() * R() * free.length), a = free.splice(ai, 1)[0].i;
      const b = free[Math.floor(R() * free.length)].i;
      removeB(B, a); removeB(B, b); order.push([a, b]);
    }
    return order;
  }
  // give each pair of the play a picture; pictures come from the multiset `pairKinds` (one entry per pair)
  function paint(order, pairKinds, R) {
    const ks = pairKinds.slice();
    for (let i = ks.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; }
    // avoid a picture's two pairs leaving back to back (too easy to spot)
    for (let i = 1; i < ks.length; i++) if (ks[i] === ks[i - 1]) { const j = ks.findIndex((k, q) => q > i && k !== ks[i] && k !== ks[i - 1] && (q + 1 >= ks.length || ks[q + 1] !== ks[i])); if (j > 0) [ks[i], ks[j]] = [ks[j], ks[i]]; }
    const kinds = {}; order.forEach(([a, b], p) => { kinds[a] = ks[p]; kinds[b] = ks[p]; });
    return kinds;
  }

  /* ---------- solver: depth-first with memory, safe moves first. Returns the pairs, null (no way) or undefined (gave up) ---------- */
  function solve(G, alive, kinds, limit = 30000) {
    const B = board(G, Uint8Array.from(alive)), cnt = {}, seen = new Set(), path = []; let nodes = 0;
    for (let i = 0; i < G.n; i++) if (B.alive[i]) cnt[kinds[i]] = (cnt[kinds[i]] || 0) + 1;
    function rec() {
      if (B.left === 0) return true;
      if (++nodes > limit) throw 0;
      let key = ""; for (let i = 0; i < G.n; i++) key += B.alive[i];
      if (seen.has(key)) return false;
      const by = {};
      for (let i = 0; i < G.n; i++) if (freeB(B, i)) (by[kinds[i]] || (by[kinds[i]] = [])).push(i);
      // safe: every tile of a picture is free → take them all
      for (const k in by) { const f = by[k]; if (f.length >= 2 && f.length === cnt[k]) {
        for (let q = 0; q < f.length; q += 2) { removeB(B, f[q]); removeB(B, f[q + 1]); path.push([f[q], f[q + 1]]); }
        cnt[k] -= f.length; const ok = rec(); cnt[k] += f.length;
        if (ok) return true;
        for (let q = f.length - 2; q >= 0; q -= 2) { restoreB(B, f[q + 1]); restoreB(B, f[q]); path.pop(); }
        seen.add(key); return false;
      } }
      const moves = [];
      for (const k in by) { const f = by[k]; for (let p = 0; p < f.length; p++) for (let q = p + 1; q < f.length; q++) moves.push([f[p], f[q], G.under[f[p]].length + G.under[f[q]].length]); }
      moves.sort((a, b) => b[2] - a[2]);
      for (const [a, b] of moves) {
        removeB(B, a); removeB(B, b); cnt[kinds[a]] -= 2; path.push([a, b]);
        if (rec()) return true;
        path.pop(); cnt[kinds[a]] += 2; restoreB(B, b); restoreB(B, a);
      }
      seen.add(key); return false;
    }
    try { return rec() ? path.slice() : null; } catch (e) { return undefined; }
  }

  /* ---------- levels ---------- */
  function openingMoves(G, tiles, kinds) {
    const B = board(G, new Uint8Array(G.n).fill(1)), by = {}; let m = 0;
    for (let i = 0; i < G.n; i++) if (freeB(B, i)) by[kinds[i]] = (by[kinds[i]] || 0) + 1;
    for (const k in by) m += by[k] * (by[k] - 1) / 2;
    return m;
  }
  function build(seed, want, layers, kindsN, set, meta) {
    for (let attempt = 0; attempt < 80; attempt++) {
      const R = rng(seed + attempt * 977);
      const L = layout(R, want, layers), tiles = L.tiles, N = tiles.length;
      if (N < Math.max(8, want * 0.8)) continue;
      const G = graph(tiles), ones = new Uint8Array(N).fill(1);
      { const B0 = board(G, ones); let f = 0; for (let i = 0; i < N; i++) if (freeB(B0, i)) f++; if (f < Math.min(8, N / 4) && attempt < 60) continue; }   // too few open tiles to start with
      // several legal plays + pictures; keep one that opens with a few matches to see (3+), not a giveaway (<= 10)
      const P = N / 2, K = Math.min(kindsN, set.tiles.length, P), pairKinds = [];
      for (let p = 0; p < P; p++) pairKinds.push(p % K);
      let order = null, kinds = null, bestD = 1e9;
      for (let k = 0; k < 60 && bestD > 0; k++) {
        const o = playOrder(G, ones, R); if (!o) continue;
        const ks = paint(o, pairKinds, R), m = openingMoves(G, tiles, ks), d = m < 3 ? 3 - m : m > 10 ? m - 10 : 0;
        if (d < bestD) { bestD = d; order = o; kinds = ks; }
      }
      if (!order) continue;
      return { ...meta, set: set.id, cols: L.cols, rows: L.rows, shape: L.shape, kinds: K, tiles: tiles.map((t, i) => ({ ...t, kind: kinds[i] })), order };
    }
    throw new Error("could not build level " + meta.n);
  }
  const cache = {};
  function level(n) {
    if (cache[n]) return cache[n];
    const st = step(n), hard = isHard(n), set = C.sets[(n - 1) % C.sets.length];
    return (cache[n] = build(C.levels.seed * 7919 + n * 104729, st.tiles + (hard ? 12 : 0), st.layers + (hard ? 1 : 0), st.kinds + (hard ? 1 : 0), set, { n, hard }));
  }
  // the daily puzzle for a date key "YYYY-MM-DD" (same board for everyone that day)
  function daily(key) {
    if (cache[key]) return cache[key];
    const d = +key.replace(/-/g, ""), D = C.dailyPuzzle, set = C.sets[d % C.sets.length];
    return (cache[key] = build(d * 31 + C.levels.seed, D.tiles, D.layers, D.kinds, set, { n: 0, daily: key, hard: false }));
  }

  /* ---------- live state + moves ---------- */
  function newState(L) {
    const tiles = L.tiles.map((t, i) => ({ ...t, id: i })), G = graph(tiles);
    return { L, tiles, G, B: board(G, new Uint8Array(tiles.length).fill(1)), hist: [] };
  }
  const alive = (st, id) => st.B.alive[id] === 1;
  const isFree = (st, id) => freeB(st.B, id);
  const kindsOf = st => st.tiles.map(t => t.kind);
  // every pair of free tiles with the same picture
  function moves(st) {
    const by = {}, out = [];
    for (const t of st.tiles) if (freeB(st.B, t.id)) (by[t.kind] || (by[t.kind] = [])).push(t.id);
    for (const k in by) { const f = by[k]; for (let p = 0; p < f.length; p++) for (let q = p + 1; q < f.length; q++) out.push([f[p], f[q]]); }
    return out;
  }
  function match(st, a, b) {
    if (a === b || !freeB(st.B, a) || !freeB(st.B, b) || st.tiles[a].kind !== st.tiles[b].kind) return null;
    removeB(st.B, a); removeB(st.B, b); st.hist.push([a, b]);
    const won = st.B.left === 0, m = won ? 0 : moves(st).length;
    return { won, stuck: !won && m === 0, moves: m };
  }
  function undo(st) { const h = st.hist.pop(); if (!h) return null; restoreB(st.B, h[1]); restoreB(st.B, h[0]); return h; }
  // a pair that keeps the board solvable (when the solver can tell quickly), else any pair
  function hint(st) {
    const m = moves(st); if (!m.length) return null;
    const p = solve(st.G, st.B.alive, kindsOf(st), 20000);
    return p && p.length ? p[0] : m.sort((x, y) => st.G.under[y[0]].length + st.G.under[y[1]].length - st.G.under[x[0]].length - st.G.under[x[1]].length)[0];
  }
  // re-deal the pictures that are left so the board is solvable again (and has a few moves); null if no deal exists
  function shuffle(st, R = Math.random) {
    const ids = st.tiles.filter(t => alive(st, t.id)).map(t => t.id); if (ids.length < 2) return null;
    const cnt = {}; for (const id of ids) cnt[st.tiles[id].kind] = (cnt[st.tiles[id].kind] || 0) + 1;
    const pairKinds = []; for (const k in cnt) for (let i = 0; i < cnt[k] / 2; i++) pairKinds.push(+k);
    let bestK = null, bestM = -1;
    for (let tries = 0; tries < 60 && bestM < 3; tries++) {
      const order = playOrder(st.G, st.B.alive, R); if (!order) continue;
      const k = paint(order, pairKinds, R), save = ids.map(id => st.tiles[id].kind);
      ids.forEach(id => st.tiles[id].kind = k[id]);
      const m = moves(st).length; if (m > bestM) { bestM = m; bestK = k; }
      ids.forEach((id, i) => st.tiles[id].kind = save[i]);
    }
    if (!bestK) return null;
    ids.forEach(id => st.tiles[id].kind = bestK[id]); st.hist = [];
    return ids;
  }
  const solveState = (st, limit) => solve(st.G, st.B.alive, kindsOf(st), limit);

  return { level, daily, newState, isFree, alive, moves, match, undo, hint, shuffle, solve: solveState, isHard, covers, count: () => C.levels.count, _graph: graph, _solve: solve };
})();
