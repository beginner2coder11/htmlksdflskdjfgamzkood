/* SHAPE SORTER — the board. The top half holds the targets (a wooden board with shape holes, coloured baskets,
   baskets marked with a shape, or big and small boxes); the bottom half holds the pieces, friendly shapes with
   faces. Pick a piece up and the voice names it; drop it on the right target and it snaps in with a cheer; drop
   it on a wrong one and it slides back with a gentle hint. Nothing can be failed. After a quiet spell, or two
   misses with one piece, the right target glows. A play is a few rounds; fewer misses give more stars. */
window.Game = (() => {
  const C = window.GAME_CONFIG, X = window.Sorter;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const on = {};
  let S = null, R = null, theme = C.themes[0], paused = false, W = 360, H = 520, DPR = 1, fx = [], drag = null, T = 0, idle = 0, deco = [], lay = null, nextT = 0;
  let c = ctx;   // the context drawing goes to (the shop thumbnails swap it)
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  const INK = "#2a2440";
  const PH = window.Phrases;

  /* ---------- a play ---------- */
  function start(sp) {
    const LV = X.level(sp); R = X.rng(X.seedOf(sp));
    S = { spec: sp, LV, ri: 0, rounds: LV.rounds.length, mistakes: 0, placed: 0, time: 0, done: false, rd: null, byType: {} };
    paused = false; fx = []; drag = null; nextT = 0;
    resize(); newRound();
  }
  function newRound() {
    const L = S.LV.rounds[S.ri], rd = X.round(L, R);
    rd.L = L; rd.left = rd.pieces.length; rd.over = false;
    rd.pieces.forEach((p, i) => Object.assign(p, { state: "home", miss: 0, wig: 0, jx: R() - 0.5, jy: R() - 0.5, appear: i * 0.07, sc: 0, blink: 1 + R() * 4, look: 0 }));
    rd.targets.forEach(t => Object.assign(t, { got: [], pulse: 0, shake: 0 }));
    S.rd = rd; idle = 0; T = 0;
    const bt = S.byType[rd.type] = S.byType[rd.type] || { rounds: 0, sorted: 0, oops: 0 }; bt.rounds++;
    layout(); rd.pieces.forEach(p => { p.x = p.hx; p.y = p.hy; });
    Sound.play("pop");
    setTimeout(() => S && S.rd === rd && !paused && Sound.say([PH.intro(rd.type, rd.targets.length)]), 350);
    changed();
  }
  function changed() { on.change && on.change({ round: S.ri + 1, rounds: S.rounds, left: S.rd ? S.rd.left : 0 }); }

  /* ---------- layout ---------- */
  function layout() {
    const rd = S && S.rd; if (!rd) return;
    const n = rd.pieces.length, k = rd.targets.length, wide = W > H * 1.1;
    const topY = H * 0.03, topMax = H * (wide ? 0.5 : 0.45);
    // targets first: they take what they need of the top half
    const T2 = []; let used;
    if (rd.type === "holes") {
      const tc = k <= 3 ? k : Math.ceil(k / 2), tr = Math.ceil(k / tc);
      const cell = Math.min(W * 0.94 / tc, topMax / tr * (wide ? 1.3 : 1.1)), bw = cell * tc, bh = Math.min(topMax, cell * tr * 0.95);
      const bx = (W - bw) / 2, hw = bw / tc, hh = bh / tr;
      rd.targets.forEach((t, i) => { const cx = i % tc, cy = Math.floor(i / tc), inRow = cy === tr - 1 ? k - cy * tc : tc, off = (tc - inRow) * hw / 2;
        T2.push({ x: bx + off + hw * (cx + 0.5), y: topY + hh * (cy + 0.5), w: hw * 0.9, h: hh * 0.9 }); });
      rd.board = { x: bx, y: topY, w: bw, h: bh, hr: Math.min(hw, hh) * 0.34 };
      used = bh;
    } else {
      const big = rd.type === "size" ? rd.targets.map(t => X.SIZES[t.size]) : rd.targets.map(() => 1);
      const sum = big.reduce((a, b) => a + b, 0), gap = W * 0.025, avail = W * 0.96 - gap * (k - 1);
      let x = (W - avail - gap * (k - 1)) / 2;
      const unit = Math.min(avail / sum, topMax * 1.2), hb = Math.min(topMax * 0.8, unit * 1.2);
      rd.targets.forEach((t, i) => { const w = unit * big[i], h = hb * (rd.type === "size" ? 0.35 + 0.65 * big[i] : 1);
        T2.push({ x: x + w / 2, y: topY + hb * 0.22 + hb - h / 2, w, h }); x += w + gap; });
      rd.board = null; used = hb * 1.22;
    }
    rd.targets.forEach((t, i) => Object.assign(t, T2[i]));
    // pieces: a loose grid in the tray below
    const trayY = topY + used + H * 0.035, trayH = H - trayY - H * 0.04;
    const cols = Math.min(n, wide ? 8 : n === 4 ? 2 : n <= 3 ? n : Math.ceil(n / 2)), rows = Math.ceil(n / cols);
    const cw = (W * 0.94) / cols, ch = trayH / rows;
    let r = Math.min(cw, ch) * (rd.type === "size" ? 0.44 : 0.38);
    if (rd.board) r = Math.min(r, rd.board.hr);
    r = Math.min(r, 78);
    rd.pieces.forEach((p, i) => {
      const cx = i % cols, cy = Math.floor(i / cols), inRow = cy === rows - 1 ? n - cy * cols : cols, off = (cols - inRow) * cw / 2;
      p.r = r * (rd.type === "size" ? X.SIZES[p.size] : 1);
      p.hx = W * 0.03 + off + cw * (cx + 0.5) + p.jx * Math.max(0, cw - p.r * 2.3) * 0.5;
      p.hy = trayY + ch * (cy + 0.5) + p.jy * Math.max(0, ch - p.r * 2.3) * 0.5;
      if (p.state === "home" && !(drag && drag.p === p)) { p.x = p.hx; p.y = p.hy; }
    });
    rd.r = r; lay = { trayY, trayH, topY };
    rd.targets.forEach(t => t.got.forEach(slotPiece(t)));
  }
  // where a piece sits once it's in its target
  const slotPiece = t => (p, j) => {
    if (S.rd.type === "holes") { p.x = t.x; p.y = t.y; p.sr = p.r; return; }
    p.sr = Math.min(p.r * 0.8, t.w * 0.22);
    const per = Math.max(1, Math.floor(t.w * 0.84 / (p.sr * 1.7))), row = Math.floor(j / per), col = j % per, inRow = Math.min(per, t.got.length - row * per);
    p.x = t.x + (col - (inRow - 1) / 2) * p.sr * 1.7; p.y = t.y - t.h / 2 + p.sr * 0.2 - row * p.sr * 0.8;
  };

  /* ---------- input ---------- */
  function pt(e) { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  function pieceAt(q) {
    const ps = S.rd.pieces; let best = null, bd = 1e9;
    for (const p of ps) { if (p.state !== "home") continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < Math.max(p.r * 1.25, 30) && d < bd) { bd = d; best = p; } }
    return best;
  }
  cv.addEventListener("pointerdown", e => {
    if (!S || S.done || paused || drag || !S.rd || S.rd.over) return;
    Sound.unlock(); const q = pt(e), p = pieceAt(q); if (!p) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    drag = { p, id: e.pointerId, dx: p.x - q.x, dy: p.y - q.y, x0: q.x, y0: q.y, moved: false, said: false };
    p.state = "drag"; idle = 0; Sound.play("pick");
    S.rd.pieces.splice(S.rd.pieces.indexOf(p), 1); S.rd.pieces.push(p);   // draw on top
  });
  cv.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const q = pt(e), p = drag.p; p.x = q.x + drag.dx; p.y = q.y + drag.dy;
    p.x = Math.max(p.r * 0.5, Math.min(W - p.r * 0.5, p.x)); p.y = Math.max(p.r * 0.5, Math.min(H - p.r * 0.5, p.y));
    if (!drag.moved && Math.hypot(q.x - drag.x0, q.y - drag.y0) > 8) { drag.moved = true; if (!drag.said) { drag.said = true; Voice.stop(); Sound.say([PH.focus(S.rd.type, p)]); } }
  });
  const up = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const p = drag.p, moved = drag.moved; drag = null; idle = 0;
    if (!moved) { p.state = "home"; p.wig = 1; Voice.stop(); Sound.play("boing"); Sound.say([PH.full(S.rd.type, p)]); return; }
    drop(p);
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", e => { if (drag && e.pointerId === drag.id) { drag.p.state = "home"; drag = null; } });

  function targetUnder(p) {
    const rd = S.rd; let best = -1, bd = 1e9;
    rd.targets.forEach((t, i) => {
      const reach = rd.type === "holes" ? Math.max(t.w, t.h) * 0.55 : 0;
      const inside = rd.type === "holes" ? Math.hypot(p.x - t.x, p.y - t.y) < reach : p.x > t.x - t.w / 2 - 14 && p.x < t.x + t.w / 2 + 14 && p.y > t.y - t.h / 2 - p.r * 1.2 && p.y < t.y + t.h / 2 + 14;
      const d = Math.hypot(p.x - t.x, p.y - t.y); if (inside && d < bd) { bd = d; best = i; }
    });
    return best;
  }
  function drop(p) {
    const rd = S.rd, i = targetUnder(p), bt = S.byType[rd.type];
    if (i < 0) { p.state = "back"; Sound.play("back"); return; }
    const t = rd.targets[i];
    if (i === p.to && (rd.type !== "holes" || !t.got.length)) {
      p.state = "fly"; p.fx0 = p.x; p.fy0 = p.y; p.ft = 0; t.got.push(p); layout(); p.tx = p.x; p.ty = p.y; p.x = p.fx0; p.y = p.fy0;
      rd.left--; S.placed++; bt.sorted++;
      changed();
      return;
    }
    // wrong: slide back home with a hint
    p.state = "back"; p.miss++; t.shake = 1; S.mistakes++; bt.oops++;
    Sound.play("oops"); Voice.stop(); Sound.say([PH.wrong(rd.type, p)]);
  }
  function landed(p) {
    const rd = S.rd, t = rd.targets[p.to];
    p.state = "in"; p.wig = 1;
    burst(p.x, p.y, [C.colors[p.color], "#fff", "#ffd23f"], 14);
    Sound.play(rd.type === "holes" ? "snap" : "plop"); Sound.play("found", S.rd.pieces.length - rd.left);
    if (rd.left === 0) {
      rd.over = true; rd.targets.forEach(t => t.pulse = 0);
      setTimeout(() => { if (!S || S.rd !== rd) return; Sound.play("done"); Voice.stop(); Sound.say([PH.roundDone(S.ri === S.rounds - 1)]); for (let k = 0; k < 4; k++) setTimeout(() => burst(W * (0.2 + 0.2 * k), H * 0.35, null, 26), k * 120); }, 250);
      nextT = 2.2;
    } else { Voice.stop(); Sound.say([PH.right(rd.type, p, R)]); }
  }

  /* ---------- loop ---------- */
  let lastF = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastF) / 1000); lastF = now;
    if (S && !paused) step(dt);
    try { render(); } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }
  function step(dt) {
    T += dt; if (!S.done) S.time += dt;
    const rd = S.rd; if (!rd) return;
    rd.pieces.forEach(p => {
      p.sc = Math.min(1, p.sc + (T > p.appear ? dt * 5 : 0));
      p.wig = Math.max(0, p.wig - dt * 2.2); p.blink -= dt; if (p.blink < -0.12) p.blink = 2 + Math.random() * 4;
      if (p.state === "back") { const k = Math.min(1, dt * 12); p.x += (p.hx - p.x) * k; p.y += (p.hy - p.y) * k; if (Math.hypot(p.hx - p.x, p.hy - p.y) < 1) { p.x = p.hx; p.y = p.hy; p.state = "home"; } }
      if (p.state === "fly") { p.ft += dt / 0.22; const e = Math.min(1, p.ft), s = 1 - (1 - e) ** 3; p.x = p.fx0 + (p.tx - p.fx0) * s; p.y = p.fy0 + (p.ty - p.fy0) * s - Math.sin(e * Math.PI) * 16; if (e >= 1) { p.x = p.tx; p.y = p.ty; landed(p); } }
    });
    rd.targets.forEach(t => { t.shake = Math.max(0, t.shake - dt * 3); t.pulse = Math.max(0, t.pulse - dt * 0.6); });
    // help: after a quiet spell, or a piece that keeps missing, the right target glows
    if (!rd.over && !drag) { idle += dt; if (idle > 9) { idle = 2; const p = rd.pieces.find(p => p.state === "home"); if (p) { p.wig = 1; rd.targets[p.to].pulse = 3; Sound.play("hint"); Sound.say([PH.help(rd.type, p)]); } } }
    if (drag && drag.p.miss >= 2) rd.targets[drag.p.to].pulse = Math.max(rd.targets[drag.p.to].pulse, 0.8);
    if (nextT > 0) { nextT -= dt; if (nextT <= 0) { if (S.ri < S.rounds - 1) { S.ri++; newRound(); } else finish(); } }
    fx = fx.filter(f => (f.t += dt) < f.life); fx.forEach(f => { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; });
  }
  function finish() {
    S.done = true;
    const m = S.mistakes, stars = m <= 1 ? 3 : m <= 4 ? 2 : 1;
    Sound.play("win");
    setTimeout(() => on.win && on.win({ spec: S.spec, stars, mistakes: m, placed: S.placed, time: S.time, rounds: S.rounds, byType: S.byType, name: S.LV.name }), 500);
  }

  /* ---------- drawing ---------- */
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(260, b.width); H = Math.max(260, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    makeDeco(); layout();
  }
  addEventListener("resize", () => { if (document.body.dataset.at === "play") resize(); });
  function makeDeco() { let a = 12345; const rr = () => (a = (a * 16807) % 2147483647) / 2147483647; deco = Array.from({ length: 60 }, () => ({ x: rr(), y: rr(), s: rr(), k: rr() })); }

  function floor(w, h, th, cc = c) {
    cc.fillStyle = th.bg; cc.fillRect(0, 0, w, h);
    if (th.kind === "room") { const ph = Math.max(34, h / 12); for (let y = 0, i = 0; y < h; y += ph, i++) { cc.fillStyle = i % 2 ? th.bg2 : th.bg; cc.fillRect(0, y, w, ph); cc.fillStyle = "rgba(120,80,40,.12)"; cc.fillRect(0, y + ph - 2, w, 2); const o = (i * 137) % 220; for (let x = o; x < w; x += 220) cc.fillRect(x, y, 2, ph); } }
    else if (th.kind === "garden") { deco.forEach((d, i) => { const x = d.x * w, y = d.y * h; if (i % 3 === 0) { cc.fillStyle = ["#fff", "#ffd23f", "#ff7eb6"][i % 3 === 0 ? (i / 3) % 3 | 0 : 0]; for (let k = 0; k < 5; k++) { cc.beginPath(); cc.arc(x + Math.cos(k * 1.26) * 5, y + Math.sin(k * 1.26) * 5, 3.5, 0, 7); cc.fill(); } cc.fillStyle = "#ffb020"; cc.beginPath(); cc.arc(x, y, 3, 0, 7); cc.fill(); } else { cc.strokeStyle = "rgba(40,120,40,.35)"; cc.lineWidth = 2; cc.beginPath(); cc.moveTo(x, y); cc.lineTo(x - 3, y - 9); cc.moveTo(x + 4, y); cc.lineTo(x + 6, y - 8); cc.stroke(); } }); }
    else if (th.kind === "beach") { cc.fillStyle = th.bg2; cc.fillRect(0, 0, w, h * 0.08); cc.fillStyle = "rgba(255,255,255,.8)"; cc.beginPath(); for (let x = 0; x <= w; x += 20) cc.lineTo(x, h * 0.08 + Math.sin(x / 20) * 4); cc.lineTo(w, h * 0.06); cc.lineTo(0, h * 0.06); cc.fill(); deco.forEach((d, i) => { if (i % 4) return; cc.fillStyle = ["#ffc7a8", "#ffe1c4", "#f5b38a"][i % 3]; cc.beginPath(); cc.arc(d.x * w, h * 0.12 + d.y * h * 0.86, 4 + d.s * 4, Math.PI, 0); cc.fill(); }); }
    else if (th.kind === "snow") { deco.forEach(d => { cc.fillStyle = "rgba(160,190,230,.45)"; cc.beginPath(); cc.arc(d.x * w, d.y * h, 1.5 + d.s * 3, 0, 7); cc.fill(); }); }
    else if (th.kind === "candy") { cc.save(); cc.fillStyle = th.bg2; for (let x = -h; x < w; x += 60) { cc.beginPath(); cc.moveTo(x, h); cc.lineTo(x + 30, h); cc.lineTo(x + 30 + h, 0); cc.lineTo(x + h, 0); cc.fill(); } cc.restore(); deco.forEach((d, i) => { if (i % 5) return; cc.fillStyle = ["#ff7eb6", "#7fd0f0", "#ffd23f", "#9b5de5"][i % 4]; cc.beginPath(); cc.roundRect(d.x * w, d.y * h, 10, 4, 2); cc.fill(); }); }
    else if (th.kind === "space") { deco.forEach((d, i) => { cc.fillStyle = `rgba(255,255,255,${0.35 + d.k * 0.6})`; cc.beginPath(); cc.arc(d.x * w, d.y * h, 0.8 + d.s * 1.8, 0, 7); cc.fill(); }); cc.fillStyle = "#ffb45c"; cc.beginPath(); cc.arc(w * 0.9, h * 0.1, Math.min(w, h) * 0.05, 0, 7); cc.fill(); cc.strokeStyle = "rgba(255,220,170,.8)"; cc.lineWidth = 3; cc.beginPath(); cc.ellipse(w * 0.9, h * 0.1, Math.min(w, h) * 0.085, Math.min(w, h) * 0.022, -0.3, 0, 7); cc.stroke(); }
  }
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(r)},${f(g)},${f(b)})`; };

  function drawPiece(p, x, y, r, opts = {}) {
    const col = C.colors[p.color] || "#999", lift = opts.lift || 0;
    c.save(); c.translate(x, y);
    const wig = p.wig ? Math.sin(p.wig * 18) * p.wig * 0.18 : 0; c.rotate(wig);
    if (lift) { c.save(); c.translate(lift * 0.4, lift); c.scale(1, 1); X.path(c, p.shape, r); c.fillStyle = "rgba(30,20,40,.22)"; c.fill(); c.restore(); }
    X.path(c, p.shape, r);
    const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, shade(col, 0.18)); g.addColorStop(1, shade(col, -0.12)); c.fillStyle = g; c.fill();
    c.lineWidth = Math.max(2, r * 0.07); c.lineJoin = "round"; c.strokeStyle = shade(col, -0.38); c.stroke();
    // shine
    c.save(); X.path(c, p.shape, r); c.clip(); c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(-r * 0.3, -r * 0.45, r * 0.45, r * 0.2, -0.5, 0, 7); c.fill(); c.restore();
    if (C.eyes && r > 9) face(p, r);
    c.restore();
  }
  function face(p, r) {
    const ey = p.shape === "triangle" ? r * 0.12 : p.shape === "heart" ? -r * 0.12 : p.shape === "star" ? r * 0.02 : p.shape === "moon" ? -r * 0.08 : -r * 0.08;
    const ex = p.shape === "moon" ? -r * 0.42 : 0, sp = r * (p.shape === "moon" ? 0.16 : 0.24), er = r * 0.13;
    const lx = drag && drag.p === p ? 0 : 0;
    [-1, 1].forEach(s => {
      const x = ex + s * sp;
      if (p.blink < 0) { c.strokeStyle = INK; c.lineWidth = Math.max(1.5, r * 0.05); c.beginPath(); c.moveTo(x - er, ey); c.lineTo(x + er, ey); c.stroke(); return; }
      c.fillStyle = "#fff"; c.beginPath(); c.arc(x, ey, er, 0, 7); c.fill();
      c.fillStyle = INK; c.beginPath(); c.arc(x + lx, ey + er * 0.15, er * 0.58, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(x + lx + er * 0.2, ey - er * 0.15, er * 0.2, 0, 7); c.fill();
    });
    c.strokeStyle = INK; c.lineWidth = Math.max(1.5, r * 0.055); c.lineCap = "round";
    c.beginPath(); c.arc(ex, ey + r * 0.12, r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    c.fillStyle = "rgba(255,120,140,.45)"; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(ex + s * sp * 1.55, ey + r * 0.16, r * 0.08, r * 0.05, 0, 0, 7); c.fill(); });
  }

  function drawBoard(rd) {
    const b = rd.board, rr = Math.min(28, b.w * 0.06);
    c.fillStyle = "rgba(60,30,10,.22)"; c.beginPath(); c.roundRect(b.x + 4, b.y + 8, b.w, b.h, rr); c.fill();
    const g = c.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, "#e9b877"); g.addColorStop(1, "#cf9354"); c.fillStyle = g; c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, rr); c.fill();
    c.strokeStyle = "rgba(120,70,30,.25)"; c.lineWidth = 2; for (let i = 1; i < 6; i++) { const y = b.y + b.h * i / 6; c.beginPath(); c.moveTo(b.x + 10, y); c.bezierCurveTo(b.x + b.w * 0.3, y + 4, b.x + b.w * 0.6, y - 4, b.x + b.w - 10, y); c.stroke(); }
    c.strokeStyle = "#a8692f"; c.lineWidth = 4; c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, rr); c.stroke();
    rd.targets.forEach(t => {
      const hr = rd.r * 1.1, sh = t.shake ? Math.sin(t.shake * 30) * t.shake * 5 : 0;
      c.save(); c.translate(t.x + sh, t.y);
      if (t.pulse > 0) { c.save(); c.shadowColor = "#fff6a0"; c.shadowBlur = 26; X.path(c, t.shape, hr * (1.08 + Math.sin(T * 8) * 0.04)); c.strokeStyle = `rgba(255,236,120,${Math.min(1, t.pulse)})`; c.lineWidth = 8; c.stroke(); c.restore(); }
      X.path(c, t.shape, hr); c.fillStyle = "#5a3418"; c.fill();
      c.save(); X.path(c, t.shape, hr); c.clip(); c.fillStyle = "#2f1a0b"; c.translate(0, hr * 0.14); X.path(c, t.shape, hr); c.fill(); c.restore();
      X.path(c, t.shape, hr); c.strokeStyle = "#f6d3a2"; c.lineWidth = 2.5; c.stroke();
      c.restore();
    });
  }
  function basket(t, rd) {
    const sh = t.shake ? Math.sin(t.shake * 30) * t.shake * 6 : 0, x = t.x + sh, y = t.y, w = t.w, h = t.h;
    const kind = rd.type, col = kind === "color" ? C.colors[t.color] : kind === "size" ? "#c98b4f" : "#d9a066";
    const top = y - h / 2, bot = y + h / 2, lip = w * 0.06;
    if (t.pulse > 0) { c.save(); c.shadowColor = "#fff6a0"; c.shadowBlur = 30; c.fillStyle = `rgba(255,240,140,${Math.min(0.9, t.pulse)})`; c.beginPath(); c.roundRect(x - w / 2 - 8, top - 10 + Math.sin(T * 8) * 2, w + 16, h + 18, 22); c.fill(); c.restore(); }
    c.fillStyle = "rgba(30,20,40,.18)"; c.beginPath(); c.ellipse(x, bot + 4, w * 0.48, h * 0.07, 0, 0, 7); c.fill();
    // back rim
    c.fillStyle = shade(col, -0.35); c.beginPath(); c.ellipse(x, top, w / 2, h * 0.1, 0, 0, 7); c.fill();
    // the pieces inside
    t.got.forEach(p => { if (p.state === "in") drawPiece(p, p.x, p.y, p.sr); });
    // front
    c.beginPath(); c.moveTo(x - w / 2, top); c.lineTo(x - w / 2 + lip, bot - h * 0.06); c.quadraticCurveTo(x - w / 2 + lip, bot, x - w / 2 + lip * 2, bot); c.lineTo(x + w / 2 - lip * 2, bot); c.quadraticCurveTo(x + w / 2 - lip, bot, x + w / 2 - lip, bot - h * 0.06); c.lineTo(x + w / 2, top); c.ellipse(x, top, w / 2, h * 0.1, 0, 0, Math.PI, false); c.closePath();
    const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, shade(col, 0.1)); g.addColorStop(1, shade(col, -0.18)); c.fillStyle = g; c.fill();
    c.save(); c.clip();
    if (kind === "size") { c.strokeStyle = "rgba(90,50,20,.35)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2, top + h * 0.22); c.lineTo(x + w / 2, top + h * 0.22); c.stroke(); c.fillStyle = "rgba(255,255,255,.15)"; c.fillRect(x - w * 0.08, top, w * 0.16, h); }
    else { c.strokeStyle = shade(col, -0.3); c.lineWidth = Math.max(2, h * 0.025); for (let yy = top + h * 0.2; yy < bot; yy += h * 0.16) { c.beginPath(); c.moveTo(x - w / 2, yy); c.lineTo(x + w / 2, yy); c.stroke(); } c.lineWidth = Math.max(1.5, h * 0.018); for (let xx = x - w / 2 + w * 0.08; xx < x + w / 2; xx += w * 0.12) { c.beginPath(); c.moveTo(xx, top + h * 0.12); c.lineTo(xx + (xx - x) * 0.04, bot); c.stroke(); } }
    c.restore();
    c.strokeStyle = shade(col, -0.45); c.lineWidth = 3; c.stroke();
    // front rim
    c.strokeStyle = shade(col, -0.1); c.lineWidth = Math.max(5, h * 0.06); c.lineCap = "round"; c.beginPath(); c.ellipse(x, top, w / 2, h * 0.1, 0, 0, Math.PI); c.stroke();
    // label
    const lr = Math.min(w, h) * 0.2;
    if (kind === "shape") { c.fillStyle = "#fff"; c.beginPath(); c.roundRect(x - lr * 1.35, y - lr * 1.0 + h * 0.08, lr * 2.7, lr * 2.4, lr * 0.4); c.fill(); c.strokeStyle = "#a8692f"; c.lineWidth = 2; c.stroke(); c.save(); c.translate(x, y + h * 0.08 + lr * 0.2); X.path(c, t.shape, lr * 0.85); c.fillStyle = "#8a8aa0"; c.fill(); c.restore(); }
    else if (kind === "size") { c.save(); c.translate(x, y + h * 0.1); const s = X.SIZES[t.size]; X.path(c, "star", lr * 1.1 * s / 1 + 4); c.fillStyle = "rgba(255,255,255,.85)"; c.fill(); c.restore(); }
  }

  function render() {
    c = ctx; c.setTransform(DPR, 0, 0, DPR, 0, 0);
    floor(W, H, theme);
    if (!S || !S.rd) return;
    const rd = S.rd;
    // tray mat
    if (lay) { c.fillStyle = theme.dark ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.35)"; c.beginPath(); c.roundRect(W * 0.02, lay.trayY - 6, W * 0.96, lay.trayH + 12, 26); c.fill(); }
    if (rd.type === "holes") { drawBoard(rd); rd.targets.forEach(t => t.got.forEach(p => { if (p.state === "in") drawPiece(p, p.x, p.y, p.r * 1.0); })); }
    else rd.targets.forEach(t => basket(t, rd));
    rd.pieces.forEach(p => {
      if (p.state === "in") return;
      const s = p.state === "drag" ? 1.14 : p.state === "fly" ? 1.05 : p.sc < 1 ? 1 - (1 - p.sc) ** 2 : 1;
      if (s <= 0) return;
      const r = p.state === "fly" && rd.type !== "holes" ? p.r + ((p.sr || p.r) - p.r) * Math.min(1, p.ft) : p.r * s;
      drawPiece(p, p.x, p.y, r, { lift: p.state === "drag" ? 10 : p.state === "home" ? 3 : 5 });
    });
    // round dots
    const dr = 6, gap = 18, x0 = W / 2 - (S.rounds - 1) * gap / 2;
    for (let i = 0; i < S.rounds; i++) { c.fillStyle = i < S.ri || (i === S.ri && rd.over) ? "#2fbf71" : i === S.ri ? "#ffc83d" : theme.dark ? "rgba(255,255,255,.3)" : "rgba(42,36,64,.18)"; c.beginPath(); c.arc(x0 + i * gap, H - 10, dr, 0, 7); c.fill(); }
    fx.forEach(f => { c.globalAlpha = Math.max(0, 1 - f.t / f.life); c.fillStyle = f.c; c.save(); c.translate(f.x, f.y); c.rotate(f.t * 8); c.fillRect(-4, -2.5, 8, 5); c.restore(); });
    c.globalAlpha = 1;
  }
  function burst(x, y, cols, n) { cols = cols || ["#ffd23f", "#ff5468", "#4fe08f", "#3d8bff", "#ff9ec4"]; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 240; fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 420, c: cols[i % cols.length], t: 0, life: 1.1 }); } }
  requestAnimationFrame(frame);

  return {
    on, start, resize,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; if (p && drag) { drag.p.state = "back"; drag = null; } },
    // the shop: a little floor with a piece on it
    thumb(c2, id, w, h) { const th = C.themes.find(t => t.id === id); c = c2; try { floor(w, h, th, c2); drawPiece({ shape: "star", color: th.dark ? "yellow" : "red", wig: 0, blink: 1 }, w * 0.32, h * 0.55, h * 0.3); drawPiece({ shape: "circle", color: "blue", wig: 0, blink: 1 }, w * 0.7, h * 0.58, h * 0.24); } finally { c = ctx; } },
    // draw one piece on another canvas (the logo)
    piece(c2, shape, color, x, y, r) { c = c2; try { drawPiece({ shape, color, wig: 0, blink: 1 }, x, y, r); } finally { c = ctx; } },
    // testing: where things are (canvas px), and drop a piece without dragging
    points() { const rd = S && S.rd; return rd ? { pieces: rd.pieces.map(p => ({ x: p.x, y: p.y, state: p.state, to: p.to, shape: p.shape, color: p.color, size: p.size })), targets: rd.targets.map(t => ({ x: t.x, y: t.y, w: t.w, h: t.h })) } : null; },
    solveOne() { const rd = S && S.rd; if (!rd || rd.over) return false; const p = rd.pieces.find(p => p.state === "home"); if (!p) return false; const t = rd.targets[p.to]; p.x = t.x; p.y = t.y; drop(p); return true; },
    dropWrong() { const rd = S && S.rd; if (!rd) return false; const p = rd.pieces.find(p => p.state === "home"); const i = rd.targets.findIndex((t, i) => i !== p.to); const t = rd.targets[i]; p.x = t.x; p.y = t.y; drop(p); return true; },
    get state() { return S; }, get paused() { return paused; }
  };
})();
