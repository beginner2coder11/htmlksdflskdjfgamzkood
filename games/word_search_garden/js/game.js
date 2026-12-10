/* WORD SEARCH GARDEN — the board: drag (or tap the first and last letter) along a row, column or diagonal to
   pick a word; found words stay circled in their own colour and plant a flower in the garden strip under the
   board. Hints ring the first letter of a word; a reveal finds a whole word. Everything is drawn on canvases.
   Puzzles come from js/search.js. */
window.Game = (() => {
  const C = window.GAME_CONFIG, X = window.Search;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d");
  const gv = document.getElementById("garden"), gtx = gv.getContext("2d");
  const on = {};
  // one colour per word: the circle on the board, its chip in the list and its flower
  const COLORS = ["#ff8fab", "#ffc23d", "#62c3ff", "#8fdc6a", "#b98cff", "#ff9a5c", "#4fd8c0", "#ff6f91", "#c8dc4f", "#7f9dff", "#ffb4d8", "#e08cff", "#5fd88f", "#ffa07a"];
  const color = k => COLORS[k % COLORS.length];
  let DPR = 1, B = 360, PAD = 8, CS = 40, N = 8, GW = 360, GH = 64;
  let theme = C.themes[0];
  let S = null, P = null;
  let anim, paused = false, drag = null, tapA = null;

  /* ---------- layout ---------- */
  function resize() {
    const box = cv.parentElement.getBoundingClientRect();
    B = Math.floor(Math.max(200, Math.min(box.width, box.height, 560)));
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = B * DPR; cv.height = B * DPR; cv.style.width = B + "px"; cv.style.height = B + "px";
    PAD = Math.round(B * 0.035); CS = (B - PAD * 2) / N;
    const gb = gv.parentElement.getBoundingClientRect();
    GW = Math.floor(Math.min(gb.width, 560)); GH = Math.round(Math.max(56, Math.min(104, GW * 0.25)));
    gv.width = GW * DPR; gv.height = GH * DPR; gv.style.width = GW + "px"; gv.style.height = GH + "px";
  }
  addEventListener("resize", resize);

  /* ---------- puzzle ---------- */
  function load(spec) { P = spec.mode === "daily" ? X.daily(spec.key) : spec.mode === "journey" ? X.journey(spec.n) : X.make(spec.size, spec.seed); N = P.n; resize(); }
  function start(spec) { load(spec); S = { spec, found: [], hinted: [], time: 0, hintsLeft: C.hints, reveals: 0, misses: 0, done: false }; fresh(); }
  function resume(saved) { load(saved.spec); S = Object.assign({ hinted: [], misses: 0 }, saved, { done: false }); fresh(); }
  function fresh() {
    anim = { pops: {}, marks: {}, flowers: {}, miss: null, hint: null, win: null, t: 0 };
    for (let i = 0; i < N * N; i++) anim.pops[i] = { t: -((i % N) + Math.floor(i / N)) * 0.025 };
    S.found.forEach(k => { anim.marks[k] = { t: 9 }; anim.flowers[k] = { t: 9 }; });
    paused = false; drag = null; tapA = null; changed();
  }
  function snapshot() { return { spec: S.spec, found: S.found.slice(), hinted: S.hinted.slice(), time: S.time, hintsLeft: S.hintsLeft, reveals: S.reveals, misses: S.misses }; }
  function changed() {
    on.change && on.change({ found: S.found.length, total: P.words.length, hintsLeft: S.hintsLeft, pack: P.pack, icon: P.icon,
      words: P.words.map((w, k) => ({ word: w.word, found: S.found.includes(k), color: color(k) })) });
  }

  /* ---------- picking a line of letters ---------- */
  const rc = i => [Math.floor(i / N), i % N];
  function lineCells(a, b) {
    const [r0, c0] = rc(a), [r1, c1] = rc(b), dr = r1 - r0, dc = c1 - c0;
    if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;
    const L = Math.max(Math.abs(dr), Math.abs(dc)), sr = Math.sign(dr), sc = Math.sign(dc), out = [];
    for (let i = 0; i <= L; i++) out.push((r0 + sr * i) * N + c0 + sc * i);
    return out;
  }
  // the end cell for a drag from cell a towards (x, y): snapped to the nearest of the 8 directions
  function snapEnd(a, x, y) {
    const [r0, c0] = rc(a), ax = PAD + (c0 + 0.5) * CS, ay = PAD + (r0 + 0.5) * CS, dx = x - ax, dy = y - ay;
    if (Math.hypot(dx, dy) < CS * 0.45) return a;
    const k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), dc = Math.round(Math.cos(k * Math.PI / 4)), dr = Math.round(Math.sin(k * Math.PI / 4));
    const step = CS * Math.hypot(dr, dc), proj = (dx * dc + dy * dr) / Math.hypot(dr, dc);
    let s = Math.max(0, Math.round(proj / step));
    while (s > 0) { const r = r0 + dr * s, c = c0 + dc * s; if (r >= 0 && c >= 0 && r < N && c < N) break; s--; }
    return (r0 + dr * s) * N + c0 + dc * s;
  }
  function submit(cells) {
    if (!cells || cells.length < 2) return;
    const s = cells.map(i => P.grid[i]).join(""), rv = [...s].reverse().join("");
    const k = P.words.findIndex(w => w.word === s || w.word === rv);
    if (k >= 0 && !S.found.includes(k)) return find(k, cells[cells.length - 1]);
    if (k >= 0) { Sound.play("tap"); on.note && on.note("Already found " + P.words[k].word); return; }
    S.misses++; anim.miss = { cells, t: 0 }; Sound.play("miss");
  }
  function find(k, from) {
    S.found.push(k); anim.marks[k] = { t: 0 }; anim.flowers[k] = { t: -0.25 };
    P.words[k].cells.forEach((i, n) => anim.pops[i] = { t: -n * 0.05, k: 1 });
    Sound.play("word", Math.min(12, S.found.length - 1));
    setTimeout(() => Sound.play("grow"), 280);
    on.found && on.found(P.words[k].word);
    if (S.found.length === P.words.length) return win(from);
    changed();
  }

  /* ---------- help ---------- */
  // a hint rings the first letter of a word you haven't found; if every word left already has a ring, it finds one
  function hint() {
    if (!S || S.done || paused) return null;
    if (S.hintsLeft <= 0) return { empty: true };
    const left = P.words.map((w, k) => k).filter(k => !S.found.includes(k));
    if (!left.length) return null;
    S.hintsLeft--; S.reveals++;
    const k = left.find(k => !S.hinted.includes(k));
    if (k == null) { find(left[0], P.words[left[0]].cells[0]); return { word: P.words[left[0]].word, found: true }; }
    S.hinted.push(k); anim.hint = { i: P.words[k].cells[0], t: 0 }; Sound.play("hint"); changed();
    return { word: P.words[k].word };
  }
  function revealWord() {
    if (!S || S.done || paused) return false;
    const left = P.words.map((w, k) => k).filter(k => !S.found.includes(k)); if (!left.length) return false;
    const k = left.find(k => S.hinted.includes(k)) ?? left[0];
    S.reveals++; Sound.play("hint"); find(k, P.words[k].cells[0]); return P.words[k].word;
  }
  function addHints(n) { if (S) { S.hintsLeft += n; changed(); } }
  function result() { return { spec: S.spec, time: Math.round(S.time), reveals: S.reveals, misses: S.misses, words: P.words.length, pack: P.pack, icon: P.icon }; }
  function win(from) {
    S.done = true; drag = null; tapA = null; changed();
    anim.win = { t: 0, from: from ?? 0 };
    setTimeout(() => Sound.play("win"), 350);
    setTimeout(() => on.win && on.win(result()), 1900);
  }

  /* ---------- input ---------- */
  const local = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  function cellAt(x, y) { const c = Math.floor((x - PAD) / CS), r = Math.floor((y - PAD) / CS); return c >= 0 && c < N && r >= 0 && r < N ? r * N + c : -1; }
  cv.addEventListener("pointerdown", e => {
    Sound.unlock(); if (!S || S.done || paused) return;
    const [x, y] = local(e), i = cellAt(x, y); if (i < 0) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    // tap-tap: a first letter is already marked and this tap is on the same line → try it
    if (tapA != null && tapA !== i) { const cells = lineCells(tapA, i); tapA = null; if (cells) return submit(cells); }
    drag = { a: i, b: i, id: e.pointerId, moved: false }; Sound.play("select");
  });
  cv.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const [x, y] = local(e), b = snapEnd(drag.a, x, y);
    if (b !== drag.b) { drag.b = b; drag.moved = true; const L = lineCells(drag.a, b); Sound.play("step", L ? L.length : 1); }
  });
  function up(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag; drag = null;
    if (d.a === d.b) { tapA = d.moved || tapA === d.a ? null : d.a; return; }
    tapA = null; submit(lineCells(d.a, d.b));
  }
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", () => { drag = null; });

  /* ---------- drawing: board ---------- */
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
  const easeOut = x => 1 - (1 - x) ** 3;
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  const ctr = i => [PAD + (i % N + 0.5) * CS, PAD + (Math.floor(i / N) + 0.5) * CS];
  // a rounded "pill" from cell a to cell b; k = how much of it is drawn (0..1)
  function pill(a, b, fill, k = 1) {
    const [x0, y0] = ctr(a), [x1b, y1b] = ctr(b), x1 = x0 + (x1b - x0) * k, y1 = y0 + (y1b - y0) * k, w = CS * 0.8;
    ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = w; ctx.strokeStyle = fill;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 + 0.01, y1); ctx.stroke();
    ctx.restore();
  }
  function render(dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, B, B);
    const th = theme, dark = !!th.dark;
    ctx.fillStyle = th.bold; rr(ctx, 0, 0, B, B, B * 0.045); ctx.fill();
    ctx.fillStyle = th.board; rr(ctx, PAD * 0.45, PAD * 0.45, B - PAD * 0.9, B - PAD * 0.9, B * 0.035); ctx.fill();
    if (!S) return;
    anim.t += dt;
    if (paused) { ctx.fillStyle = th.note; ctx.font = `800 ${Math.round(B * 0.07)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Paused", B / 2, B / 2); return; }
    // found words
    ctx.globalAlpha = dark ? 0.62 : 0.55;
    for (const k of S.found) { const m = anim.marks[k] || { t: 9 }; m.t += dt; const w = P.words[k]; pill(w.cells[0], w.cells[w.cells.length - 1], color(k), easeOut(Math.min(1, m.t / 0.28))); }
    ctx.globalAlpha = 1;
    // miss: a red line that fades
    if (anim.miss) { const m = anim.miss; m.t += dt; ctx.globalAlpha = Math.max(0, 0.5 * (1 - m.t / 0.5)); pill(m.cells[0], m.cells[m.cells.length - 1], "#ff5468"); ctx.globalAlpha = 1; if (m.t > 0.5) anim.miss = null; }
    // the line being dragged / the first letter of a tap-tap
    if (drag) { ctx.globalAlpha = 0.7; pill(drag.a, drag.b, th.sel); ctx.globalAlpha = 1; }
    if (tapA != null && !drag) { const [x, y] = ctr(tapA), p = 0.5 + 0.5 * Math.sin(anim.t * 6); ctx.globalAlpha = 0.45 + 0.25 * p; ctx.fillStyle = th.sel; ctx.beginPath(); ctx.arc(x, y, CS * 0.4, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    // hint rings
    for (const k of S.hinted) {
      if (S.found.includes(k)) continue;
      const i = P.words[k].cells[0], [x, y] = ctr(i), fresh = anim.hint && anim.hint.i === i ? anim.hint.t : 9;
      const grow = fresh < 0.6 ? 1 + 0.6 * (1 - fresh / 0.6) : 1 + 0.06 * Math.sin(anim.t * 4);
      ctx.strokeStyle = "#ff7aa2"; ctx.lineWidth = Math.max(2, CS * 0.08); ctx.beginPath(); ctx.arc(x, y, CS * 0.42 * grow, 0, 7); ctx.stroke();
    }
    if (anim.hint) { anim.hint.t += dt; if (anim.hint.t > 1) anim.hint = null; }
    // win: a colour ripple from the last word
    if (anim.win) { const W = anim.win; W.t += dt; const [fr, fc] = rc(W.from);
      for (let i = 0; i < N * N; i++) { const [r, c] = rc(i), d = Math.hypot(r - fr, c - fc), k = (W.t - d * 0.06) / 0.5; if (k > 0 && k < 1) { const [x, y] = ctr(i); ctx.fillStyle = hexA(COLORS[(d | 0) % COLORS.length], (1 - k) * 0.7); ctx.beginPath(); ctx.arc(x, y, CS * 0.46, 0, 7); ctx.fill(); if (k < 0.1 && !anim.pops[i]) anim.pops[i] = { t: 0, k: 0.6 }; } } }
    // letters
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const inFound = new Set(); S.found.forEach(k => P.words[k].cells.forEach(i => inFound.add(i)));
    const dragSet = new Set(drag ? lineCells(drag.a, drag.b) || [] : []);
    for (let i = 0; i < N * N; i++) {
      let sc = 1; const p = anim.pops[i];
      if (p) { p.t += dt; const k = p.t / 0.32; if (k < 0) sc = p.k ? 1 : 0; else if (k < 1) sc = p.k ? 1 + 0.35 * p.k * Math.sin(k * Math.PI) : easeOut(k); else delete anim.pops[i]; }
      if (dragSet.has(i)) sc *= 1.12;
      if (sc <= 0) continue;
      const [x, y] = ctr(i);
      ctx.fillStyle = th.given; ctx.font = `${inFound.has(i) || dragSet.has(i) ? 900 : 700} ${Math.round(CS * 0.56 * sc)}px ${FONT}`;
      ctx.fillText(P.grid[i], x, y + CS * 0.03);
    }
  }

  /* ---------- drawing: the garden strip ---------- */
  function flower(x, base, h, col, kind, open, sway) {
    const top = base - h, sx = x + sway;
    gtx.strokeStyle = "#3f9a4f"; gtx.lineWidth = Math.max(2, GH * 0.045); gtx.lineCap = "round";
    gtx.beginPath(); gtx.moveTo(x, base); gtx.quadraticCurveTo(x + sway * 0.2, base - h * 0.5, sx, top); gtx.stroke();
    if (h > GH * 0.25) { gtx.fillStyle = "#58b862"; gtx.beginPath(); gtx.ellipse(x + (sway * 0.3) + GH * 0.07, base - h * 0.42, GH * 0.08, GH * 0.035, -0.5, 0, 7); gtx.fill(); }
    if (open <= 0) return;
    const r = GH * 0.13 * open;
    gtx.fillStyle = col;
    if (kind === 1) { // tulip
      gtx.beginPath(); gtx.moveTo(sx - r, top - r * 0.2); gtx.lineTo(sx - r * 0.5, top - r * 1.3); gtx.lineTo(sx, top - r * 0.6); gtx.lineTo(sx + r * 0.5, top - r * 1.3); gtx.lineTo(sx + r, top - r * 0.2); gtx.quadraticCurveTo(sx, top + r * 1.1, sx - r, top - r * 0.2); gtx.fill();
      return;
    }
    const petals = kind === 2 ? 8 : 5, pr = kind === 2 ? r * 0.55 : r * 0.7;
    for (let p = 0; p < petals; p++) { const a = p / petals * Math.PI * 2 + sway * 0.05; gtx.beginPath(); gtx.arc(sx + Math.cos(a) * r * 0.8, top + Math.sin(a) * r * 0.8, pr, 0, 7); gtx.fill(); }
    gtx.fillStyle = kind === 2 ? "#7a4a20" : "#ffd84a"; gtx.beginPath(); gtx.arc(sx, top, r * 0.5, 0, 7); gtx.fill();
  }
  function renderGarden(dt) {
    gtx.setTransform(DPR, 0, 0, DPR, 0, 0); gtx.clearRect(0, 0, GW, GH);
    if (!S) return;
    const th = theme, base = GH - GH * 0.2, n = P.words.length, t = anim.t;
    gtx.fillStyle = th.grass; rr(gtx, 0, base - GH * 0.06, GW, GH * 0.12, GH * 0.06); gtx.fill();
    gtx.fillStyle = th.soil; rr(gtx, 0, base + GH * 0.02, GW, GH * 0.18, GH * 0.08); gtx.fill();
    const won = S.done && anim.win ? anim.win.t : 0;
    for (let k = 0; k < n; k++) {
      const x = GW * (k + 0.5) / n;
      if (!S.found.includes(k)) { gtx.fillStyle = hexA("#000000", 0.18); gtx.beginPath(); gtx.ellipse(x, base + GH * 0.04, GH * 0.08, GH * 0.035, 0, 0, 7); gtx.fill(); gtx.fillStyle = "#7cc46a"; gtx.beginPath(); gtx.ellipse(x - 2, base - GH * 0.04, GH * 0.04, GH * 0.02, -0.6, 0, 7); gtx.ellipse(x + 2, base - GH * 0.04, GH * 0.04, GH * 0.02, 0.6, 0, 7); gtx.fill(); continue; }
      const f = anim.flowers[k] || (anim.flowers[k] = { t: 9 }); f.t += dt;
      const g = Math.max(0, Math.min(1, f.t / 0.55)), o = Math.max(0, Math.min(1, (f.t - 0.45) / 0.35));
      const h = GH * (0.42 + 0.14 * ((k * 37) % 5) / 4) * easeOut(g) * (1 + (won ? 0.06 * Math.sin(won * 8 + k) : 0));
      const sway = Math.sin(t * 1.6 + k * 1.3) * GH * (won ? 0.08 : 0.03);
      flower(x, base, h, color(k), k % 3, easeOut(o) * (1 + 0.25 * Math.sin(o * Math.PI)), sway);
    }
    // butterflies once the garden is full
    if (won) for (let b = 0; b < 3; b++) { const bx = (GW * (0.2 + b * 0.3) + Math.sin(won * 1.2 + b) * GW * 0.12), by = GH * (0.25 + 0.12 * Math.sin(won * 2 + b * 2)), w = Math.abs(Math.sin(won * 14 + b)) * GH * 0.08 + 2; gtx.fillStyle = COLORS[(b * 4 + 2) % COLORS.length]; gtx.beginPath(); gtx.ellipse(bx - w * 0.6, by, w, GH * 0.07, 0, 0, 7); gtx.ellipse(bx + w * 0.6, by, w, GH * 0.07, 0, 0, 7); gtx.fill(); }
  }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (S && !S.done && !paused && document.body.dataset.at === "play" && document.getElementById("wrap").hidden) S.time += dt;
    try { render(dt); renderGarden(dt); } catch (e) { console.error(e); }
  }
  resize(); requestAnimationFrame(frame);

  return {
    on, start, resume, hint, revealWord, addHints, resize, snapshot, submit, lineCells,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; if (p) { drag = null; tapA = null; } },
    ping() { if (S) changed(); },
    color,
    get state() { return S; }, get puzzle() { return P; }, get paused() { return paused; },
    cellXY(i) { const b = cv.getBoundingClientRect(); return [b.left + PAD + (i % N + 0.5) * CS, b.top + PAD + (Math.floor(i / N) + 0.5) * CS]; }
  };
})();
