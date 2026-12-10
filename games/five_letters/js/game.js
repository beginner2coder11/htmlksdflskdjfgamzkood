/* FIVE LETTERS — the board: rows of five tiles built in the page (not a canvas), typing (on-screen keyboard or
   a real one), checking a guess, flipping the tiles to show the result, letter hints, removing letters for an
   ad, an extra guess after running out, and saving / restoring a game in progress. */
window.Game = (() => {
  const C = window.GAME_CONFIG, F = window.Five;
  const board = document.getElementById("board"), bwrap = document.getElementById("board-wrap");
  const on = {};
  let S = null, rowsN = 6, theme = C.themes[0], paused = false, busy = false;
  const STEP = 260, FLIP = 480;   // ms between tiles turning, and one turn

  /* ---------- puzzle ---------- */
  function pickAnswer(sp) { return sp.mode === "daily" ? F.daily(sp.key) : sp.mode === "journey" ? F.journey(sp.n) : F.random(sp.seed, sp.avoid || []); }
  function start(sp) {
    const a = pickAnswer(sp);
    S = { spec: sp, answer: a.w, rows: [], cur: "", hints: [], removed: [], extra: 0, time: 0, hintsLeft: C.hints, hintsUsed: 0, removes: 0, done: false, won: false };
    fresh();
  }
  function resume(saved) { S = Object.assign({ hints: [], removed: [], extra: 0, removes: 0 }, saved, { done: false, won: false }); fresh(); }
  function snapshot() { return { spec: S.spec, answer: S.answer, rows: S.rows.map(r => ({ w: r.w, s: r.s.slice() })), cur: S.cur, hints: S.hints.slice(), removed: S.removed.slice(), extra: S.extra, time: S.time, hintsLeft: S.hintsLeft, hintsUsed: S.hintsUsed, removes: S.removes }; }
  function fresh() { paused = false; busy = false; build(); changed(); }
  const maxRows = () => C.sizes[S.spec.size].rows + S.extra;
  function changed() { on.change && on.change({ row: S.rows.length, rows: maxRows(), hintsLeft: S.hintsLeft, keys: keyStates(), removed: S.removed }); }

  // best state per letter for the keyboard: 2 right spot, 1 in the word, 0 not in it, -1 removed by the tool
  function keyStates() {
    const k = {};
    for (const r of S.rows) for (let i = 0; i < 5; i++) { const L = r.w[i]; k[L] = Math.max(k[L] ?? -1, r.s[i]); }
    for (const L of S.removed) if (!(L in k)) k[L] = -1;
    for (const i of S.hints) k[S.answer[i]] = 2;
    return k;
  }
  // letters already known in their spot (from guesses or hints), shown faintly in the row being typed
  function known() { const g = [null, null, null, null, null]; for (const i of S.hints) g[i] = S.answer[i]; return g; }

  /* ---------- board in the page ---------- */
  function build() {
    rowsN = maxRows(); board.innerHTML = "";
    for (let r = 0; r < rowsN; r++) {
      const row = document.createElement("div"); row.className = "row";
      for (let i = 0; i < 5; i++) { const t = document.createElement("div"); t.className = "tile"; row.appendChild(t); }
      board.appendChild(row);
    }
    S.rows.forEach((r, k) => paintRow(k, r, false));
    paintCur(); resize();
  }
  const tileEl = (r, i) => board.children[r] && board.children[r].children[i];
  const CLS = ["miss", "near", "hit"];
  function paintRow(k, r, animate) {
    for (let i = 0; i < 5; i++) {
      const t = tileEl(k, i); t.textContent = r.w[i]; t.className = "tile";
      t.style.setProperty("--d", (animate ? i * STEP : 0) + "ms");
      t.classList.add(CLS[r.s[i]], animate ? "rev" : "set");
    }
  }
  function paintCur() {
    const k = S.rows.length; if (k >= rowsN || S.done) return;
    const g = known();
    for (let i = 0; i < 5; i++) {
      const t = tileEl(k, i), L = S.cur[i];
      t.className = "tile" + (L ? " full" : g[i] ? " ghost" : "") + (i === S.cur.length ? " at" : "");
      t.textContent = L || g[i] || "";
    }
  }
  function resize() {
    if (!S) return;
    const b = bwrap.getBoundingClientRect(), gap = 7;
    const size = Math.floor(Math.max(30, Math.min(70, (b.width - 4 * gap - 8) / 5, (b.height - (rowsN - 1) * gap - 8) / rowsN)));
    board.style.setProperty("--ts", size + "px");
  }
  addEventListener("resize", resize);

  /* ---------- typing ---------- */
  function type(ch) {
    if (!S || S.done || paused || busy) return;
    if (S.cur.length >= 5) return;
    S.cur += ch.toUpperCase(); Sound.play("key");
    paintCur(); const t = tileEl(S.rows.length, S.cur.length - 1); if (t) { t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop"); }
    changed();
  }
  function back() { if (!S || S.done || paused || busy || !S.cur) return; S.cur = S.cur.slice(0, -1); Sound.play("erase"); paintCur(); changed(); }
  function shake(msg) {
    const row = board.children[S.rows.length]; if (row) { row.classList.remove("shake"); void row.offsetWidth; row.classList.add("shake"); }
    Sound.play("wrong"); on.note && on.note(msg);
  }
  function submit() {
    if (!S || S.done || paused || busy) return;
    const g = S.cur;
    if (g.length < 5) return shake("Not enough letters");
    if (!F.valid(g)) return shake("Not in the word list");
    if (C.sizes[S.spec.size].strict) { const m = F.strict(g, S.rows); if (m) return shake(m); }
    const r = { w: g, s: F.score(g, S.answer) }, k = S.rows.length;
    S.rows.push(r); S.cur = ""; busy = true;
    paintRow(k, r, true);
    for (let i = 0; i < 5; i++) setTimeout(() => Sound.play("flip", r.s[i]), i * STEP + FLIP / 2);
    const end = 4 * STEP + FLIP + 60;
    setTimeout(() => {
      busy = false;
      if (g === S.answer) return win(k);
      if (S.rows.length >= maxRows()) return lose();
      paintCur(); changed();
    }, end);
    changed();
  }

  /* ---------- tools ---------- */
  function hint() {
    if (!S || S.done || paused || busy) return null;
    if (S.hintsLeft <= 0) return { empty: true };
    const found = new Set(S.hints); S.rows.forEach(r => r.s.forEach((v, i) => { if (v === 2) found.add(i); }));
    const open = [0, 1, 2, 3, 4].filter(i => !found.has(i)); if (!open.length) return { none: true };
    const i = open[Math.floor(Math.random() * open.length)];
    S.hints.push(i); S.hintsLeft--; S.hintsUsed++; Sound.play("hint");
    // drop a typed letter that clashes with the hint
    if (S.cur.length > i && S.cur[i] !== S.answer[i]) S.cur = S.cur.slice(0, i);
    paintCur(); const t = tileEl(S.rows.length, i); if (t) { t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop"); }
    changed(); return { i, letter: S.answer[i] };
  }
  function removeLetters() {
    if (!S || S.done) return 0;
    const ks = keyStates(), pool = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].filter(L => !S.answer.includes(L) && !(L in ks));
    let n = 0; while (n < C.removeLetters && pool.length) { S.removed.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); n++; }
    if (n) { S.removes++; Sound.play("erase"); changed(); }
    return n;
  }
  function addHints(n) { if (S) { S.hintsLeft += n; changed(); } }
  function extraRow() { if (!S) return; S.extra++; S.done = false; build(); changed(); }

  /* ---------- end ---------- */
  function result() { return { spec: S.spec, answer: S.answer, meaning: F.meaning(S.answer), guesses: S.rows.length, rows: S.rows.map(r => r.s.slice()), time: Math.round(S.time), hints: S.hintsUsed, removes: S.removes, extra: S.extra, win: S.won }; }
  function win(k) {
    S.done = true; S.won = true; changed();
    const row = board.children[k]; [...row.children].forEach((t, i) => { t.style.setProperty("--d", i * 90 + "ms"); t.classList.add("jump"); });
    setTimeout(() => Sound.play("win"), 150);
    setTimeout(() => on.win && on.win(result()), 1500);
  }
  function lose() { S.done = true; changed(); Sound.play("lose"); setTimeout(() => on.lose && on.lose(result()), 600); }

  /* ---------- input + timer ---------- */
  addEventListener("keydown", e => {
    if (!S || document.body.dataset.at !== "play" || !document.getElementById("wrap").hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (/^[a-zA-Z]$/.test(k)) { e.preventDefault(); return type(k); }
    if (k === "Backspace" || k === "Delete") { e.preventDefault(); return back(); }
    if (k === "Enter") { e.preventDefault(); return submit(); }
  });
  let last = 0;
  (function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.25, (now - (last || now)) / 1000); last = now;
    if (S && !S.done && !paused && document.body.dataset.at === "play" && document.getElementById("wrap").hidden) S.time += dt;
  })(0);

  return {
    on, start, resume, snapshot, type, back, submit, hint, removeLetters, addHints, extraRow, resize,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; board.classList.toggle("paused", p); },
    ping() { if (S) changed(); },
    get state() { return S; }, get paused() { return paused; }, get busy() { return busy; }
  };
})();
