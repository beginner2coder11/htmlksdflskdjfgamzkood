/* LOGIC GRID — the board: the classic staircase of grids (names against every other category, then the other
   categories against each other). Tap a cell to cycle empty → ✗ → ✓. A ✓ fills the rest of its row and
   column in that grid with light ✗s. Undo, check (wrong marks turn red), hints that explain the next logical
   step, and the drawing on a canvas. Puzzles come from js/logic.js. */
window.Game = (() => {
  const C = window.GAME_CONFIG, X = window.Logic;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d");
  const on = {};
  let DPR = 1, W = 360, H = 360, LW = 60, HH = 34, CS = 30, GAP = 3;
  let theme = C.themes[0];
  let S = null, P = null, inv = null, hintSteps = null;
  let anim = { flash: null, win: null, t: 0, pops: {} }, paused = false;
  let rowCats = [], colCats = [];

  /* ---------- puzzle ---------- */
  function load(spec) {
    P = spec.mode === "daily" ? X.daily(spec.key) : spec.mode === "journey" ? X.journey(spec.n) : X.make(spec.size, spec.seed);
    inv = P.sol.map(a => { const o = []; a.forEach((x, p) => o[x] = p); return o; });
    rowCats = [0]; for (let c = P.k - 1; c >= 2; c--) rowCats.push(c);
    colCats = []; for (let c = 1; c < P.k; c++) colCats.push(c);
    hintSteps = null; resize();
  }
  const blocks = () => { const o = []; rowCats.forEach((R, ri) => colCats.forEach((Cc, ci) => { if (ri + ci <= P.k - 2) o.push([R, Cc]); })); return o; };
  const bk = (R, Cc) => R + "_" + Cc;
  const truth = (R, i, Cc, j) => inv[R][i] === inv[Cc][j];
  function start(spec) {
    load(spec);
    const marks = {}; blocks().forEach(([R, Cc]) => marks[bk(R, Cc)] = new Array(P.m * P.m).fill(0));
    S = { spec, marks, undo: [], wrong: {}, sel: null, time: 0, hintsLeft: C.hints, hints: 0, checks: 0, cdone: P.clues.map(() => false), done: false };
    fresh();
  }
  function resume(saved) { load(saved.spec); S = Object.assign({}, saved, { undo: [], wrong: {}, sel: null, done: false }); fresh(); }
  function fresh() { anim = { flash: null, win: null, t: 0, pops: {} }; paused = false; changed(); }
  function snapshot() { return { spec: S.spec, marks: S.marks, time: S.time, hintsLeft: S.hintsLeft, hints: S.hints, checks: S.checks, cdone: S.cdone }; }
  function progress() { let n = 0; for (const c of colCats) for (let p = 0; p < P.m; p++) if (S.marks[bk(0, c)][p * P.m + P.sol[c][p]] === 2) n++; return n; }
  function changed() { on.change && on.change({ found: progress(), total: P.m * (P.k - 1), hintsLeft: S.hintsLeft, canUndo: S.undo.length > 0 }); }

  /* ---------- marking ---------- */
  // light ✗s (3) fill the row and column of every ✓ in a grid
  function autos(key) {
    const a = S.marks[key], m = P.m;
    for (let i = 0; i < a.length; i++) if (a[i] === 3) a[i] = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (a[i * m + j] === 2) for (let t = 0; t < m; t++) { if (a[i * m + t] === 0) a[i * m + t] = 3; if (a[t * m + j] === 0) a[t * m + j] = 3; }
  }
  function setMark(R, Cc, i, j, v, sound = true) {
    const key = bk(R, Cc), a = S.marks[key], k = i * P.m + j;
    S.undo.push({ key, before: a.slice() }); if (S.undo.length > 200) S.undo.shift();
    a[k] = v; delete S.wrong[key + "_" + k]; autos(key);
    anim.pops[key + "_" + k] = { t: 0 };
    if (sound) Sound.play(v === 2 ? "yes" : v === 1 ? "mark" : "erase");
    if (isWon()) return win();
    changed();
  }
  function tapCell(R, Cc, i, j) {
    if (!S || S.done || paused) return;
    S.sel = { R, Cc, i, j };
    const v = S.marks[bk(R, Cc)][i * P.m + j];
    setMark(R, Cc, i, j, v === 0 || v === 3 ? 1 : v === 1 ? 2 : 0);
  }
  function undo() {
    if (!S || S.done || paused || !S.undo.length) return false;
    const u = S.undo.pop(); S.marks[u.key] = u.before; Sound.play("undo"); changed(); return true;
  }
  function clearAll() {
    if (!S || S.done) return;
    for (const key in S.marks) { S.undo.push({ key, before: S.marks[key].slice() }); S.marks[key].fill(0); }
    S.wrong = {}; Sound.play("erase"); changed();
  }
  function isWon() {
    for (const c of colCats) { const a = S.marks[bk(0, c)]; for (let p = 0; p < P.m; p++) for (let j = 0; j < P.m; j++) if ((a[p * P.m + j] === 2) !== (j === P.sol[c][p])) return false; }
    return true;
  }
  function wrongCells() {
    const out = [];
    for (const [R, Cc] of blocks()) { const key = bk(R, Cc), a = S.marks[key]; for (let i = 0; i < P.m; i++) for (let j = 0; j < P.m; j++) { const v = a[i * P.m + j], t = truth(R, i, Cc, j); if ((v === 2 && !t) || (v === 1 && t)) out.push({ R, Cc, i, j, key, k: i * P.m + j }); } }
    return out;
  }
  function check() {
    if (!S || S.done || paused) return null;
    S.checks++; S.wrong = {};
    const w = wrongCells(); w.forEach(c => S.wrong[c.key + "_" + c.k] = true);
    anim.flash = { cells: w, t: 0, ok: !w.length };
    Sound.play(w.length ? "wrong" : "hint"); changed();
    return { wrong: w.length };
  }

  /* ---------- hints ---------- */
  function hint() {
    if (!S || S.done || paused) return null;
    if (S.hintsLeft <= 0) return { empty: true };
    const w = wrongCells();
    if (w.length) { const c = w[0]; S.hintsLeft--; S.hints++; S.sel = c; setMark(c.R, c.Cc, c.i, c.j, 0, false); Sound.play("hint"); anim.flash = { cells: [c], t: 0, ok: false }; return { text: "That mark was wrong, so it's gone now." }; }
    if (!hintSteps) hintSteps = X.solve(P, P.clues, true).steps;
    for (const s of hintSteps) {
      const key = bk(0, s.c), k = s.p * P.m + s.x, v = S.marks[key][k];
      if (s.yes ? v === 2 : v === 1 || v === 3) continue;
      S.hintsLeft--; S.hints++; S.sel = { R: 0, Cc: s.c, i: s.p, j: s.x };
      anim.flash = { cells: [{ R: 0, Cc: s.c, i: s.p, j: s.x }], t: 0, ok: true }; Sound.play("hint");
      setMark(0, s.c, s.p, s.x, s.yes ? 2 : 1, false);
      return { text: X.explain(P, s), clue: s.why.clue };
    }
    return null;
  }
  function addHints(n) { if (S) { S.hintsLeft += n; changed(); } }
  function toggleClue(i) { if (!S) return; S.cdone[i] = !S.cdone[i]; Sound.play("tap"); changed(); }
  function result() { return { spec: S.spec, time: Math.round(S.time), hints: S.hints, checks: S.checks, clues: P.clues.length }; }
  function win() {
    S.done = true; S.sel = null; S.wrong = {};
    // fill every grid with the answer so the finished board reads cleanly
    for (const [R, Cc] of blocks()) { const a = S.marks[bk(R, Cc)]; for (let i = 0; i < P.m; i++) for (let j = 0; j < P.m; j++) a[i * P.m + j] = truth(R, i, Cc, j) ? 2 : (a[i * P.m + j] === 1 ? 1 : 3); }
    changed(); anim.win = { t: 0 };
    setTimeout(() => Sound.play("win"), 200);
    setTimeout(() => on.win && on.win(result()), 1700);
  }

  /* ---------- layout ---------- */
  function resize() {
    if (!P) return;
    const box = cv.parentElement.getBoundingClientRect(), k = P.k, m = P.m, cols = m * (k - 1);
    const maxW = Math.min(box.width, 560), maxH = Math.max(220, innerHeight * 0.54);
    GAP = 3;
    LW = Math.round(Math.max(52, Math.min(84, maxW * 0.18)));
    CS = Math.floor((maxW - LW - GAP * (k - 1)) / cols);
    HH = Math.round(Math.max(30, CS * 1.15));
    while (CS > 18 && HH + cols * CS + GAP * (k - 1) > maxH) { CS--; HH = Math.round(Math.max(30, CS * 1.15)); }
    W = LW + GAP * (k - 1) + cols * CS; H = HH + GAP * (k - 1) + cols * CS;
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + "px"; cv.style.height = H + "px";
  }
  addEventListener("resize", resize);
  // left / top edge of column group ci and row group ri
  const gx = ci => LW + GAP + ci * (P.m * CS + GAP);
  const gy = ri => HH + GAP + ri * (P.m * CS + GAP);

  /* ---------- input ---------- */
  function hit(x, y) {
    for (let ci = 0; ci < colCats.length; ci++) {
      const x0 = gx(ci); if (x < x0 || x >= x0 + P.m * CS) continue;
      const j = Math.floor((x - x0) / CS);
      if (y < HH) return { head: true, c: colCats[ci], i: j };
      for (let ri = 0; ri < rowCats.length; ri++) { const y0 = gy(ri); if (y >= y0 && y < y0 + P.m * CS && ri + ci <= P.k - 2) return { R: rowCats[ri], Cc: colCats[ci], i: Math.floor((y - y0) / CS), j }; }
    }
    if (x < LW) for (let ri = 0; ri < rowCats.length; ri++) { const y0 = gy(ri); if (y >= y0 && y < y0 + P.m * CS) return { head: true, c: rowCats[ri], i: Math.floor((y - y0) / CS) }; }
    return null;
  }
  cv.addEventListener("pointerdown", e => {
    Sound.unlock(); if (!S || paused) return;
    const b = cv.getBoundingClientRect(), h = hit(e.clientX - b.left, e.clientY - b.top); if (!h) return;
    e.preventDefault();
    if (h.head) { const c = P.cats[h.c], it = c.items[h.i]; Sound.play("tap"); on.note && on.note(c.kind === "name" ? it.name : `${it.emoji ? it.emoji + " " : ""}${it.name} · ${c.name}`); return; }
    tapCell(h.R, h.Cc, h.i, h.j);
  });
  addEventListener("keydown", e => {
    if (!S || document.body.dataset.at !== "play" || !document.getElementById("wrap").hidden) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
  });

  /* ---------- drawing ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  function label(it, cat, x, y, w, h) {
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = theme.given;
    if (cat.kind === "plain") { ctx.font = `${Math.round(Math.min(w, h) * 0.62)}px ${FONT}`; ctx.fillText(it.emoji, x + w / 2, y + h / 2 + 1); return; }
    let fs = Math.round(Math.min(h * 0.5, 15)); ctx.font = `800 ${fs}px ${FONT}`;
    while (fs > 8 && ctx.measureText(it.label).width > w - 6) { fs--; ctx.font = `800 ${fs}px ${FONT}`; }
    if (cat.kind === "name") { ctx.textAlign = "left"; ctx.fillText(it.label, x + 6, y + h / 2 + 1); } else ctx.fillText(it.label, x + w / 2, y + h / 2 + 1);
  }
  function render(dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    if (!S) return;
    anim.t += dt;
    const th = theme, m = P.m, k = P.k, sel = S.sel;
    // headers
    colCats.forEach((c, ci) => { ctx.fillStyle = th.head; rr(gx(ci), 0, m * CS, HH, 8); ctx.fill(); for (let j = 0; j < m; j++) label(P.cats[c].items[j], P.cats[c], gx(ci) + j * CS, 0, CS, HH); });
    rowCats.forEach((R, ri) => { ctx.fillStyle = th.head; rr(0, gy(ri), LW, m * CS, 8); ctx.fill(); for (let i = 0; i < m; i++) label(P.cats[R].items[i], P.cats[R], 0, gy(ri) + i * CS, LW, CS); });
    // grids
    rowCats.forEach((R, ri) => colCats.forEach((Cc, ci) => {
      if (ri + ci > k - 2) return;
      const x0 = gx(ci), y0 = gy(ri), key = bk(R, Cc), a = S.marks[key];
      ctx.fillStyle = th.bold; rr(x0 - 1.5, y0 - 1.5, m * CS + 3, m * CS + 3, 6); ctx.fill();
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
        const x = x0 + j * CS, y = y0 + i * CS;
        let col = (i + j) % 2 ? th.alt : th.board;
        if (sel && !paused && ((sel.R === R && sel.i === i) || (sel.Cc === Cc && sel.j === j))) col = th.sel;
        ctx.fillStyle = col; ctx.fillRect(x + 0.5, y + 0.5, CS - 1, CS - 1);
      }
      if (paused) return;
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
        const v = a[i * m + j]; if (!v) continue;
        const x = x0 + j * CS + CS / 2, y = y0 + i * CS + CS / 2, id = key + "_" + (i * m + j), bad = S.wrong[id];
        let sc = 1; const p = anim.pops[id]; if (p) { p.t += dt; const q = p.t / 0.25; if (q < 1) sc = 1 + 0.35 * Math.sin(q * Math.PI); else delete anim.pops[id]; }
        if (v === 2) {
          ctx.fillStyle = bad ? "#ff5468" : th.yes; ctx.beginPath(); ctx.arc(x, y, CS * 0.34 * sc, 0, 7); ctx.fill();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = Math.max(2, CS * 0.09); ctx.lineCap = "round"; ctx.lineJoin = "round";
          ctx.beginPath(); ctx.moveTo(x - CS * 0.15 * sc, y); ctx.lineTo(x - CS * 0.04 * sc, y + CS * 0.11 * sc); ctx.lineTo(x + CS * 0.16 * sc, y - CS * 0.12 * sc); ctx.stroke();
        } else {
          const r = CS * 0.2 * sc; ctx.strokeStyle = bad ? "#ff5468" : v === 3 ? hexA(th.no, 0.45) : th.no; ctx.lineWidth = Math.max(1.6, CS * (v === 3 ? 0.06 : 0.085)); ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke();
        }
      }
    }));
    if (paused) { ctx.fillStyle = th.note; ctx.font = `800 ${Math.round(W * 0.07)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Paused", W / 2, H / 2); return; }
    // check / hint flash
    if (anim.flash) {
      const f = anim.flash; f.t += dt; const al = Math.max(0, 1 - f.t / 1.3) * (0.5 + 0.5 * Math.sin(f.t * 10));
      ctx.fillStyle = hexA(f.ok ? "#ffc83d" : "#ff5468", 0.45 * al);
      for (const c of f.cells) { const ri = rowCats.indexOf(c.R), ci = colCats.indexOf(c.Cc); ctx.fillRect(gx(ci) + c.j * CS, gy(ri) + c.i * CS, CS, CS); }
      if (f.t > 1.3) anim.flash = null;
    }
    // win: a wave across the grids
    if (anim.win) {
      const w = anim.win; w.t += dt;
      rowCats.forEach((R, ri) => colCats.forEach((Cc, ci) => { if (ri + ci > k - 2) return; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const d = (ci * m + j) + (ri * m + i), q = (w.t - d * 0.035) / 0.5; if (q > 0 && q < 1) { ctx.fillStyle = hexA(["#ffc83d", "#5fd38f", "#7fa6ff", "#ff8fb0"][d % 4], (1 - q) * 0.6); ctx.fillRect(gx(ci) + j * CS, gy(ri) + i * CS, CS, CS); } } }));
    }
  }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (S && !S.done && !paused && document.body.dataset.at === "play" && document.getElementById("wrap").hidden) S.time += dt;
    try { render(dt); } catch (e) { console.error(e); }
  }
  requestAnimationFrame(frame);

  return {
    on, start, resume, tapCell, undo, clearAll, check, hint, addHints, toggleClue, resize, snapshot,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; },
    ping() { if (S) changed(); },
    get state() { return S; }, get puzzle() { return P; }, get paused() { return paused; },
    cellXY(R, Cc, i, j) { const b = cv.getBoundingClientRect(); return [b.left + gx(colCats.indexOf(Cc)) + (j + 0.5) * CS, b.top + gy(rowCats.indexOf(R)) + (i + 0.5) * CS]; }
  };
})();
