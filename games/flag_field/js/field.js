/* FLAG FIELD — boards and logic. Field.make(w, h, mines, seed) builds a board that can be solved from its starting
   opening by logic alone (no guessing): mines are placed, then a solver checks that every safe square can be worked
   out; if not, it tries again. Field.deduce(board, open) is the same solver run from what a player has opened, and
   gives the next square that is sure to be safe (for hints). Plain data, so node can test it. */
window.Field = (() => {
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function neighbours(w, h) {
    const N = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) a.push(Y * w + X); } N.push(a); }
    return N;
  }
  // open a square; a 0 opens everything around it (returns the squares opened, in ripple order)
  function flood(b, open, i) {
    const out = []; if (open[i] || b.mine[i]) return out;
    const q = [i]; open[i] = 1;
    while (q.length) { const c = q.shift(); out.push(c); if (b.num[c] === 0) for (const n of b.N[c]) if (!open[n] && !b.mine[n]) { open[n] = 1; q.push(n); } }
    return out;
  }
  // the solver: from the open squares, mark sure mines and open sure-safe squares until nothing more is certain.
  // Rules: a number already touching all its mines (the rest are safe); a number with exactly as many hidden squares
  // as mines left (all mines); two numbers where one's hidden squares sit inside the other's (subset rule); and the
  // mine count at the end. Returns { solved, open, known, first } where first is the first new safe square found.
  function run(b, open0, stopAtFirst) {
    const n = b.w * b.h, open = Uint8Array.from(open0), known = new Uint8Array(n); let first = -1, changed = true;
    const safe = i => { if (open[i] || known[i]) return; if (first < 0) first = i; flood(b, open, i); changed = true; };
    const mark = i => { if (!known[i]) { known[i] = 1; changed = true; } };
    while (changed) {
      changed = false; if (stopAtFirst && first >= 0) break;
      const cons = [];
      for (let i = 0; i < n; i++) {
        if (!open[i] || !b.num[i]) continue;
        const hid = [], N = b.N[i]; let m = 0;
        for (const c of N) { if (known[c]) m++; else if (!open[c]) hid.push(c); }
        if (!hid.length) continue;
        const need = b.num[i] - m;
        if (need === 0) { hid.forEach(safe); continue; }
        if (need === hid.length) { hid.forEach(mark); continue; }
        cons.push({ hid, need, set: new Set(hid) });
      }
      if (changed) continue;
      // subset rule between numbers that share a square
      for (let a = 0; a < cons.length && !changed; a++) for (let c = 0; c < cons.length && !changed; c++) {
        if (a === c) continue; const A = cons[a], B = cons[c];
        if (A.hid.length >= B.hid.length || !A.hid.every(x => B.set.has(x))) continue;
        const rest = B.hid.filter(x => !A.set.has(x)), need = B.need - A.need;
        if (need === 0) rest.forEach(safe); else if (need === rest.length) rest.forEach(mark);
      }
      if (changed) continue;
      // the mine count
      let hidden = [], mk = 0; for (let i = 0; i < n; i++) { if (known[i]) mk++; else if (!open[i]) hidden.push(i); }
      if (hidden.length && mk === b.count) hidden.forEach(safe);
      else if (hidden.length && hidden.length === b.count - mk) hidden.forEach(mark);
    }
    let solved = true; for (let i = 0; i < n; i++) if (!b.mine[i] && !open[i]) { solved = false; break; }
    return { solved, open, known, first };
  }
  function board(w, h, mineList, start) {
    const n = w * h, mine = new Uint8Array(n), N = neighbours(w, h); mineList.forEach(i => mine[i] = 1);
    const num = new Uint8Array(n); for (let i = 0; i < n; i++) num[i] = N[i].reduce((s, c) => s + mine[c], 0);
    return { w, h, count: mineList.length, mine, num, N, start, mines: mineList.slice() };
  }
  function make(w, h, count, seed) {
    const R = rng(seed), n = w * h, N = neighbours(w, h);
    let best = null;
    for (let t = 0; t < 1500; t++) {
      // the start: somewhere near the middle; it and its neighbours are never mines
      const sx = Math.floor(w * 0.25 + R() * w * 0.5), sy = Math.floor(h * 0.3 + R() * h * 0.4), start = sy * w + sx;
      const ban = new Set([start, ...N[start]]), cells = []; for (let i = 0; i < n; i++) if (!ban.has(i)) cells.push(i);
      for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
      const b = board(w, h, cells.slice(0, count).sort((a, c) => a - c), start);
      const open = new Uint8Array(n); flood(b, open, start);
      if (run(b, open).solved) return b;
      best = b;
    }
    return best;
  }
  function startOpen(b) { const open = new Uint8Array(b.w * b.h); flood(b, open, b.start); return open; }
  function deduce(b, open) { const r = run(b, open, true); return r.first; }
  return { rng, make, board, flood, startOpen, deduce, solvable: (b, open) => run(b, open || startOpen(b)).solved };
})();
