/* JIGSAW DAILY — the board and the piece tray on one canvas. The picture (js/pictures.js) is drawn once, then cut
   into pieces along the jigsaw outline. Pieces wait in a tray (below the board on tall screens, beside it on wide
   ones) that scrolls; drag one out onto the board and it snaps in when it's near its own spot. Hints fly a piece
   home, Peek shows the whole picture, Edges shows only the edge pieces in the tray. */
window.Game = (() => {
  const C = window.GAME_CONFIG, X = window.Pictures;
  const cv = document.getElementById("board"), ctx = cv.getContext("2d"), wrapEl = cv.parentElement;
  const on = {};
  let S = null, P = null, CUT = null, theme = C.themes[0], paused = false;
  let W = 360, H = 600, DPR = 1, LY = null, pic = null, cache = [], pos = {}, drag = null, flying = [], fx = [], shine = -1, peek = false, flash = null;

  /* ---------- a puzzle ---------- */
  const size = () => C.sizes[S.spec.size];
  function seedOf(sp) { return sp.mode === "daily" ? +sp.key.replace(/-/g, "") : sp.mode === "journey" ? C.journey.seed * 1000 + sp.n : sp.seed; }
  function sceneOf(sp) {
    if (sp.mode === "daily") { const [y, m, d] = sp.key.split("-").map(Number); return X.ORDER[Math.round(Date.UTC(y, m - 1, d) / 864e5) % X.ORDER.length]; }
    if (sp.mode === "journey") return X.ORDER[(sp.n - 1) % X.ORDER.length];
    return null;
  }
  function setup(sp) { P = X.make(seedOf(sp), sceneOf(sp)); const z = C.sizes[sp.size]; CUT = X.cut(z.cols, z.rows, seedOf(sp)); }
  function start(sp) {
    setup(sp); const z = C.sizes[sp.size], n = z.cols * z.rows, R = X.rng(seedOf(sp) + 99), tray = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [tray[i], tray[j]] = [tray[j], tray[i]]; }
    S = { spec: sp, placed: Array(n).fill(false), tray, hintsLeft: C.hints, hints: 0, edges: false, scroll: 0, time: 0, done: false };
    fresh();
  }
  function resume(g) { setup(g.spec); S = Object.assign({ scroll: 0, edges: false, done: false }, g); fresh(); }
  function snapshot() { return { spec: S.spec, placed: S.placed.slice(), tray: S.tray.slice(), hintsLeft: S.hintsLeft, hints: S.hints, time: S.time, edges: S.edges }; }
  function fresh() { paused = false; drag = null; flying = []; fx = []; shine = -1; peek = false; pos = {}; resize(); changed(); }
  const isEdge = i => { const z = size(), c = i % z.cols, r = Math.floor(i / z.cols); return c === 0 || r === 0 || c === z.cols - 1 || r === z.rows - 1; };
  const placedN = () => S.placed.filter(Boolean).length;
  function changed() {
    const z = size();
    on.change && on.change({ placed: placedN(), total: z.cols * z.rows, hintsLeft: S.hintsLeft, edges: S.edges, edgesLeft: S.tray.filter(isEdge).length, name: P.name, done: S.done });
  }
  const visible = () => S.edges && S.tray.some(isEdge) ? S.tray.filter(isEdge) : S.tray;

  /* ---------- layout ---------- */
  function resize() {
    const b = wrapEl.getBoundingClientRect(); W = Math.max(260, b.width); H = Math.max(300, b.height);
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
    const z = size(), m = 10, wide = W > H * 1.1;
    let bw, bh, bx, by, tray;
    if (!wide) { bw = W - m * 2; bh = bw * 0.75; if (bh > H * 0.5) { bh = H * 0.5; bw = bh / 0.75; } bx = (W - bw) / 2; by = m + 4; tray = { x: 6, y: by + bh + 16, w: W - 12, h: H - (by + bh + 16) - 6 }; }
    else { bh = H - m * 2 - 8; bw = bh / 0.75; if (bw > W * 0.64) { bw = W * 0.64; bh = bw * 0.75; } bx = m + 4; by = (H - bh) / 2; tray = { x: bx + bw + 18, y: 6, w: W - (bx + bw + 18) - 6, h: H - 12 }; }
    const k = bw / X.W, cw = bw / z.cols, ch = bh / z.rows, mg = Math.ceil(Math.max(cw, ch) * 0.36);
    // tray slots: pieces shown as large as fits (never larger than on the board), at least 2 rows / columns
    const cross = wide ? tray.w : tray.h, full = Math.max(cw, ch) + mg * 1.3;
    const ts = Math.min(1, cross / 2 / full), slot = full * ts, lanes = Math.max(1, Math.floor(cross / slot));
    LY = { wide, bx, by, bw, bh, k, cw, ch, mg, tray, ts, slot, lanes };
    // the picture, and every piece cut from it, at board size
    pic = document.createElement("canvas"); pic.width = Math.round(bw * DPR); pic.height = Math.round(bh * DPR);
    X.draw(pic.getContext("2d"), P, k * DPR);
    cache = [];
    for (let i = 0; i < z.cols * z.rows; i++) cache[i] = cutPiece(i);
    clampScroll();
    if (S) try { render(); } catch (e) {}
  }
  addEventListener("resize", () => { if (S) resize(); });
  function cutPiece(i) {
    const z = size(), col = i % z.cols, row = Math.floor(i / z.cols), { cw, ch, mg, k } = LY;
    const c = document.createElement("canvas"); c.width = Math.round((cw + mg * 2) * DPR); c.height = Math.round((ch + mg * 2) * DPR);
    const g = c.getContext("2d"); g.scale(DPR, DPR); g.translate(mg - col * cw, mg - row * ch);
    g.save(); g.scale(k, k); X.outline(g, CUT, col, row); g.restore();
    g.save(); g.clip(); g.drawImage(pic, 0, 0, LY.bw, LY.bh);
    // a soft bevel: light along the top-left, shade along the bottom-right
    g.save(); g.translate(1.2, 1.2); g.scale(k, k); X.outline(g, CUT, col, row); g.restore(); g.lineWidth = 2.4; g.strokeStyle = "rgba(255,255,255,.35)"; g.stroke();
    g.save(); g.translate(-1.2, -1.2); g.scale(k, k); X.outline(g, CUT, col, row); g.restore(); g.strokeStyle = "rgba(0,0,0,.28)"; g.stroke();
    g.restore();
    g.save(); g.scale(k, k); X.outline(g, CUT, col, row); g.restore(); g.lineWidth = 1; g.strokeStyle = "rgba(0,0,0,.4)"; g.stroke();
    return c;
  }
  const home = i => { const z = size(); return { x: LY.bx + (i % z.cols) * LY.cw, y: LY.by + Math.floor(i / z.cols) * LY.ch }; };
  // where tray item number n sits (top-left of its cell box, at tray scale)
  function slotXY(n) {
    const { tray, slot, lanes, wide } = LY, a = Math.floor(n / lanes), b = n % lanes, off = (wide ? tray.w : tray.h) - lanes * slot;
    return wide ? { x: tray.x + off / 2 + b * slot, y: tray.y + a * slot - S.scroll } : { x: tray.x + a * slot - S.scroll, y: tray.y + off / 2 + b * slot };
  }
  function maxScroll() { const { tray, slot, lanes, wide } = LY, n = Math.ceil(visible().length / lanes) * slot; return Math.max(0, n - (wide ? tray.h : tray.w)); }
  function clampScroll() { if (S) S.scroll = Math.max(0, Math.min(maxScroll(), S.scroll)); }
  // the piece drawn in a slot: its cell box is centred in the slot
  function trayPiece(n) { const s = slotXY(n), { slot, ts, cw, ch } = LY; return { x: s.x + (slot - cw * ts) / 2, y: s.y + (slot - ch * ts) / 2, s: ts }; }

  /* ---------- input ---------- */
  let ptr = null;
  function at(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function hitTray(p) {
    const v = visible(), { cw, ch, ts } = LY, t = LY.tray;
    if (p.x < t.x || p.x > t.x + t.w || p.y < t.y || p.y > t.y + t.h) return -2;
    for (let n = v.length - 1; n >= 0; n--) { const q = trayPiece(n); if (p.x > q.x - 6 && p.x < q.x + cw * ts + 6 && p.y > q.y - 6 && p.y < q.y + ch * ts + 6) return n; }
    return -1;
  }
  cv.addEventListener("pointerdown", e => {
    Sound.unlock(); e.preventDefault(); if (!S || S.done || paused || drag) return;
    const p = at(e), n = hitTray(p); if (n === -2) return;
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    ptr = { id: e.pointerId, x0: p.x, y0: p.y, s0: S.scroll, n, mode: n >= 0 ? "pending" : "scroll", touch: e.pointerType !== "mouse" };
  });
  cv.addEventListener("pointermove", e => {
    if (!ptr || e.pointerId !== ptr.id) return;
    const p = at(e), dx = p.x - ptr.x0, dy = p.y - ptr.y0, along = LY.wide ? dy : dx, across = LY.wide ? dx : dy;
    if (ptr.mode === "pending" && Math.hypot(dx, dy) > 8) {
      // sliding along the tray scrolls it; pulling out of it picks the piece up
      if (Math.abs(along) > Math.abs(across) * 1.4) ptr.mode = "scroll";
      else { const i = visible()[ptr.n], q = trayPiece(ptr.n); lift(i, ptr.n, p, (ptr.x0 - q.x) / q.s, (ptr.y0 - q.y) / q.s, ptr.touch); ptr.mode = "drag"; }
    }
    if (ptr.mode === "scroll") { S.scroll = ptr.s0 - along; clampScroll(); }
    if (ptr.mode === "drag" && drag) { drag.px = p.x; drag.py = p.y; }
  });
  const up = e => {
    if (!ptr || e.pointerId !== ptr.id) return;
    if (ptr.mode === "drag" && drag) drop();
    else if (ptr.mode === "pending") { const i = visible()[ptr.n]; flash = { i, t: 0 }; Sound.play("tap"); }
    ptr = null;
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", e => { if (drag) { back(); } ptr = null; });
  function lift(i, n, p, gx, gy, touch) {
    const idx = S.tray.indexOf(i); S.tray.splice(idx, 1);
    // on touch the piece floats a little above the finger so it can be seen
    drag = { i, idx, px: p.x, py: p.y, gx: Math.min(gx, LY.cw), gy: Math.min(gy, LY.ch), lift: touch ? Math.min(60, LY.ch * 0.7) : 0, s: LY.ts };
    Sound.play("pick"); changed();
  }
  function dragXY() { const d = drag; return { x: d.px - d.gx * d.s, y: d.py - d.gy * d.s - d.lift }; }
  function drop() {
    const d = drag, q = dragXY(), h = home(d.i), tol = Math.min(LY.cw, LY.ch) * 0.42;
    if (Math.hypot(q.x - h.x, q.y - h.y) < tol) { place(d.i, q); drag = null; return; }
    back(); }
  function back() { const d = drag; S.tray.splice(Math.min(d.idx, S.tray.length), 0, d.i); const q = dragXY(); pos[d.i] = { x: q.x, y: q.y, s: d.s }; drag = null; Sound.play("back"); clampScroll(); changed(); }
  function place(i, from) {
    S.placed[i] = true; flying.push({ i, x: from.x, y: from.y, t: 0, snap: true }); Sound.play("snap"); changed();
    if (placedN() === S.placed.length) { S.done = true; changed(); setTimeout(() => { shine = 0; Sound.play("win"); burst(); }, 250); setTimeout(() => on.win && on.win(result()), 1900); }
  }
  function result() { return { spec: S.spec, time: Math.round(S.time), hints: S.hints, pieces: S.placed.length, name: P.name }; }

  /* ---------- tools ---------- */
  function hint() {
    if (!S || S.done || drag) return null;
    if (S.hintsLeft <= 0) return { empty: true };
    const v = visible(); if (!v.length) return null;
    // an edge piece while the frame is unfinished, else the piece next to the most placed neighbours
    const z = size(), nb = i => { const c = i % z.cols, r = Math.floor(i / z.cols); return [[c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < z.cols && b < z.rows && S.placed[b * z.cols + a]).length; };
    const edgesOpen = S.tray.some(isEdge), pool = edgesOpen ? v.filter(isEdge) : v, list = pool.length ? pool : v;
    const i = list.slice().sort((a, b) => nb(b) - nb(a))[0], n = v.indexOf(i), q = trayPiece(n);
    S.tray.splice(S.tray.indexOf(i), 1); S.hintsLeft--; S.hints++;
    flying.push({ i, x: q.x, y: q.y, s: q.s, t: -0.15, snap: false });
    S.placed[i] = true; Sound.play("hint"); changed();
    if (placedN() === S.placed.length) { S.done = true; changed(); setTimeout(() => { shine = 0; Sound.play("win"); burst(); }, 700); setTimeout(() => on.win && on.win(result()), 2300); }
    return { ok: true };
  }
  function addHints(n) { if (S) { S.hintsLeft += n; changed(); } }
  function toggleEdges() { if (!S) return; S.edges = !S.edges; S.scroll = 0; pos = {}; Sound.play("tap"); changed(); }
  function setPeek(v) { peek = v; }

  /* ---------- the clock ---------- */
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!S || !LY) return;
    const live = !paused && document.body.dataset.at === "play" && document.getElementById("wrap").hidden;
    if (live) tick(dt);
    try { render(); } catch (e) { console.error(e); }
  }
  requestAnimationFrame(frame);
  function tick(dt) {
    if (!S.done) S.time += dt;
    flying.forEach(f => f.t += dt); flying = flying.filter(f => f.t < (f.snap ? 0.12 : 0.55));
    if (drag) drag.s += (1 - drag.s) * Math.min(1, dt * 14);
    if (flash) { flash.t += dt; if (flash.t > 0.9) flash = null; }
    if (shine >= 0) { shine += dt; if (shine > 1.4) shine = -2; }
    fx.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; }); fx = fx.filter(p => p.t < 1.7);
    // tray pieces glide to their slots
    visible().forEach((i, n) => { const t = trayPiece(n), p = pos[i]; if (!p) pos[i] = { ...t }; else { const u = Math.min(1, dt * 12); p.x += (t.x - p.x) * u; p.y += (t.y - p.y) * u; p.s += (t.s - p.s) * u; } });
  }

  /* ---------- drawing ---------- */
  const FONT = `ui-rounded, "SF Pro Rounded", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif`;
  function render() {
    const th = theme, L = LY, z = size(), mg = L.mg;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = th.desk; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = th.desk2; for (let y = 0; y < H; y += 18) ctx.fillRect(0, y, W, 7);
    // board and frame
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    ctx.fillStyle = th.frame; ctx.beginPath(); ctx.roundRect(L.bx - 8, L.by - 8, L.bw + 16, L.bh + 16, 10); ctx.fill(); ctx.restore();
    ctx.fillStyle = th.board; ctx.fillRect(L.bx, L.by, L.bw, L.bh);
    const g = size().guide;
    if (g === "ghost") { ctx.globalAlpha = 0.22; ctx.drawImage(pic, L.bx, L.by, L.bw, L.bh); ctx.globalAlpha = 1; }
    if (g === "grid" || g === "ghost") { ctx.save(); ctx.translate(L.bx, L.by); ctx.scale(L.k, L.k); ctx.strokeStyle = th.dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.12)"; ctx.lineWidth = 1 / L.k; for (let i = 0; i < z.cols * z.rows; i++) { X.outline(ctx, CUT, i % z.cols, Math.floor(i / z.cols)); ctx.stroke(); } ctx.restore(); }
    // placed pieces (once it's all done, the whole picture with no seams)
    const flyIds = new Set(flying.map(f => f.i));
    if (S.done && !flying.length) ctx.drawImage(pic, L.bx, L.by, L.bw, L.bh);
    else for (let i = 0; i < S.placed.length; i++) if (S.placed[i] && !flyIds.has(i)) { const h = home(i); ctx.drawImage(cache[i], h.x - mg, h.y - mg, L.cw + mg * 2, L.ch + mg * 2); }
    if (flash && S.placed.length && !S.placed[flash.i] && (size().guide !== "none")) { const h = home(flash.i); ctx.globalAlpha = 0.5 * Math.sin(Math.min(1, flash.t / 0.9) * Math.PI); ctx.fillStyle = "#ffd23f"; ctx.fillRect(h.x, h.y, L.cw, L.ch); ctx.globalAlpha = 1; }
    if (peek) { ctx.globalAlpha = 0.92; ctx.drawImage(pic, L.bx, L.by, L.bw, L.bh); ctx.globalAlpha = 1; }
    if (shine > 0) { const u = shine / 1.2; ctx.save(); ctx.beginPath(); ctx.rect(L.bx, L.by, L.bw, L.bh); ctx.clip(); const x = L.bx - L.bw * 0.4 + u * L.bw * 1.8, gr = ctx.createLinearGradient(x - 60, 0, x + 60, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gr; ctx.fillRect(L.bx, L.by, L.bw, L.bh); ctx.restore(); }
    // the tray
    const t = L.tray;
    if (!S.done) {
      ctx.fillStyle = th.dark ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.14)"; ctx.beginPath(); ctx.roundRect(t.x, t.y, t.w, t.h, 14); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.roundRect(t.x, t.y, t.w, t.h, 14); ctx.clip();
      const v = visible();
      v.forEach((i, n) => { const p = pos[i] || trayPiece(n); if (p.x > t.x + t.w + 20 || p.y > t.y + t.h + 20 || p.x + L.cw * p.s < t.x - 20 || p.y + L.ch * p.s < t.y - 20) return; drawPiece(i, p.x, p.y, p.s, flash && flash.i === i); });
      ctx.restore();
      // a hint of more to scroll
      const ms = maxScroll();
      if (ms > 0) { ctx.fillStyle = "rgba(255,255,255,.55)"; const len = L.wide ? t.h : t.w, bar = Math.max(30, len * len / (len + ms)), off = (len - bar) * (S.scroll / ms); if (L.wide) ctx.fillRect(t.x + t.w - 5, t.y + off, 3, bar); else ctx.fillRect(t.x + off, t.y + t.h - 5, bar, 3); }
      if (!v.length && !drag) { ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.font = `800 15px ${FONT}`; ctx.textAlign = "center"; ctx.fillText("All placed!", t.x + t.w / 2, t.y + t.h / 2); }
    }
    // pieces flying home (hints) and the snap pop
    for (const f of flying) {
      const h = home(f.i);
      if (f.snap) { const u = f.t / 0.12; const x = f.x + (h.x - f.x) * Math.min(1, u * 2), y = f.y + (h.y - f.y) * Math.min(1, u * 2), s = 1 + 0.06 * Math.sin(u * Math.PI); drawPiece(f.i, x - L.cw * (s - 1) / 2, y - L.ch * (s - 1) / 2, s); continue; }
      const u = Math.max(0, f.t / 0.55), e = u * u * (3 - 2 * u), s = f.s + (1 - f.s) * e, x = f.x + (h.x - f.x) * e, y = f.y + (h.y - f.y) * e - Math.sin(e * Math.PI) * 40;
      drawPiece(f.i, x, y, s, false, true);
    }
    // the piece in your hand
    if (drag) { const q = dragXY(); drawPiece(drag.i, q.x, q.y, drag.s, false, true); }
    fx.forEach(p => { ctx.globalAlpha = Math.max(0, 1 - p.t / 1.7); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 6, 9); }); ctx.globalAlpha = 1;
  }
  // a piece whose cell box starts at (x, y), at scale s
  function drawPiece(i, x, y, s, glow, lifted) {
    const L = LY, mg = L.mg;
    if (lifted) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8; }
    else { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.25)"; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2; }
    if (glow) { ctx.shadowColor = "#ffd23f"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 0; }
    ctx.drawImage(cache[i], x - mg * s, y - mg * s, (L.cw + mg * 2) * s, (L.ch + mg * 2) * s);
    ctx.restore();
  }
  function burst() { const cols = ["#ffd23f", "#ff5468", "#4fe08f", "#3d8bff", "#ffffff"]; for (let i = 0; i < 90; i++) fx.push({ x: LY.bx + Math.random() * LY.bw, y: LY.by + LY.bh * 0.3, vx: (Math.random() - 0.5) * 500, vy: -200 - Math.random() * 450, c: cols[i % 5], t: Math.random() * 0.2 }); }

  return {
    on, start, resume, snapshot, hint, addHints, toggleEdges, setPeek, resize,
    setTheme(id) { theme = C.themes.find(t => t.id === id) || C.themes[0]; },
    pause(p) { paused = p; },
    // testing: put piece i in its place (as a correct drop would)
    placeTest(i) { const n = S.tray.indexOf(i); if (n < 0) return false; S.tray.splice(n, 1); place(i, home(i)); return true; },
    trayXY(i) { const n = visible().indexOf(i); if (n < 0) return null; const q = trayPiece(n); return { x: q.x + LY.cw * q.s / 2, y: q.y + LY.ch * q.s / 2 }; },
    homeXY(i) { const h = home(i); return { x: h.x + LY.cw / 2, y: h.y + LY.ch / 2 }; },
    get state() { return S; }, get picture() { return P; }, get layout() { return LY; }, get paused() { return paused; }
  };
})();
