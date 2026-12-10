/* SUPER OVER CRICKET — the ground on a canvas: a close camera behind the batter while the ball is bowled, which
   pulls back to show the whole ground when the ball is hit. Players, stumps, the ball and the crowd are all drawn
   in code. Each ball runs through: wait → run-up → ball in the air (tap to swing) → the shot plays out → result.
   js/cricket.js decides what a swing does; this file draws it and keeps the score. */
window.Game = (() => {
  const C = window.GAME_CONFIG, X = window.Cricket;
  const cv = document.getElementById("ground"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const on = {};
  let S = null, P = null, theme = C.themes[0], paused = false;
  let W = 360, H = 600, DPR = 1;
  let cam = { e: 0, f: 600, kg: 2, C: [0, -10, 4], F: [1, 0], U: [0, 1], cy: 300 }, camT = 0, camGoal = 0; // camGoal 0 = batting view, 1 = whole ground
  let fx = [], pop = null, crowd = [];

  /* ---------- a chase ---------- */
  function load(sp) { return sp.mode === "daily" ? X.daily(sp.key) : sp.mode === "journey" ? X.journey(sp.n) : X.chase(sp.size, sp.seed); }
  function start(sp) { P = load(sp); S = { spec: sp, runs: 0, wkts: 0, ball: 0, extra: 0, log: [], slowLeft: C.slowmo, slowUsed: 0, freeHit: false, freeUsed: false, loft: false, time: 0, done: false }; fresh(); }
  function resume(saved) { P = load(saved.spec); S = Object.assign({ log: [], extra: 0 }, saved, { done: false }); fresh(); }
  function snapshot() { return { spec: S.spec, runs: S.runs, wkts: S.wkts, ball: S.ball, extra: S.extra, log: S.log.slice(), slowLeft: S.slowLeft, slowUsed: S.slowUsed, freeHit: S.freeHit, freeUsed: S.freeUsed, loft: S.loft, time: S.time }; }
  const rules = () => C.sizes[P.size];
  const ballsTotal = () => P.balls + S.extra;
  function fresh() {
    const R = X.rng(P.seed * 3 + 11); S.field = X.field(P.plan, R);
    crowd = Array.from({ length: 700 }, () => [Math.random(), Math.random(), Math.floor(Math.random() * 5)]);
    paused = false; fx = []; pop = null; camT = 0; camGoal = 0; resize(); nextBall(0.9); changed();
  }
  function changed() {
    on.change && on.change({ runs: S.runs, wkts: S.wkts, target: P.target, ball: S.ball, balls: ballsTotal(), wickets: P.wickets, need: Math.max(0, P.target - S.runs),
      log: S.log, slowLeft: S.slowLeft, loft: S.loft, slowNext: !!(B && B.slow), style: P.style, freeHit: S.freeHit });
  }

  /* ---------- one ball ---------- */
  let B = null;     // the ball in play: { phase, t, d, res, swingAt, slow, ... }
  function nextBall(wait) {
    // the same balls for every player in a Daily: each delivery comes from the chase's seed and the ball number
    const R = X.rng(P.seed * 97 + S.ball * 7919 + 13);
    const d = X.bowl(rules(), P.style, R);
    B = { phase: "wait", t: 0, wait, d, res: null, swingAt: null, swingAnim: -1, slow: B && B.slowQueued ? true : false, hitT: 0 };
    changed();
  }
  const speedScale = () => (B && B.slow ? 0.55 : 1);
  function swing() {
    if (!S || S.done || paused || !B) return;
    if (B.phase === "wait") { B.t = Math.max(B.t, B.wait - 0.15); return; }        // a tap while waiting just hurries the bowler
    if (B.phase !== "flight" || B.swingAt !== null || B.t < 0.12) return;
    B.swingAt = B.t; B.swingAnim = 0; Sound.play("swing");
    const dt = B.t - B.d.t2;
    B.res = X.play(B.d, dt, S.loft, rules(), S.field, Math.random);
    if (B.res.miss && Math.abs(dt) > rules().edge) B.res.text = dt < 0 ? "Too early!" : "Too late!";
  }
  function toggleLoft() { if (!S || S.done) return; S.loft = !S.loft; Sound.play("tap"); changed(); }
  function useSlow() {
    if (!S || S.done || !B) return { busy: true };
    if (B.slow || B.slowQueued) return { already: true };
    if (S.slowLeft <= 0) return { empty: true };
    S.slowLeft--; S.slowUsed++;
    if (B.phase === "wait") B.slow = true; else B.slowQueued = true;
    Sound.play("hint"); changed(); return { ok: true };
  }
  function addSlow(n) { if (S) { S.slowLeft += n; changed(); } }

  function finishBall() {
    const r = B.res; let label = "•";
    if (r.out && S.freeHit) { r.out = false; r.text = "NOT OUT · FREE HIT"; r.runs = 0; }
    if (r.out) { S.wkts++; label = "W"; Sound.play("out"); }
    else { S.runs += r.runs; label = r.runs ? String(r.runs) : "•"; }
    S.log.push(label); S.ball++;
    if (r.six) { Sound.play("six"); burst(); } else if (r.four) Sound.play("four"); else if (!r.out && r.runs) Sound.play("runs"); else if (!r.out) Sound.play("dot");
    pop = { text: r.text, t: 0, kind: r.out ? "out" : r.six ? "six" : r.four ? "four" : r.runs ? "runs" : "dot" };
    if (S.freeHit) S.freeHit = false;
    changed();
    const won = S.runs >= P.target, over = S.ball >= ballsTotal() || S.wkts >= P.wickets;
    if (won || over) { S.done = true; S.won = won; changed(); setTimeout(() => { if (won) { Sound.play("win"); on.win && on.win(result()); } else { Sound.play("lose"); on.lose && on.lose(result()); } }, 1500); B.phase = "end"; return; }
    B.phase = "result"; B.t = 0;
  }
  function result() { return { spec: S.spec, runs: S.runs, wkts: S.wkts, target: P.target, balls: S.ball, ballsLeft: ballsTotal() - S.ball, log: S.log.slice(), time: Math.round(S.time), slow: S.slowUsed, free: S.freeUsed, win: !!S.won }; }
  // after losing: one extra ball that can't get you out (for an ad)
  function freeHit() { if (!S || S.freeUsed) return false; S.freeUsed = true; S.freeHit = true; S.extra = S.ball + 1 - P.balls; /* exactly one more ball */ if (S.wkts >= P.wickets) S.wkts = P.wickets - 1; S.done = false; S.won = false; nextBall(0.8); changed(); return true; }

  /* ---------- the clock ---------- */
  function step(dt) {
    if (!B) return;
    const r = rules();
    if (B.swingAnim >= 0) B.swingAnim += dt;
    if (B.phase === "wait") { B.t += dt; if (B.t >= B.wait) { B.phase = "runup"; B.t = 0; } return; }
    if (B.phase === "runup") { B.t += dt; if (B.t >= 0.95) { B.phase = "flight"; B.t = 0; B.bounced = false; Sound.play("release"); } return; }
    if (B.phase === "flight") {
      B.t += dt * speedScale();
      if (!B.bounced && B.t >= B.d.t1) { B.bounced = true; Sound.play("bounce"); }
      // nobody swung: what happens to a ball left alone
      if (B.swingAt === null && B.t > B.d.t2 + r.edge) B.res = X.play(B.d, null, false, r, S.field, Math.random);
      if (B.res && B.t >= B.d.t2) {
        if (!B.res.miss || (B.res.out && B.res.how !== "Bowled")) { B.phase = "hit"; B.t = 0; Sound.play(B.res.edge ? "edge" : B.res.perfect ? "crack" : "bat"); if (B.res.path.length > 1 && !B.res.edge) camGoal = 1; return; }
        if (B.res.out) { B.phase = "bowled"; B.t = 0; Sound.play("stumps"); return; }
        if (B.t > B.d.t2 * 1.22) finishBall();
      }
      return;
    }
    if (B.phase === "hit") {
      B.t += dt;
      const end = B.res.path.length ? B.res.path[B.res.path.length - 1].t : 0;
      if (B.t >= end + 0.35) finishBall();
      return;
    }
    if (B.phase === "bowled") { B.t += dt; if (B.t > 0.9) finishBall(); return; }
    if (B.phase === "result") { B.t += dt; if (B.t > 1.25) { camGoal = 0; if (B.t > 1.6) nextBall(0.35); } }
  }
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!S) return;
    const live = !paused && document.body.dataset.at === "play" && document.getElementById("wrap").hidden;
    if (live) { if (!S.done) S.time += dt; step(dt); }
    camT += (camGoal - camT) * (1 - Math.pow(0.02, dt));
    if (pop) pop.t += dt;
    fx.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; }); fx = fx.filter(p => p.t < 1.6);
    try { render(); } catch (e) { console.error(e); }
  }
  requestAnimationFrame(frame);

  /* ---------- input ---------- */
  cv.addEventListener("pointerdown", e => { Sound.unlock(); e.preventDefault(); swing(); });
  addEventListener("keydown", e => {
    if (!S || document.body.dataset.at !== "play" || !document.getElementById("wrap").hidden) return;
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); swing(); }
    if (e.key === "l" || e.key === "L") toggleLoft();
  });

  /* ---------- camera ---------- */
  // one 3D camera that flies between two spots (e: 0 = low behind the batter, 1 = high over the ground):
  // it sits at C, looks at T, and f is its zoom. Shapes on the ground are clipped at the camera's near plane.
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(260, b.width); H = Math.max(300, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    if (S && B) try { render(); } catch (e) {}
  }
  addEventListener("resize", () => { if (S) resize(); });
  const NEAR = 0.6;
  function camera() {
    const e = cam.e = camT * camT * (3 - 2 * camT);
    const R = X.RB + 8, el = 0.86, kg = Math.min(W * 0.96 / (2 * R), H * 0.92 / (2 * R * el + 14));
    const C0 = [0, -10, 4.2], T0 = [0, 12, 0], f0 = Math.min(H * 1.25, W * 2.3);
    const C1 = [0, X.CY - 68, 118], T1 = [0, X.CY - 2, 0], f1 = kg * Math.hypot(68, 118);
    const L = (a, b) => a + (b - a) * e;
    cam.C = [0, L(C0[1], C1[1]), L(C0[2], C1[2])]; const T = [0, L(T0[1], T1[1]), 0];
    const fy = T[1] - cam.C[1], fz = T[2] - cam.C[2], n = Math.hypot(fy, fz);
    cam.F = [fy / n, fz / n]; cam.U = [-fz / n, fy / n];
    cam.f = f0 * Math.pow(f1 / f0, e); cam.kg = kg; cam.cy = H * 0.5;
  }
  // world → camera space: [right, depth, up]
  function toCam(x, y, z) { const vy = y - cam.C[1], vz = z - cam.C[2]; return [x - cam.C[0], vy * cam.F[0] + vz * cam.F[1], vy * cam.U[0] + vz * cam.U[1]]; }
  function scr(c) { const d = Math.max(NEAR, c[1]), k = cam.f / d; return { X: W / 2 + c[0] * k, Y: cam.cy - c[2] * k, s: k, d: c[1] }; }
  function proj(x, y, z = 0) { const p = scr(toCam(x, y, z)); p.q = Math.abs(scr(toCam(x, y + 0.5, z)).Y - scr(toCam(x, y - 0.5, z)).Y) / p.s; return p; }
  const near = y => cam.e < 0.5 && y - cam.C[1] < 8;            // right in front of (or behind) the low camera
  // a flat shape on the ground (points [x, y, z]) clipped at the near plane, as a path
  function shape(pts) {
    const c = pts.map(([x, y, z]) => toCam(x, y, z || 0)), out = [];
    for (let i = 0; i < c.length; i++) {
      const a = c[i], b = c[(i + 1) % c.length], ia = a[1] >= NEAR, ib = b[1] >= NEAR;
      if (ia) out.push(a);
      if (ia !== ib) { const u = (NEAR - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * u, NEAR, a[2] + (b[2] - a[2]) * u]); }
    }
    ctx.beginPath(); out.forEach((q, i) => { const p = scr(q); i ? ctx.lineTo(p.X, p.Y) : ctx.moveTo(p.X, p.Y); }); if (out.length) ctx.closePath();
    return out.length > 2;
  }
  const circlePts = (r, n = 96) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [X.CX + Math.sin(a) * r, X.CY + Math.cos(a) * r, 0]; });

  /* ---------- drawing ---------- */
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * f))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; }
  function ell(x, y, rx, ry, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 7); ctx.fill(); }
  // a circle on the ground around the middle of the pitch, as an open path (pen lifted behind the camera)
  function ring(r, n = 120) {
    ctx.beginPath(); let pen = false;
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2, c = toCam(X.CX + Math.sin(a) * r, X.CY + Math.cos(a) * r, 0);
      if (c[1] < NEAR + 0.5) { pen = false; continue; }
      const p = scr(c); pen ? ctx.lineTo(p.X, p.Y) : ctx.moveTo(p.X, p.Y); pen = true;
    }
  }
  function poly(pts, col) { if (shape(pts)) { ctx.fillStyle = col; ctx.fill(); } }
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); camera();
    const th = theme;
    // sky, stands with a crowd, then the grass
    ctx.fillStyle = th.stand; ctx.fillRect(0, 0, W, H);
    const top = scr(toCam(0, X.CY + X.RB + 24, 12)).Y;
    if (top > 0 && cam.e < 0.99) { ctx.globalAlpha = 1 - cam.e; const g = ctx.createLinearGradient(0, 0, 0, top); g.addColorStop(0, th.sky); g.addColorStop(1, shade(th.sky, th.dark ? 1.6 : 1.12)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, top); ctx.globalAlpha = 1; }
    if (th.dark && top > 20 && cam.e < 0.5) for (const xx of [0.12, 0.88]) { const lx = W * xx, ly = top * 0.35; ctx.fillStyle = "rgba(255,250,220,.9)"; ctx.fillRect(lx - 14, ly - 6, 28, 12); const gl = ctx.createRadialGradient(lx, ly, 2, lx, ly, 70); gl.addColorStop(0, "rgba(255,250,220,.35)"); gl.addColorStop(1, "rgba(255,250,220,0)"); ctx.fillStyle = gl; ctx.fillRect(lx - 70, ly - 70, 140, 140); }
    const cols = ["#ffd166", "#ef476f", "#06d6a0", "#118ab2", "#ffffff"];
    for (const [u, v, c] of crowd) {
      const a = u * Math.PI * 2, r = X.RB + 8 + v * 14, y = X.CY + Math.cos(a) * r, cc = toCam(X.CX + Math.sin(a) * r, y, v * 9); if (cc[1] < 2) continue;
      const p = scr(cc); ctx.fillStyle = cols[c]; ctx.globalAlpha = 0.7; const sz = Math.max(3.2, p.s * 0.6); ctx.fillRect(p.X, p.Y, sz, sz);
    } ctx.globalAlpha = 1;
    if (shape(circlePts(X.RB + 5))) { ctx.fillStyle = shade(th.grass, 0.78); ctx.fill(); }
    ctx.save(); shape(circlePts(X.RB + 1.5)); ctx.clip();
    ctx.fillStyle = th.grass; ctx.fillRect(0, 0, W, H);
    for (let y = -90; y < 100; y += 8) poly([[-90, y], [90, y], [90, y + 4], [-90, y + 4]], th.grass2);
    ctx.restore();
    // the rope, the inner circle, the pitch and creases
    ctx.lineCap = "round"; ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = Math.max(2, cam.kg * 0.6); ring(X.RB); ctx.stroke();
    ctx.setLineDash([5, 7]); ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 1.5; ring(27); ctx.stroke(); ctx.setLineDash([]);
    poly([[-1.6, -1.6], [1.6, -1.6], [1.6, 21.6], [-1.6, 21.6]], "#d8be86");
    poly([[-1.2, -0.6], [1.2, -0.6], [1.2, 2.2], [-1.2, 2.2]], "rgba(150,110,60,.18)");
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    const line = (x1, y1, x2, y2) => { const a = proj(x1, y1), b = proj(x2, y2); ctx.lineWidth = Math.max(1, (a.s + b.s) / 2 * 0.05); ctx.beginPath(); ctx.moveTo(a.X, a.Y); ctx.lineTo(b.X, b.Y); ctx.stroke(); };
    for (const y of [1.22, 18.78]) line(-1.6, y, 1.6, y);
    for (const y of [0, 20]) line(-1.3, y, 1.3, y);
    for (const sx of [-1.3, 1.3]) { line(sx, -0.8, sx, 1.22); line(sx, 18.78, sx, 20.8); }
    // where the ball will bounce (easier sizes)
    const r = rules();
    if (B && B.d && (B.phase === "runup" || B.phase === "flight") && r.guide !== "none" && !(r.guide === "bounce" && (B.phase === "runup" || B.t > B.d.t1 * 0.8))) {
      const p = proj(B.d.xb, B.d.yb); ctx.strokeStyle = "rgba(255,225,60,.95)"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(p.X, p.Y, p.s * 0.4, p.s * 0.4 * p.q, 0, 0, 7); ctx.stroke();
    }
    // everyone and everything, far to near
    const items = [];
    const bowlerY = !B ? 27 : B.phase === "wait" ? 29 : B.phase === "runup" ? 29 - B.t / 0.95 * 8 : 21;
    items.push({ y: bowlerY, draw: () => person(0.5, bowlerY, th.bowl, { bowl: B && B.phase === "runup" ? Math.max(0, B.t / 0.95 - 0.6) / 0.4 : B && B.phase !== "wait" ? 1 : 0, run: B && B.phase === "runup" ? B.t * 16 : 0 }) });
    items.push({ y: 22.4, draw: () => person(-1.4, 22.4, "#222", { umpire: true }) });
    items.push({ y: 20.2, draw: () => person(-1.25, 20.2, th.bat, { pads: true, bat: true, swing: -1 }) });
    items.push({ y: 20, draw: () => stumps(20, -1) });
    items.push({ y: 0, draw: () => stumps(0, B && B.phase === "bowled" ? B.t : -1) });
    items.push({ y: 0.35, draw: () => person(-0.6, 0.35, th.bat, { pads: true, bat: true, swing: B ? B.swingAnim : -1, helmet: true }) });
    if (!near(-3.6)) items.push({ y: -3.6, draw: () => person(0.25, -3.6, th.bowl, { keeper: true, helmet: true }) });
    S.field.forEach((f, i) => {
      let x = f.x, y = f.y, run = 0;
      if (B && (B.phase === "hit" || B.phase === "result") && B.res && B.res.chase && B.res.chase.i === i) { const tt = B.phase === "hit" ? B.t : 99, u = Math.min(1, tt / Math.max(0.3, B.res.chase.t)); x += (B.res.chase.to.x - f.x) * u; y += (B.res.chase.to.y - f.y) * u; run = u < 1 ? tt * 16 : 0; }
      if (near(y)) return;
      items.push({ y, draw: () => person(x, y, th.bowl, { run, small: true }) });
    });
    const ball = ballPos(); if (ball && !near(ball.y)) items.push({ y: ball.y - 0.01, draw: () => drawBall(ball) });
    items.sort((a, b) => b.y - a.y).forEach(o => o.draw());
    // timing ring on the easiest size: it closes on the bat as the ball arrives
    if (B && B.phase === "flight" && r.guide === "full" && B.swingAt === null && B.t < B.d.t2 + r.good) {
      const u = Math.min(1, B.t / B.d.t2), p = proj(0.15, 0.4, 0.55), rr = p.s * (0.28 + 1.6 * (1 - u));
      const ok = Math.abs(B.t - B.d.t2) <= r.perfect;
      ctx.strokeStyle = ok ? "rgba(80,255,140,.95)" : "rgba(255,255,255,.75)"; ctx.lineWidth = ok ? 5 : 3; ctx.beginPath(); ctx.arc(p.X, p.Y, rr, 0, 7); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.X, p.Y, p.s * 0.28, 0, 7); ctx.stroke();
    }
    // confetti and the big result word
    fx.forEach(p => { ctx.globalAlpha = Math.max(0, 1 - p.t / 1.6); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 6, 9); }); ctx.globalAlpha = 1;
    if (pop && pop.t < 1.5) {
      const s = Math.min(1, pop.t / 0.18), a = pop.t > 1.2 ? 1 - (pop.t - 1.2) / 0.3 : 1;
      const col = { out: "#ff5468", six: "#ffc83d", four: "#4fe08f", runs: "#ffffff", dot: "#dfe6ff" }[pop.kind];
      const big = pop.kind === "six" || pop.kind === "four" || pop.kind === "out";
      let size = Math.min(W * 0.14, 64) * (big ? 1 : 0.7);
      ctx.font = `900 ${size}px ${FONT}`; const tw = ctx.measureText(pop.text).width; if (tw > W * 0.9) size *= W * 0.9 / tw;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * 0.3); ctx.scale(0.6 + 0.4 * s + (pop.kind === "six" ? Math.sin(pop.t * 10) * 0.03 : 0), 0.6 + 0.4 * s);
      ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
      ctx.lineWidth = size * 0.16; ctx.strokeStyle = "rgba(20,20,40,.85)"; ctx.strokeText(pop.text, 0, 0); ctx.fillStyle = col; ctx.fillText(pop.text, 0, 0); ctx.restore();
    }
    // slow motion tint, and the delivery's name
    if (B && B.slow && (B.phase === "runup" || B.phase === "flight")) { ctx.fillStyle = "rgba(120,170,255,.12)"; ctx.fillRect(0, 0, W, H); label("SLOW-MO", "#9fd0ff"); }
    else if (B && B.phase === "flight" && B.t > B.d.t1 && cam.e < 0.1 && r.guide !== "none") label(B.d.label, "#fff");
    if (S.freeHit && B && B.phase !== "result" && !S.done) label("FREE HIT", "#ffc83d", 1);
  }
  function label(t, col, row = 0) { ctx.font = `900 ${Math.max(12, Math.min(18, W * 0.04))}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillStyle = "rgba(0,0,0,.4)"; const w = ctx.measureText(t).width + 18; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 8 + row * 30, w, 25, 12); ctx.fill(); ctx.fillStyle = col; ctx.fillText(t, W / 2, 12 + row * 30); }
  function ballPos() {
    if (!B || !B.d) return null;
    if (B.phase === "runup") return B.t > 0.75 ? { x: 0.75, y: 21.2 - (B.t - 0.75) * 2, z: 1.6 + (B.t - 0.75) * 2, held: true } : null;
    if (B.phase === "flight") return X.at(B.d, B.t);
    if (B.phase === "bowled") return X.at(B.d, B.d.t2 + Math.min(B.t, 0.15) * 0.3);
    if ((B.phase === "hit" || B.phase === "result") && B.res && B.res.path.length) {
      const p = B.res.path, t = B.phase === "hit" ? B.t : 1e9; let i = 0; while (i < p.length - 1 && p[i + 1].t < t) i++;
      const a = p[i], b = p[Math.min(i + 1, p.length - 1)], u = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 1;
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u };
    }
    return null;
  }
  function drawBall(p) {
    const g = proj(p.x, p.y, 0), q = proj(p.x, p.y, p.z), rad = Math.max(3.6, q.s * 0.11);
    if (rad < 6) { ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.arc(q.X, q.Y, rad + 1.6, 0, 7); ctx.fill(); }
    if (!p.held) ell(g.X, g.Y, rad * 1.1, rad * 1.1 * g.q, "rgba(0,0,0,.3)");
    ell(q.X, q.Y, rad, rad, "#d7263d"); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = Math.max(0.8, rad * 0.22); ctx.beginPath(); ctx.arc(q.X, q.Y, rad * 0.6, -0.7, 0.7); ctx.stroke();
  }
  function stumps(y, flying) {
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.11, b = proj(x, y, 0), t = proj(x, y, 0.71), lw = Math.max(1.5, b.s * 0.045);
      ctx.strokeStyle = "#f3e2b8"; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(b.X, b.Y);
      if (flying >= 0) { const a = (i * 0.6 + (i === 0 ? 0.35 : 0)) * Math.min(1, flying * 4), h = b.Y - t.Y; ctx.lineTo(b.X + Math.sin(a) * h, b.Y - Math.cos(a) * h); }
      else ctx.lineTo(t.X, t.Y);
      ctx.stroke();
    }
    const t = proj(0, y, 0.72);
    if (flying >= 0) { for (const sd of [-1, 1]) { const f = flying, p = proj(sd * (0.08 + f * 1.4), y - f * 1.5, 0.72 + f * 2.2 - f * f * 3); ell(p.X, p.Y, p.s * 0.07, p.s * 0.03, "#f3e2b8"); } }
    else { const a = proj(-0.13, y, 0.72), b = proj(0.13, y, 0.72); ctx.lineWidth = Math.max(1.2, t.s * 0.035); ctx.beginPath(); ctx.moveTo(a.X, a.Y); ctx.lineTo(b.X, b.Y); ctx.stroke(); }
  }
  // a player standing at (x, y): legs, body, head; batters carry a bat and swing it
  function person(x, y, shirt, o) {
    const p = proj(x, y), h = Math.max(o.small ? 10 : 12, p.Y - scr(toCam(x, y, 1.8)).Y), px = p.X, py = p.Y;
    ell(px, py, h * 0.22, h * 0.22 * Math.max(0.25, Math.min(1, p.q)), "rgba(0,0,0,.25)");
    const legs = o.pads ? "#f5f5f5" : o.umpire ? "#333" : shade(shirt, 0.55), step = o.run ? Math.sin(o.run) * h * 0.08 : 0;
    ctx.lineCap = "round"; ctx.strokeStyle = legs; ctx.lineWidth = h * 0.12;
    ctx.beginPath(); ctx.moveTo(px - h * 0.07, py - h * 0.45); ctx.lineTo(px - h * 0.08 + step, py); ctx.moveTo(px + h * 0.07, py - h * 0.45); ctx.lineTo(px + h * 0.08 - step, py); ctx.stroke();
    const body = o.umpire ? "#ffffff" : shirt;
    ctx.fillStyle = body; ctx.beginPath(); ctx.roundRect(px - h * 0.17, py - h * 0.8, h * 0.34, h * 0.4, h * 0.08); ctx.fill();
    ctx.strokeStyle = body; ctx.lineWidth = h * 0.09;
    if (o.bowl) { const a = -Math.PI / 2 - 0.3 + Math.min(1, o.bowl) * Math.PI * 1.4; ctx.beginPath(); ctx.moveTo(px + h * 0.12, py - h * 0.74); ctx.lineTo(px + h * 0.12 + Math.cos(a) * h * 0.32, py - h * 0.74 + Math.sin(a) * h * 0.32); ctx.stroke(); }
    else if (o.keeper) { ctx.beginPath(); ctx.moveTo(px - h * 0.15, py - h * 0.7); ctx.lineTo(px - h * 0.26, py - h * 0.5); ctx.moveTo(px + h * 0.15, py - h * 0.7); ctx.lineTo(px + h * 0.26, py - h * 0.5); ctx.stroke(); ell(px - h * 0.27, py - h * 0.48, h * 0.07, h * 0.07, "#fff"); ell(px + h * 0.27, py - h * 0.48, h * 0.07, h * 0.07, "#fff"); }
    ell(px, py - h * 0.9, h * 0.12, h * 0.12, "#e8b48a");
    if (o.helmet) { ctx.fillStyle = shade(shirt, 0.6); ctx.beginPath(); ctx.arc(px, py - h * 0.9, h * 0.135, Math.PI, 0); ctx.fill(); ctx.fillRect(px - h * 0.15, py - h * 0.91, h * 0.3, h * 0.03); }
    else if (o.umpire) { ctx.fillStyle = "#fff"; ctx.fillRect(px - h * 0.14, py - h * 1.02, h * 0.28, h * 0.06); }
    if (o.bat) {
      // the swing: bat held up behind, down through the ball, then a follow-through over the shoulder
      let ang = -0.55;
      if (o.swing >= 0) { const t = o.swing; ang = t < 0.12 ? -0.55 - t / 0.12 * 0.6 : t < 0.3 ? -1.15 + (t - 0.12) / 0.18 * 3.6 : t < 0.7 ? 2.45 : 2.45 - Math.min(1, (t - 0.7) / 0.4) * 3; }
      const hx = px + h * 0.16, hy = py - h * 0.6;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
      ctx.fillStyle = "#333"; ctx.fillRect(-h * 0.025, -h * 0.02, h * 0.05, h * 0.16);
      ctx.fillStyle = "#e9c46a"; ctx.beginPath(); ctx.roundRect(-h * 0.055, h * 0.13, h * 0.11, h * 0.46, h * 0.03); ctx.fill(); ctx.restore();
    }
  }
  function burst() { const cols = ["#ffc83d", "#ff5468", "#4fe08f", "#3d8bff", "#ffffff"]; for (let i = 0; i < 70; i++) fx.push({ x: W / 2 + (Math.random() - 0.5) * W * 0.6, y: H * 0.3, vx: (Math.random() - 0.5) * 500, vy: -200 - Math.random() * 450, c: cols[i % 5], t: Math.random() * 0.2 }); }

  return {
    on, start, resume, snapshot, swing, toggleLoft, useSlow, addSlow, freeHit, resize,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; },
    // testing: run the game forward by sec seconds (paused or not), then draw
    advance(sec) { for (let t = 0; t < sec; t += 1 / 60) { if (!S.done) S.time += 1 / 60; step(1 / 60); camT += (camGoal - camT) * (1 - Math.pow(0.02, 1 / 60)); if (pop) pop.t += 1 / 60; } render(); return B && B.phase; },
    ping() { if (S) changed(); },
    get state() { return S; }, get match() { return P; }, get ball() { return B; }, get paused() { return paused; }, get cam() { return cam; }
  };
})();
