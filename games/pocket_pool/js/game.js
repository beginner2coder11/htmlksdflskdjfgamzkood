/* POCKET POOL — the table on a canvas (turned upright on tall screens), the balls rolling with their numbers, the
   cue, aim guides, aiming (drag on the table or nudge) and the power bar, and the rules of a table: shots left,
   fouls, undo and hints. js/pool.js does the physics and the computer player. */
window.Game = (() => {
  const C = window.GAME_CONFIG, X = window.Pool;
  const cv = document.getElementById("table"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const on = {};
  let S = null, theme = C.themes[0], paused = false, W = 360, H = 600, DPR = 1, M = null, upright = false;
  let phase = "aim", power = 0, charging = false, hintShot = null, sinking = [], fx = [], pop = null, acc = 0, lastHit = 0;
  const RW = 0.095;                                     // rail width (m)

  /* ---------- a table ---------- */
  const rules = () => C.sizes[S.spec.size];
  function load(sp) {
    const list = window.RACKS[sp.size], i = sp.mode === "daily" ? dayIndex(sp.key) % list.length : sp.mode === "journey" ? (sp.n * 37) % list.length : sp.rack;
    return { par: list[i][0], state: X.unpack(list[i][1]), rack: i };
  }
  function dayIndex(k) { const [y, m, d] = k.split("-").map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2024, 0, 1)) / 864e5); }
  function start(sp) {
    const t = load(sp), r = C.sizes[sp.size];
    S = { spec: sp, par: t.par, limit: t.par + r.slack, shotsLeft: t.par + r.slack, state: t.state, used: 0, fouls: 0, hintsLeft: C.hints, hints: 0, undosLeft: C.undos, undos: 0, adShots: false, hist: [], time: 0, done: false, aim: 0 };
    fresh();
  }
  function resume(g) {
    const t = load(g.spec);
    S = Object.assign({ hist: [], done: false }, g, { state: X.unpack(g.balls) });
    S.state.balls.forEach((b, i) => { b.on = g.live[i]; });
    S.par = t.par; fresh();
  }
  function snapshot() {
    return { spec: S.spec, balls: X.pack(S.state), live: S.state.balls.map(b => b.on), par: S.par, limit: S.limit, shotsLeft: S.shotsLeft, used: S.used, fouls: S.fouls, hintsLeft: S.hintsLeft, hints: S.hints,
      undosLeft: S.undosLeft, undos: S.undos, adShots: S.adShots, time: S.time, aim: S.aim };
  }
  function fresh() {
    phase = "aim"; power = 0; charging = false; hintShot = null; sinking = []; fx = []; pop = null; paused = false;
    if (!S.aim) aimAtNearest();
    resize(); changed();
  }
  function aimAtNearest() {
    const c = S.state.balls[0], lo = X.lowest(S.state), tg = S.state.balls.filter(b => b.id && b.on && (!rules().order || b.id === lo)).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
    if (tg) S.aim = Math.atan2(tg.y - c.y, tg.x - c.x);
  }
  function changed() {
    on.change && on.change({ shotsLeft: S.shotsLeft, limit: S.limit, par: S.par, left: X.left(S.state), total: rules().balls, balls: S.state.balls.slice(1).map(b => ({ id: b.id, on: b.on })),
      next: rules().order ? X.lowest(S.state) : 0, hintsLeft: S.hintsLeft, undosLeft: S.undosLeft, canUndo: S.hist.length > 0 && phase === "aim", phase, power });
  }

  /* ---------- shooting ---------- */
  function shoot(p = power) {
    if (!S || S.done || phase !== "aim" || paused || p < 0.02) return false;
    S.hist.push({ balls: X.copy(S.state).balls, shotsLeft: S.shotsLeft, used: S.used, fouls: S.fouls }); if (S.hist.length > 30) S.hist.shift();
    X.shoot(S.state, S.aim, p); phase = "roll"; power = 0; hintShot = null; acc = 0;
    Sound.play("cue", p); changed(); return true;
  }
  function finishShot() {
    const before = { balls: S.hist[S.hist.length - 1].balls }, ev = S.state.ev;
    const res = { potted: ev.potted.filter(i => i > 0), scratch: ev.potted.includes(0), first: ev.first };
    const j = X.judge(before, res, rules());
    S.used++; S.shotsLeft--;
    if (j.foul) { S.fouls++; S.shotsLeft--; Sound.play("foul"); if (res.scratch) X.respot(S.state); }
    S.state.ev = null; phase = "aim";
    const n = res.potted.length, left = X.left(S.state);
    if (j.foul) note(j.why + " −1 shot", "foul");
    else if (n >= 3) note(n + " balls in one shot!", "great");
    else if (n === 2) note("Two in one!", "great");
    else if (n === 1 && res.first > 0 && ev.cush >= 2) note("Bank shot!", "great");
    if (!left) { S.done = true; S.won = true; changed(); burst(); Sound.play("win"); setTimeout(() => on.win && on.win(result()), 1300); return; }
    if (S.shotsLeft <= 0) { S.done = true; changed(); Sound.play("lose"); setTimeout(() => on.lose && on.lose(result()), 900); return; }
    if (rules().order || !n) aimAtNearest();
    changed();
  }
  function result() { return { spec: S.spec, used: S.limit - S.shotsLeft + (S.adShots ? C.extraShots : 0), shots: S.used, fouls: S.fouls, par: S.par, limit: S.limit, shotsLeft: S.shotsLeft, left: X.left(S.state), total: rules().balls, hints: S.hints, undos: S.undos, time: Math.round(S.time), win: !!S.won, adShots: S.adShots }; }
  function note(t, kind) { pop = { text: t, t: 0, kind }; }
  function undo() {
    if (!S || phase !== "aim" || !S.hist.length) return { none: true };
    if (S.undosLeft <= 0) return { empty: true };
    const h = S.hist.pop(); S.state.balls = h.balls.map(b => ({ ...b })); S.shotsLeft = h.shotsLeft; S.used = h.used; S.fouls = h.fouls;
    S.undosLeft--; S.undos++; S.done = false; S.won = false; hintShot = null; Sound.play("undo"); changed(); return { ok: true };
  }
  function addUndos(n) { if (S) { S.undosLeft += n; changed(); } }
  function hint() {
    if (!S || phase !== "aim" || S.done) return null;
    if (S.hintsLeft <= 0) return { empty: true };
    const b = X.best(S.state, rules(), 14); if (!b) return { none: true };
    S.hintsLeft--; S.hints++; S.aim = b.angle; hintShot = { angle: b.angle, power: b.power, t: 0 }; Sound.play("hint"); changed();
    return { ok: true, sure: b.sure, power: b.power };
  }
  function addHints(n) { if (S) { S.hintsLeft += n; changed(); } }
  function addShots(n) { if (!S) return; S.shotsLeft += n; S.adShots = true; S.done = false; changed(); }
  function nudge(d) { if (!S || phase !== "aim" || S.done) return; S.aim += d; changed(); }
  function setPower(p) { if (!S || phase !== "aim") return; power = Math.max(0, Math.min(1, p)); }

  /* ---------- the clock ---------- */
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!S) return;
    const live = !paused && document.body.dataset.at === "play" && document.getElementById("wrap").hidden;
    if (live) { if (!S.done) S.time += dt; tick(dt); }
    try { render(); } catch (e) { console.error(e); }
  }
  requestAnimationFrame(frame);
  function tick(dt) {
    if (phase === "roll") {
      acc += dt; const evs = [];
      while (acc >= X.DT) { X.step(S.state, X.DT, evs); acc -= X.DT; }
      for (const e of evs) {
        if (e.t === "ball" && e.v > 0.05 && performance.now() - lastHit > 30) { Sound.play("click", Math.min(1, e.v / 3)); lastHit = performance.now(); }
        else if (e.t === "cush" && e.v > 0.15) Sound.play("cush", Math.min(1, e.v / 3));
        else if (e.t === "pot") { const b = S.state.balls[e.id], [px, py] = X.POCKETS[e.p]; sinking.push({ id: e.id, x: b.x, y: b.y, px, py, t: 0 }); Sound.play(e.id ? "pot" : "scratch"); changed(); }
      }
      if (!X.moving(S.state)) finishShot();
    }
    if (charging) { power = Math.min(1, power + dt * 0.7); changed(); }
    sinking.forEach(s => s.t += dt); sinking = sinking.filter(s => s.t < 0.3);
    if (pop) pop.t += dt; if (hintShot) hintShot.t += dt;
    fx.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; }); fx = fx.filter(p => p.t < 1.6);
  }

  /* ---------- input: drag on the table to aim ---------- */
  function world(e) { const r = cv.getBoundingClientRect(), p = M.inverse().transformPoint(new DOMPoint(e.clientX - r.left, e.clientY - r.top)); return { x: p.x, y: p.y }; }
  let aiming = false;
  function aimTo(e) { const c = S.state.balls[0], p = world(e); if (Math.hypot(p.x - c.x, p.y - c.y) > 0.02) { S.aim = Math.atan2(p.y - c.y, p.x - c.x); hintShot = null; } }
  cv.addEventListener("pointerdown", e => { Sound.unlock(); e.preventDefault(); if (!S || phase !== "aim" || S.done || !M) return; aiming = true; cv.setPointerCapture(e.pointerId); aimTo(e); });
  cv.addEventListener("pointermove", e => { if (aiming) aimTo(e); });
  const endAim = () => { aiming = false; };
  cv.addEventListener("pointerup", endAim); cv.addEventListener("pointercancel", endAim);
  addEventListener("keydown", e => {
    if (!S || document.body.dataset.at !== "play" || !document.getElementById("wrap").hidden) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); nudge((e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 0.03 : 0.004) * (upright ? -1 : 1)); }
    if ((e.key === " " || e.key === "Enter") && !e.repeat && phase === "aim" && !S.done) { e.preventDefault(); charging = true; power = 0; }
  });
  addEventListener("keyup", e => { if ((e.key === " " || e.key === "Enter") && charging) { charging = false; shoot(); } });

  /* ---------- layout ---------- */
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(240, b.width); H = Math.max(240, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    const TW = X.L + RW * 2, TH = X.T + RW * 2;
    const kl = Math.min(W / TW, H / TH), ku = Math.min(W / TH, H / TW);
    upright = ku > kl * 1.05;
    const k = (upright ? ku : kl) * 0.98;
    M = new DOMMatrix();
    if (upright) { M.translateSelf((W - TH * k) / 2 + RW * k, (H - TW * k) / 2 + (X.L + RW) * k); M.rotateSelf(-90); }
    else M.translateSelf((W - TW * k) / 2 + RW * k, (H - TH * k) / 2 + RW * k);
    M.scaleSelf(k, k); cam.k = k;
    if (S) try { render(); } catch (e) {}
  }
  const cam = { k: 100 };
  addEventListener("resize", () => { if (S) resize(); });

  /* ---------- drawing ---------- */
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  const BALL = ["#ffffff", "#f6c40f", "#1f5fd1", "#e0312b", "#6a2bb5", "#f07c13", "#13914a", "#8a1c22", "#1b1b1b", "#f6c40f"];
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * f))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; }
  function circ(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function render() {
    if (!M) return;
    const th = theme, R = X.R, L = X.L, T = X.T;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const g0 = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * 0.7); g0.addColorStop(0, shade(th.bg, 1.6)); g0.addColorStop(1, th.bg);
    ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);
    const m = M; ctx.setTransform(DPR * m.a, DPR * m.b, DPR * m.c, DPR * m.d, DPR * m.e, DPR * m.f);
    // rails, felt, cushions, diamonds, pockets
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 0.12 * cam.k; ctx.shadowOffsetY = 0.03 * cam.k;
    const gr = ctx.createLinearGradient(0, -RW, 0, T + RW); gr.addColorStop(0, th.rail); gr.addColorStop(0.5, th.rail2); gr.addColorStop(1, th.rail);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.roundRect(-RW, -RW, L + RW * 2, T + RW * 2, 0.06); ctx.fill(); ctx.shadowColor = "transparent";
    const gf = ctx.createRadialGradient(L / 2, T / 2, 0.1, L / 2, T / 2, L * 0.62); gf.addColorStop(0, shade(th.felt, 1.12)); gf.addColorStop(1, th.felt2);
    ctx.fillStyle = gf; ctx.fillRect(-0.03, -0.03, L + 0.06, T + 0.06);
    ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 0.022;
    const seg = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    seg(0.11, -0.011, L / 2 - 0.065, -0.011); seg(L / 2 + 0.065, -0.011, L - 0.11, -0.011); seg(0.11, T + 0.011, L / 2 - 0.065, T + 0.011); seg(L / 2 + 0.065, T + 0.011, L - 0.11, T + 0.011);
    seg(-0.011, 0.11, -0.011, T - 0.11); seg(L + 0.011, 0.11, L + 0.011, T - 0.11);
    ctx.fillStyle = th.trim;
    for (let i = 1; i < 8; i++) if (i !== 4) { circ(L * i / 8, -RW / 2, 0.011, th.trim); circ(L * i / 8, T + RW / 2, 0.011, th.trim); }
    for (let i = 1; i < 4; i++) { circ(-RW / 2, T * i / 4, 0.011, th.trim); circ(L + RW / 2, T * i / 4, 0.011, th.trim); }
    for (const [px, py, pr] of X.POCKETS) { circ(px, py, pr + 0.014, th.trim); circ(px, py, pr + 0.004, "#0b0b0b"); const gp = ctx.createRadialGradient(px, py, 0, px, py, pr); gp.addColorStop(0, "#000"); gp.addColorStop(1, "#1a1a1a"); circ(px, py, pr, gp); }
    ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 0.004; seg(X.HEAD[0], 0, X.HEAD[0], T); circ(X.HEAD[0], X.HEAD[1], 0.008, "rgba(255,255,255,.25)"); circ(L * 0.75, T / 2, 0.008, "rgba(255,255,255,.25)");
    // balls sinking into pockets
    for (const s of sinking) { const u = s.t / 0.3; ball(S.state.balls[s.id], s.x + (s.px - s.x) * u, s.y + (s.py - s.y) * u, R * (1 - u * 0.6), 1 - u); }
    const B = S.state.balls;
    // aim guides and the cue
    const r = rules(), c = B[0];
    if (phase === "aim" && !S.done && c.on) guides(c, r);
    for (const b of B) if (b.on) shadowOf(b);
    for (const b of B) if (b.on) ball(b, b.x, b.y, R, 1);
    if (phase === "aim" && !S.done && c.on) cue(c);
    // the next ball (9-ball rule) gets a ring
    if (r.order && phase === "aim" && !S.done) { const lo = B.find(b => b.id === X.lowest(S.state)); if (lo) { ctx.strokeStyle = "rgba(255,255,255," + (0.5 + 0.3 * Math.sin(performance.now() / 200)) + ")"; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.arc(lo.x, lo.y, R * 1.45, 0, 7); ctx.stroke(); } }
    // screen space: confetti and messages
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    fx.forEach(p => { ctx.globalAlpha = Math.max(0, 1 - p.t / 1.6); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 6, 9); }); ctx.globalAlpha = 1;
    if (pop && pop.t < 1.6) {
      const a = pop.t > 1.2 ? 1 - (pop.t - 1.2) / 0.4 : 1, s = Math.min(1, pop.t / 0.15);
      let size = Math.min(W * 0.075, 34); ctx.font = `900 ${size}px ${FONT}`; const tw = ctx.measureText(pop.text).width; if (tw > W * 0.9) size *= W * 0.9 / tw;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * 0.22); ctx.scale(0.7 + 0.3 * s, 0.7 + 0.3 * s); ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
      ctx.lineWidth = size * 0.2; ctx.strokeStyle = "rgba(10,10,25,.85)"; ctx.strokeText(pop.text, 0, 0); ctx.fillStyle = pop.kind === "foul" ? "#ff6b7d" : "#ffd23f"; ctx.fillText(pop.text, 0, 0); ctx.restore();
    }
  }
  function shadowOf(b) { ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(b.x + X.R * 0.25, b.y + X.R * 0.3, X.R * 1.02, X.R * 0.9, 0, 0, 7); ctx.fill(); }
  // a ball with its number on a disc that rolls round as it moves
  function ball(b, x, y, R, alpha) {
    ctx.globalAlpha = alpha; const col = BALL[b.id];
    if (b.id === 9) { circ(x, y, R, "#fbfbf5"); ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x - R, y - R * 0.55, R * 2, R * 1.1); ctx.restore(); }
    else circ(x, y, R, col);
    if (b.id) {
      const v = Math.hypot(b.vx || 0, b.vy || 0); if (v > 0.01) { b.dx = b.vx / v; b.dy = b.vy / v; }
      const ph = b.roll || 0, off = Math.sin(ph) * R * 0.55, vis = Math.cos(ph);
      if (vis > -0.25) {
        const dx = (b.dx || 0) * off, dy = (b.dy || 0) * off, rr = R * 0.6 * (0.55 + 0.45 * Math.max(0, vis));
        circ(x + dx, y + dy, rr, "#fbfbf5");
        if (vis > 0.3) { ctx.save(); ctx.translate(x + dx, y + dy); if (upright) ctx.rotate(Math.PI / 2); ctx.fillStyle = "#1b1b1b"; ctx.font = `900 ${rr * 1.45}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(b.id, 0, rr * 0.08); ctx.restore(); }
      }
    }
    const gl = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.05, x, y, R * 1.05);
    gl.addColorStop(0, "rgba(255,255,255,.75)"); gl.addColorStop(0.25, "rgba(255,255,255,.12)"); gl.addColorStop(1, "rgba(0,0,0,.28)");
    circ(x, y, R, gl); ctx.globalAlpha = 1;
  }
  // first thing the cue ball would hit along the aim: { t, ball }
  function ray(x, y, dx, dy) {
    let best = { t: 1e9, ball: null }; const R = X.R;
    for (const b of S.state.balls) {
      if (!b.id || !b.on) continue;
      const fx = b.x - x, fy = b.y - y, pr = fx * dx + fy * dy; if (pr <= 0) continue;
      const pp = fx * fx + fy * fy - pr * pr, rr = 4 * R * R; if (pp > rr) continue;
      const t = pr - Math.sqrt(rr - pp); if (t < best.t) best = { t, ball: b };
    }
    const tw = Math.min(dx > 0 ? (X.L - R - x) / dx : dx < 0 ? (R - x) / dx : 1e9, dy > 0 ? (X.T - R - y) / dy : dy < 0 ? (R - y) / dy : 1e9);
    if (tw < best.t) best = { t: tw, ball: null };
    return best;
  }
  function guides(c, r) {
    const dx = Math.cos(S.aim), dy = Math.sin(S.aim), h = ray(c.x, c.y, dx, dy), gx = c.x + dx * h.t, gy = c.y + dy * h.t, R = X.R;
    ctx.strokeStyle = hintShot ? "rgba(255,225,80,.95)" : "rgba(255,255,255,.75)"; ctx.lineWidth = 0.005; ctx.setLineDash([0.025, 0.018]);
    ctx.beginPath(); ctx.moveTo(c.x + dx * R, c.y + dy * R); ctx.lineTo(gx, gy); ctx.stroke(); ctx.setLineDash([]);
    if (!h.ball) return;
    if (r.guide !== "line") { ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 0.004; ctx.beginPath(); ctx.arc(gx, gy, R, 0, 7); ctx.stroke(); }
    if (r.guide === "full") {
      const nx = h.ball.x - gx, ny = h.ball.y - gy, n = Math.hypot(nx, ny), ux = nx / n, uy = ny / n, cos = dx * ux + dy * uy;
      ctx.lineWidth = 0.006; ctx.strokeStyle = "rgba(255,255,255,.85)";
      ctx.beginPath(); ctx.moveTo(h.ball.x, h.ball.y); ctx.lineTo(h.ball.x + ux * (0.12 + 0.35 * cos), h.ball.y + uy * (0.12 + 0.35 * cos)); ctx.stroke();
      const tx = dx - cos * ux, ty = dy - cos * uy, tl = Math.hypot(tx, ty);
      if (tl > 0.05) { ctx.strokeStyle = "rgba(160,220,255,.6)"; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + tx / tl * 0.25 * tl, gy + ty / tl * 0.25 * tl); ctx.stroke(); }
    }
  }
  function cue(c) {
    const dx = Math.cos(S.aim), dy = Math.sin(S.aim), back = 0.035 + power * 0.28, len = 1.35;
    const sx = c.x - dx * (X.R + back), sy = c.y - dy * (X.R + back), ex = sx - dx * len, ey = sy - dy * len;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 0.022; ctx.beginPath(); ctx.moveTo(sx + 0.012, sy + 0.016); ctx.lineTo(ex + 0.012, ey + 0.016); ctx.stroke();
    const g = ctx.createLinearGradient(sx, sy, ex, ey); g.addColorStop(0, "#f3efe6"); g.addColorStop(0.02, "#f3efe6"); g.addColorStop(0.021, "#2b6fe0"); g.addColorStop(0.04, "#e9c98f"); g.addColorStop(0.62, "#c98f4e"); g.addColorStop(0.63, "#1d1d1d"); g.addColorStop(1, "#3a2414");
    ctx.strokeStyle = g; ctx.lineWidth = 0.016; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - dx * len * 0.5, sy - dy * len * 0.5); ctx.stroke();
    ctx.lineWidth = 0.024; ctx.beginPath(); ctx.moveTo(sx - dx * len * 0.5, sy - dy * len * 0.5); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.lineWidth = 0.014; ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - dx * 0.4, sy - dy * 0.4); ctx.stroke();
  }
  function burst() { const cols = ["#ffd23f", "#ff5468", "#4fe08f", "#3d8bff", "#ffffff"]; for (let i = 0; i < 80; i++) fx.push({ x: W / 2 + (Math.random() - 0.5) * W * 0.5, y: H * 0.35, vx: (Math.random() - 0.5) * 600, vy: -250 - Math.random() * 450, c: cols[i % 5], t: Math.random() * 0.2 }); }

  return {
    on, start, resume, snapshot, shoot, undo, addUndos, hint, addHints, addShots, nudge, setPower, resize,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; charging = false; },
    // testing: run the physics forward by sec seconds, then draw
    advance(sec) { for (let t = 0; t < sec && phase === "roll"; t += 1 / 60) tick(1 / 60); render(); return phase; },
    settle() { let n = 0; while (phase === "roll" && n++ < 3000) tick(1 / 60); render(); return phase; },
    get state() { return S; }, get phase() { return phase; }, get power() { return power; }, get paused() { return paused; }, get upright() { return upright; }, get hintShot() { return hintShot; }
  };
})();
