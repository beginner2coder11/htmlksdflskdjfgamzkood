/* FLAG FIELD — the field: building a board that can be solved by logic, drawing every square in code, tapping to
   open (a 0 opens everything around it), flagging (hold, right-click or the 🚩 tool), tapping a number whose flags
   are all placed to open the rest around it, undo (also after a mine), hints (the solver points at a square that
   is sure to be safe, or at a wrong flag), and saving a game. */
window.Game = (() => {
  const C = window.GAME_CONFIG, F = window.Field;
  const cv = document.getElementById("table"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const on = {};
  let S = null, B = null, theme = C.themes[0], paused = false, flagMode = false;
  let W = 360, H = 600, DPR = 1, L = null, T = 0;
  let anim = {}, fx = [], hintFx = null, press = null, winT = -1, shake = 0, peek = null;
  const NUMC = ["", "#2f6fe0", "#2a9a4a", "#e0344a", "#7a3fc8", "#a8322a", "#1b9a9a", "#2a2440", "#6f6890"];
  const NUMD = ["", "#7fb0ff", "#6fe08f", "#ff7a88", "#c09bff", "#ff9a7a", "#6fe0e0", "#f3f4fa", "#b8b4d0"];
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;

  /* ---------- game ---------- */
  function seedOf(sp) {
    if (sp.mode === "daily") return +sp.key.replace(/-/g, "") * 7 + 3;
    if (sp.mode === "journey") return 7000 + sp.n * 101;
    return sp.seed >>> 0;
  }
  function build(sp) { const z = C.sizes[sp.size]; B = F.make(z.w, z.h, z.mines, seedOf(sp)); }
  function start(sp) {
    build(sp);
    S = { spec: sp, open: F.startOpen(B), flag: new Uint8Array(B.w * B.h), hist: [], moves: 0, time: 0, hintsLeft: C.hints, hints: 0, undos: 0, mistakes: 0, boom: -1, done: false };
    fresh(true);
  }
  function resume(g) {
    build(g.spec);
    const n = B.w * B.h, bits = s => { const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = s.charCodeAt(i) === 49 ? 1 : 0; return a; };
    S = { spec: g.spec, open: bits(g.open), flag: bits(g.flag), hist: g.hist || [], moves: g.moves || 0, time: g.time || 0, hintsLeft: g.hintsLeft ?? C.hints, hints: g.hints || 0, undos: g.undos || 0, mistakes: g.mistakes || 0, boom: -1, done: false };
    fresh(false);
  }
  function snapshot() { return { spec: S.spec, open: Array.from(S.open).join(""), flag: Array.from(S.flag).join(""), hist: S.hist.slice(-60), moves: S.moves, time: S.time, hintsLeft: S.hintsLeft, hints: S.hints, undos: S.undos, mistakes: S.mistakes }; }
  function fresh(ripple) {
    paused = false; flagMode = false; anim = {}; fx = []; hintFx = null; press = null; winT = -1; peek = null;
    resize();
    if (ripple) { const s = B.start, sx = s % B.w, sy = (s / B.w) | 0; S.open.forEach((o, i) => { if (o) anim[i] = 0.15 + Math.hypot(i % B.w - sx, ((i / B.w) | 0) - sy) * 0.04; }); Sound.play("deal"); }
    changed();
  }
  const safeTotal = () => B.w * B.h - B.count;
  function counts() { let o = 0, f = 0; for (let i = 0; i < S.open.length; i++) { o += S.open[i]; f += S.flag[i]; } return { o, f }; }
  function changed() {
    const { o, f } = counts();
    on.change && on.change({ moves: S.moves, left: B.count - f, pct: Math.floor(o / safeTotal() * 100), hintsLeft: S.hintsLeft, canUndo: (S.hist.length > 0 || S.boom >= 0) && !S.done, flagMode });
  }

  // open squares (a tap, or a number's neighbours); a mine ends in a boom that can be undone
  function reveal(list) {
    const opened = []; let boom = -1;
    for (const i of list) {
      if (S.open[i] || S.flag[i]) continue;
      if (B.mine[i]) { if (boom < 0) boom = i; continue; }
      const got = F.flood(B, S.open, i), x0 = i % B.w, y0 = (i / B.w) | 0;
      got.forEach(c => { opened.push(c); anim[c] = Math.hypot(c % B.w - x0, ((c / B.w) | 0) - y0) * 0.03; if (S.flag[c]) S.flag[c] = 0; });
    }
    if (!opened.length && boom < 0) return false;
    S.hist.push({ o: opened, b: boom }); if (S.hist.length > 300) S.hist.shift();
    S.moves++; hintFx = null;
    if (boom >= 0) {
      S.boom = boom; S.mistakes++; shake = 0.4; Sound.play("lose");
      burst(cx(boom), cy(boom), ["#ff5468", "#ffc83d", "#2a2440", "#ff9a3d"], 30);
      changed(); setTimeout(() => { if (S && S.boom === boom && !S.done) on.stuck && on.stuck(); }, 750);
      return true;
    }
    Sound.play(opened.length > 6 ? "recycle" : "place");
    changed(); if (counts().o === safeTotal()) win();
    return true;
  }
  function toggleFlag(i) {
    if (S.open[i]) return false;
    S.flag[i] ^= 1; S.hist.push({ f: i }); S.moves++; hintFx = null;
    anim[i] = -0.0001; Sound.play(S.flag[i] ? "pick" : "erase"); changed(); return true;
  }
  // a number whose flags are all down: open the rest around it
  function chord(i) {
    const N = B.N[i], fl = N.filter(c => S.flag[c]).length, hid = N.filter(c => !S.open[c] && !S.flag[c]);
    if (!hid.length) return false;
    if (fl !== B.num[i]) { peek = { cells: hid, t: 0 }; Sound.play("back"); return false; }
    return reveal(hid);
  }
  function tapCell(i, flagIt) {
    if (!S || S.done || paused || S.boom >= 0) return false;
    if (S.open[i]) return B.num[i] ? chord(i) : false;
    if (flagIt || flagMode) return toggleFlag(i);
    if (S.flag[i]) { anim[i] = -0.0001; Sound.play("wrong"); on.note && on.note("Flagged. Hold it (or use 🚩) to take the flag off."); return false; }
    return reveal([i]);
  }
  function undo() {
    if (!S || S.done || paused) return false;
    const h = S.hist.pop(); if (!h) return false;
    if (h.f != null) S.flag[h.f] ^= 1;
    else { h.o.forEach(c => { S.open[c] = 0; delete anim[c]; }); if (h.b >= 0) S.boom = -1; }
    S.undos++; S.moves++; hintFx = null; Sound.play("undo"); changed(); return true;
  }

  /* ---------- hints ---------- */
  function hint() {
    if (!S || S.done || paused) return null;
    if (S.boom >= 0) return { boom: true };
    if (S.hintsLeft <= 0) return { empty: true };
    let cell = -1, kind = "safe";
    for (let i = 0; i < S.flag.length; i++) if (S.flag[i] && !B.mine[i]) { cell = i; kind = "flag"; break; }
    if (cell < 0) cell = F.deduce(B, S.open);
    if (cell < 0) { for (let i = 0; i < S.open.length; i++) if (!S.open[i] && !B.mine[i]) { cell = i; break; } }
    if (cell < 0) return { none: true };
    S.hintsLeft--; S.hints++; Sound.play("hint"); hintFx = { cell, kind, t: 0 }; changed();
    return { cell, kind };
  }
  function addHints(n) { if (S) { S.hintsLeft += n; changed(); } }

  /* ---------- layout ---------- */
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(240, b.width); H = Math.max(240, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    if (!B) return;
    const pad = 10, cs = Math.floor(Math.min((W - pad * 2) / B.w, (H - pad * 2) / B.h, 64));
    L = { cs, x0: Math.round((W - cs * B.w) / 2), y0: Math.round((H - cs * B.h) / 2) };
  }
  addEventListener("resize", () => { if (S) resize(); });
  const cx = i => L.x0 + (i % B.w + 0.5) * L.cs, cy = i => L.y0 + (((i / B.w) | 0) + 0.5) * L.cs;
  function cellAt(x, y) { const c = Math.floor((x - L.x0) / L.cs), r = Math.floor((y - L.y0) / L.cs); return c >= 0 && r >= 0 && c < B.w && r < B.h ? r * B.w + c : -1; }

  /* ---------- input: tap, hold to flag, right-click to flag ---------- */
  function local(e) { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.addEventListener("pointerdown", e => {
    Sound.unlock(); if (!S || S.done || paused) return;
    const [x, y] = local(e), i = cellAt(x, y); if (i < 0) return;
    e.preventDefault();
    if (e.button === 2) { if (S.boom < 0 && !S.open[i]) toggleFlag(i); return; }
    press = { i, x, y, held: false, timer: setTimeout(() => { if (!press || press.i !== i) return; press.held = true; if (S.boom < 0 && !S.open[i]) { toggleFlag(i); try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(25); } catch (er) {} } }, C.longPress) };
  });
  cv.addEventListener("pointermove", e => { if (!press) return; const [x, y] = local(e); if (Math.hypot(x - press.x, y - press.y) > 12) { clearTimeout(press.timer); press = null; } });
  cv.addEventListener("pointerup", () => { if (!press) return; const p = press; press = null; clearTimeout(p.timer); if (!p.held) tapCell(p.i); });
  cv.addEventListener("pointercancel", () => { if (press) clearTimeout(press.timer); press = null; });

  /* ---------- end ---------- */
  function win() {
    S.done = true; for (let i = 0; i < S.flag.length; i++) S.flag[i] = B.mine[i];
    changed(); winT = 0; setTimeout(() => Sound.play("win"), 150);
    for (let k = 0; k < 5; k++) setTimeout(() => burst(W * (0.15 + 0.175 * k), H * 0.35, null, 22), 200 + k * 120);
    setTimeout(() => on.win && on.win({ spec: S.spec, time: Math.round(S.time), moves: S.moves, hints: S.hints, undos: S.undos, mistakes: S.mistakes }), 1800);
  }

  /* ---------- drawing ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function flagAt(x, y, s) {
    ctx.strokeStyle = "#3a2f2a"; ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - s * 0.12, y + s * 0.3); ctx.lineTo(x - s * 0.12, y - s * 0.32); ctx.stroke();
    ctx.fillStyle = "#ff3b4a"; ctx.beginPath(); ctx.moveTo(x - s * 0.1, y - s * 0.33); ctx.lineTo(x + s * 0.3, y - s * 0.18); ctx.lineTo(x - s * 0.1, y - s * 0.03); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x - s * 0.12, y + s * 0.31, s * 0.2, s * 0.06, 0, 0, 7); ctx.fill();
  }
  function mineAt(x, y, s) {
    ctx.strokeStyle = "#2a2440"; ctx.lineWidth = Math.max(1.5, s * 0.08); ctx.lineCap = "round";
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * s * 0.36, y + Math.sin(a) * s * 0.36); ctx.lineTo(x - Math.cos(a) * s * 0.36, y - Math.sin(a) * s * 0.36); ctx.stroke(); }
    ctx.fillStyle = "#2a2440"; ctx.beginPath(); ctx.arc(x, y, s * 0.24, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(x - s * 0.08, y - s * 0.08, s * 0.06, 0, 7); ctx.fill();
  }
  function burst(x, y, cols, n) { cols = cols || ["#ffd23f", "#ff5468", "#4fe08f", "#3d8bff", "#ff9ec4"]; for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 80 + Math.random() * 240; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, c: cols[i % cols.length], t: 0, life: 1.1 }); } }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!S || !L) return;
    T += dt;
    if (!S.done && !paused && S.boom < 0 && document.body.dataset.at === "play" && document.getElementById("wrap").hidden) S.time += dt;
    for (const k in anim) { anim[k] -= dt; if (anim[k] < -0.18) delete anim[k]; }
    if (hintFx) { hintFx.t += dt; if (hintFx.t > 3) hintFx = null; }
    if (peek) { peek.t += dt; if (peek.t > 0.5) peek = null; }
    if (shake > 0) shake = Math.max(0, shake - dt);
    if (winT >= 0) winT += dt;
    fx = fx.filter(f => (f.t += dt) < f.life); fx.forEach(f => { f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
    render();
  }
  requestAnimationFrame(frame);

  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    if (paused) { ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = `900 28px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Paused", W / 2, H / 3); return; }
    const cs = L.cs, r = Math.max(2, cs * 0.16), sx = shake > 0 ? Math.sin(T * 70) * 6 * shake / 0.4 : 0;
    ctx.save(); ctx.translate(sx, 0);
    // the board's frame
    rr(L.x0 - 6, L.y0 - 6, cs * B.w + 12, cs * B.h + 12, r + 6); ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fill();
    for (let i = 0; i < B.w * B.h; i++) {
      const c = i % B.w, rw = (i / B.w) | 0, x = L.x0 + c * cs, y = L.y0 + rw * cs, odd = (c + rw) % 2;
      let lift = 0; if (winT >= 0) { const k = winT * 3 - (c + rw) * 0.08; if (k > 0 && k < 1) lift = Math.sin(k * Math.PI) * cs * 0.25; }
      const open = S.open[i] || i === S.boom, a = anim[i];
      // opened ground
      if (open) {
        ctx.fillStyle = i === S.boom ? "#ff5468" : odd ? theme.open2 : theme.open; ctx.fillRect(x, y - lift, cs, cs);
        if (i === S.boom) mineAt(x + cs / 2, y + cs / 2, cs);
        else if (B.num[i]) { const pop = a != null && a > -0.18 && a <= 0 ? 1 + Math.sin(-a / 0.18 * Math.PI) * 0.25 : 1; ctx.fillStyle = (theme.dark ? NUMD : NUMC)[B.num[i]]; ctx.font = `900 ${cs * 0.62 * pop}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(B.num[i], x + cs / 2, y + cs * 0.54 - lift); }
      }
      // covered square (shrinks away as it opens)
      let cover = !open ? 1 : a != null && a > 0 ? 1 : a != null ? Math.max(0, 1 + a / 0.18) : 0;
      if (cover > 0) {
        const k = cover, w2 = cs * k, ox = x + (cs - w2) / 2, oy = y + (cs - w2) / 2 - lift;
        const pk = peek && peek.cells.includes(i) && !S.open[i];
        ctx.fillStyle = pk ? "#fff3b0" : odd ? theme.hid2 : theme.hid; rr(ox + 1, oy + 1, w2 - 2, w2 - 2, r * k); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.28)"; rr(ox + 3, oy + 2, w2 - 6, Math.max(1, w2 * 0.2), r * k * 0.6); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(ox + 2, oy + w2 - Math.max(2, w2 * 0.1), w2 - 4, Math.max(2, w2 * 0.08));
        if (S.flag[i]) { const bob = a != null && a < 0 && a > -0.18 ? Math.sin(-a / 0.18 * Math.PI) * cs * 0.15 : 0; flagAt(x + cs / 2, y + cs / 2 - bob - lift, cs * (S.done ? 1 + 0.06 * Math.sin(T * 6 + i) : 1)); }
      }
    }
    // hint: a pulsing ring (green = sure to be safe; red = this flag is wrong)
    if (hintFx) { const i = hintFx.cell, x = L.x0 + (i % B.w) * cs, y = L.y0 + ((i / B.w) | 0) * cs, p = 0.5 + 0.5 * Math.sin(hintFx.t * 8);
      ctx.lineWidth = 3 + p * 2; ctx.strokeStyle = hintFx.kind === "flag" ? "#ff3b4a" : "#2fe07a"; rr(x - 2, y - 2, cs + 4, cs + 4, r + 2); ctx.stroke(); }
    ctx.restore();
    fx.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); ctx.fillStyle = f.c; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.t * 8); ctx.fillRect(-4, -2.5, 8, 5); ctx.restore(); });
    ctx.globalAlpha = 1;
  }

  return {
    on, start, resume, snapshot, undo, hint, addHints, resize,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; },
    toggleMode() { flagMode = !flagMode; if (S) changed(); Sound.play("select"); return flagMode; },
    ping() { if (S) changed(); },
    // testing
    tap: (i, flagIt) => tapCell(i, flagIt),
    solveStep() { if (!S || S.done || S.boom >= 0) return false; const i = F.deduce(B, S.open); if (i < 0) return false; return tapCell(i); },
    mineAt() { return B ? B.mines.find(i => !S.flag[i]) : -1; },
    cellXY(i) { const b = cv.getBoundingClientRect(); return { x: b.left + cx(i), y: b.top + cy(i), s: L.cs }; },
    get board() { return B; }, get state() { return S; }, get paused() { return paused; }, get flagMode() { return flagMode; }
  };
})();
