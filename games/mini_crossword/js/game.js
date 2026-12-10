/* MINI CROSSWORD DAILY — the board: puzzle state, typing (on-screen keyboard or a real one), moving between
   squares and clues, check / hint / reveal, and the drawing on a canvas: the current word and square, clue
   numbers, letters popping in, a light wave when a word is right, a cascade when you finish.
   Puzzles come from js/cross.js. */
window.Game = (() => {
  const C = window.GAME_CONFIG, X = window.Cross;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d");
  const on = {};
  let DPR = 1, B = 360, PAD = 6, CS = 60, N = 5;
  let theme = C.themes[0], opts = { autoCheck: false, skip: true };
  let S = null, P = null;           // the running game + its puzzle
  let anim = { pops: {}, waves: [], shake: null, hint: null, win: null, t: 0 }, paused = false, fullWarned = false;

  /* ---------- layout ---------- */
  function resize() {
    const box = cv.parentElement.getBoundingClientRect();
    B = Math.floor(Math.max(180, Math.min(box.width, box.height, 520)));
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = B * DPR; cv.height = B * DPR; cv.style.width = B + "px"; cv.style.height = B + "px";
    PAD = Math.round(B * 0.02); CS = (B - PAD * 2) / N;
  }
  addEventListener("resize", resize);

  /* ---------- puzzle ---------- */
  const clues = () => [...P.across, ...P.down];
  const wordAt = (i, dir) => (dir === "across" ? P.across : P.down).find(w => w.cells.includes(i));
  const cur = () => wordAt(S.sel, S.dir) || wordAt(S.sel, S.dir === "across" ? "down" : "across");
  const correct = i => S.grid[i] === P.solution[i];
  function load(spec) { P = spec.mode === "daily" ? X.daily(spec.key) : X.make(C.sizes[spec.size].n, spec.seed); N = P.n; resize(); }
  function start(spec) {
    load(spec);
    S = { spec, grid: P.solution.map(() => ""), rev: P.solution.map(() => false), wrong: P.solution.map(() => false), sel: P.across[0].cells[0], dir: "across",
      time: 0, hintsLeft: C.hints, reveals: 0, checks: 0, done: false, words: new Set() };
    fresh();
  }
  function resume(saved) { load(saved.spec); S = Object.assign({}, saved, { done: false, words: new Set() }); markWords(true); fresh(); }
  function fresh() { anim = { pops: {}, waves: [], shake: null, hint: null, win: null, t: 0 }; paused = false; fullWarned = false; for (let i = 0; i < N * N; i++) anim.pops[i] = { t: -((i % N) + Math.floor(i / N)) * 0.04, k: 0.6 }; changed(); }
  function snapshot() { return { spec: S.spec, grid: S.grid, rev: S.rev, wrong: S.wrong, sel: S.sel, dir: S.dir, time: S.time, hintsLeft: S.hintsLeft, reveals: S.reveals, checks: S.checks }; }
  function changed() {
    const w = cur(), filled = S.grid.filter((g, i) => !P.black[i] && g).length, total = P.black.filter(b => !b).length;
    on.change && on.change({ clue: w, dir: S.dir, hintsLeft: S.hintsLeft, filled, total });
  }
  // words that just became right get a wave
  function markWords(silent) {
    const fresh = [];
    clues().forEach((w, k) => { const key = w.dir + w.num; if (!S.words.has(key) && w.cells.every(correct)) { S.words.add(key); if (!silent) fresh.push(w); } });
    return fresh;
  }

  /* ---------- moving ---------- */
  function select(i) {
    if (!S || S.done || P.black[i]) return;
    if (i === S.sel) { const o = S.dir === "across" ? "down" : "across"; if (wordAt(i, o)) S.dir = o; Sound.play("flip"); }
    else { S.sel = i; if (!wordAt(i, S.dir)) S.dir = S.dir === "across" ? "down" : "across"; Sound.play("select"); }
    changed();
  }
  function toggleDir() { select(S.sel); }
  function goClue(w, emptyFirst = true) { S.dir = w.dir; S.sel = (emptyFirst && w.cells.find(i => !S.grid[i])) ?? w.cells[0]; changed(); }
  // next / previous clue; prefers clues with empty squares while there are any
  function nextClue(d = 1) {
    const L = clues(), k = L.indexOf(cur()), anyEmpty = S.grid.some((g, i) => !P.black[i] && !g);
    for (let s = 1; s <= L.length; s++) { const w = L[(k + d * s + L.length * 2) % L.length]; if (!anyEmpty || w.cells.some(i => !S.grid[i])) return goClue(w); }
  }
  function advance() {
    const w = cur(), at = w.cells.indexOf(S.sel);
    if (opts.skip) {
      const nxt = w.cells.slice(at + 1).find(i => !S.grid[i]);
      if (nxt != null) { S.sel = nxt; return; }
      if (w.cells.every(i => S.grid[i])) return nextClue(1);
      S.sel = w.cells.find(i => !S.grid[i]); return;
    }
    if (at + 1 < w.cells.length) S.sel = w.cells[at + 1]; else nextClue(1);
  }
  function arrow(dr, dc) {
    if (!S || S.done) return;
    const want = dr ? "down" : "across";
    if (S.dir !== want && wordAt(S.sel, want)) { S.dir = want; Sound.play("flip"); return changed(); }
    let r = Math.floor(S.sel / N), c = S.sel % N;
    for (let k = 0; k < N; k++) { r += dr; c += dc; if (r < 0 || c < 0 || r >= N || c >= N) return; const i = r * N + c; if (!P.black[i]) { S.sel = i; Sound.play("select"); return changed(); } }
  }

  /* ---------- typing ---------- */
  function type(L) {
    if (!S || S.done || paused) return;
    const i = S.sel; L = L.toUpperCase();
    if (!S.rev[i]) {
      S.grid[i] = L; S.wrong[i] = false; anim.pops[i] = { t: 0, k: 0.3 };
      if (opts.autoCheck && L !== P.solution[i]) { S.wrong[i] = true; anim.shake = { i, t: 0 }; Sound.play("wrong"); } else Sound.play("key");
    }
    const done = markWords(false);
    done.forEach((w, n) => { anim.waves.push({ cells: w.cells, t: -n * 0.12, from: i }); setTimeout(() => Sound.play("word", n * 2), 60 + n * 120); });
    if (S.grid.every((g, k) => P.black[k] || g === P.solution[k])) return win();
    if (S.grid.every((g, k) => P.black[k] || g)) {
      if (!fullWarned) { fullWarned = true; on.full && on.full(); }
    } else fullWarned = false;
    advance(); changed();
  }
  function back() {
    if (!S || S.done || paused) return;
    const w = cur(), at = w.cells.indexOf(S.sel), i = S.sel;
    if (S.grid[i] && !S.rev[i]) { S.grid[i] = ""; S.wrong[i] = false; Sound.play("erase"); return changed(); }
    if (at > 0) { S.sel = w.cells[at - 1]; if (!S.rev[S.sel]) S.grid[S.sel] = ""; S.wrong[S.sel] = false; Sound.play("erase"); return changed(); }
    const L = clues(), p = L[(L.indexOf(w) - 1 + L.length) % L.length]; S.dir = p.dir; S.sel = p.cells[p.cells.length - 1]; Sound.play("select"); changed();
  }

  /* ---------- help ---------- */
  // check the current word: wrong letters turn red
  function check(all) {
    if (!S || S.done || paused) return null;
    const cells = all ? P.solution.map((_, i) => i).filter(i => !P.black[i]) : cur().cells;
    let wrong = 0, empty = 0;
    for (const i of cells) { if (!S.grid[i]) { empty++; continue; } if (!correct(i)) { S.wrong[i] = true; wrong++; anim.pops[i] = { t: 0, k: 0.25 }; } }
    S.checks++;
    if (wrong) { anim.shake = { i: cells.find(i => S.wrong[i]), t: 0 }; Sound.play("wrong"); } else Sound.play("hint");
    anim.hint = { cells, t: 0, ok: !wrong }; changed();
    return { wrong, empty };
  }
  function revealCells(cells) {
    for (const i of cells) if (!correct(i)) { S.grid[i] = P.solution[i]; S.rev[i] = true; S.wrong[i] = false; S.reveals++; anim.pops[i] = { t: 0, k: 0.6 }; }
    anim.hint = { cells, t: 0, ok: true }; Sound.play("hint");
    const done = markWords(false); done.forEach((w, n) => anim.waves.push({ cells: w.cells, t: -n * 0.12, from: cells[0] }));
    if (S.grid.every((g, k) => P.black[k] || g === P.solution[k])) { win(); return; }
    changed();
  }
  // a letter: the selected square if it isn't right yet, else the first wrong / empty square of the word, else anywhere
  function hint() {
    if (!S || S.done || paused) return null;
    if (S.hintsLeft <= 0) return { empty: true };
    let i = !correct(S.sel) ? S.sel : cur().cells.find(k => !correct(k));
    if (i == null) i = P.solution.findIndex((s, k) => !P.black[k] && !correct(k));
    if (i < 0) return null;
    S.hintsLeft--; S.sel = i; revealCells([i]); return { letter: P.solution[i] };
  }
  function revealWord() { if (!S || S.done || paused) return false; const w = cur(); if (w.cells.every(correct)) return false; revealCells(w.cells); if (!S.done) nextClue(1); return true; }
  function addHints(n) { if (S) { S.hintsLeft += n; changed(); } }
  function result() { return { spec: S.spec, time: Math.round(S.time), reveals: S.reveals, checks: S.checks, win: S.done }; }
  function win() {
    S.done = true; changed();
    anim.win = { t: 0, from: S.sel };
    setTimeout(() => Sound.play("win"), 200);
    setTimeout(() => on.win && on.win(result()), 1500);
  }

  /* ---------- input ---------- */
  function cellAt(x, y) { const c = Math.floor((x - PAD) / CS), r = Math.floor((y - PAD) / CS); return c >= 0 && c < N && r >= 0 && r < N ? r * N + c : -1; }
  cv.addEventListener("pointerdown", e => { Sound.unlock(); const b = cv.getBoundingClientRect(), i = cellAt(e.clientX - b.left, e.clientY - b.top); if (i >= 0) select(i); });
  addEventListener("keydown", e => {
    if (!S || document.body.dataset.at !== "play" || !document.getElementById("wrap").hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (/^[a-zA-Z]$/.test(k)) { e.preventDefault(); return type(k); }
    if (k === "Backspace" || k === "Delete") { e.preventDefault(); return back(); }
    if (k === " ") { e.preventDefault(); return toggleDir(); }
    if (k === "Tab" || k === "Enter") { e.preventDefault(); return nextClue(e.shiftKey ? -1 : 1); }
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k];
    if (mv) { e.preventDefault(); arrow(mv[0], mv[1]); }
  });

  /* ---------- drawing ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
  const easeBack = x => { const c = 2.2; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  function render(dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, B, B);
    const th = theme;
    ctx.fillStyle = th.bold; rr(0, 0, B, B, B * 0.035); ctx.fill();
    if (!S) return;
    anim.t += dt;
    const cx = i => PAD + (i % N) * CS, cy = i => PAD + Math.floor(i / N) * CS, w = cur(), g = Math.max(1, CS * 0.03);
    // squares
    for (let i = 0; i < N * N; i++) {
      if (P.black[i]) continue;
      let col = th.board;
      if (!paused && !S.done && w.cells.includes(i)) col = th.area;
      if (!paused && !S.done && i === S.sel) col = th.sel;
      ctx.fillStyle = col; rr(cx(i) + g, cy(i) + g, CS - 2 * g, CS - 2 * g, CS * 0.08); ctx.fill();
    }
    // check / hint flash
    if (anim.hint) { const h = anim.hint; h.t += dt; const a = Math.max(0, 1 - h.t / 1.4) * (0.5 + 0.5 * Math.sin(h.t * 10)); ctx.fillStyle = hexA(h.ok ? "#2fbf71" : "#ff5468", 0.35 * a); for (const i of h.cells) { rr(cx(i) + g, cy(i) + g, CS - 2 * g, CS - 2 * g, CS * 0.08); ctx.fill(); } if (h.t > 1.4) anim.hint = null; }
    // waves: a word just became right
    for (const wv of anim.waves) {
      wv.t += dt;
      wv.cells.forEach((i, n) => { const k = (wv.t - n * 0.06) / 0.45; if (k > 0 && k < 1) { ctx.fillStyle = hexA("#2fbf71", (1 - k) * 0.55); rr(cx(i) + g, cy(i) + g, CS - 2 * g, CS - 2 * g, CS * 0.08); ctx.fill(); } });
    }
    anim.waves = anim.waves.filter(x => x.t < 1.4);
    // win cascade
    if (anim.win) { const W = anim.win; W.t += dt; for (let i = 0; i < N * N; i++) { if (P.black[i]) continue; const d = Math.hypot(Math.floor(i / N) - Math.floor(W.from / N), i % N - W.from % N), k = (W.t - d * 0.09) / 0.55; if (k > 0 && k < 1) { ctx.fillStyle = hexA(["#ffc83d", "#5fd38f", "#7fa6ff", "#ff8fb0"][(d | 0) % 4], (1 - k) * 0.75); rr(cx(i) + g, cy(i) + g, CS - 2 * g, CS - 2 * g, CS * 0.08); ctx.fill(); } } }
    if (paused) { ctx.fillStyle = th.note; ctx.font = `800 ${Math.round(B * 0.07)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Paused", B / 2, B / 2); return; }
    // numbers + letters
    for (let i = 0; i < N * N; i++) {
      if (P.black[i]) continue;
      if (P.num[i]) { ctx.fillStyle = th.note; ctx.font = `800 ${Math.round(CS * 0.22)}px ${FONT}`; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(P.num[i], cx(i) + CS * 0.1, cy(i) + CS * 0.08); }
      if (S.rev[i]) { ctx.fillStyle = "#3d7bff"; ctx.beginPath(); ctx.moveTo(cx(i) + CS - g - CS * 0.24, cy(i) + g); ctx.lineTo(cx(i) + CS - g - CS * 0.06, cy(i) + g); ctx.quadraticCurveTo(cx(i) + CS - g, cy(i) + g, cx(i) + CS - g, cy(i) + g + CS * 0.06); ctx.lineTo(cx(i) + CS - g, cy(i) + g + CS * 0.24); ctx.closePath(); ctx.fill(); }
      const L = S.grid[i]; if (!L) continue;
      let sc = 1; const p = anim.pops[i];
      if (p) { p.t += dt; const k = p.t / 0.32; if (k < 0) sc = 0; else if (k < 1) sc = p.k >= 0.6 ? easeBack(k) : 1 + p.k * Math.sin(k * Math.PI); else delete anim.pops[i]; }
      let sx = 0; if (anim.shake && anim.shake.i === i) { anim.shake.t += dt; sx = Math.sin(anim.shake.t * 50) * CS * 0.07 * Math.max(0, 1 - anim.shake.t / 0.45); if (anim.shake.t > 0.45) anim.shake = null; }
      const x = cx(i) + CS / 2 + sx, y = cy(i) + CS * 0.58;
      ctx.fillStyle = S.wrong[i] ? "#ff4057" : S.rev[i] ? "#3d7bff" : th.user;
      ctx.font = `800 ${Math.round(CS * 0.56 * sc)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(L, x, y);
      if (S.wrong[i]) { ctx.strokeStyle = "rgba(255,64,87,0.75)"; ctx.lineWidth = Math.max(1.5, CS * 0.035); ctx.beginPath(); ctx.moveTo(cx(i) + CS * 0.22, cy(i) + CS * 0.8); ctx.lineTo(cx(i) + CS * 0.78, cy(i) + CS * 0.24); ctx.stroke(); }
    }
  }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (S && !S.done && !paused && document.body.dataset.at === "play" && document.getElementById("wrap").hidden) S.time += dt;
    try { render(dt); } catch (e) { console.error(e); }
  }
  resize(); requestAnimationFrame(frame);

  return {
    on, start, resume, select, type, back, check, hint, revealWord, addHints, nextClue, toggleDir, arrow, goClue, resize, snapshot,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    setOpts(o) { Object.assign(opts, o); },
    pause(p) { paused = p; },
    ping() { if (S) changed(); },
    get state() { return S; }, get puzzle() { return P; }, get paused() { return paused; }, get opts() { return opts; },
    cellXY(i) { const b = cv.getBoundingClientRect(); return [b.left + PAD + (i % N + 0.5) * CS, b.top + PAD + (Math.floor(i / N) + 0.5) * CS]; }
  };
})();
